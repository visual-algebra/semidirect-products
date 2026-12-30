// Find the actual factors and their conjugates in the selected multiplication table.
// Catalog entries also carry the original subgroups in canonical product coordinates.
const Lattice=(()=>{
  const key=xs=>xs.slice().sort((x,y)=>x-y).join();
  const inside=(s,t)=>s.gens.every(x=>t.set.has(x));
  function build(c,index){
    const {A,B,G,view}=c;
    const inverse=[];G.el.forEach(i=>inverse[view.normal(i)]=i);
    const all=Algebra.lattice(G,c.positions?.map(([set])=>set.map(i=>inverse[i])));
    const a=all.find(s=>s.n===A.n&&s.members.every(i=>!G.right(i)));
    const b=all.find(s=>s.n===B.n&&s.members.every(i=>!G.left(i)));
    const sites=c.positions?Object.fromEntries(c.positions.map(([members,...pt])=>[key(members),pt])):LatticeData.data[[A.id,c.hol?'hol':B.id,index].join('/')];
    const byMembers=new Map(all.map(s=>[key(s.members),s]));
    const classes=[];
    for(const [i,s] of all.entries()){
      s.index=i;
      const site=sites?.[key(s.members.map(view.normal))];
      if(site)[s.x,s.y,s.type]=site;
      if(s.family)continue;
      const family=[...new Set(G.el.map(x=>byMembers.get(key(s.members.map(y=>G.mul(G.mul(x,y),G.inv[x]))))))];
      for(const t of family)t.family=family;
      classes.push(family);
    }
    const ranks=[...new Set(all.map(s=>s.n))].reverse();
    for(const [i,n] of ranks.entries()){
      const row=classes.filter(f=>f[0].n===n);
      const ordered=row.flat().sort((s,t)=>s.x-t.x);
      // Each class outline must contain just its conjugates.
      if(c.positions)continue;
      const seen=new Set();
      if(!sites||ordered.some((s,j)=>{
        if(j&&s.x===ordered[j-1].x)return true;
        if(j&&s.family===ordered[j-1].family)return false;
        if(seen.has(s.family))return true;
        seen.add(s.family);
      })){
        let x=0;
        for(const family of row){
          for(const s of family){
            s.x=x;s.y=48+i*Math.max(75,350/(ranks.length-1));x+=55;
          }
          x+=18;
        }
        for(const s of ordered)s.x+=600-(x-73)/2;
      }
    }
    return {all,a,b,classes};
  }
  const ink={A:'#095be7',B:'#e83636',off:'#929ea6'};
  const edge={A:'#0000ff',B:'#ff0000',off:ink.off};
  function graph(c,opts,name,reveal){
    const {G,A,B}=c,{all,a,b,classes}=c.lattice;
    const role=(s,t=s)=>inside(t,a)?'A':inside(a,s)||inside(t,b)?'B':b.normal&&inside(b,s)?'A':'off';
    let size=all.length>40?18:all.length>24?21:25;
    const gen=s=>s.n===1?'1':'⟨'+s.gens.map(name).join(', ')+'⟩';
    const label=s=>{
      if(s.n===G.n&&(!opts.preview||!s.type))return reveal;
      if(opts.generators)return gen(s);
      if(s.type)return LatticeData.labels[s.type]||CatalogLabels[s.type];
      if(s===a)return A.name;
      if(s.family===b.family)return B.name;
      if(s.members.some(i=>G.ord[i]===s.n))return 'C'+Algebra.sub(s.n);
      if(s.n===21)return 'C₇ ⋊ C₃';
      if(s.n===14)return 'D₇';
      return gen(s);
    };
    const crowded=new Set(all.filter(s=>all.filter(t=>t.y===s.y).length>14).map(s=>s.y));
    const dense=all.length>90;
    const points=all.map(s=>{
      const dot=crowded.has(s.y);
      const text=opts.thumbnail?'':label(s);
      const plain=text.replace(/<[^>]*>|​/g,'');
      const w=[...plain].reduce((w,ch)=>w+(' ⟨⟩,'.includes(ch)?.35:/\d|[₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(ch)?.4:.72),0);
      return {s,text,dot,x:s.x,y:s.y,r:dot?(all.length>250?3.2:5):Math.max(12,w*size/2),role:role(s)};
    });
    let stretch=1;
    const sorted=points.slice().sort((a,b)=>a.y-b.y||a.x-b.x);
    sorted.slice(1).forEach((p,i)=>{
      const q=sorted[i];
      if(q.y===p.y&&p.x!==q.x)stretch=Math.max(stretch,(p.r+q.r+(p.dot?3:10))/(p.x-q.x));
    });
    if(c.positions&&!opts.generators){
      // Fit labels to the existing slots without altering the diagram.
      const factor=Math.min(1,1/stretch);
      for(const p of points)if(!p.dot)p.r*=factor;
      size*=factor;stretch=1;
    }
    const axes=opts.preview&&!opts.comparison&&all.length>5&&all.length<100;
    const margin=axes?79:30;
    const scale=stretch*opts.width/100;
    const x0=Math.min(...points.map(p=>p.x*scale-p.r))-margin;
    for(const p of points)p.x=p.x*scale-x0;
    const width=Math.ceil(Math.max(...points.map(p=>p.x+p.r))+margin);
    const height=Math.ceil(points[0].y+45);
    const lines=[],rings=[],labels=[];
    const point=s=>points[s.index];
    const end=(p,q)=>{
      const dx=q.x-p.x,dy=q.y-p.y;
      const t=p.dot?p.r/Math.hypot(dx,dy):Math.min(.47,1/Math.hypot(dx/(p.r+4),dy/(size*.64)));
      return [p.x+t*dx,p.y+t*dy];
    };
    for(const p of points){
      const {s,x,y,r,text}=p;
      for(const t of s.up){
        const q=point(t),k=role(s,t),off=k==='off';
        if(off&&opts.focus)continue;
        const [x1,y1]=end(p,q),[x2,y2]=end(q,p);
        lines.push({off,line:`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${edge[k]}" stroke-width="${off?(dense?.6:1.45):2.4}" opacity="${off?(dense?.24:.64):1}"/>`});
      }
      if(opts.thumbnail){
        labels.push(Draw.circ([x,y],p.dot?p.r:s===b||s===a?11:7,ink[p.role]));
        continue;
      }
      const fill=s===b&&!b.normal?'#fff0ef':opts.normals&&s.normal?'#d7f5e6':'transparent';
      const faint=opts.focus&&p.role==='off'&&s.family!==b.family;
      const mark=p.dot?Draw.circ([0,0],r,ink[p.role],'white',.7):
        `<text font-size="${size}" text-anchor="middle" dominant-baseline="central" fill="${ink[p.role]}" style="paint-order:stroke;stroke:white;stroke-width:1.5px;stroke-linejoin:round">${text}</text>`;
      if(opts.preview){
        const chosen=s===b&&!b.normal?Draw.circ([0,0],size*.72,'#ffe4e4'):'';
        labels.push(`<g transform="translate(${x} ${y})">${chosen}${mark}</g>`);continue;
      }
      labels.push(`<g opacity="${faint?.18:1}" data-subgroup="${s.index}" tabindex="0" role="button" aria-label="${gen(s)}, order ${s.n}" transform="translate(${x} ${y})">
        <title>${gen(s)} · order ${s.n} · ${s.normal?'normal':s.family.length+' conjugates'}</title>
        <rect x="${-r-2}" y="${-size*.61}" width="${2*r+4}" height="${size*1.22}" rx="12" fill="${fill}"/>
        ${mark}</g>`);
    }
    for(const family of classes){
      const k=family===a.family?'A':family===b.family?'B':null;
      if(!k&&!opts.classes)continue;
      const ps=family.map(point),l=Math.min(...ps.map(p=>p.x-p.r))-6,h=Math.max(...ps.map(p=>p.x+p.r))+6;
      // Some catalog conjugacy classes straddle an unrelated subgroup.
      // Preserve the native sites and outline only the actual members.
      if(points.some(p=>p.y===ps[0].y&&p.x>l&&p.x<h&&!ps.includes(p))){
        for(const p of ps)rings.push(`<ellipse cx="${p.x}" cy="${p.y}" rx="${p.r+4}" ry="${size*.76}" fill="none" stroke="${ink[k]||'#96a5ae'}" stroke-dasharray="5 4" stroke-width="1.4"/>`);
        continue;
      }
      const ry=ps[0].dot?ps[0].r+3:size*.76;
      rings.push(`<rect data-factor="${k||''}" data-count="${family.length}" x="${l}" y="${ps[0].y-ry}" width="${h-l}" height="${ry*2}" rx="${ry}" fill="none" stroke="${ink[k]||'#96a5ae'}" stroke-dasharray="5 4" stroke-width="1.4"/>`);
    }
    if(axes){
      const levels=new Map(all.map(s=>[s.n,s.y]));
      for(const [x,heading,value] of [[31,'Index',n=>G.n/n],[width-31,'Order',n=>n]]){
        labels.push(Draw.text(x,14,heading,16,'#506673'));
        for(const [n,y] of levels)labels.push(Draw.text(x,y,value(n),18,'#506673'));
      }
    }
    const body=lines.sort((u,v)=>v.off-u.off).map(o=>o.line).join('')+rings.join('')+labels.join('');
    if(opts.comparison)return Draw.svg(body,width,height,'comparison-lattice','Subgroup lattice of '+reveal);
    if(opts.preview)return Draw.svg(body,width,height,'catalog-lattice','Subgroup lattice');
    if(opts.thumbnail)return Draw.svg(body,width,height,'thumbnail','Subgroup lattice');
    return Draw.svg(body,width,height,'staticGraph lat','Subgroup lattice').replace('<svg ',`<svg style="min-width:${width<610?0:width*.75}px" `);
  }
  return {build,graph};
})();
