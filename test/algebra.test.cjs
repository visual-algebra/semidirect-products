const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../math');
const pairs=new Map();
for(const [a,b] of M.examples)for(const p of [[a,b],[b,a],[a,'hol'],[b,'hol']])pairs.set(p.join('/'),p);
for(const [id,[a,b]] of pairs)test(id,()=>{
  const c=M.context(a,b),{A,B,H,maps}=c;
  assert.deepEqual(H.maps[0],A.el);
  assert.equal(M.words(H).queue.length,H.n);
  assert.ok(maps.length>=1);
  for(const f of maps){
    for(const x of B.el)for(const y of B.el)assert.equal(f[B.mul(x,y)],H.mul(f[x],f[y]));
    const G=M.product(c,f);
    for(const i of G.el){
      assert.equal(G.t[i][G.inv[i]],0);
      assert.equal(G.t[G.inv[i]][i],0);
      assert.equal(G.n%G.ord[i],0);
      for(const j of G.el)for(const k of G.el)if(G.mul(G.mul(i,j),k)!==G.mul(i,G.mul(j,k)))assert.fail('Associativity');
    }
    for(const x of B.el)for(const a of A.el){
      const b=G.pair(0,x);
      assert.equal(G.mul(G.mul(b,a),G.inv[b]),H.maps[f[x]][a]);
    }
    if(G.n<=64){
      const subs=M.lattice(G);
      assert.ok(subs.some(s=>s.n===A.n&&s.normal&&s.members.every(i=>G.right(i)===0)));
      assert.ok(subs.some(s=>s.n===B.n&&s.members.every(i=>G.left(i)===0)));
      for(const s of subs)for(const u of s.up){
        assert.ok(s.members.every(i=>u.set.has(i)));
        assert.ok(!subs.some(t=>s.n<t.n&&t.n<u.n&&s.members.every(i=>t.set.has(i))&&t.members.every(i=>u.set.has(i))));
      }
    }
  }
});
test('Book maps and product orders',()=>{
  const c=M.context('C5','C4');
  assert.deepEqual(c.maps.map(f=>f.map(x=>c.H.maps[x][1])),[[1,1,1,1],[1,2,4,3],[1,3,4,2],[1,4,1,4]]);
  assert.deepEqual(c.maps.map(f=>M.product(c,f).ord[11]),[10,2,2,10]);
  assert.deepEqual(c.maps.map(f=>M.lattice(M.product(c,f)).length),[6,14,14,10]);
  const g=M.product(c,c.maps[1]);
  assert.equal(g.mul(5,1),g.mul(2,5));
  assert.equal(g.mul(1,5),g.mul(5,3));
});
test('Actions on Q8 and D4 and the two inner products',()=>{
  const [q,d]=['Q8','D4'].map(a=>M.context(a,'C2'));
  assert.equal(q.H.n,24);
  assert.equal(q.maps.length,10);
  assert.equal(d.maps.length,6);
  for(const c of [q,d]){
    const f=c.maps[M.preferred(c,'inner')];
    assert.equal(M.label(c,f),'DQ₈');
    const G=M.product(c,f),center=G.el.filter(i=>G.el.every(j=>G.mul(i,j)===G.mul(j,i)));
    assert.equal(center.length,4);
    assert.ok(center.some(i=>G.ord[i]===4));
    assert.equal(G.ord.filter(x=>x===2).length,7);
  }
});
test('Failed trial labels have conflicting path witnesses',()=>{
  for(const [a,b,k] of [['C4','C3',3],['C5','C2',2],['C7','C3',3]]){
    const c=M.context(a,b),{H,B}=c;
    const {f,error}=M.extend(B,H,B.gens,[H.maps.findIndex(m=>m[1]===k)]);
    assert.ok(error);assert.notEqual(f[error.y],error.actual);assert.equal(error.y,0);
  }
});
