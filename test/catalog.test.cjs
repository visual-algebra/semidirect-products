const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'), fs=require('node:fs');
const M=require('../math'),P=require('../catalog');
const load=(file,expr,scope={})=>vm.runInNewContext(fs.readFileSync(require.resolve('../'+file),'utf8')+'\n'+expr,{Algebra:M,...scope});
const D=load('draw','Draw'),L=load('lattice','Lattice',{Draw:D,LatticeData:load('lattice-data','LatticeData'),CatalogLabels:load('catalog-data','CatalogLabels')});
test('Small Groups snapshot, direct products counted once',()=>{
  assert.equal(P.groups.length,137);
  assert.equal(P.groups.filter(g=>g.entries.length).length,110);
  assert.equal(P.groups.flatMap(g=>g.entries).length,226);
  assert.equal(P.find('Q8').entries.length,0);
  assert.deepEqual(P.find('D6').entries.map(e=>e.direct),[true,false,false,false]);
  assert.equal(P.find('DQ8').entries.length,3);
});
test('Every catalog action recovers the original group, conjugates and edges',()=>{
  for(const g of P.groups)for(const e of g.entries){
    const c=P.context(g,e),f=c.maps[0],emb=c.embedding;
    if(e.index!=null)assert.deepEqual(M.context(e.A.id,e.B.id).maps[e.index],f);
    const {A,B,H}=c;
    for(const h of [A,B,H])assert.equal(M.words(h).queue.length,h.n);
    assert.equal(new Set(emb).size,g.size);
    for(const rtl of [false,true]){
      c.view=M.reading(c,f,rtl);
      const G=c.G=c.view.G,points=G.el.map(i=>emb[c.view.normal(i)]);
      for(const x of G.el)for(const y of G.el)assert.equal(points[G.mul(x,y)],rtl?g.t[points[y]][points[x]]:g.t[points[x]][points[y]],g.key);
      const graph=D.scene(c,{rtl,u:6,layout:0,ag:A.gens,bg:B.gens,labels:true,showA:true,showB:true,popped:[],linked:[]});
      assert.equal(new Set(graph.pts.map(p=>p.join())).size,G.n,g.key);
      assert.doesNotMatch(graph.body,/NaN|undefined|Infinity/);
      c.lattice=L.build(c,0);
      assert.equal(c.lattice.all.length,g.sites.length,g.key);
      for(const s of c.lattice.all){
        const site=c.positions.find(([members])=>members.length===s.n&&members.every(x=>s.members.map(c.view.normal).includes(x)));
        assert.equal(s.x,site[1],g.key);
        assert.equal(s.y,site[2],g.key);
      }
      assert.equal(c.lattice.b.family.length,e.count,g.key);
      assert.equal(c.lattice.b.normal,e.direct);
      assert.ok(c.lattice.a.normal);
      const svg=L.graph(c,{width:100,classes:true},String,'G');
      assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
      assert.ok(svg.includes('data-factor="B" data-count="'+e.count+'"'));
    }
  }
});
test('Right-to-left coordinates for all book maps and swapped factors',()=>{
  for(const [x,y] of M.examples)for(const [a,b] of [[x,y],[y,x]]){
    const c=M.context(a,b);
    for(const f of c.maps){
      const {G,normal}=M.reading(c,f,true),g=M.product(c,f);
      for(const i of G.el)for(const j of G.el)assert.equal(normal(G.mul(i,j)),g.mul(normal(j),normal(i)));
    }
  }
});
