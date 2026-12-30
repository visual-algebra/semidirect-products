// Export the complete SVG in diagram coordinates, independently of CSS zoom.
// Keep math as math and curves as Béziers so the picture can be edited in TeX.
const DiagramTeX=(()=>{
  const symbols={'√':'\\surd ','≈':'\\approx ','⟨':'\\langle ','⟩':'\\rangle ','×':'\\times ','−':'-','ζ':'\\zeta ','⋊':'\\rtimes ',
    'ℤ':'\\mathbb{Z}','𝔽':'\\mathbb{F}','∘':'\\circ ','≀':'\\wr ',' ':'\\,','​':'','∞':'\\infty ',
    'ι':'\\iota ','π':'\\pi ','α':'\\alpha ','β':'\\beta ','γ':'\\gamma ','ψ':'\\psi ','ρ':'\\rho ','τ':'\\tau ','λ':'\\lambda ','θ':'\\theta ',
    '∩':'\\cap ','∪':'\\cup ','⊕':'\\oplus ','≠':'\\ne ','∈':'\\in ','′':"'",'≤':'\\le ','↪':'\\hookrightarrow ','{':'\\{','}':'\\}','/':'/',
    'σ':'\\sigma ','φ':'\\varphi ','≅':'\\cong ','→':'\\to ','↦':'\\mapsto ','·':'\\cdot '};
  function math(text){
    const convert=str=>str.split(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+|[₀₁₂₃₄₅₆₇₈₉]+)/).map(part=>{
      if(/^[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(part))return '^{'+part.normalize('NFKC')+'}';
      if(/^[₀₁₂₃₄₅₆₇₈₉]/.test(part))return '_{'+part.normalize('NFKC')+'}';
      return Array.from(part,c=>symbols[c]??(/[a-zA-Z0-9(),. +\-=[\]|:]/.test(c)?c:'')).join('');
    }).join('')
      .replace(/Heis|AGL|Dic|GL|SL|SD|SA|DQ|Fr|UT/g,t=>'\\mathrm{'+t+'}');
    if(['Re','Im'].includes(text.textContent))return '$\\mathrm{'+text.textContent+'}$';
    if(text.textContent.startsWith('mod '))return '$\\mathrm{mod}\\,'+text.textContent.slice(4)+'$';
    if(text.closest('.axis'))return '\\sffamily '+convert(text.textContent);
    const body=Array.from(text.childNodes,n=>{
      const value=convert(n.textContent);
      if(n.nodeType===1&&n.hasAttribute('font-size')&&n.hasAttribute('dy')&&value)
        return (parseFloat(n.getAttribute('dy'))<0?'^':'_')+'{'+value+'}';
      return value;
    }).join('');
    return body?'$'+body+'$':'';
  }
  const fmt=v=>String(Math.round(v*1000)/1000);
  function curve(el,pt){
    const data=el.getAttribute('d')||'';
    const tokens=data.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:e[+-]?\d+)?/gi)||[];
    let i=0,cmd='',path='',last;
    const pair=()=>[+tokens[i++],+tokens[i++]];
    const ctrl=(a,b)=>a.map((v,j)=>(v+2*b[j])/3);
    while(i<tokens.length){
      if(/^[a-z]$/i.test(tokens[i]))cmd=tokens[i++];
      if(cmd==='Z'||cmd==='z'){path+=' -- cycle';cmd='';continue}
      if(cmd==='h'||cmd==='v'||cmd==='H'||cmd==='V'){
        const j=cmd.toLowerCase()==='h'?0:1;
        last[j]=(cmd===cmd.toLowerCase()?last[j]:0)+Number(tokens[i++]);
        path+=' -- '+pt(...last);
      }else if(cmd==='M'||cmd==='L'){
        last=pair();path+=(cmd==='M'?' ':' -- ')+pt(...last);cmd='L';
      }else if(cmd==='Q'||cmd==='C'){
        const a=pair(),b=pair(),end=cmd==='Q'?b:pair();
        const [u,v]=cmd==='Q'?[ctrl(last,a),ctrl(end,a)]:[a,b];
        path+=' .. controls '+pt(...u)+' and '+pt(...v)+' .. '+pt(...end);
        last=end;
      }else{
        // Circular rims and exceptional source paths use the browser's
        // arc-length parameterization instead of a second SVG parser.
        const len=el.getTotalLength(),steps=Math.max(8,Math.ceil(len/8));
        return Array.from({length:steps+1},(_,j)=>{
          const q=el.getPointAtLength(j*len/steps);
          return pt(q.x,q.y);
        }).join(' -- ');
      }
    }
    return path;
  }
  function source(svg){
    const box=svg.viewBox.baseVal,k=390/Math.max(box.width,box.height);
    const dim=v=>fmt(k*v)+'pt';
    const palette=new Map(),widths=new Map(),scales=new Set(),body=[];
    // TeX control words contain letters only. Keep distinct stroke weights
    // (e.g. highlighted nodes) without duplicating a definition for every path.
    function lineWidth(el,stroke,value){
      const role=stroke.replace(/\d+$/,'');
      const kind=el.closest('.map-arrow')?(el.hasAttribute('stroke-dasharray')?'split':'map'):
        el.matches('line[data-role]')?role.replace(/Edge$/,''):
        ({latEdge:'lat',intervalEdge:'interval',classRing:'class',classLine:'class',
          nodeRim:'rim',boxRim:'box',halo:'halo'})[role]||'edge';
      let name=kind+'Width';
      while(widths.has(name)&&widths.get(name)!==value)name+='Alt';
      widths.set(name,value);
      return '\\'+name;
    }
    function colorName(el,paint){
      if(el.localName==='text')return 'labelText';
      if(el.localName==='path')return 'edgeColor';
      return paint==='fill'?'nodeFill':'nodeRim';
    }
    function color(value,el,paint){
      if(!value||value==='none'||value==='transparent'||/^rgba\(.*?, 0\)$/.test(value))return 'none';
      const channels=value.match(/[\d.]+/g);
      const rgb=channels.slice(0,3).map(n=>Math.round(n*(value.startsWith('color(srgb')?255:1))).join(',');
      const base=colorName(el,paint,rgb);
      let id=base;
      for(let i=2;palette.has(id)&&palette.get(id)!==rgb;i++)id=base+i;
      palette.set(id,rgb);
      return id;
    }
    function visit(el,m,opacity){
      if(el.matches('title,defs,.travel-copy'))return;
      const css=getComputedStyle(el);
      if(css.display==='none'||css.visibility==='hidden')return;
      opacity*=Number(css.opacity);
      if(opacity===0)return;
      const transforms=el.transform?.baseVal;
      for(let j=0;j<(transforms?.numberOfItems||0);j++)m=m.multiply(transforms.getItem(j).matrix);
      if(el.localName==='g'){
        for(const child of el.children)visit(child,m,opacity);
        return;
      }
      const xScale=Math.hypot(m.a,m.b),yScale=Math.hypot(m.c,m.d);
      const val=name=>Number(el.getAttribute(name)||0);
      const pt=(x,y)=>'('+fmt((m.a*x+m.c*y+m.e-box.x)*k)+','+fmt((m.b*x+m.d*y+m.f-box.y)*k)+')';
      const fill=el.localName==='line'?'none':color(css.fill,el,'fill'),stroke=el.localName==='text'?'none':color(css.stroke,el,'stroke');
      if(el.localName==='text'){
        const size=parseFloat(css.fontSize);
        const width=el.hasAttribute('textLength')?el.getAttribute('textLength'):0;
        const fit=width?Math.min(1,width/Math.max(1,el.getComputedTextLength())):1;
        const scale=el.closest('.axis')?'axisScale':'labelScale';
        scales.add(scale);
        const options=['scale=\\'+scale,'anchor=center','inner sep=0pt','text='+fill,'xscale='+fmt(fit*xScale*size*k/10),'yscale='+fmt(yScale*size*k/10)];
        if(opacity<1)options.push('opacity='+fmt(opacity));
        body.push('\\node['+options.join(',')+'] at '+pt(val('x'),val('y'))+' {'+math(el)+'};');
        return;
      }
      if(stroke==='none'&&fill==='none')return;
      const opts=['draw='+stroke,'fill='+fill];

      if(css.fillOpacity<1&&fill!=='none')opts.push('fill opacity='+css.fillOpacity);
      if(css.strokeOpacity<1&&stroke!=='none')opts.push('draw opacity='+css.strokeOpacity);
      if(opacity<1)opts.push('opacity='+fmt(opacity));
      if(stroke!=='none'){
        opts.push('line width='+lineWidth(el,stroke,dim(parseFloat(css.strokeWidth)*xScale)));
        if(css.strokeDasharray!=='none'&&!el.closest('.class-arrows')){
          const dash=css.strokeDasharray.split(/[, ]+/).map(parseFloat);
          opts.push('dash pattern=on '+dim(dash[0])+' off '+dim(dash[1]||dash[0]));
        }
      }
      let shape;
      switch(el.localName){
        case 'polygon':case 'polyline':
          shape=Array.from(el.points,q=>pt(q.x,q.y)).join(' -- ')+(el.localName==='polygon'?' -- cycle':'');break;
        case 'path':shape=curve(el,pt);break;
        case 'line':shape=pt(val('x1'),val('y1'))+' -- '+pt(val('x2'),val('y2'));break;
        case 'rect':
          if(val('rx'))opts.push('rounded corners='+dim(val('rx')));
          shape=pt(val('x'),val('y'))+' rectangle '+pt(val('x')+val('width'),val('y')+val('height'));break;
        case 'ellipse':case 'circle':
          shape=pt(val('cx'),val('cy'))+' ellipse [x radius='+dim((val('rx')||val('r'))*xScale)+',y radius='+dim((val('ry')||val('r'))*yScale)+']';break;
        default:return;
      }
      if(shape)body.push('\\path['+opts.join(',')+'] '+shape+';');
    }
    for(const child of svg.children)visit(child,new DOMMatrix(),1);
    return ['% Visual Algebra',
      '% Compile this file directly, or copy the tikzpicture into a document with tikz and amssymb.',
      '\\documentclass[tikz,border=4pt]{standalone}','\\usepackage{amssymb}','\\begin{document}',
      '\\begin{tikzpicture}[x=1pt,y=-1pt,line join=round,line cap=round,font=\\normalsize]',
      '% Colors',
      ...Array.from(palette,([id,rgb])=>'\\definecolor{'+id+'}{RGB}{'+rgb+'}'),
      '% Line widths and label sizes (1 = original size)',
      ...Array.from(widths,([key,value])=>'\\def\\'+key+'{'+value+'}'),
      ...Array.from(scales,key=>'\\def\\'+key+'{1}'),
      '% Diagram',
      ...body,'\\end{tikzpicture}','\\end{document}',''].join('\n');
  }
  function save(file,name){
    const url=URL.createObjectURL(new Blob([file],{type:'application/x-tex'}));
    const link=document.createElement('a');
    link.download=name+'.tex';link.href=url;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  return {source,save};
})();

function packageSource(source){
  const colors={'255,0,0':'eRed','0,0,255':'eBlue','60,170,19':'eGreen','234,116,0':'eOrange','210,135,255':'ePurple','227,44,50':'eRed','212,45,57':'eRed','19,121,223':'eBlue','34,170,86':'eGreen','173,89,210':'ePurple','237,146,13':'eOrange','255,255,255':'white'};
  const cells={ffeca1:'tYellow',ff9896:'tRed',ffc380:'tOrange','93c4fa':'tBlue','98dfac':'tGreen',d4aff7:'tPurple'};
  return source.replace('% Compile this file directly, or copy the tikzpicture into a document with tikz and amssymb.','% Requires visualalgebra.sty v0.2')
    .replace('\\usepackage{amssymb}\n','')
    .replace('\\begin{document}','\\usepackage{visualalgebra}\n\\begin{document}')
    .replace(/\\definecolor\{(\w+)\}\{(RGB|HTML)\}\{([\d,a-f]+)\}/g,(line,id,kind,value)=>{
      const color=(kind==='RGB'?colors:cells)[value];
      return color?'\\colorlet{'+id+'}{'+color+'}':line;
    })
    .replaceAll('\\langle ','\\<').replaceAll('\\rangle ','\\>');
}
let tikzFormat='generic';
function viewTikZ(source,name){
  const box=document.createElement('dialog');
  box.id='tikz-view';
  box.setAttribute('aria-labelledby','tikz-title');
  box.innerHTML='<div class="dialog-head row"><h2 id="tikz-title">TikZ code</h2><button class="push choose" aria-label="Close">×</button></div>'+
    '<div class="inside"><label>Format <select aria-label="TikZ format"><option value="generic">Generic TikZ</option><option value="va">visualalgebra.sty</option></select></label><p class="requirements"></p>'+
    '<textarea aria-label="TikZ code" readonly wrap="off" spellcheck="false"></textarea>'+
    '<div class="row"><button class="primary">Copy TikZ</button><button class="outlink">Download standalone .tex</button><a hidden href="'+styURL+'" download="visualalgebra.sty">Download visualalgebra.sty</a><span role="status"></span></div></div>';
  const area=box.querySelector('textarea'),status=box.querySelector('[role=status]');
  const format=box.querySelector('select');
  format.value=tikzFormat;
  let file;
  function updateCode(){
    tikzFormat=format.value;
    const va=tikzFormat==='va';
    file=va?packageSource(source):source;
    box.querySelector('a[download]').hidden=!va;
    box.querySelector('.requirements').textContent=va?
      'Place visualalgebra.sty beside your document and load it with \\usepackage{visualalgebra}.':
      'Add \\usepackage{tikz,amssymb} to your document preamble.';
    status.textContent='';
    area.value=file.slice(file.indexOf('\\begin{tikzpicture}'),file.lastIndexOf('\\end{document}')).trim();
    area.select();
    area.scrollTop=area.scrollLeft=0;
  }
  format.onchange=updateCode;
  box.querySelector('.choose').onclick=()=>box.close();
  box.onclick=e=>{if(e.target===box)box.close()};
  box.onclose=()=>box.remove();
  box.querySelector('.outlink').onclick=()=>DiagramTeX.save(file,name+(format.value==='va'?'-visualalgebra':''));
  box.querySelector('.primary').onclick=async()=>{
    area.focus();area.select();
    try{
      await navigator.clipboard.writeText(area.value);
      status.textContent='Copied!';
    }catch{
      status.textContent=document.execCommand('copy')?'Copied!':'Code selected. Use your device’s Copy command.';
    }
  };
  (document.fullscreenElement||document.body).append(box);
  box.addEventListener('keydown',e=>e.stopPropagation());
  box.addEventListener('click',e=>e.stopPropagation());
  box.showModal();
  updateCode();
}

