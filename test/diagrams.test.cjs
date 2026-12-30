const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const M=require('../math');
const D=vm.runInNewContext(fs.readFileSync(require.resolve('../draw'),'utf8')+'\nDraw;',{Algebra:M});
for(const [a,b] of new Map(M.examples.map(p=>[p.slice(0,2).join('/'),p])).values()){
  test(a+' by '+b+' · edges of every action in every layout',()=>{
    const c=M.context(a,b),{A,B}=c;
    for(const f of c.maps) {
      const G=c.G=M.product(c,f);
      const state={u:6,f,ag:A.gens,bg:B.gens,popped:[],linked:[],labels:true,showA:true,showB:true};
      for(const layout of [0,1,2,...(A.cyclic&&B.n<=6?[3]:[])]){
        const {lines,tags,pts}=D.scene(c,{...state,layout});
        assert.equal(tags.length,G.n);
        assert.equal(new Set(pts.map(p=>p.join())).size,G.n);
        for(const [kind,gens] of [['a',A.gens],['b',B.gens]]){
          for(const [k,x] of gens.entries()){
            const color=D.colors[kind][k],g=kind==='a'?x:G.pair(0,x);
            const targets=new Map();
            for(const [i,j,c,directed] of lines){
              if(c!==color)continue;
              assert.equal(directed,G.ord[g]!==2);
              targets.set(i,j);
              if(!directed)targets.set(j,i);
            }
            for(const v of G.el)assert.equal(targets.get(v),G.mul(v,g));
          }
        }
      }
    }
  });
}
test('The initial construction separates insertion, rewiring, connecting and popping',()=>{
  const c=M.context('C5','C4'),f=c.maps[1];c.G=M.product(c,f);
  const s={layout:0,f,ag:[1],bg:[1],popped:[],linked:[],labels:true,showA:true,showB:true};
  const frame=u=>D.scene(c,s,u);
  assert.equal(frame(2).tags.length,0);
  assert.equal(frame(3).tags.length,20);
  assert.equal(frame(4).lines.length,20);
  assert.equal(frame(5).lines.length,40);
  assert.equal(frame(5).tags[7][1],'a²');
  assert.equal(frame(6).tags[7][1],'a²b');
  const partial=D.scene(c,{...s,manual:true,linked:[2]},4);
  assert.equal(partial.lines.length,24);
  for(const [x,y,color] of partial.lines)if(color===D.blue){
    assert.equal(x%5,2);assert.equal(y%5,2);
  }
});
test('Connect splits one blue arrow at a time around C4',()=>{
  const c=M.context('C5','C4'),f=c.maps[1];c.G=M.product(c,f);
  const s={layout:0,f,ag:[1],bg:[1],popped:[],linked:[],showA:true,showB:true};
  for(let k=0;k<=4;k++){
    const blue=D.scene(c,s,4+k/4).lines.filter(line=>line[2]===D.blue);
    assert.equal(blue.length,k*5);
    for(const [x,y] of blue){
      assert.ok(x<k*5);
      assert.equal(y,(x+5)%20);
    }
  }
});

test('Four balloons stay compact and five blue lanes remain distinct',()=>{
  const c=M.context('C5','C4'),f=c.maps[1];c.view=M.reading(c,f,false);
  const s={layout:0,f,ag:[1],bg:[1],popped:[],linked:[],showA:true,showB:true};
  for(const [width,height] of [[840,490],[630,525]]){
    const {pts,lines}=D.scene(c,s,5,undefined,width,height);
    const dx=pts[15][0]-pts[0][0],dy=pts[5][1]-pts[0][1];
    assert.ok(dx/dy>=1&&dx/dy<=1.26);
    const lanes=lines.filter(([i,j,color])=>color===D.blue&&i>=5&&i<10)
      .map(([i,j,c,d,bend])=>pts[i][1]+bend/2).sort((a,b)=>a-b);
    assert.equal(lanes.length,5);
    assert.ok(lanes.slice(1).every((v,i)=>v-lanes[i]>15));
  }
});
