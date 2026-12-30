'use strict';
// Use the same fixed content as the example chooser.
const exampleNote=document.getElementById('va-example');
function showExample(title,description){
  exampleNote.hidden=!title;
  exampleNote.firstElementChild.innerHTML=title?'<strong>'+title+'</strong> '+description:'';
}
exampleNote.querySelector('button').addEventListener('click',event=>{
  event.stopPropagation();
  showExample();
});
const M=Algebra,D=Draw,$=id=>document.getElementById(id);
const icons={
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 explore:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16 8l-2.5 5.5L8 16l2.5-5.5Z',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2 M12 17h.01',
 link:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2 M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
 export:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 swap:'M3 7h18l-4-4M21 17H3l4 4',edit:'M14 5 19 10M3 21l5-1L21 7 17 3 4 16Z',
 check:'m5 12 4 4L20 5',next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',
 play:'M6 4 20 12 6 20Z',pause:'M6 4h4v16H6ZM14 4h4v16h-4Z',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M5 5l14 14M19 5 5 19',
 reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',fit:'M3 3l6 6m0-6v6H3m18-6-6 6m0-6v6h6M3 21l6-6m-6 0h6v6m12 0-6-6m6 0h-6v6',
 settings:'M4 6h7m4 0h5M4 12h2m4 0h10M4 18h9m4 0h3M11 4v4h4V4ZM6 10v4h4v-4ZM13 16v4h4v-4Z',
 compare:'M3 4h7v16H3ZM14 4h7v16h-7Z',lattice:'M12 3 3 12l9 9 9-9ZM12 3v18M9.5 12h5',
 book:'M12 6C8 3 5 4 2 4v15c3 0 6-1 10 2 4-3 7-2 10-2V4c-3 0-6-1-10 2v15',
 eye:'M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 arrow:'M4 12h16M14 6l6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',
 path:'M4 20 9 7 16 16 21 3M2 18h4v4H2ZM19 1h4v4h-4Z',more:'M5 9l7 7 7-7'
};
const icon=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const btn=(act,label,cls='',attrs='')=>`<button data-do="${act}" class="${cls}" ${attrs}>${label}</button>`;
const ib=(act,k,label,cls='')=>btn(act,icon(k),'icon '+cls,`title="${label}" aria-label="${label}"`);
// Match Small Groups' math italic variables, upright operators and paired scripts.
function typeset(str){
  return String(str).split(/(<[^>]+>|&[a-z]+;)/g).map(part=>/^[<&]/.test(part)?part:
    part.replace(/[₀-₉]+[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,t=>{
      const [lo,hi]=t.match(/[₀-₉]+|[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g);
      return '<span class="scripts"><sub>'+lo.normalize('NFKC')+'</sub><sup>'+hi.normalize('NFKC')+'</sup></span>';
    }).replace(/<[^>]+>|[₀-₉]+|[⁰¹²³⁴⁵⁶⁷⁸⁹]+|[A-Za-z]+|[α-ω]/g,t=>{
      if(/^[₀-₉]/.test(t))return '<sub>'+t.normalize('NFKC')+'</sub>';
      if(/^[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(t))return '<sup>'+t.normalize('NFKC')+'</sup>';
      return /^[A-Za-zα-ω]+$/.test(t)&&! /^(Aut|Hol|im|Id|mod|AGL|Dic|SD|SA|DQ|GL|SL|Heis|Fr|UT|Trial|graph|order)$/.test(t)?'<i>'+t+'</i>':t;
    })).join('');
}
const math=(str,cls='')=>`<span class="math ${cls}">${typeset(str)}</span>`;
const options=(items,sel)=>items.map(([val,name])=>`<option value="${val}" ${val==sel?'selected':''}>${name}</option>`).join('');
const tabs=(act,arr,sel)=>`<div class="tabs">${arr.map((x,i)=>btn(act+'-'+i,x,'',`aria-pressed="${i===sel}"`)).join('')}</div>`;
const check=(id,label,v)=>`<label class="switch"><input type="checkbox" data-check="${id}" ${v?'checked':''}>${label}</label>`;
const route=(id,k,label)=>btn(id,icon(k)+label+icon('next'),'flat');
const title=['Groups','Automorphisms','Labeling map','Inflation','Product'];
const stages=['Start','Label','Inflate','Insert','Rewire','Connect','Pop'];
const headings=['Start with B','Assign the labels','Inflate the vertices','Insert copies of A','Rewire each copy','Connect matching vertices','Pop the balloons'];
const layouts=['Popped','Rewire A','Rewire B','Rings'];
const views=()=>C.A.cyclic&&C.A.n>=3&&C.B.n<=6&&C.B.n>1?layouts:layouts.slice(0,3);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let C,S,anim=0,timeout=0,playing=false,token=0,liveScene,drag,toastId,autoTimer=0;
const book=M.examples;
const pairs=book.flatMap(([a,b])=>[[a,b],[b,a]]);
const names=Array.from(new Set(pairs.map(p=>p[0]))).sort((a,b)=>a[0].localeCompare(b[0])||+a.slice(1)-b.slice(1));
function init(a='C5',b='C4',k=a==='C5'&&b==='C4'?2:null,stage=3,context=null){
  showExample();
  stop();deflating=false;
  C=context||M.context(a,b);
  const {A,B,H}=C;
  S={a,b,stage,rtl:S?.rtl||false,idx:0,ag:A.gens,bg:B.gens,u:stage===4?6:4,layout:0,speed:1,manual:false,
    linked:[],popped:[],labels:true,pairs:C.hol,showA:true,showB:true,highlight:false,bubbles:false,
    auto:0,operand:H.gens[0]??0,relabel:false,focusB:B.gens[0]??0,testing:false,reveal:false,colorOrders:false,
    zoom:1,pan:[0,0],moves:{},selected:null,hover:null,trail:[],word:[],walk:false};
  choose(M.preferred(C,k));
}
function choose(idx,trial){
  const {A,B,H,maps}=C;
  const {f,error}=trial||{f:maps[idx]};
  Object.assign(S,{idx,f,error,imageFocus:null,reveal:false,linked:[],popped:[],hover:null,trail:[],word:[],selected:null,subset:null,moves:{},auto:f[B.gens[0]??0],walk:false,colorOrders:false});
  if(S.manual&&S.stage===3&&S.u>=5)S.u=4;
  C.view=M.reading(C,f,S.rtl);C.G=C.view.G;
  C.gens=[...S.ag,...S.bg.map(x=>x*A.n)];
  if(!C.fixed)C.positions=C.sourceSites?.[idx];
  C.lattice=null;C.picked=null;C.compare=null;C.cmpReveal=false;
}
const glyph=(f=S.f)=>C.A.cyclic&&C.B.cyclic&&!C.hol?C.H.maps[f[1]][1]:'θ';
const factorName=s=>/[×⋊]/.test(s)?'('+s+')':s;
const direct=f=>f.every(i=>i===0);
const formula=(f=S.f)=>`<span class="formula"><span class="red">${typeset(factorName(C.A.name))}</span> ${direct(f)?'×':'⋊<sub class="purple">'+glyph(f)+'</sub>'} <span class="blue">${typeset(factorName(C.B.name))}</span></span>`;
const genNames=(g,gens)=>gens.map(i=>g.labels[i]).join(', ');
function mapName(f) {
  const {B,H}=C;
  return B.gens.map(i=>B.labels[i]+' ↦ '+H.labels[f[i]]).join(', ')||'1 ↦ Id';
}
function vname(i){
  const {A,B,G}=C;
  const x=A.labels[G.left(i)],y=B.labels[G.right(i)];
  if(S.pairs)return '('+A.labels[G.left(C.view.normal(i))]+', '+y+')';
  return S.rtl?M.join(y,x):M.join(x,y);
}
const mini=(map,full=false)=>D.svg(D.mini(C.view.A,map,S.ag,'a',100,full,full&&S.relabel),100,100,full?'staticGraph':'mini','Rewiring of '+C.A.name);
function announce(msg){
  clearTimeout(toastId);$('toast').textContent=msg;$('toast').hidden=false;
  toastId=setTimeout(()=>$('toast').hidden=true,2600);
}
function modal(name,body,wide=false){
  stop(); $('dialogTitle').textContent=name;$('dialogBody').innerHTML=body;
  $('dialog').classList.toggle('wide',wide);
  if(!$('dialog').open)$('dialog').showModal();
}
function closeModal(){if($('dialog').open)$('dialog').close()}
function invalidMessage(){
  const {H,B}=C,e=S.error;
  if(!e)return '';
  const path=(S.rtl?e.path.slice().reverse():e.path).map(i=>B.labels[i]).join(' · ');
  return `<strong>Invalid labeling — graph experiment only.</strong> The path ${path} returns to ${B.labels[e.y]}, but gives ${H.labels[e.actual]} instead of ${H.labels[S.f[e.y]]}. No semidirect product is defined.${S.a==='C5'&&S.b==='C2'?' Ignoring arrowheads gives the Petersen graph.':''}`;
}
function imageGraph(){
  const {H,B,limited}=C;
  const h=S.imageFocus;
  const preimage=B.el.filter(j=>S.f[j]===h);
  const info=h==null?'Select a vertex to find its balloons.':preimage.length?
    math(preimage.map(j=>B.labels[j]).join(', ')+' ↦ '+H.labels[h]):math(H.labels[h])+' labels no balloons.';
  return `<div class="row">${math(limited?'im θ':H.name+' ≅ '+H.type)}${btn('imageTex','View TeX','view-tikz')}</div>
    <p class="image-key">Image of θ · ${new Set(S.f).size} of ${H.n} vertices</p>
    ${D.autoGraph(C,{...S,highlight:true},'H',h,1,true)}
    <div class="image-info" aria-live="polite">${info}${h!=null?btn('imageClear','Clear','link'):''}</div>`;
}
function selectImage(h){
  S.imageFocus=S.imageFocus===h?null:h;
  $('imageBox').innerHTML=imageGraph();draw();
  if(h!=null)$('imageBox').querySelector('[data-image="'+h+'"]').focus({preventScroll:true});
}
function render(){
  if(atHome){home();return}
  $('app').dataset.page=page;
  toolbar();
  document.title=(pageNames[page]||title[S.stage])+' · Semidirect products';
  const headTool=btn('tex','View TeX','view-tikz','aria-haspopup="dialog"')+ib('download-svg','export','Save diagram as SVG','flat')+ib('copy','link','Copy link to this view','flat')+ib('expand',$('work').classList.contains('expanded')?'fit':'expand','Toggle full screen','flat');
  renderLower();
  if(page!=='explore')return section();
  const {A,B,H,G,maps,hol}=C;
  $('nav').innerHTML=title.map((x,i)=>btn('stage-'+i,`<span>${i+1}</span><span>${x}</span>`,i<S.stage?'done':'',i===S.stage?'aria-current="step"':'')).join('<i></i>');
  const bNames=[...new Set(pairs.filter(([a,b])=>a===S.a).map(x=>x[1]))];
  const genControl=btn('generators',`Generators <span class="math"><i class="red">${genNames(A,S.ag)}</i> &nbsp; <i class="blue">${genNames(B,S.bg)||'1'}</i></span>`+icon('edit'),'genrow');
  const factor=C.fixed?`<section class="stack"><h2>Factors</h2>${math('A = '+A.name,'red')}${math('B = '+B.name,'blue')}${genControl}${btn('catalog',icon('book')+'Browse decompositions','link')}</section>`:`<section><div class="row"><h2>Factors</h2>${btn('examples',icon('book')+'Examples','link')}</div>
    <div class="factor"><label><b class="red">A</b>${math(A.name)}<select id="A" aria-label="Group A">${options(names.map(x=>[x,M.name(x)]),S.a)}</select></label>
    ${btn('swap',icon('swap'),'icon',`id="swap" title="Swap A and B" aria-label="Swap A and B" ${hol?'disabled':''}`)}
    <label><b class="blue">B</b>${math(B.name)}<select id="B" aria-label="Group B">${options([...bNames.map(x=>[x,M.name(x)]),['hol','Aut(A)']],S.b)}</select></label></div>
    ${genControl}</section>`;
  const valid=`<div class="card-map${C.fixed?' fixed':''}">${maps.map((f,i)=>btn('map-'+i,
    mini(H.maps[f[B.gens[0]??0]])+math(mapName(f))+(i===S.idx?'<span class="tick">'+icon('check')+'</span>':''),'map-btn '+(i===S.idx?'on':''),`aria-pressed="${i===S.idx}" title="${mapName(f)}"`)).join('')}</div>`;
  const trial=`<div class="stack">${B.gens.map((c,i)=>`<label>${math(B.labels[c],'blue')} ↦ <select data-trial="${i}" aria-label="Image of ${B.labels[c]}">${options(H.el.map(x=>[x,H.labels[x]+ ' · order '+H.ord[x]]),S.f[c])}</select></label>`).join('')}
    <div class="center" style="max-width:155px;margin:auto">${mini(H.maps[S.f[B.gens[0]??0]],true)}</div>
    <p>${S.error?'The labels disagree. You can still inspect this graph.':'This assignment respects every relation in B.'}</p></div>`;
  const mapsUI=`<section><div class="row"><h2>Labeling map</h2><span class="number">${C.fixed?'Catalog action':hol?'Identity map':maps.length+' valid'}</span></div>
    ${math('θ &thinsp;∶&thinsp; <span class="blue">'+B.name+'</span> → <span class="purple">'+H.name+'</span>')}
    ${hol?'<p>Each automorphism labels its own balloon.</p>':S.testing&&!C.fixed?trial:valid}
    ${C.fixed?'<p>Conjugation by B determines this map.'+(C.limited?' The diagram shows the image of θ inside Aut(A).':'')+'</p>':hol?btn('ordinary','Leave holomorph','link'):btn('try',S.testing?'Choose a valid map':'Try any labeling', 'link')}
    </section>`;
  const tools=`<section><div class="tool-list">${!S.error&&maps.length>1?route('compare','compare','Compare maps'):''}${!S.error&&(G.n<=64||C.fixed)?route('lattice','lattice','Subgroup lattice'):''}</div></section>`;
  const imageBox=S.stage>=3&&!S.error?`<section id="imageBox">${imageGraph()}</section>`:'';
  $('sidebar').innerHTML=factor+imageBox+mapsUI+tools;
  const detail=`<div class="summary">${S.error?math('Trial graph'):formula()}<small>${G.n} vertices</small></div>`;
  $('head').innerHTML=(S.stage<3?'<h2>'+['Choose the factors','Explore '+math(H.name),'Label the vertices of '+math(B.name)][S.stage]+'</h2>':detail)+
   `<div class="tools"><span id="motion"></span>${S.stage>=3?btn('display',icon('settings')+'Display','flat'):''}${S.stage===4&&!S.error?btn('reveal',icon('eye')+(S.reveal?'Hide group':'Reveal group')):''}${headTool}</div>`;
  $('warning').hidden=!S.error;$('warning').innerHTML=invalidMessage();
  $('foot').innerHTML=(C.fixed?btn('catalog','Return to catalog','link'):btn('hol','Construct holomorph','link'))+btn('reset','Reset example','link');
  $('bottom').innerHTML='';
  if(S.stage===0)groupsView();
  if(S.stage===1)autoView();
  if(S.stage===2)mapView();
  if(S.stage>=3){
    $('panel').innerHTML=`${S.stage===4?'<div class="row wrapline" style="padding:10px 16px">'+tabs('layout',views(),S.layout)+check('bubbles','Balloons',S.bubbles)+(S.reveal?math('≅ '+M.label(C,S.f),'purple'):'')+btn('stage-3','Inflation','link')+'</div>':''}<div class="canvas"><div id="drawing"></div><div class="graph-tools">${ib('minus','minus','Zoom out')+ib('fit','fit','Reset view and positions')+ib('plus','plus','Zoom in')}</div></div>`;
    draw();bottom();
  }
}
function groupsView(){
  const {A,B,G,H}=C;
  const factor=(g,gens,s)=>`<div class="pad center stack"><h2 class="${s==='a'?'red':'blue'}">${s.toUpperCase()} = ${g.name}</h2>
    ${D.svg(D.mini(s==='a'?C.view.A:C.view.B,g.el,gens,s,100,true),100,100,'staticGraph',g.name)}
    <p>${s==='a'?'Rewire this graph inside every balloon.':'Inflate these '+g.n+' vertices into balloons.'}</p></div>`;
  $('panel').innerHTML=`<div class="content"><p>Pick an example or change the factors. A stands for automorphism, B for balloon.</p><div class="twocol">${factor(A,S.ag,'a')}${factor(B,S.bg,'b')}</div>
    <div class="equation center">|A| · |B| = ${A.n} · ${B.n} = ${G.n}</div></div>`;
  $('bottom').innerHTML=`<div class="row wrapline">${btn('generators','Change generators')}${btn('stage-1','Explore '+H.name+icon('arrow'),'primary')}</div>`;
}
function autoView(){
  const {A,H}=C,h=S.auto;
  $('panel').innerHTML=`<div class="content"><div class="row wrapline">${math(C.limited?'im θ ≤ Aut('+A.name+') · '+H.type:H.name+' ≅ '+(A.cyclic&&H.type!=='U'+M.sub(A.n)?'U'+M.sub(A.n)+' ≅ ':'')+H.type,'purple')}${btn('table','Cayley table')}</div>
    <div class="autoview"><div class="center stack">${D.autoGraph(C,S,'H',h)}<p>Choose a vertex to inspect the rewiring.</p>
     <div class="line">${H.gens.map((g,i)=>math('→ '+H.labels[g]).replace('<span','<span style="color:'+D.colors.h[i]+'"')).join(' ')}</div></div>
    <div class="pad center stack">${tabs('mode',['Rewire edges','Relabel nodes'],+S.relabel)}
    <div id="preview" style="max-width:255px;width:100%;margin:auto">${mini(H.maps[h],true)}</div>
    ${math(H.labels[h]+' &nbsp; '+S.ag.map(i=>A.labels[i]+' ↦ '+A.labels[H.maps[h][i]]).join(', '),'purple')}
    <p>Order ${H.ord[h]} &nbsp; · &nbsp; ${H.maps[h].filter((v,i)=>v===i).length} fixed ${H.maps[h].filter((v,i)=>v===i).length===1?'vertex':'vertices'}</p></div></div>
    <div class="pad stack"><h3>Compose automorphisms</h3><div class="inline">
    ${math(H.labels[h]+' ∘ ')}<select id="operand" aria-label="Second automorphism">${options(H.el.map(i=>[i,H.labels[i]]),S.operand)}</select>
    ${math('= '+H.labels[H.mul(h,S.operand)],'purple')}${btn('compose','Apply','primary')}${btn('repeat',autoTimer?'Stop':'Repeat')}${btn('identity','Identity','flat')}</div>
    <p>Apply the right-hand map first. Repeat continues until the starting rewiring returns.</p></div></div>`;
  $('bottom').innerHTML=`<div class="row wrapline">${(C.fixed?btn('catalog','Return to catalog','link'):btn('hol','Construct holomorph','link'))}${btn('stage-2','Choose a labeling map'+icon('arrow'),'primary')}</div>`;
}
function mapView(progress=1){
  const {A,B,H,hol}=C;
  const j=S.focusB,f=S.f,b=B.gens[0]??0;
  const info=`<div class="twocol"><div class="center">${math(B.name,'blue')}${D.autoGraph(C,S,'B',j,progress)}</div><div class="center">${math(H.name,'purple')}${D.autoGraph(C,S,'H',f[j])}</div></div>`;
  const rule=A.cyclic&&B.cyclic&&!hol?`${glyph()}${M.sup(B.n)} ≡ ${Number(BigInt(glyph())**BigInt(B.n)%BigInt(A.n))} (mod ${A.n})`:`θ(xy) = θ(x) ∘ θ(y)`;
  $('panel').innerHTML=`<div class="content"><p>${C.fixed?'Select a blue vertex to inspect its image under conjugation.':hol?'Each vertex carries its own rewiring.':'Choose the image of a generator on the right. Select a blue vertex to inspect its forced label.'}</p>${info}
    <div class="row wrapline"><div class="equation">${math('θ('+B.labels[j]+') = '+H.labels[f[j]])}</div>${math(rule)}${btn('propagate',icon('play')+'Trace labels')}</div>
    ${S.error?'':`<div class="pad stack">${check('highlight','Highlight kernel and image',S.highlight)}${'<p>Kernel &nbsp; '+math(B.el.filter(x=>!f[x]).map(x=>B.labels[x]).join(', '))+'<br>Image &nbsp; '+math([...new Set(f)].map(i=>H.labels[i]).join(', '))+'</p>'}</div>`}</div>`;
  $('bottom').innerHTML=`<div class="row wrapline">${btn('table','Cayley table')}${btn('inflateStart',(S.error?'Inspect trial graph':'Begin inflation')+icon('arrow'),'primary')}</div>`;
}
function draw(layouts,actionChange){
  if(!$('drawing'))return;
  const narrow=$('drawing').clientWidth<555&&C.B.n<=4;
  liveScene=D.scene(C,S,S.u,layouts,narrow?630:840,narrow?525:490,actionChange);
  const {body,w,h}=liveScene;
  const view=[(w-w/S.zoom)/2-S.pan[0],(h-h/S.zoom)/2-S.pan[1],w/S.zoom,h/S.zoom];
  $('drawing').innerHTML=D.svg(body,w,h,'graph','Inflation of '+C.B.name+' by '+C.A.name).replace('0 0 '+w+' '+h,view.join(' '));
}
function stepDuration(i){
  return i===4?1500*Math.max(1,D.edges(C.B,S.bg).length):1050;
}
function captionStep(u){return u>4&&u<5?5:Math.round(u)}
function bottom(){
  if(S.stage===4)return productBar();
  const {A,B,G}=C,k=captionStep(S.u);
  const notes=[
    'Each blue vertex will contain a copy of '+math(A.name)+'.',
    'The choice '+math(mapName(S.f))+' determines the remaining labels.',
    'The blue edges still connect entire balloons.',
    'Insert identical copies of '+math(A.name)+'. Choose a labeling map to see Rewire.',
    S.rtl?'For left multiplication, each balloon '+math('b')+' uses the inverse rewiring '+math('θ(b)⁻¹')+'.':'The purple label tells how to rewire the red edges in each balloon.',
    'Split each blue edge into '+A.n+' edges between vertices with the same A-coordinate.',
    'The '+G.n+' vertices now carry their full labels. Select Product to rearrange the graph.'
  ];
  $('bottom').innerHTML=`<div class="row wrapline"><div id="caption" aria-live="polite"><span class="step">${k+1} / 7</span><h2>${headings[k]}</h2></div>
    ${tabs('manual',['Automatic','Hands-on'],+S.manual)}</div>
    <div id="note">${notes[k]}</div><div id="hands"></div>
    <div class="playback">${ib('restart','reset','Restart inflation','flat')}${ib('prev','prev','Previous step','flat')}${btn('play',icon(playing?'pause':'play')+'<span>'+(playing?'Pause':'Animate')+'</span>','primary',`id="play" aria-label="${playing?'Pause':'Play'}"`)}${ib('next','next','Next step','flat')}
    <div class="time"><i class="fill" style="width:${S.u/6*100}%"></i><input type="range" min="0" max="6" step=".01" value="${S.u}" id="progress" aria-label="Inflation progress">
    ${stages.map((x,i)=>btn('step-'+i,'<span>'+x+'</span>',i===k?'now':i<k?'passed':'')).join('')}</div>
    <select id="speed" aria-label="Playback speed">${options([.5,1,1.5,2].map(x=>[x,x+'×']),S.speed)}</select></div>`;
  if(!S.manual)AnimationExport.bind($('caption').parentElement,inflationClip);
  function inflationClip(){
    const reverse=deflating;
    stop();bottom();
    const original=S,scene=liveScene;
    S={...S,manual:false,linked:[],popped:[],hover:null};
    const times=M.seq(6).map(stepDuration);
    if(reverse)times.reverse();
    const total=times.reduce((sum,ms)=>sum+ms,5*640);
    return {caption:(reverse?'Deflate ':'Inflate ')+formula(),name:(reverse?'Deflate':'Inflate')+' · '+factorName(C.A.name)+(direct(S.f)?' × ':' ⋊ ')+factorName(C.B.name),duration:total/S.speed,
      frame(t){
        let elapsed=t*total,i=0;
        while(i<5&&elapsed>=times[i]+640){elapsed-=times[i]+640;i++}
        const step=i+Math.min(1,elapsed/times[i]);
        S.u=reverse?6-step:step;draw();
        return AnimationExport.snapshot($('drawing').children);
      },
      restore(){S=original;liveScene=scene;draw();bottom()}};
  }
  if(S.manual&&k>=4&&k<=5){
    const link=k===4;
    $('note').textContent=link?'Select a vertex to connect its matching copies, or choose a label below.':'Select a balloon to pop it, or choose a label below.';
    $('hands').innerHTML=(link?A:B).labels.map((x,i)=>btn((link?'join-':'pop-')+i,math(x),(link?S.linked:S.popped).includes(i)?'on':'')).join('')+btn(link?'joinAll':'popAll',link?'Connect all':'Pop all','primary');
  }
  if(!S.error&&k===4)$('hands').insertAdjacentHTML('beforeend',math('θ(xy) = θ(x) ∘ θ(y)'));
  if(k===6)$('hands').innerHTML=btn('deflate','Deflate')+btn('stage-4','Explore product'+icon('arrow'),'primary')+(!S.error?math('G / '+A.name+' ≅ '+B.name):'');
}

function productBar(){
  const {G,gens}=C;
  const v=S.selected??0;
  const genButtons=gens.map((x,i)=>btn('walk-'+x,math(vname(x)),'','style="color:'+(i<S.ag.length?D.colors.a[i]:D.colors.b[i-S.ag.length])+'"')).join('');
  const path=S.trail.map(vname).join(' → ');
  const word=(S.rtl?S.word.slice().reverse():S.word).map(vname).join(' · ');
  const info=S.error?'<p>Click any vertex, then follow the colored edges. Group operations are unavailable.</p>':`<div class="inline">${math(vname(v))}<span class="chip">Order ${G.ord[v]}</span>${btn('iterate','Iterate')}${btn('orders','Element orders')}${btn('relations','Relations')}${btn('multiply','Multiply')}</div>`;
  $('bottom').innerHTML=`<div class="stack">${info}<div class="inline"><strong>Walk</strong>${genButtons}${btn('undo','Undo','flat')}${btn('clear','Reset','flat')}${btn('deflate','Deflate','link')}</div>
    ${S.trail.length>1?'<div class="equation" id="trail">'+path+'<br><small>Word &nbsp; '+word+'</small></div>':'<p>Choose a vertex to start a walk. Drag vertices to adjust the drawing.</p>'}
    ${!S.error?math('(a₁, b₁) ∗ (a₂, b₂) = (a₁ θ(b₁)(a₂), b₁ b₂)'):''}
    ${S.colorOrders?'<div class="inline">'+orderCounts(G)+'</div>':''}</div>`;
}
function orderCounts(g){
  return [...new Set(g.ord)].sort((a,b)=>a-b).map(o=>`<span class="chip" style="background:${D.orderColor(o)}">Order ${o} · ${g.ord.filter(x=>x===o).length}</span>`).join('');
}
function walk(x){
  const v=S.selected??0;
  if(!S.trail.length)S.trail=[v];
  S.selected=C.G.mul(v,x);S.trail.push(S.selected);S.word.push(x);
  draw();productBar();
}
function select(v){
  S.selected=v;S.trail=[v];S.word=[];draw();if(S.stage===4)productBar();
}
function trace(path,start=0){
  closeModal();stop();select(start);
  const step=()=>{if(path.length){walk(path.shift());timeout=setTimeout(step,520/S.speed)}};
  timeout=setTimeout(step,300);
  if(path.length)AnimationExport.watch($('motion'),'Trace product',()=>AnimationExport.snapshot(document.querySelectorAll('#drawing > svg')),400+520*path.length/S.speed);
}
function table(){
  const {H}=C;
  const th=i=>'<th>'+math(H.labels[i])+'</th>';
  $('extraBody').innerHTML=`<div class="content"><h3>${math(H.name)}</h3><p>Select an entry to compose its row with its column. Apply the column first.</p>
    <div class="tablebox"><table><thead><tr><th>∘</th>${H.el.map(th).join('')}</tr></thead><tbody>
    ${H.el.map(i=>'<tr>'+th(i)+H.el.map(j=>`<td data-cell="${i},${j}" class="${i===S.auto&&j===S.operand?'hit':H.mul(i,j)===S.auto?'marked':''}" tabindex="0">${math(H.labels[H.mul(i,j)])}</td>`).join('')+'</tr>').join('')}</tbody></table></div>
    <div id="cellValue" class="equation">${math(H.labels[S.auto]+' ∘ '+H.labels[S.operand]+' = '+H.labels[H.mul(S.auto,S.operand)])}</div></div>`;
}
function showGenerators(){
  const field=(g,id,gens)=>{
    const all=M.generatingSets(g);
    return `<div class="stack"><h3>${g.name}</h3><select aria-label="Generators of ${g.name}" id="${id}">${options(all.map(s=>[s.join(),genNames(g,s)||'Identity']),gens.join())}</select></div>`;
  };
  modal('Change generating sets',`<p>Choose the edges to draw. The labeling map stays fixed, with its values given on the original generators.</p>
    ${field(C.A,'ag',S.ag)}${field(C.B,'bg',S.bg)}
    <p>Generators of order two use an undirected edge. Multiple generators use different colors.</p>
    ${btn('saveGens','Apply generating sets','primary')}`);
}
const exampleLabels=['Doubling','Inversion','Only the trivial map','Inversion · why not doubling?','a ↦ a²','a ↦ a³','a ↦ a⁴','Rotation and reflection','Inversion','Tripling','Inversion','Cycle three elements','Cycle i, j, k','Two generators of B','Conjugation','Direct product','Conjugation by r','Conjugation by i','a ↦ a','a ↦ a⁵','a ↦ a⁷'];
const examplesByAction=book.map(([a,b,k],i)=>{
  const c=M.context(a,b),f=c.maps[M.preferred(c,k)];
  const factors=c.A.name+(direct(f)?' × ':' ⋊ ')+c.B.name;
  const result=M.label(c,f).split(' ≅ ').at(-1);
  return {i,k,factors,result,octet:a==='C8'&&b==='C2'};
});
function exampleDirectory(){
  const card=({i,result,factors})=>btn('example-'+i,
    '<strong>'+math(result)+'</strong><span>'+(result===factors?'':math(factors)+ ' · ')+(exampleLabels[i].startsWith('a ↦')?math(exampleLabels[i]):exampleLabels[i])+'</span>'+icon('next'),'example');
  const four=examplesByAction.filter(e=>e.octet).sort((a,b)=>a.k-b.k);
  return `<div class="row wrapline family-heading"><h3>Four actions of C₂ on C₈</h3>${btn('compareEight',icon('compare')+'Compare all four')}</div>
    <div class="directory-grid family-eight">${four.map(card).join('')}</div>
    <h3 class="family-heading">More examples</h3>
    <div class="directory-grid">${examplesByAction.filter(e=>!e.octet).map(card).join('')}</div>`;
}
function examples(){
  $('panel').innerHTML=`<div class="content directory"><p>Choose a group to open its construction at Rewire. Select Start to replay it.</p>${exampleDirectory()}</div>`;
}
function display(){
  modal('Graph display',`${check('labels','Vertex labels',S.labels)}${check('pairs','Ordered pairs for global labels',S.pairs)}
    ${check('showA','A-edges · '+genNames(C.A,S.ag),S.showA)}
    ${check('showB','B-edges · '+genNames(C.B,S.bg),S.showB)}
    ${check('bubbles','Gray balloons around cosets',S.bubbles)}
    <label>Vertex names <select id="global"><option value="auto">Follow the animation</option><option value="local" ${S.global===false?'selected':''}>Local</option><option value="global" ${S.global===true?'selected':''}>Global</option></select></label>
    ${!S.error?check('colorOrders','Color by element order',S.colorOrders):''}
    <p>Drag empty space to pan. Drag a vertex to move it. Reset view restores the default positions.</p>
    ${btn('close','Done','primary')}`);
}
function compare(){
  const {maps,A,B,H,G}=C;
  $('extraBody').innerHTML=`<div class="content"><div class="row wrapline"><p>Compare the same layout and step across actions.</p>${check('differences','Only changed edges',C.diff)}</div>
    <div class="inline"><select id="compareLayout" aria-label="Comparison layout">${options(views().map((s,i)=>[i,s]),C.cmpLayout??S.layout)}</select>
    <label>Step <input type="range" min="0" max="6" value="${C.cmpStep??6}" id="compareStep"></label><span id="compareStage"></span>
    ${btn('cmpPair','Two maps')}${btn('cmpAll','All maps')}${check('cmpBubbles','Balloons',C.cmpBubbles)}${btn('cmpReveal','Reveal groups')}</div>
    <div id="comparisons" class="compare"></div></div>`;
  if(!C.compare&&S.a==='C8'&&S.b==='C2'){C.compare=M.seq(maps.length);C.cmpReveal=true}
  C.compare??=[Math.max(0,S.idx),(S.idx+1)%maps.length];drawCompare();
}
function drawCompare(){
  const {maps,A,B,G,H}=C,step=+$('compareStep').value,layout=step<6?0:+$('compareLayout').value;
  $('compareStage').textContent=stages[step];
  const state={...S,imageFocus:null,subset:null,layout,u:step,moves:{},selected:null,hover:null,trail:[],manual:false,popped:[],global:null,showA:true,showB:true,bubbles:!!C.cmpBubbles};
  const scenes=C.compare.map(i=>{
    const f=maps[i],view=M.reading(C,f,S.rtl),g=view.G,data=D.scene({...C,view,G:g},{...state,f});
    return {data,g,f};
  });
  const diff=document.querySelector('[data-check=differences]').checked;
  C.diff=diff;C.cmpLayout=+$('compareLayout').value;C.cmpStep=step;
  $('compareLayout').disabled=step<6;document.querySelector('[data-check=cmpBubbles]').disabled=step<6;
  document.querySelector('[data-check=differences]').disabled=step<5;
  document.querySelector('[data-do=cmpReveal]').textContent=C.cmpReveal?'Hide groups':'Reveal groups';
  const allButton=document.querySelector('[data-do=cmpAll]');
  allButton.textContent='Show all '+maps.length;
  allButton.disabled=C.compare.join()===M.seq(maps.length).join();
  document.querySelector('[data-do=cmpPair]').disabled=C.compare.length===2;
  const keys=scenes.map(({data:{lines,pts}})=>new Set(lines.map(([i,j,c,d])=>{
    let p=pts[i].join(),q=pts[j].join();return c+(d?[p,q]:[p,q].sort()).join('/');
  })));
  $('comparisons').innerHTML=scenes.map(({data,g,f},k)=>{
    let {body,w,h,lines,tags,pts}=data;
    if(diff&&step>=5){
      body=(data.outlines||'')+lines.map(([i,j,c,d,b])=>{
        const p=pts[i].join(),q=pts[j].join(),key=c+(d?[p,q]:[p,q].sort()).join('/');
        return keys.every(set=>set.has(key))?'':D.arrow(pts[i],pts[j],tags[0][3],c,3,b,d);
      }).join('')+tags.map(([p,s,bg,r])=>D.circ(p,r,bg,'#718895')+D.text(...p,s,Math.min(18,r*3/(s.length+.5)))).join('');
    }
    return `<div class="pad stack center">${C.cmpReveal?math(M.label(C,f)):''}<select aria-label="Map ${k+1}" data-cmp="${k}">${options(C.maps.map((f,i)=>[i,mapName(f)]),C.compare[k])}</select>
    ${D.svg(body,w,h)}<div class="inline">${orderCounts(g)}</div></div>`;
  }).join('');
}
let page='explore';
const latOpts={width:100,focus:false,classes:false,normals:false,generators:false};
function lattice(){
  const {A,B}=C;
  const {all,a,b}=C.lattice??=Lattice.build(C,S.idx);
  $('extraBody').innerHTML=`<div class="content">
    <div class="row wrapline">
      <div class="inline">${tabs('latLabels',['Types','Generators'],+latOpts.generators)}
      ${check('classes','Conjugacy classes',latOpts.classes)}${check('normals','Normal subgroups',latOpts.normals)}${check('focus','Focus on factors',latOpts.focus)}</div>
      <label class="inline">Lattice width <input id="latWidth" type="range" min="85" max="160" step="5" value="${latOpts.width}"><output id="latValue">${latOpts.width}%</output></label>
    </div>
    <div class="lat-legend inline">
      ${btn('factor-'+a.index,math('A = '+A.name)+' Normal factor','blue')}
      ${btn('factor-'+b.index,math('B = '+B.name)+(b.normal?' Normal complement':' Complement · '+b.family.length+' conjugates'),'red')}
      <p>${all.length} subgroups · ${C.lattice.classes.length} conjugacy classes</p>
    </div>
    <div class="lattice-box" id="latticeFigure"></div>
    </div>`;
  drawLattice();
}
function drawLattice(){
  $('latValue').textContent=latOpts.width+'%';
  $('latticeFigure').innerHTML=Lattice.graph(C,latOpts,vname,S.reveal?M.label(C,S.f):'G');
  $('extraFoot').innerHTML='<div id="subInfo" class="row wrapline" aria-live="polite"><p>Select a subgroup to see its elements and highlight it in the Cayley graph.</p></div>';
  if(C.picked!=null)inspect(C.picked);
}
function inspect(i){
  const s=C.lattice.all[i];C.picked=i;
  const subgroupType=(s.type||'').replace(/_(\d+)/g,(_,v)=>M.sub(v)).replace(/\^(\d+)/g,(_,v)=>M.sup(v));
  for(const n of document.querySelectorAll('[data-subgroup]'))n.setAttribute('aria-pressed',+n.dataset.subgroup===i);
  $('subInfo').innerHTML=`<div class="inline"><strong>${subgroupType&&s.n!==C.G.n?subgroupType+' · ':''}Order ${s.n} · ${s.normal?'Normal':s.family.length+' conjugates'}</strong>${math('{ '+s.members.map(vname).join(', ')+' }')}</div>${btn('showSub-'+i,'Highlight in the Cayley graph'+icon('arrow'))}`;
}
const catalogState={key:'D6',filter:'split',query:''};
const fold=s=>s.normalize('NFKC').replace(/[\s_()]/g,'').replaceAll('×','x').toLowerCase();
function catalog(){
  $('panel').innerHTML=`<div class="content">
    <p>Each decomposition uses two nontrivial factors. We count two choices as one when an automorphism of G carries both factors to their counterparts. Direct products count once in either order. The semidirect column counts nontrivial actions.</p>
    <div class="browse">
      <div class="stack group-index">
        <input id="searchGroup" type="search" placeholder="Search all 137 groups, e.g. Q8" aria-label="Search all groups">
        <select id="filterGroup" aria-label="Filter groups">${options([['split','Groups that split'],['all','All groups'],['direct','With a direct product'],['semi','With a nontrivial action'],['none','No splitting']],catalogState.filter)}</select>
        <div class="index-row"><span id="matches"></span><span>Order</span><span>Direct</span><span>Semidirect</span></div>
        <div id="groupList"></div>
      </div>
      <section id="splittings"></section>
    </div></div>`;
  $('searchGroup').value=catalogState.query;
  listGroups();
}
function listGroups(){
  const query=fold(catalogState.query);
  const rows=Products.groups.filter(g=>{
    if(query&&!(fold(g.name).includes(query)||fold(g.key).includes(query)))return false;
    const filter=catalogState.filter;
    return filter==='all'||(filter==='split'?g.entries.length:filter==='none'?!g.entries.length:g.entries.some(e=>e.direct===(filter==='direct')));
  });
  const exact=rows.find(g=>fold(g.name)===query||fold(g.key)===query);
  if(exact)catalogState.key=exact.key;
  if(!rows.some(g=>g.key===catalogState.key))catalogState.key=rows[0]?.key;
  $('matches').textContent=rows.length+(rows.length===1?' group':' groups');
  $('groupList').innerHTML=rows.map(g=>{
    const d=g.entries.filter(e=>e.direct).length;
    return btn('group-'+g.key,math(g.name)+'<span>'+g.size+'</span><span>'+d+'</span><span>'+(g.entries.length-d)+'</span>','index-row',`aria-pressed="${catalogState.key===g.key}"`);
  }).join('')||'<p>No groups found.</p>';
  const chosen=$('groupList').querySelector('[aria-pressed=true]');
  if(chosen)$('groupList').scrollTop=chosen.offsetTop-65;
  splittings();
}
function splittings(){
  const g=Products.find(catalogState.key);
  for(const btn of $('groupList').children)btn.setAttribute('aria-pressed',btn.dataset.do==='group-'+catalogState.key);
  if(!g){$('splittings').replaceChildren();return}
  const rows=g.entries,direct=rows.filter(e=>e.direct).length;

  const cards=rows.map((e,i)=>{
    const c=Products.context(g,e);c.view=M.reading(c,c.maps[0],false);c.G=c.view.G;
    c.lattice=Lattice.build(c,0);
    const pic=Lattice.graph(c,{thumbnail:rows.length>1,preview:rows.length===1,width:100});
    const name=factorName(e.A.name)+(e.direct?' × ':' ⋊ ')+factorName(e.B.name);
    return `<article class="pad">
      <h3>${math(name)}</h3>
      <p>${e.direct?'Direct product':(e.image===e.B.els.length?'Faithful action':'Kernel of order '+e.B.els.length/e.image)+' · '+e.count+' conjugates'}</p>
      ${btn('see-'+i,pic,'preview-lattice','aria-label="Inspect lattice of '+name+'"')}
      <div class="inline">${btn('see-'+i,'Lattice','flat')}${btn('build-'+i,'Inflate '+icon('arrow'),'primary')}</div>
    </article>`;
  }).join('');
  const asFactor=Products.groups.filter(h=>h.entries.some(e=>[e.A.name,e.B.name].includes(g.name)));
  $('splittings').innerHTML=`<div class="row wrapline"><h2>${math(g.name)}</h2>
    <p>Order ${g.size} · ${direct} direct · ${rows.length-direct} semidirect</p></div>
    ${cards?'<p><b class="blue">Blue</b> marks A, the normal factor. <b class="red">Red</b> marks B, the complement.</p><div class="splitting-grid'+(rows.length===4?' four':'')+'">'+cards+'</div>':
      '<p>'+g.name+' has no decomposition with two nontrivial factors.</p>'}
    ${asFactor.length?'<div class="inline as-factor"><strong>Groups with '+g.name+' as a factor</strong>'+asFactor.map(h=>btn('related-'+h.key,math(h.name))).join('')+'</div>':''}`;
}
function fromCatalog(key,i,stage=3){
  const group=Products.find(key),entry=group.entries[i];
  if(entry.index!=null){
    init(entry.A.id,entry.B.id,null,stage);
    C.sourceSites={[entry.index]:Products.context(group,entry).positions};
    choose(entry.index);
  }else init(group.key,String(i),null,stage,Products.context(group,entry));
  S.origin=[key,i];catalogState.key=key;
}

// Independent comparison workspace. Keep the last construction intact.
const sideSets=new Map(),sideRows=[];
function addSet(id,label,rows){
  const ids=rows.map(r=>sideRows.push(r)-1);
  sideSets.set(id,{label,ids});
}
for(const [a,b] of pairs){
  const key=a+'/'+b;
  if(sideSets.has(key))continue;
  const c=M.context(a,b);
  addSet(key,c.A.name+' ⋊ '+c.B.name,c.maps.map((f,i)=>({a,b,i,c,f,result:M.label(c,f).split(' ≅ ').at(-1)})));
}
for(const g of Products.groups)if(g.entries.length)addSet(g.key,g.name,g.entries.map((entry,i)=>({g,i,result:g.name})));
// Include additional factor pairs from the shared catalog, then group
// the same representatives by order for comparisons across different groups.
for(const g of Products.groups)if(g.entries.length){
  const ids=sideSets.get(g.key).ids;
  const key='order'+g.size;
  if(!sideSets.has(key))sideSets.set(key,{label:'Order '+g.size,ids:[]});
  sideSets.get(key).ids.push(ids[0]);
  g.entries.forEach((e,i)=>{
    const pair=e.A.id+'/'+e.B.id;
    if(!sideSets.has(pair))sideSets.set(pair,{label:factorName(e.A.name)+' ⋊ '+factorName(e.B.name),ids:[]});
    const family=sideSets.get(pair);
    if(!family.ids.length||sideRows[family.ids[0]].g)family.ids.push(ids[i]);
  });
}
const side={set:'C8/C2',ids:[],step:6,layout:1,bubbles:false,cols:0,lattices:false};
function setComparison(id){
  side.set=id;side.ids=sideSets.get(id).ids.slice();
}
function sideKind(id){
  return id.startsWith('order')?'order':id.includes('/')?'actions':'products';
}
function familyList(kind){
  return [...sideSets].filter(([k,s])=>sideKind(k)===kind&&s.ids.length>1).map(([k,s])=>[k,s.label+' ('+s.ids.length+')']);
}
function rowContext(r){
  if(!r.c){
    r.c=Products.context(r.g,r.g.entries[r.i]);r.f=r.c.maps[0];
  }
  return r.c;
}
function sideTitle(r){
  const {A,B,H}=rowContext(r);
  const k=A.cyclic&&B.cyclic?M.sub(H.maps[r.f[1]][1]):'';
  return factorName(A.name)+(direct(r.f)?' × ':' ⋊'+k+' ')+factorName(B.name);
}
function comparisonPage(){
  if(!side.ids.length)setComparison(side.set);
  const kind=sideKind(side.set);
  $('panel').innerHTML=`<div class="content">
    <div class="inline presets">${['C8/C2','C5/C4','D6','DQ8','C7/C6','order20','order24'].map(k=>btn('preset-'+k,k.startsWith('order')?sideSets.get(k).label:math(sideSets.get(k).label),k===side.set?'on':'')).join('')}</div>
    <div class="inline compare-controls">
      <label>Compare <select id="sideKind">${options([['actions','Actions on the same factors'],['products','Splittings of one group'],['order','Groups of the same order']],kind)}</select></label>
      <label>${{actions:'Factors',products:'Group',order:'Order'}[kind]} <select id="sideSet">${options(familyList(kind),side.set)}</select></label>
      <div id="sideCount" class="inline"></div>
    </div>
    <div class="inline compare-controls">
      <label>Step <select id="sideStep">${options(stages.map((s,i)=>[i,i===6?'Product':s]),side.step)}</select></label>
      <label>Layout <select id="sideLayout">${options(layouts.slice(0,3).map((s,i)=>[i,s]),side.layout)}</select></label>
      ${check('sideBubbles','Balloons',side.bubbles)}
      ${check('sideLattices','Show subgroup lattices',side.lattices)}
      <label>Columns <select id="sideCols">${options([[0,'Auto'],...[1,2,3,4].map(n=>[n,n])],side.cols)}</select></label>
    </div>
    <p id="sideLegend" hidden>In each lattice, <b class="blue">blue</b> marks the normal factor A and <b class="red">red</b> marks the complement B. The red outline encloses all conjugates of B.</p>
    <div class="compare" id="sideGrid"></div></div>`;
  drawSide();
}
function sideLattice(r,c,view){
  // Factor pairs with the same group type can have different embeddings.
  // Use this card's own multiplication table and canonical subgroup sites.
  const context={...c,view,G:view.G};
  context.lattice=Lattice.build(context,r.i);
  const {A,B}=context;
  const pic=Lattice.graph(context,{preview:true,comparison:true,width:100},String,r.result);
  return `<div class="side-lattice">
    <div class="factor-key">${math('A = '+A.name,'blue')}${math('B = '+B.name,'red')}</div>
    ${pic}</div>`;
}
function drawSide(){
  $('sideLayout').disabled=side.step!==6;
  document.querySelector('[data-check=sideBubbles]').disabled=side.step!==6;
  const ids=sideSets.get(side.set).ids;
  $('sideCount').innerHTML='<strong>'+side.ids.length+' diagrams</strong>'+
    btn('sidePair','Show 2','',side.ids.length===2?'disabled':'')+
    btn('sideAll','Show all '+ids.length,'',side.ids.join()===ids.join()?'disabled':'')+
    btn('sideAdd','+ Add diagram');
  $('sideLegend').hidden=!side.lattices;
  $('sideGrid').classList.toggle('with-lattices',side.lattices);
  const cols=side.cols||(side.lattices?Math.min(4,side.ids.length):2);
  $('sideGrid').style.setProperty('--cols',Math.min(cols,side.ids.length));
  $('sideGrid').innerHTML=side.ids.map((id,j)=>{
    const r=sideRows[id],c=rowContext(r),{A,B,H}=c,f=r.f;
    const view=M.reading(c,f,S.rtl);
    const state={rtl:S.rtl,ag:A.gens,bg:B.gens,f,labels:true,showA:true,showB:true,popped:[],linked:[],u:side.step,layout:side.step===6?side.layout:0,bubbles:side.bubbles};
    const pic=D.scene({...c,view},state);
    const rule=B.gens.map(x=>B.labels[x]+' ∶ '+A.gens.map(a=>A.labels[a]+' ↦ '+A.labels[H.maps[f[x]][a]]).join(', ')).join(' · ');
    const order=A.n*B.n;
    const orders=[...new Set(sideRows.map(t=>t.g?.size??t.c.A.n*t.c.B.n))].sort((x,y)=>x-y);
    const choices=sideRows.flatMap((t,i)=>{
      if((t.g?.size??t.c.A.n*t.c.B.n)!==order)return [];
      const e=t.g?.entries[t.i];
      if(e?.index!=null&&i!==id)return [];
      const detail=sideTitle(t);
      return [[i,t.result+(detail===t.result?'':' — '+detail)+(t.g?'':' · '+t.c.B.gens.map(x=>t.c.H.labels[t.f[x]]).join(', '))]];
    });
    return `<article class="pad center"><div class="row">
      <h3>${math(r.result)} ${r.result===sideTitle(r)?'':math('≅ '+sideTitle(r))}</h3>
      <div class="inline">${j?ib('earlier-'+j,'prev','Move earlier','flat'):''}${j<side.ids.length-1?ib('later-'+j,'next','Move later','flat'):''}${side.ids.length>2?ib('removeView-'+j,'close','Remove diagram','flat'):''}</div></div>
      <div>${math(rule,'purple')}</div>${D.svg(pic.body,pic.w,pic.h)}
      ${side.lattices?sideLattice(r,c,view):''}
      <div class="inline"><select aria-label="Order of diagram ${j+1}" data-order-pick="${j}">${options(orders.map(n=>[n,'Order '+n]),order)}</select><select aria-label="Diagram ${j+1}" data-side="${j}">${options(choices,id)}</select>${btn('sideOpen-'+id,'Open '+icon('arrow'))}</div></article>`;
  }).join('');
}
const pageNames={comparisons:'Compare',table:'Cayley table',catalog:'Product catalog',examples:'Examples',compare:'Compare maps',lattice:'Subgroup lattice'};
const panels=['lattice','compare','table'];
let lower=null;
function renderLower(){
  const box=$('extra');
  if(S.error&&lower!=='table'||lower==='compare'&&C.maps.length<2||lower==='lattice'&&C.G.n>64&&!C.fixed)lower=null;
  box.hidden=page!=='explore'||!lower;
  box.replaceChildren();
  if(box.hidden)return;
  const isLat=lower==='lattice';
  box.innerHTML=`<div class="row wrapline extra-head"><div class="inline"><h2>${pageNames[lower]}</h2>
    ${isLat?'<select id="latticeMap" aria-label="Labeling map">'+options(C.maps.map((f,i)=>[i,mapName(f)]),S.idx)+'</select>':''}</div>
    <div class="tools">${isLat?btn('reveal',icon('eye')+(S.reveal?'Hide group':'Reveal group')):''}
    ${lower==='table'?'':btn('tex-extra','View TeX','view-tikz')+ib('download-extra','export','Save diagram as SVG','flat')}
    ${btn('up','↑ Construction','flat')}${ib('dismiss','close','Close '+pageNames[lower],'flat')}</div></div>
    <div id="extraBody"></div><div id="extraFoot"></div>`;
  ({lattice,compare,table})[lower]();
}
function showLower(which){
  lower=which;
  $('work').classList.remove('expanded');
  renderLower();
  if(lower)$('extra').scrollIntoView({block:'nearest'});
}
function section(){
  $('nav').innerHTML=started?btn('resume',icon('back')+'Back to '+title[S.stage]):btn('home',icon('back')+'Back to Home');
  $('sidebar').replaceChildren();$('bottom').replaceChildren();$('warning').hidden=true;
  $('head').innerHTML='<h2>'+pageNames[page]+'</h2>';
  if(page==='comparisons')comparisonPage();
  if(page==='examples')examples();
  if(page==='catalog')catalog();
}
function relations(){
  const {A,B,H,G}=C;
  const wrap=s=>s.length>1?'('+s+')':s;
  const choices=C.gens.map(c=>[wrap(vname(c))+M.sup(G.ord[c])+' = 1',Array(G.ord[c]).fill(c)]);
  for(const b of S.bg)for(const a of S.ag){
    const target=H.maps[S.f[b]][a];
    const lhs=B.labels[b]+' '+A.labels[a]+' '+wrap(B.labels[b])+'⁻¹';
    const path=[b*A.n,a,...Array(B.ord[b]-1).fill(b*A.n)];
    choices.push([lhs+' = '+A.labels[target],path]);
  }
  C.paths=choices.map(x=>S.rtl?x[1].reverse():x[1]);
  modal('Read off the relations',`<p>Choose a path to trace the left side from the identity. Inverse steps follow the forward cycle back around.</p>
    ${choices.map(([name],i)=>btn('relation-'+i,math(name)+icon('play'))).join('')}
    ${A.cyclic&&B.cyclic&&!C.hol?math('⟨ a, b ∣ a'+M.sup(A.n)+' = b'+M.sup(B.n)+' = 1, bab⁻¹ = '+A.labels[H.maps[S.f[1]][1]]+' ⟩'):''}`);
}
function multiply(){
  const {G,A}=C;
  const sel=(id,x)=>`<select id="${id}" aria-label="${id} factor">${options(G.el.map(i=>[i,vname(i)]),x)}</select>`;
  modal('Multiply two elements',`<div class="inline">${sel('first',S.selected??A.n)} ∗ ${sel('second',1)}</div><div class="stack" id="calculation"></div>${btn('traceProduct',S.rtl?'Trace from the second factor':'Trace from the first factor','primary')}`);
  calculation();
}
function calculation(){
  const {A,B,H,G}=C,x=+$('first').value,y=+$('second').value;
  const start=S.rtl?y:x, factor=S.rtl?x:y;
  const b=G.right(start),a=G.left(factor),m=H.maps[C.view.f[b]][a];
  const result=G.mul(start,factor),normal=C.view.normal(result);
  $('calculation').innerHTML=`<p>Inside balloon ${B.labels[b]}, the ${A.labels[a]}-path acts like the ${A.labels[m]}-path in the identity balloon.</p>
    <div class="equation">${math('(a₁ θ(b₁)(a₂), b₁ b₂) = ('+A.labels[G.left(normal)]+', '+B.labels[G.right(normal)]+')')}</div>
    ${math(vname(x)+' ∗ '+vname(y)+' = '+vname(result))}`;
  C.multPath=[...M.words(C.view.A,S.ag).paths[a],...M.words(C.view.B,S.bg).paths[G.right(factor)].map(i=>i*A.n)];
}

function stop(){
  token++;cancelAnimationFrame(anim);clearTimeout(timeout);clearInterval(autoTimer);autoTimer=0;playing=false;
  if($('play')){$('play').innerHTML=icon('play');$('play').setAttribute('aria-label','Play')}
}
function tween(ms,frame,done){
  const start=performance.now(),id=token;
  const step=now=>{
    if(id!==token)return;
    const t=reduced.matches?1:D.clamp((now-start)/(ms/S.speed));
    frame(t);
    if(t<1)anim=requestAnimationFrame(step);else done?.();
  };
  anim=requestAnimationFrame(step);
  if(S.stage!==3&&!reduced.matches)AnimationExport.watch($('motion'),'Semidirect product',()=>AnimationExport.snapshot(
    document.querySelectorAll('#drawing > svg,#preview > svg')),ms/S.speed+(autoTimer?980:80),!!autoTimer);
}
function stepTo(n,done){
  const start=S.u;
  S.linked=[];S.popped=[];S.hover=null;
  if(S.manual&&n>=5)S.linked=[...C.A.el];
  if(S.manual&&n>=6)S.popped=[...C.B.el];
  const run=t=>{
    const prev=captionStep(S.u);S.u=start+(n-start)*t;
    if(captionStep(S.u)!==prev)bottom();
    if($('progress')){$('progress').value=S.u;document.querySelector('.time .fill').style.width=S.u/6*100+'%'}
    draw();
  };
  if(n===start||!done&&Math.abs(n-start)>1.1){run(1);bottom();done?.();return}
  tween(stepDuration(Math.floor(Math.min(start,n)))*Math.abs(n-start),run,()=>{bottom();done?.()});
}
let deflating=false;
function play(reverse=false){
  deflating=reverse;
  if(!reverse&&S.u>=5.999){S.u=0;S.linked=[];S.popped=[];draw()}
  playing=true;bottom();
  const next=()=>{
    if(S.u>=(reverse?Infinity:6)||reverse&&S.u<=0||!reverse&&S.manual&&S.u>=4){
      playing=false;bottom();return;
    }
    const end=reverse?Math.ceil(S.u)-1:Math.floor(S.u)+1;
    stepTo(end,()=>{timeout=setTimeout(next,640/S.speed)});
  };
  timeout=setTimeout(next,200/S.speed);
}
function go(i){
  S.hover=null;S.stage=i;S.subset=null;S.zoom=1;S.pan=[0,0];S.moves={};
  if(i===4){S.u=6;S.manual=false;S.popped=[];S.linked=[]}
  else {S.layout=0;S.trail=[];S.selected=null;S.word=[];if(i===3&&S.u===6&&S.manual)S.linked=C.A.el.slice()}
  render();
}
function manualAction(type,x){
  const key=type==='join'?'linked':'popped';
  const arr=S[key],g=type==='join'?C.A:C.B;
  if(x==='all')S[key]=g.el.slice();
  else if(arr.includes(x))arr.splice(arr.indexOf(x),1);else arr.push(x);
  if(S[key].length===g.n){
    S.u=type==='join'?5:6;
    if(S.u===6)S.popped=[];
  }
  draw();bottom();
}
function changeTrial(images){
  const {B,H,maps}=C;
  const trial=M.extend(B,H,B.gens,images),idx=maps.findIndex(f=>f.join()===trial.f.join());
  choose(idx,trial);render();
}
function chooseAuto(i){
  if(S.stage===1){AnimationExport.clear($('motion'));S.auto=i;autoView()}
  else if(S.stage===2&&!C.hol&&!C.fixed){
    S.testing=true;
    const images=C.B.gens.map(c=>S.f[c]);images[Math.max(0,C.B.gens.indexOf(S.focusB))]=i;
    changeTrial(images);
  }
}
function compose(){
  const previous=C.H.maps[S.auto];
  S.auto=C.H.mul(S.auto,S.operand);autoView();
  if(!reduced.matches)tween(425,t=>{
    if($('preview'))$('preview').innerHTML=D.svg(D.mini(C.view.A,C.H.maps[S.auto],S.ag,'a',100,true,S.relabel,-1,previous,D.smooth(t)));
  });
}
function action(code){
  const [cmd,arg]=code.split('-'),num=Number(arg);
  const {A,B,G,H,maps}=C,wasPlaying=playing,wasAuto=autoTimer;
  if(!['plus','minus','fit','expand','close','copy'].includes(cmd))stop();
  switch(cmd) {
    case 'stage':go(num);break;
    case 'group':catalogState.key=arg;splittings();break;
    case 'related':Object.assign(catalogState,{key:arg,filter:'split',query:''});catalog();break;
    case 'build':case 'see':
      fromCatalog(catalogState.key,num);if(cmd==='build')S.u=0;openWorkspace(cmd==='see'?'lattice':'explore');render();
      if(cmd==='see')$('extra').scrollIntoView({block:'nearest'});
      if(cmd==='build')showExample(math(Products.find(catalogState.key).name),'Choose Animate to inflate the vertices of '+math(C.B.name)+' and insert a copy of '+math(C.A.name)+' in each balloon.');
      break;
    case 'catalog':case 'examples':openWorkspace(cmd);render();break;
    case 'preset':setComparison(arg);comparisonPage();break;
    case 'earlier':case 'later':{
      const to=num+(cmd==='later'?1:-1);
      [side.ids[num],side.ids[to]]=[side.ids[to],side.ids[num]];drawSide();break;
    }
    case 'removeView':side.ids.splice(num,1);drawSide();break;
    case 'sideAdd':side.ids.push(sideSets.get(side.set).ids.find(i=>!side.ids.includes(i))??side.ids[0]);drawSide();$('sideGrid').lastElementChild.scrollIntoView({block:'nearest'});break;
    case 'sidePair':side.ids=side.ids.slice(0,2);drawSide();break;
    case 'sideAll':setComparison(side.set);drawSide();break;
    case 'sideOpen':{
      const r=sideRows[num];
      if(r.g)fromCatalog(r.g.key,r.i);else {init(r.a,r.b);choose(r.i)}
      S.u=side.step;S.bubbles=side.bubbles;S.layout=side.step===6?side.layout:0;
      openWorkspace();go(side.step===6?4:3);break;
    }
    case 'comparisons':openWorkspace('comparisons');render();break;
    case 'compareEight':
      init('C8','C2',3);openWorkspace('compare');
      C.compare=M.seq(C.maps.length);C.cmpReveal=true;C.cmpStep=6;C.cmpLayout=1;
      render();$('extra').scrollIntoView({block:'start'});break;
    case 'example':openWorkspace();init(...book[num]);closeModal();render();
      showExample(math(examplesByAction[num].result)+' · '+(exampleLabels[num].startsWith('a ↦')?math(exampleLabels[num]):exampleLabels[num]),num===3?'This starts with inversion, a ↦ a⁴. Choose Try any labeling and select σ₂. Doubling twice sends a to a⁴, but b² = 1 must fix a.':num===0?'Doubling sends a to a². Four applications return a to itself, so this action respects b⁴ = 1.':'Select Start to replay the construction. Watch which edges change at the rewiring step.');
      window.scrollTo(0,0);break;
    case 'reset':init();render();break;
    case 'swap':if(!C.hol){init(S.b,S.a,undefined,S.stage);render()}break;
    case 'hol':init(S.a,'hol',null,3);render();break;
    case 'ordinary':init(...(book.find(x=>x[0]===S.a)||pairs.find(x=>x[0]===S.a)));render();break;
    case 'generators':showGenerators();break;
    case 'saveGens':
      S.ag=$('ag').value.split(',').filter(Boolean).map(Number);S.bg=$('bg').value.split(',').filter(Boolean).map(Number);
      C.gens=[...S.ag,...S.bg.map(x=>x*A.n)];S.moves={};S.trail=[];S.selected=null;closeModal();render();break;
    case 'try':S.testing=!S.testing;if(!S.testing&&S.error)choose(0);render();break;
    case 'map':{
      if(S.stage===3&&S.u===3){
        choose(num);render();stepTo(4);break;
      }
      if(S.idx===num)break;
      const previous=S.f;
      choose(num);render();
      if(S.stage===3&&S.u===4&&!S.manual&&!reduced.matches){
        tween(520,t=>draw(undefined,[previous,D.smooth(t)]));
      }
      break;
    }
    case 'table':case 'compare':case 'lattice':showLower(cmd);break;
    case 'dismiss':showLower(null);$('work').scrollIntoView({block:'nearest'});break;
    case 'up':$('work').scrollIntoView({block:'start'});break;
    case 'mode':S.relabel=!!num;autoView();break;
    case 'compose':compose();break;
    case 'identity':chooseAuto(0);break;
    case 'repeat':{
      if(wasAuto){autoView();break}
      const start=S.auto;
      const repeat=()=>{compose();if(S.auto===start){stop();autoView()}};
      autoTimer=setInterval(repeat,960);repeat();break;
    }
    case 'propagate':{
      const order=M.words(B).queue;
      let i=0;
      const step=()=>{S.focusB=order[i%B.n];mapView(i/Math.max(B.n-1,1));if(i++<B.n)timeout=setTimeout(step,600/S.speed)};
      step();
      AnimationExport.watch($('motion'),'Labeling map',()=>AnimationExport.snapshot($('panel').querySelectorAll('svg.staticGraph,svg.graph')),600*B.n/S.speed+120);
      break;
    }
    case 'inflateStart':S.u=0;go(3);break;
    case 'step':stepTo(num);break;
    case 'prev':stepTo(Math.max(0,Math.ceil(S.u)-1));break;
    case 'next':if(S.u>=6)go(4);else stepTo(Math.floor(S.u)+1);break;
    case 'restart':deflating=false;S.u=0;S.linked=[];S.popped=[];S.selected=null;S.hover=null;draw();bottom();break;
    case 'play':if(wasPlaying)bottom();else {if(S.manual&&S.u>=4&&S.u<6)S.manual=false;play()}break;
    case 'manual':S.manual=!!num;S.u=S.manual&&S.u>=4?4:Math.round(S.u);S.linked=[];S.popped=[];draw();bottom();break;
    case 'join':case 'pop':manualAction(cmd,num);break;
    case 'joinAll':case 'popAll':manualAction(cmd==='joinAll'?'join':'pop','all');break;
    case 'deflate':S.manual=false;S.bubbles=false;S.u=6;go(3);play(true);break;
    case 'layout':{
      const from=S.layout;S.layout=num;S.moves={};render();
      tween(850,t=>draw([from,num,D.smooth(t)]));break;
    }
    case 'reveal':S.reveal=!S.reveal;render();break;
    case 'display':display();break;
    case 'expand':$('work').classList.toggle('expanded');render();break;
    case 'plus':case 'minus':S.zoom=Math.max(.6,Math.min(6,S.zoom*(cmd==='plus'?1.26:1/1.26)));draw();break;
    case 'fit':S.moves={};S.pan=[0,0];S.zoom=1;draw();break;

    case 'cmpPair':C.compare=C.compare.slice(0,2);drawCompare();break;
    case 'cmpAll':C.compare=M.seq(maps.length);drawCompare();break;
    case 'cmpReveal':C.cmpReveal=!C.cmpReveal;drawCompare();break;
    case 'factor':inspect(num);document.querySelector('[data-subgroup="'+num+'"]').scrollIntoView({block:'nearest',inline:'center'});break;
    case 'latLabels':latOpts.generators=!!num;lattice();break;
    case 'showSub':{
      const sub=C.lattice.all[num];if(S.stage!==4)go(4);window.scrollTo(0,0);S.subset=sub.members;draw();
      $('bottom').insertAdjacentHTML('afterbegin',`<div class="row">Highlighted subgroup of order ${sub.n} ${btn('unmark','Clear highlight','link')}</div>`);break;
    }
    case 'unmark':S.subset=null;draw();productBar();break;
    case 'walk':walk(num);break;
    case 'undo':if(S.trail.length>1){S.trail.pop();S.word.pop();S.selected=S.trail.at(-1);draw();productBar()}break;
    case 'clear':S.subset=null;select(0);break;
    case 'iterate':{
      const x=S.selected??0;
      const path=M.words(G,C.gens).paths[x];
      trace(Array.from({length:G.ord[x]},()=>path).flat());break;
    }
    case 'orders':modal('Element orders',`<div class="stack">${[...new Set(G.ord)].sort((a,b)=>a-b).map(o=>{
      const n=G.ord.filter(x=>x===o).length;
      return `<div class="row"><span style="width:76px">Order ${o}</span><div style="flex:1"><div style="height:21px;border-radius:4px;background:${D.orderColor(o)};width:${n/G.n*100}%"></div></div><strong>${n}</strong></div>`;
    }).join('')}</div>${check('colorOrders','Color vertices by element order',S.colorOrders)}${btn('close','Done','primary')}`);break;
    case 'relations':relations();break;
    case 'relation':trace(C.paths[num].slice());break;
    case 'multiply':multiply();break;
    case 'traceProduct':trace(C.multPath.slice(),+$(S.rtl?'second':'first').value);break;
    case 'close':closeModal();break;
    case 'guide':guide();break;
    case 'copy':copyLink();break;
    case 'imageClear':selectImage(null);break;
    case 'imageTex':viewTikZ(DiagramTeX.source($('imageBox').querySelector('svg.image-graph')),'Action-image');break;
    case 'tex':showCode(arg);break;
    case 'convention':convention();break;
    case 'direction':{
      closeModal();
      if(S.rtl!==!!num){
        S.rtl=!!num;
        const trial=S.testing?{f:S.f,error:S.error}:null;
        choose(S.idx,trial);
        render();
      }
      break;
    }
    case 'resume':openWorkspace(resumePanel||'explore');render();break;
    case 'start':openWorkspace();init();go(num);break;
    case 'home':location.hash='home';if(atHome)window.scrollTo(0,0);break;
    case 'download':download(arg==='extra');break;
  }
}
function press(e){
  const target=e.target.closest('[data-do],[data-image],[data-auto],[data-bnode],[data-subgroup],[data-node],[data-cell],[data-balloon]');
  if(!target)return;
  const d=target.dataset;
  if(d.do){action(d.do);return}
  if(target.closest('#comparisons,#sideGrid'))return;
  if(d.cell){const [x,y]=d.cell.split(',').map(Number);S.operand=y;S.auto=C.H.mul(x,y);openWorkspace();go(1);return}
  if(d.subgroup){inspect(+d.subgroup);return}
  if(page!=='explore'||atHome||$('dialog').open)return;
  if(d.image!=null){selectImage(+d.image);return}
  if(d.auto!=null){stop();chooseAuto(+d.auto)}
  if(d.bnode!=null){stop();S.focusB=+d.bnode;mapView()}
  if(d.balloon!=null&&S.manual&&S.u===5)manualAction('pop',+d.balloon);
  if(d.node!=null){
    const x=+d.node;
    if(S.stage===3&&S.manual&&S.u===4)manualAction('join',C.G.left(x));
    else if(S.stage===3&&S.manual&&S.u===5)manualAction('pop',C.G.right(x));
    else {stop();select(x)}
  }
}
document.addEventListener('click',press);
document.addEventListener('change',e=>{
  const el=e.target,v=el.value,d=el.dataset;
  if(el.id==='sideKind'||el.id==='sideSet'){
    setComparison(el.id==='sideKind'?familyList(v)[0][0]:v);comparisonPage();return
  }
  if(d.check==='cmpBubbles'){C.cmpBubbles=el.checked;drawCompare();return}
  if(el.id==='sideCols'){side.cols=+v;drawSide();return}
  if(d.check==='sideLattices'){side.lattices=el.checked;drawSide();return}
  if(d.check==='sideBubbles'){side.bubbles=el.checked;drawSide();return}
  if(d.orderPick!=null){side.ids[+d.orderPick]=sideRows.findIndex(r=>(r.g?.size??r.c.A.n*r.c.B.n)===+v);drawSide();return}
  if(el.id==='sideStep'||el.id==='sideLayout'||d.side!=null){
    if(d.side!=null)side.ids[+d.side]=+v;
    else side[el.id==='sideStep'?'step':'layout']=+v;
    drawSide();return;
  }
  if(el.id==='A'||el.id==='B'){
    const a=el.id==='A'?v:S.a;
    const b=el.id==='B'?v:pairs.some(x=>x[0]===a&&x[1]===S.b)?S.b:pairs.find(x=>x[0]===a)[1];
    const k=book.find(x=>x[0]===a&&x[1]===b)?.[2];
    init(a,b,k,S.stage);render();
  }
  if(d.trial!=null)changeTrial(Array.from(document.querySelectorAll('[data-trial]'),el=>+el.value));
  if(el.id==='filterGroup'){catalogState.filter=v;catalogState.query='';$('searchGroup').value='';listGroups();return}
  if(el.id==='latticeMap'){choose(+v);render();return}
  if(['focus','classes','normals'].includes(d.check)){latOpts[d.check]=el.checked;drawLattice();return}
  if(el.id==='speed')S.speed=+v;
  if(el.id==='operand'){stop();AnimationExport.clear($('motion'));S.operand=+v;autoView()}
  if(el.id==='global'){S.global=v==='auto'?null:v==='global';draw()}
  if(['first','second'].includes(el.id))calculation();
  if(el.id==='compareLayout'||d.check==='differences'||d.cmp!=null){
    if(d.cmp!=null)C.compare[+d.cmp]=+el.value;
    drawCompare();return;
  }
  if(d.check){S[d.check]=el.checked;render()}
});
document.addEventListener('input',e=>{
  if(e.target.id==='progress'){
    stop();S.manual=false;S.u=+e.target.value;S.popped=[];S.linked=[];
    document.querySelector('.time .fill').style.width=S.u/6*100+'%';draw();
  }
  if(e.target.id==='searchGroup'){catalogState.query=e.target.value;catalogState.filter=catalogState.query?'all':'split';$('filterGroup').value=catalogState.filter;listGroups();return}
  if(e.target.id==='latWidth'){latOpts.width=+e.target.value;drawLattice()}
  if(e.target.id==='compareStep')drawCompare();
});
document.addEventListener('change',e=>{if(e.target.id==='progress'){S.u=Math.round(S.u);draw();bottom()}});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('dialog').open&&$('work').classList.contains('expanded'))action('expand');
  if((e.key==='Enter'||e.key===' ')&&e.target.closest('[tabindex="0"]')){e.preventDefault();press(e);return}
  if(atHome||page!=='explore'||document.querySelector('dialog[open]')||e.target.closest('button,input,select'))return;
  if(S.stage===3&&['ArrowRight','ArrowLeft',' '].includes(e.key)){
    e.preventDefault();action(e.key===' '?'play':e.key==='ArrowRight'?'next':'prev');
  }
});
$('panel').addEventListener('pointerdown',e=>{
  const graph=e.target.closest('#drawing>svg');if(!graph||e.button!==0)return;
  const node=e.target.closest('[data-node]')?.dataset.node;
  const p=node==null?S.pan:S.moves[node]||[0,0];
  drag={node,p,x:e.clientX,y:e.clientY,scale:graph.getScreenCTM().a,id:e.pointerId};
});
$('panel').addEventListener('pointermove',e=>{
  if(drag){
    const {x,y,p,scale,node}=drag;
    if(!drag.active&&Math.hypot(e.clientX-x,e.clientY-y)<5)return;
    drag.active=true;$('panel').setPointerCapture(drag.id);
    const pos=[p[0]+(e.clientX-x)/scale,p[1]+(e.clientY-y)/scale];
    if(node==null)S.pan=pos;else S.moves[node]=pos;
    draw();return;
  }
  if(page==='explore'&&S.stage===3&&S.u>=3&&S.u<=5&&!playing&&e.pointerType==='mouse'){
    const id=e.target.closest('[data-node]')?.dataset.node;
    const a=id==null?null:C.G.left(+id);
    if(a!==S.hover){S.hover=a;draw()}
  }
});
for(const key of ['pointerup','pointercancel'])document.addEventListener(key,()=>drag=null);
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog')&&(e.clientX<$('dialog').getBoundingClientRect().left||e.clientX>$('dialog').getBoundingClientRect().right))closeModal()});

function guide(){
  modal('How to use',`<h3>Choose a starting point</h3>
    <p>Choose a group in Catalog or open an example. Home offers Resume construction after you start. The title returns home. Visual Algebra opens the collection. Left-to-right follows right Cayley arrows x ↦ xg. Right-to-left follows left Cayley arrows x ↦ gx.</p>
    <h3>Start with a walk around the four balloons</h3>
    <p>Choose Restart and Animate to see the full construction. The arrow keys step through it and Space pauses playback. Click any stage along the timeline to jump there.</p>
    <p><b class="red">A is rewired.</b> Each red generator becomes a local path specified by the purple automorphism. <b class="blue">B supplies the balloons.</b> A blue step changes the balloon and preserves the A-coordinate.</p>
    <h3>Try it by hand</h3><p>Choose Hands-on at Rewire. Click a local vertex to connect all its copies. Once every family is connected, click each balloon to pop it. In Product, switch layouts and follow the same vertex.</p>
    <h3>Experiment with labels</h3><p>Try any labeling allows assignments to the original generators, including inconsistent ones. For C₅ and C₂, try σ₂. Compare the paths bab and a² starting at 1, then starting at b. A warning keeps failed attempts separate from groups.</p>
    <h3>Explore further</h3><p>Choose Examples for preset constructions. The factors menu includes their reversals. In a holomorph, B is Aut(A) with the identity labeling. Automorphism composition applies the right-hand map first. Edges of order two have no arrowhead.</p>
    <p>In Product, click a vertex to start walking. Iterate repeats its path from 1. Deflate collapses the cosets to recover B. Labeling map lists the kernel and image. In Inflation and Product the green vertices form the image of θ. Select one to highlight every copy carrying its label. Select it again to clear. Product shows the multiplication rule.</p>
    <h3>Browse by group</h3><p>Catalog lists groups that split. Search all 137 groups by name, or choose All groups to include those with no splitting. Select Inflate to build a decomposition or Lattice to inspect its factors. For additional catalog pairs, the labeling map is fixed by conjugation.</p>
    <h3>Compare and inspect</h3><p>Compare in the header lets you choose actions, decompositions, or individual groups side by side. Show subgroup lattices places the corresponding lattice beneath every graph. Auto fits up to four columns. Compare maps below a construction uses just its factors. In Subgroup lattice the normal factor A is blue and the complement B is red, following Split Exact Sequences. The dashed red outline encloses all conjugates of B. These tools and the Cayley table open below the construction. Choose ↑ Construction to scroll back up.</p>
    <h3>Save diagrams and animations</h3>
    <p>View TeX shows editable TikZ. Use the download icon for SVG or the link icon to copy the current view. Export previews the inflation sequence. On other animated views it appears after a motion has been recorded. Choose GIF or MP4 when supported by your browser.</p>
    ${btn('close','Got it','primary')}`);
}
async function copyLink(){
  const {a,b,idx,stage,u,layout,ag,bg,labels,pairs,showA,showB,bubbles,colorOrders,global,selected,speed,manual,popped,linked,testing,reveal,highlight,auto,operand,relabel,focusB,moves,zoom,pan,trail}=S;
  const state={imageFocus:S.imageFocus,page:lower||page,origin:S.origin,compare:C.compare,cmpReveal:C.cmpReveal,cmpStep:C.cmpStep,cmpLayout:C.cmpLayout,diff:C.diff,picked:C.picked,latOpts,rtl:S.rtl,word:S.word,a,b,idx,stage,u,layout,ag,bg,labels,pairs,showA,showB,bubbles,colorOrders,global,selected,speed,manual,popped,linked,testing,reveal,highlight,auto,operand,relabel,focusB,moves,zoom,pan,trail,trial:idx<0?C.B.gens.map(i=>S.f[i]):null};
  const url=location.href.split('#')[0]+'#view='+btoa(JSON.stringify(state));
  try{await navigator.clipboard.writeText(url);announce(location.protocol==='file:'?'Local link copied · opens on this computer':'View link copied')}
  catch{modal('Copy this view','<input id="copyField" readonly>');$('copyField').value=url;$('copyField').select()}
}
function restore(){
  if(!location.hash.startsWith('#view='))return false;
  try {
    const state=JSON.parse(atob(location.hash.slice(6)));
    const {a,b,stage,idx,trial}=state;
    if(state.origin){
      const [key,i]=state.origin;
      if(!Number.isInteger(i)||!Products.find(key)?.entries[i])return false;
      fromCatalog(key,i,stage);
      if(S.a!==a||S.b!==b||C.fixed&&(idx!==0||trial))return false;
    }else if(!names.includes(a)||!(b==='hol'||pairs.some(p=>p[0]===a&&p[1]===b)))return false;
    if(!state.origin)init(a,b,null,stage);
    S.rtl=state.rtl===true;
    const {B,H,A,G}=C;
    if(!title[stage]||!Number.isInteger(stage))return false;
    const nums=(x,end)=>Number.isInteger(x)&&x>=0&&x<end;
    if(trial&&(!trial.every(i=>nums(i,H.n))||trial.length!==B.gens.length))return false;
    choose(idx,trial?M.extend(B,H,B.gens,trial):null);
    for(const key of ['ag','bg']){
      const g=key==='ag'?A:B;
      if(state[key].every(x=>nums(x,g.n))&&M.words(g,state[key]).queue.length===g.n)S[key]=state[key];
    }
    C.gens=[...S.ag,...S.bg.map(x=>x*A.n)];
    for(const key of ['labels','pairs','showA','showB','bubbles','colorOrders','global','manual','testing','reveal','highlight','relabel'])if(typeof state[key]==='boolean')S[key]=state[key];
    for(const [key,n] of Object.entries({imageFocus:H.n,selected:G.n,auto:H.n,operand:H.n,focusB:B.n,layout:views().length}))if(nums(state[key],n))S[key]=state[key];
    for(const key of ['popped','linked','trail','word'])if(state[key]?.every(i=>nums(i,G.n)))S[key]=state[key];
    const xy=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
    if(xy(state.pan))S.pan=state.pan;
    for(const [key,p] of Object.entries(state.moves||{}))if(nums(+key,G.n)&&xy(p))S.moves[+key]=p;
    if(Number.isFinite(state.zoom)&&state.zoom>0)S.zoom=state.zoom;
    if(Number.isFinite(state.u)&&state.u>=0&&state.u<=6)S.u=state.u;
    page=Object.hasOwn(pageNames,state.page)?state.page:'explore';
    if(Array.isArray(state.compare)&&state.compare.length>=2&&state.compare.length<=C.maps.length&&state.compare.every(x=>nums(x,C.maps.length)))C.compare=state.compare;
    if(nums(state.cmpLayout,views().length))C.cmpLayout=state.cmpLayout;
    if(nums(state.cmpStep,7))C.cmpStep=state.cmpStep;
    C.cmpReveal=state.cmpReveal===true;C.diff=state.diff===true;
    if(page==='lattice'&&!S.error&&(C.G.n<=64||C.fixed)){
      C.lattice=Lattice.build(C,S.idx);
      if(nums(state.picked,C.lattice.all.length))C.picked=state.picked;
      for(const k of ['focus','classes','normals','generators'])latOpts[k]=state.latOpts?.[k]===true;
      if(nums(state.latOpts?.width,161)&&state.latOpts.width>=85)latOpts.width=state.latOpts.width;
    }
    if([.5,1,1.5,2].includes(state.speed))S.speed=state.speed;
    return true;
  }catch{return false}
}
function download(extra){
  const graphs=[...$(extra?'extraBody':'panel').querySelectorAll('svg.staticGraph,svg.graph')];
  let content;
  const w=graphs.length*840,h=S.error?560:530;
  content=D.svg('<rect width="100%" height="100%" fill="white"/>'+graphs.map((g,i)=>g.outerHTML.replace('<svg ',`<svg x="${i*840}" width="840" height="530" `)).join('')+(S.error?D.text(w/2,540,'Invalid labeling · trial graph only',19,'#81450f'):''),w,h);
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'image/svg+xml'}));a.download=S.a+'-by-'+S.b+'-'+(extra?pageNames[lower]:title[S.stage])+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);closeModal();
}

function showCode(extra){
  const diagrams=[...$(extra?'extraBody':'panel').querySelectorAll('svg.staticGraph,svg.graph')];
  const names=extra&&lower==='compare'?C.compare.map((i,j)=>'Diagram '+(j+1)+' · '+mapName(C.maps[i])):[['Group A','Group B'],['Automorphism group','Selected rewiring'],['Group B','Automorphism group']][S.stage];
  const show=i=>{
    let source=DiagramTeX.source(diagrams[i]);
    if(S.error)source=source.replace('\\end{tikzpicture}','\\node[below] at (current bounding box.south) {Invalid labeling. Trial graph only.};\n\\end{tikzpicture}');
    viewTikZ(source,S.a+'-by-'+S.b+'-'+(extra?pageNames[lower]:title[S.stage])+'-'+(i+1));
  };
  if(diagrams.length===1)return show(0);
  modal('View TeX',diagrams.map((g,i)=>`<button data-picture="${i}">${names[i]}</button>`).join(''));
  $('dialogBody').querySelectorAll('[data-picture]').forEach(b=>b.onclick=()=>{closeModal();show(+b.dataset.picture)});
}
function convention(){
  modal('How to read products',`<p>Choose how to follow a word in the Cayley graphs. Changing direction restarts the current walk.</p>
    ${btn('direction-0','<strong>Left-to-right (default)</strong><span>Start with the leftmost letter. Each generator acts on the right, x ↦ xg. To read ab, follow a and then b.</span>','reading',`aria-pressed="${!S.rtl}"`)}
    ${btn('direction-1','<strong>Right-to-left</strong><span>Start with the rightmost letter. Each generator acts on the left, x ↦ gx. To read ab, follow b and then a.</span>','reading',`aria-pressed="${S.rtl}"`)}
    <p>In the second view the local vertex x in balloon b represents bx. Since a(bx) = b(θ(b)⁻¹(a)x), its red edges use the inverse rewiring. The labeling map itself stays fixed.</p>
    <p>The symbol ∘ always denotes ordinary function composition, with the right-hand function applied first.</p>`);
}
let atHome=false,started=false,resumePanel=null;
function toolbar(){
  $('actions').innerHTML=btn('home',icon('home')+'Home','flat',atHome?'aria-current="page"':'')+
    btn('catalog',icon('lattice')+'Catalog','',!atHome&&page==='catalog'?'aria-current="page"':'')+
    btn('examples',icon('book')+'Examples','',!atHome&&page==='examples'?'aria-current="page"':'')+
    btn('comparisons',icon('compare')+'Compare','',!atHome&&page==='comparisons'?'aria-current="page"':'')+
    '<div class="guide-tools">'+btn('convention',(S.rtl?'Right-to-left':'Left-to-right')+icon('more'),'convention','aria-haspopup="dialog"')+
    btn('guide',icon('help')+'How to use','flat')+'</div>';
}
function openWorkspace(next='explore',push=true){
  if(next!=='explore')showExample();
  if(push&&location.hash!=='#'+next)history.pushState(null,'','#'+next);
  if(!atHome&&page==='explore'&&started)resumePanel=lower;
  lower=panels.includes(next)?next:null;
  page=lower?'explore':next;
  if(page==='explore')started=true;
  atHome=false;$('landing').replaceChildren();$('landing').hidden=true;$('app').hidden=false;
  $('work').classList.remove('expanded');
  window.scrollTo(0,0);
}
function home(){
  stop();closeModal();showExample();
  if(!atHome&&page==='explore'&&started)resumePanel=lower;
  lower=null;renderLower();atHome=true;document.title='Semidirect products · Visual Algebra';
  $('work').classList.remove('expanded');
  $('app').hidden=true;$('landing').hidden=false;
  $('panel').replaceChildren();$('head').replaceChildren();$('bottom').replaceChildren();
  toolbar();
  const c=M.context('C5','C4'),f=c.maps[1];
  c.view=M.reading(c,f,S.rtl);
  const demo={ag:[1],bg:[1],rtl:S.rtl,showA:true,showB:true,labels:true,f,popped:[],linked:[],layout:0};
  const preview=(u,layout)=>{
    const pic=D.scene(c,{...demo,u,layout});
    return D.svg(pic.body,pic.w,pic.h);
  };
  const cards=[
    [1,'Automorphisms','Which powers of a turn a pentagon into a star? Compose the four rewirings of C₅.',D.autoGraph(c,demo,'H',1),'Explore Aut(C₅)'],
    [3,'Inflation','Inflate the four vertices of C₄. Insert a rewired pentagon into each balloon and connect matching vertices.',preview(4,0),'Try the inflation method'],
    [4,'The product','Follow a word in the finished graph. Switch layouts and see which vertices it visits.',preview(6,1),'Walk the graph']
  ];
  $('landing').innerHTML=`<div class="intro"><h2>Semidirect products</h2><div class="math"><i class="red">A</i> ⋊<sub class="purple"><i>θ</i></sub> <i class="blue">B</i> &nbsp; &nbsp; <i>θ</i> ∶ <i class="blue">B</i> → Aut(<i class="red">A</i>)</div></div>
    ${started?btn('resume','Resume construction '+(S.error?'Trial graph':formula())+' · '+title[S.stage]+(S.stage===3?' · '+stages[captionStep(S.u)]:'')+icon('arrow'),'resume-link'):''}
    <div class="starters">${cards.map(([id,name,prompt,pic,cta],i)=>`<section>
      <h3>${i+1}. ${name}</h3><p>${prompt}</p>
      <button class="cover" data-do="start-${id}" aria-label="${cta}"><span inert>${pic}</span><strong>${cta} ${icon('arrow')}</strong></button>
    </section>`).join('')}</div>
    <section class="catalog-banner"><div><h2>Product catalog</h2><p>Explore 226 decompositions across 110 groups. How many ways can you split D₆?</p></div>${btn('catalog','Browse by group '+icon('arrow'))}</section>
    <section class="directory"><div class="row wrapline"><h2>Examples</h2>${btn('start-0','Choose your own factors '+icon('arrow'),'link')}</div>
    ${exampleDirectory()}</section>`;
}
function loadRoute(){
  stop();closeModal();
  if(location.hash.startsWith('#view=')&&restore()){
    openWorkspace(page,false);render();
  }else if(location.hash==='#explore'||Object.hasOwn(pageNames,location.hash.slice(1))){
    openWorkspace(location.hash.slice(1),false);render();
  }else home();
  if(lower&&!atHome)$('extra').scrollIntoView({block:'nearest'});else window.scrollTo(0,0);
}
$('close').innerHTML=icon('close');
window.addEventListener('resize',()=>{if(!atHome&&S.stage>=3)draw()});
window.addEventListener('hashchange',loadRoute);
init();loadRoute();
