// Elements are consecutive integers with identity 0. Cayley edges act on the right.
const Algebra = (() => {
  const seq = n => Array.from({length:n},(_,i)=>i);
  const gcd = (x,y) => y ? gcd(y,x%y) : x;
  const digits = (n,set) => String(n).split('').map(d=>set[d]).join('');
  const sub = n=>digits(n,'₀₁₂₃₄₅₆₇₈₉'), sup = n=>digits(n,'⁰¹²³⁴⁵⁶⁷⁸⁹');
  const powerLabel = (a,i) => i===0?'1':a+(i===1?'':sup(i));
  const join = (x,y) => x==='1'?y:y==='1'?x:x+y;
  const ids = ['C5','C4','C2','C3','C6','C7','C8','C9','V4','D3','D4','Q8'];
  const examples = [
    ['C5','C4',2],['C4','C2',3],['C4','C3'],['C5','C2',4],['C7','C3',2],['C8','C2',3],
    ['C9','C3',4],['C6','C2',5],['C3','C4',2],['C7','C6',3],['C4','C4',3],
    ['V4','C3','cycle'],['Q8','C3','cycle'],['C3','V4','invert'],
    ['D3','C2','inner'],['D3','C2'],['D4','C2','inner'],['Q8','C2','inner'],['C8','C2',1],['C8','C2',5],['C8','C2',7]
  ];
  const name=id=>id[0]+sub(id.slice(1));
  function make(n,op,extra={}) {
    const el=seq(n), t=el.map(x=>el.map(y=>op(x,y)));
    const mul=(x,y)=>t[x][y], inv=t.map(row=>row.indexOf(0));
    const ord=el.map(x=>{let y=x,o=1; while(y && o<=n){o++;y=t[y][x]}return o});
    return {n,el,t,mul,inv,ord,...extra};
  }
  function group(id,side='a') {
    const n=Number(id.slice(1)), cyclic=id[0]==='C';
    let op, gens=[1], labels, size=n;
    const [r,s]=side==='a'?['r','f']:['u','v'];
    if(cyclic) {
      op=(x,y)=>(x+y)%n;
      labels=seq(n).map(i=>powerLabel(side,i));
    } else if(id==='V4') {
      op=(x,y)=>x^y; gens=[1,2]; labels=['1',r,s,r+s];
    } else {
      const q=id==='Q8', m=q?4:n;
      size=2*m; gens=[1,m];
      op=(x,y)=>(x%m+(x>=m?-y%m:y%m)+m+(q&&x>=m&&y>=m?2:0))%m+((x>=m)!==(y>=m)?m:0);
      labels=q?['1','i','−1','−i','j','k','−j','−k']:seq(size).map(i=>join(powerLabel(r,i%m),i>=m?s:'1'));
    }
    const g=make(size,op,{id,cyclic,name:name(id),labels,gens});
    return g;
  }
  // A spanning tree fixes a word for each element. All remaining edges must agree.
  function words(g,gens=g.gens) {
    const paths=Array(g.n).fill(null), queue=[0];
    paths[0]=[];
    for(const x of queue) for(const c of gens){
      const y=g.t[x][c];
      if(!paths[y]){paths[y]=paths[x].concat(c);queue.push(y)}
    }
    return {paths,queue};
  }
  function extend(g,h,gens,images,tree=words(g,gens)) {
    const image=new Map(gens.map((c,i)=>[c,images[i]]));
    const f=tree.paths.map(p=>p?.reduce((y,c)=>h.t[y][image.get(c)],0));
    for(const x of tree.queue) for(const c of gens) {
      const y=g.t[x][c], actual=h.t[f[x]][image.get(c)];
      if(f[y]!==actual) return {f,error:{x,c,y,actual,path:tree.paths[x].concat(c),other:tree.paths[y]}};
    }
    return {f};
  }
  function homs(g,h,iso=false) {
    const tree=words(g), out=[];
    function choose(imgs) {
      if(imgs.length===g.gens.length){
        const {f,error}=extend(g,h,g.gens,imgs,tree);
        if(!error && (!iso||new Set(f).size===g.n))out.push(f);
        return;
      }
      const o=g.ord[g.gens[imgs.length]];
      for(const y of h.el)if(iso?h.ord[y]===o:o%h.ord[y]===0)choose(imgs.concat(y));
    }
    choose([]);return out;
  }
  function generatingSets(g) {
    const out=[g.gens];
    const add=a=>{if(!out.some(b=>a.join()==b.join())&&words(g,a).queue.length===g.n)out.push(a)};
    for(const x of g.el.slice(1))add([x]);
    if(!g.cyclic) {
      for(let i=1;i<g.n;i++) for(let j=i+1;j<g.n;j++)add([i,j]);
    }
    return out;
  }
  function automorphisms(g) {
    const maps=homs(g,g,true), index=new Map(maps.map((f,i)=>[f.join(),i]));
    const type={C2:'1',C3:'C₂',C4:'C₂',C5:'C₄',C6:'C₂',C7:'C₆',C8:'V₄',C9:'C₆',V4:'S₃',D3:'S₃',D4:'D₄',Q8:'S₄'}[g.id];
    const h=make(maps.length,(i,j)=>index.get(maps[j].map(x=>maps[i][x]).join()),{
      maps,id:'Aut'+g.id,name:'Aut('+g.name+')',type,cyclic:['1','C₂','C₄','C₆'].includes(type),
      labels:maps.map((f,i)=>g.cyclic?'σ'+sub(f[1]):i?'α'+sub(i):'Id')
    });
    // Pick a long first cycle, and then the smallest complementary generator.
    const ordered=h.el.slice(1).sort((a,b)=>h.ord[b]-h.ord[a]);
    h.gens=ordered.length?[ordered[0]]:[];
    if(words(h).queue.length<h.n){
      const y=h.el.slice(1).sort((a,b)=>h.ord[a]-h.ord[b]).find(y=>words(h,[...h.gens,y]).queue.length===h.n);
      h.gens.push(y);
    }
    return h;
  }
  function context(a,b) {
    const A=group(a), H=automorphisms(A), B=b==='hol'?H:group(b,'b');
    const maps=b==='hol'?[H.el]:homs(B,H);
    return {A,B,H,maps,hol:b==='hol'};
  }
  function preferred({A,B,H,maps},key) {
    if(!key)return 0;
    const i=maps.findIndex(f=>{
      if(key==='invert')return f[1]===0&&f[2]!==0;
      if(key==='cycle')return H.ord[f[1]]===3;
      const m=H.maps[f[1]];
      if(key==='inner'){
        const c=A.id==='D3'?3:1;
        return m.every((v,x)=>v===A.mul(A.mul(c,x),A.inv[c]));
      }
      return m[1]===key;
    });
    return Math.max(0,i);
  }
  function product({A,B,H},f) {
    const pair=(x,y)=>x+A.n*y, left=i=>i%A.n, right=i=>Math.floor(i/A.n);
    return make(A.n*B.n,(u,v)=>pair(A.mul(left(u),H.maps[f[right(u)]][left(v)]),B.mul(right(u),right(v))),{pair,left,right});
  }
  // Tables in a walk store "vertex, then generator". For left Cayley
  // graphs write a vertex as b x. Acting by a on the left gives
  // a (b x) = b (theta(b)^(-1)(a) x), while d (b x) = (d b) x.
  function opposite(g) {
    return {...g,...make(g.n,(x,y)=>g.mul(y,x))};
  }
  function reading(c,f,rtl) {
    const {A,B,H}=c;
    const view=rtl?{A:opposite(A),B:opposite(B),H:opposite(H)}:{A,B,H};
    view.originalMap=f;
    view.f=rtl?f.map(i=>H.inv[i]):f;
    view.G=product(view,view.f);
    view.normal=i=>{
      const x=view.G.left(i),b=view.G.right(i);
      return rtl?view.G.pair(H.maps[f[b]][x],b):i;
    };
    return view;
  }
  function label({A,B,H,hol,result},f) {
    if(result)return result;
    if(hol)return {V4:'S₄',D3:'S₃ × S₃',C5:'AGL₁(ℤ₅)',C7:'AGL₁(ℤ₇)',C3:'D₃',C4:'D₄',C6:'D₆'}[A.id]||'Hol('+A.name+')';
    const d=new Set(f).size;
    if(d===1&&A.id==='D3'&&B.id==='C2')return 'D₃ × C₂ ≅ D₆';
    if(d===1)return A.cyclic&&B.cyclic&&gcd(A.n,B.n)===1?'C'+sub(A.n*B.n):A.name+' × '+B.name;
    if(A.cyclic&&B.id==='C2'){
      const k=H.maps[f[1]][1];
      if(k===A.n-1)return 'D'+sub(A.n);
      if(A.n===8)return k===3?'SD₈':'SA₈';
    }
    switch(A.id+'/'+B.id) {
      case 'C5/C4':return d===4?'AGL₁(ℤ₅)':'Dic₁₀';
      case 'C3/C4':return 'Dic₆';
      case 'C7/C3':return 'C₇ ⋊ C₃';
      case 'C7/C6':return d===6?'AGL₁(ℤ₇)':d===3?'(C₇ ⋊ C₃) × C₂':'D₇ × C₃';
      case 'C9/C3':return 'M₂₇';
      case 'C4/C4':return 'C₄ ⋊₃ C₄';
      case 'V4/C3':return 'A₄';
      case 'Q8/C3':return 'SL₂(ℤ₃)';
      case 'C3/Q8':return 'Dic₁₂';
      case 'C3/V4':case 'D3/C2':return 'D₆';
      case 'D4/C2':case 'Q8/C2':{
        const m=H.maps[f[1]];
        if(A.el.some(c=>m.every((v,x)=>v===A.mul(A.mul(c,x),A.inv[c])))) {
          if(A.id==='Q8'||m[1]===1)return 'DQ₈';
          return 'D₄ × C₂';
        }
        if(A.id==='Q8')return 'SD₈';
        return 'D₈';
      }
    }
    return A.name+' ⋊ '+B.name;
  }
  // Enumerate subgroups by adjoining one generator. All strict containments
  // are found by testing generators. Keep only covers for the Hasse diagram.
  function lattice(g,sets) {
    const seen=new Set(), all=[];
    function add(gens) {
      const members=words(g,gens).queue.sort((x,y)=>x-y),key=members.join();
      if(seen.has(key))return;
      seen.add(key);
      all.push({members,gens,set:new Set(members),n:members.length});
    }
    if(sets){
      for(const members of sets){
        const gens=[];
        let paths=words(g,gens).paths;
        for(const x of members)if(!paths[x]){
          gens.push(x);paths=words(g,gens).paths;
        }
        add(gens);
      }
    }else{
      add([]);
      for(const s of all)for(let x=1;x<g.n;x++)if(!s.set.has(x))add([...s.gens,x]);
    }
    all.sort((a,b)=>a.n-b.n);
    for(const s of all){
      s.up=[];s.down=[];
      s.normal=g.el.every(x=>s.gens.every(c=>s.set.has(g.mul(g.mul(x,c),g.inv[x]))));
    }
    const inside=(s,t)=>s.gens.every(c=>t.set.has(c));
    for(const s of all)for(const t of all)if(s.n<t.n&&t.n%s.n===0&&inside(s,t)&&!s.up.some(u=>inside(u,t))){
      s.up.push(t);t.down.push(s);
    }
    return all;
  }
  return {seq,sub,sup,join,name,examples,make,group,words,extend,homs,generatingSets,automorphisms,context,preferred,product,reading,label,lattice};
})();
if(typeof module!=='undefined')module.exports=Algebra;
