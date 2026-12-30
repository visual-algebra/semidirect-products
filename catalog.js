// The input is one representative (N,H) per Aut(G)-orbit of splittings.
// Recover the action by conjugating N by H in the original group.
const Products=(()=>{
  const M=typeof module==='undefined'?Algebra:require('./math');
  const groups=typeof module==='undefined'?ProductGroups:require('./catalog-data');
  const known=new Set(M.examples.flatMap(([a,b])=>[a,b]));
  const find=k=>groups.find(g=>g.key===k);
  function context(group,row){
    const {t,sites}=group,{A:a,B:b}=row;
    function factor({name,id,els,gens},side){
      if(known.has(id)||/^C\d+$/.test(id))return M.group(id,side);
      const labels=els.map((_,i)=>i?side+M.sub(i):'1');
      return M.make(els.length,(i,j)=>els.indexOf(t[els[i]][els[j]]),{name,id,labels,gens});
    }
    const A=factor(a,'a'),B=factor(b,'b');
    const action=b.els.map(y=>a.els.map(x=>a.els.indexOf(t[t[y][x]][t[y].indexOf(0)])));
    const image=Array.from(new Map(action.map(p=>[p.join(),p])).values());
    const limited=!known.has(A.id)&&!A.cyclic;
    function actionGroup(){
      const images=image.map(p=>p.join());
      const H=M.make(image.length,(i,j)=>images.indexOf(image[j].map(x=>image[i][x]).join()),{
        name:'im θ',type:'order '+image.length,id:'AutImage',maps:image,gens:[],
        labels:image.map((_,i)=>i?'α'+M.sub(i):'Id')
      });
      H.cyclic=H.ord.includes(H.n);
      for(const x of H.el.slice().sort((x,y)=>H.ord[y]-H.ord[x]))if(!M.words(H).paths[x])H.gens.push(x);
      return H;
    }
    const H=limited?actionGroup():M.automorphisms(A);
    if(!limited&&!H.type)H.type='U'+M.sub(A.n);
    const f=action.map(p=>H.maps.findIndex(m=>p.join()===m.join()));
    const embedding=b.els.flatMap(y=>a.els.map(x=>t[x][y]));
    const inverse=[];embedding.forEach((v,i)=>inverse[v]=i);
    const positions=sites.map(([members,x,y,type])=>[members.map(i=>inverse[i]),x,y,type]);
    return {A,B,H,maps:[f],limited,positions,embedding,fixed:true,result:group.name};
  }
  return {groups,find,context};
})();
if(typeof module!=='undefined')module.exports=Products;
