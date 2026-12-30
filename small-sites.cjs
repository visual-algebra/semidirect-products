// Use both coordinates from the full Small Group Explorer diagram.
// Its y positions can vary even when the subgroup orders are consecutive.
const fs=require('node:fs'),vm=require('node:vm');
const source=['algebra','groups','geometry','polyhedra','diagrams'].map(n=>
  fs.readFileSync(__dirname+'/../small-groups/'+n+'.js','utf8')).join('\n;\n');
const diagrams=vm.runInNewContext(source+'\n;diagramsFor;', {});
module.exports=function smallSites(g){
  const svg=diagrams(g).lattice({gens:g.gens,notation:g.defaultNotation,mode:'elements',types:true,index:true,order:true,
    zoom:g.key!=='Q64'&&g.size>=32&&g.subgroups.length>=36||['C2x4','D3xV4'].includes(g.key)});
  const pts={};
  for(const [,id,x,y] of svg.matchAll(/data-sub="([^"]+)"[^>]*transform="translate\(([-.\d]+)[, ]+([-.\d]+)\)/g))pts[id]={x:+x,y:+y};
  if(g.subgroups.some(s=>!pts[s.id]))throw Error('Missing subgroup in '+g.key);
  const scale=Math.max(440,g.subgroups.length*1.8,Math.min(760,new Set(g.subgroups.map(s=>s.members.length)).size*56))/(pts.e.y-pts.G.y);
  const top=pts.G.y;
  for(const p of Object.values(pts)){p.x*=scale;p.y=45+(p.y-top)*scale}
  return pts;
};
