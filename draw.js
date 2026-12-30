const Draw=(()=>{
  const {words,join}=Algebra;
  const red='#ff0000', blue='#0000ff', purple='#7542b5', green='#087665', ink='#193544';
  const colors={a:[red,'#3caa13','#d287ff','#12928e'],b:[blue,'#ea7400','#5264b9','#be329c'],h:[purple,'#c14793','#087665','#ea7400']};
  const clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const mix=(a,b,t)=>a+(b-a)*t, point=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
  const orbit=(i,n,r,x=0,y=0,start=-Math.PI/2)=>[x+r*Math.cos(start-2*Math.PI*i/n),y+r*Math.sin(start-2*Math.PI*i/n)];
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function svgLabel(str){
    if(String(str).includes('<'))return str;
    return String(str).replace(/[₀-₉]+|[⁰¹²³⁴⁵⁶⁷⁸⁹]+|[a-zα-ω]+/gi,t=>{
      if(/^[a-zα-ω]/i.test(t))return t==='Id'?t:'<tspan class="mi">'+t+'</tspan>';
      const dy=/^[₀-₉]/.test(t)?.24:-.56;
      return '<tspan font-size="71%" dy="'+dy+'em">'+t.normalize('NFKC')+'</tspan><tspan dy="'+(-dy*.71)+'em">​</tspan>';
    });
  }
  const text=(x,y,str,size=16,color=ink,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle" dominant-baseline="central" ${extra}>${svgLabel(str)}</text>`;
  const circ=([x,y],r,bg,stroke='none',sw=1,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${bg}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;
  const group=(content,opacity=1,extra='')=>opacity<=0?'':`<g opacity="${opacity}" ${extra}>${content}</g>`;
  function arrow(p,q,r,color,width=2,bend=0,directed=true,extra='',tip=width*3.6) {
    const [x,y]=p,dx=q[0]-x,dy=q[1]-y,len=Math.hypot(dx,dy);
    if(len<=r*1.95||!len)return '';
    const cx=x+dx/2-dy/len*bend,cy=y+dy/2+dx/len*bend;
    const t=Math.atan2(cy-y,cx-x), u=Math.atan2(q[1]-cy,q[0]-cx);
    const tipL=directed?Math.min(tip,(len-1.8*r)*.55+Math.abs(bend)*.25):0;
    const ex=q[0]-(r+.5)*Math.cos(u),ey=q[1]-(r+.5)*Math.sin(u);
    const ax=ex-Math.cos(u)*tipL,ay=ey-Math.sin(u)*tipL;
    const wx=Math.sin(u)*tipL*.46,wy=-Math.cos(u)*tipL*.46;
    return `<path d="M ${x+r*Math.cos(t)} ${y+r*Math.sin(t)} Q ${cx} ${cy} ${ex-Math.cos(u)*tipL*.77} ${ey-Math.sin(u)*tipL*.77}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`+
      (directed?`<path fill="${color}" d="M ${ex} ${ey} L ${ax+wx} ${ay+wy} ${ax-wx} ${ay-wy} Z"/>`:'');
  }
  function edges(g,gens){
    const out=[];
    gens.forEach((c,k)=>{for(const x of g.el){const y=g.t[x][c],dir=g.ord[c]!==2;
      if(dir||x<y)out.push({x,y,c,k,dir})}});
    return out;
  }
  // Stagger the ends of a rewiring while keeping each source on its vertex.
  function sweep(p,q,t){
    const [x,y]=point(p,q,t), curve=Math.sin(t*Math.PI)*.26;
    return [x-(q[1]-p[1])*curve,y+(q[0]-p[0])*curve];
  }
  // Test a small family of quadratic arcs against the other vertices.
  function route(pts,i,j,r,preferred=0) {
    const p=pts[i],q=pts[j],dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy);
    if(!len)return 0;
    const obstacles=[];
    for(let k=0;k<pts.length;k++){
      if(k===i||k===j)continue;
      const x=pts[k][0]-p[0],y=pts[k][1]-p[1],along=(x*dx+y*dy)/(len*len);
      if(along<=0||along>=1)continue;
      const away=(y*dx-x*dy)/len;
      if(Math.abs(away)<r*7)obstacles.push([along,away]);
    }
    let best=Infinity,choice=preferred;
    for(const scale of [0,2.2,-2.2,3.4,-3.4,4.5,-4.5,6,-6,7.5,-7.5,9,-9]){
      const bend=scale?scale*r:preferred;
      let penalty=Math.abs(bend-preferred)*.1+Math.abs(bend)*.015;
      for(const [t,away] of obstacles){
        const gap=Math.abs(away-2*t*(1-t)*bend)/Math.hypot(1,(2-4*t)*bend/len);
        if(gap<r*1.38)penalty+=3*(r*1.38-gap)**2;
      }
      if(penalty<best){best=penalty;choice=bend}
      if(!scale&&penalty<=Math.abs(bend)*.015)break;
    }
    return choice;
  }
  function round(g,r,ox=0,oy=0,gens=g.gens){
    if(g.n===1)return [[ox,oy]];
    if(g.id==='V4')return [0,1,3,2].map(i=>orbit(i,4,r,ox,oy,-Math.PI/4));
    if(g.id?.startsWith('D')||g.id==='Q8'){
      const [u,v]=gens, refl=g.ord[u]===2&&g.ord[v]===2;
      if(refl){const pts=[];let a=0;for(let j=0;j<g.n;j++){pts[a]=orbit(j,g.n,r,ox,oy);a=g.mul(a,j%2?v:u)}return pts}
      const pts=[],m=g.n/2;
      for(let j=0;j<m;j++){
        const a=orbit(j,m,r,ox,oy,m===4?-Math.PI/4:-Math.PI/2);
        // Stagger the quaternion cycles so a long edge never retraces
        // the short edge to the opposite inner vertex.
        pts[j]=a;
        pts[m+j]=g.id==='Q8'?orbit(j,m,r*.52,ox,oy,0):point([ox,oy],a,.50);
      }
      return pts;
    }
    if(g.id?.startsWith('Aut')) {
      const pts=[],c=gens[0],m=g.ord[c];
      let j=0;
      for(const x of g.el)if(!pts[x]){
        let y=x;
        for(let i=0;i<m;i++){
          pts[y]=orbit(j*m+i,g.n,r,ox,oy);y=g.mul(y,c);
        }
        j++;
      }
      return pts;
    }
    return g.el.map(i=>orbit(i,g.n,r,ox,oy,g.n===2?0:-Math.PI/2));
  }
  function quaternionBend(p,q,center,r){
    const x=p[0]-center[0],y=p[1]-center[1],u=q[0]-center[0],v=q[1]-center[1];
    const sign=Math.sign(x*v-y*u);
    if(Math.min(Math.hypot(x,y),Math.hypot(u,v))>r*.9)return -sign*r*.32;
    return dist(p,q)>r*1.27?sign*r*.15:0;
  }
  function mini(g,map,gens=g.gens,side='a',size=100,labels=false,relabel=false,select=-1,previous=map,t=1) {
    const r=Math.min(105/g.n,labels?(g.n>6?7:8.2):3.45);
    const pts=round(g,40,50,50,gens),loc=i=>pts[relabel?i:map[i]];
    let html='';
    for(const e of edges(g,gens)){
      const oldTarget=previous[g.mul(previous.indexOf(map[e.x]),e.c)];
      const start=e.dir||relabel?loc(e.x):sweep(pts[previous[e.x]],loc(e.x),t);
      const end=relabel?loc(e.y):sweep(pts[e.dir?oldTarget:previous[e.y]],loc(e.y),t);
      html+=arrow(start,end,r,colors[side][e.k],labels?1.25:2.7,g.id==='Q8'?quaternionBend(start,end,[50,50],40):0,e.dir,'',labels?5.2:10);
    }
    for(const i of g.el) {
      const p=relabel?sweep(pts[previous.indexOf(map[i])],loc(i),t):loc(i);
      html+=circ(p,r,i===select?'#ffedb4':'#dfe1e3','#516a75',labels?.7:1.4);
      if(labels)html+=text(...p,g.labels[map[i]],Math.min(r*1.48,3*r/(.7+g.labels[map[i]].length)),ink,'font-style="italic"');
    }
    return html;
  }
  function svg(body,w=100,h=100,cls='staticGraph',title='Cayley graph'){
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" class="${cls}" aria-label="${title}" font-family="Times New Roman,serif">${body}</svg>`;
  }
  function coordinates(g,w,h,gens,margin) {
    const pts=[], c=gens[0], n=g.n, m=g.ord[c]||1;
    if(n===1)return [[w/2,h/2]];
    if(n===2)return [[margin,h/2],[w-margin,h/2]];
    // The six four-cycles in Aut(Q8) form the square faces of a truncated
    // octahedron. Put opposite squares at the center and the perimeter.
    if(g.id==='AutQ8'&&gens.join()==='1,8'){
      const put=(x,y,r,indices)=>indices.forEach((v,i)=>{
        const [a,b]=orbit(-i,4,r,x,y);
        pts[v]=[w*(.5+a),h*(.5+b)];
      });
      put(0,0,.45,[4,5,6,7]);
      put(0,0,.079,[0,1,2,3]);
      put(0,-.239,.074,[9,10,8,11]);
      put(.239,0,.074,[14,13,15,12]);
      put(0,.239,.074,[16,18,17,19]);
      put(-.239,0,.074,[22,20,23,21]);
      return pts;
    }
    if(n===2*m&&m>=3&&gens.length===2&&g.ord[gens[1]]===2) {
      let v=0;
      for(let i=0;i<m;i++){
        const p=orbit(i,m,1,0,0,m===4?-Math.PI/4:-Math.PI/2);
        const loc=scale=>[w/2+p[0]*(w/2-margin)*scale,h/2+p[1]*(h/2-margin)*scale];
        pts[v]=loc(1);pts[g.mul(v,gens[1])]=loc(.48);v=g.mul(v,c);
      }
      return pts;
    }
    if(n<=4){
      const list=n===3?[[.5,0],[0,1],[1,1]]:[[0,0],[0,1],[1,1],[1,0]];
      const order=m===n?words(g,gens).queue:[0,c,g.mul(c,gens[1]),gens[1]];
      order.forEach((v,i)=>pts[v]=[margin+list[i][0]*(w-margin*2),margin+list[i][1]*(h-margin*2)]);
      return pts;
    }
    if(n<=9&&m===n){
      const order=words(g,gens).queue;
      order.forEach((v,i)=>{
        const [x,y]=orbit(i,n,1,0,0,n%2===0?-Math.PI/2+Math.PI/n:-Math.PI/2);
        pts[v]=[w/2+x*(w/2-margin),h/2+y*(h/2-margin)];
      });
      return pts;
    }
    const cols=n>12?6:Math.ceil(n/2),rows=Math.ceil(n/cols);
    let j=0;
    for(const x of g.el)if(!pts[x]){
      let y=x;
      for(let i=0;i<m;i++) {
        const row=Math.floor(j/cols),col=row%2?cols-1-j%cols:j%cols;
        pts[y]=[margin+col*(w-2*margin)/(cols-1),margin+row*(h-2*margin)/(rows-1)];
        j++;y=g.mul(y,c);
      }
    }
    return pts;
  }
  function autoGraph(C,S,which='H',focus=-1,progress=1,compact=false) {
    const {A,B,H}=C.view||C,h=which==='H'?H:B;
    const n=h.n,w=compact&&n<=8?320:n===24?600:420,tall=compact&&n<=8?(n<=2?120:300):n===24?600:n>9?370:n>4&&!h.cyclic?405:325,big=compact||n>8||which==='B',r=compact&&n<=8?31:big?(n>12?19:24):n<=4?54:h.cyclic?38:26;
    const p=coordinates(h,w,tall,h.gens,r+21);
    if(compact&&h.cyclic&&n>2&&n<=8){
      words(h).queue.forEach((v,i)=>p[v]=orbit(i,n,112,w/2,tall/2,n===4?-Math.PI/4:0));
    }
    let html='';
    const es=edges(h,h.gens);
    for(const e of es){
      const bend=route(p,e.x,e.y,r);
      html+=arrow(p[e.x],p[e.y],r+1,which==='H'?colors.h[e.k]:colors.b[e.k],2,bend,e.dir);
    }
    const order=words(h).queue;
    for(const i of h.el){
      const [x,y]=p[i],active=focus===i,visible=order.indexOf(i)<=progress*(n-1);
      const inside=which==='H'&&S.highlight&&S.f.includes(i)||which==='B'&&S.highlight&&!S.f[i];
      let body=circ(p[i],r,active?'#f1e6ff':inside?'#d6f4ea':'#dfe1e3',active?purple:inside?green:'#b8cacc',active?3:1.5);
      if(compact&&inside)body=circ(p[i],r,'#dcf5e2','#199341',3);
      if(compact&&active)body=circ(p[i],r+5,'none',purple,3)+body;
      if(!big)body+=`<g transform="translate(${x-r*.63} ${y-r*.85}) scale(${r*.0126})">${mini(A,H.maps[i],S.ag)}</g>`;
      // Keep captions inside their own disk, clear of all incident arrows.
      const label=svgLabel;
      body+=text(x,big?y-(which==='B'?r*.34:0):y+r*.61,label(h.labels[i]),compact&&n<=8?27:big?Math.min(17,r*.72):Math.min(19,r*.45),compact?(inside?'#116e32':ink):which==='H'?purple:blue,'font-weight="400" paint-order="stroke" stroke="white" stroke-width="3"');
      if(which==='B'&&visible)body+=text(x,y+r*.38,label(H.labels[S.f[i]]),Math.min(16,r*.66),purple,'paint-order="stroke" stroke="white" stroke-width="4"');
      if(!compact&&which==='H'&&S.highlight&&!S.f.includes(i))body=group(body,.4);
      html+=group(body,1,compact?`data-image="${i}" data-in-image="${inside}" role="button" tabindex="0" aria-pressed="${active}" aria-label="${h.labels[i]}, ${inside?'in image':'outside image'}"`:which==='H'?`data-auto="${i}" tabindex="0" role="button" aria-label="${h.labels[i]}"`:`data-bnode="${i}" tabindex="0" role="button" aria-label="${h.labels[i]}"`);
    }
    return svg(html,w,tall,compact?'image-graph':'staticGraph',h.name);
  }

  // Grid columns record the A-coordinate or the position in the local A graph.
  function grid(C,S,w,h,layout){
    const {A,B,H,G}=C,pts=[];
    for(const v of G.el){
      const j=G.right(v),x=G.left(v);
      const i=layout===2?H.maps[S.f[j]].indexOf(x):x;
      pts[v]=layout===3?orbit(i,A.n,h*(.435-.30*j/Math.max(1,B.n-1)),w/2,h/2):
        [w*.105+i*w*.79/Math.max(1,A.n-1),B.n===1?h/2:h*.14+j*h*.72/(B.n-1)];
    }
    return pts;
  }
  function scene(C,S,u=S.u,layouts=[S.layout,S.layout,1],width=840,height=490,actionChange) {
    if(C.view){
      if(actionChange&&S.rtl)actionChange=[actionChange[0].map(i=>C.H.inv[i]),actionChange[1]];
      C=C.view; S={...S,f:C.f};
    }
    const {A,B,H,G}=C,w=width,h=height,n=B.n;
    const [l1,l2,lt]=layouts;
    const stage=clamp(u),inflate=smooth(u-1),insert=smooth(u-2),rewire=smooth(u-3),connect=smooth(u-4),pop=smooth(u-5);
    const large=n<=4,narrow=w<700;
    const R=Math.min(n>24?h*.064:n>18?h*.081:Infinity,n===2?h*.248:large?h*.202:n<=6?h*.158:n<=9?h*.128:h*.097,large?w*.181:n<=8?w*.112:w*.074);
    const br=mix(large?27:17,R,inflate);
    const pad=large?Math.min(w*(narrow?.247:.28),R*1.96):R+25;
    const ctr=coordinates(B,w,h,S.bg,pad);
    if(large&&n>1){
      const margin=R+(n===4?16:Math.max(17,h*.05));
      if(n===2){ctr[0]=[w*.26,h/2];ctr[1]=[w*.74,h/2]}
      else {
        for(const p of ctr){
          if(n===4)p[0]=w/2+Math.sign(p[0]-w/2)*Math.min(w/2-pad,.625*(h-2*margin));
          p[1]=p[1]<h/2?margin:h-margin;
        }
      }
    }
    if(!large){
      const ys=ctr.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys);
      for(const p of ctr)p[1]=R+21+(p[1]-lo)*(h-2*R-42)/(hi-lo);
    }
    const slot=round(A,R*(A.n>=6?.77:.712),0,0,S.ag);
    const small=A.id==='Q8'||A.id[0]==='D';
    const nr=Math.min(R*1.85/A.n,R*(small?.131:A.n>6?.151:.179),21);
    const gridR=Math.min(20,w*.29/A.n,h*.285/B.n);
    const size=l=>l===3?Math.min(18,56/Math.max(1,n-1)):l?gridR:nr;
    const radius=mix(size(l1),size(l2),lt);
    const base=G.el.map(v=>{
      const center=ctr[G.right(v)],local=slot[G.left(v)];
      return [center[0]+local[0],center[1]+local[1]];
    });
    const from=l1?grid(C,S,w,h,l1):base,to=l2?grid(C,S,w,h,l2):base;
    let pts=G.el.map(v=>point(from[v],to[v],lt));
    if(S.moves)for(const [i,delta] of Object.entries(S.moves))pts[i]=[pts[i][0]+delta[0],pts[i][1]+delta[1]];
    const onGrid=mix(+!!l1,+!!l2,lt),rings=mix(+(l1===3),+(l2===3),lt),order=words(B,B.gens).queue;
    let halos='',skin='',aEdges='',bEdges='',vertices='',badge='';
    const tags=[],lines=[];
    const label=(v,global=false)=>{
      const a=A.labels[G.left(v)],b=B.labels[G.right(v)];
      if(!global)return a;
      if(S.pairs)return '('+A.labels[G.left(C.normal?C.normal(v):v)]+', '+b+')';
      return S.rtl?join(b,a):join(a,b);
    };
    const byHand=S.manual&&u>=4&&u<6;
    const be=edges(B,S.bg),ae=edges(A,S.ag);
    const seenEdge=(u,v)=>S.trail?.some((s,i,ar)=>i&&(ar[i-1]===u&&s===v||ar[i-1]===v&&s===u));
    const showBalloon=j=>S.manual&&u>=5&&S.popped.includes(j)?0:(1-onGrid)*(1-pop);
    for(const j of B.el){
      const matches=S.imageFocus!=null&&C.originalMap?.[j]===S.imageFocus;
      const p=ctr[j],color=matches?green:S.highlight&&!S.f[j]?green:blue;
      const visible=showBalloon(j),assigned=clamp(stage*n-order.indexOf(j));
      const thick=large?1.8:1.4;
      const bg=matches||S.highlight&&!S.f[j]?'#def4ea':inflate?'#edf5ff':'#f5f9ff';
      const outside=large&&p[0]!==w/2;
      const ax=outside?p[0]+(p[0]<w/2?-1:1)*(narrow?br*.82+13:br+50):p[0];
      const ay=outside?p[1]-(narrow?br*.91:0):p[1]-br-(large?12:10);
      
      const ts=large?narrow?22:20:16;
      let balloon=circ(p,br,bg,color,thick,inflate?'fill-opacity=".87" stroke-opacity=".75"':'');
      if(inflate<1)balloon+=group(text(...p,B.labels[j],large?25:18,blue,'font-style="italic"'),1-inflate);
      skin+=group(balloon,visible,`data-balloon="${j}"`);
      if(visible&&assigned){
        const tx=outside?ax:p[0],ty=outside?ay:Math.max(10,ay);
        const line=`<tspan fill="${blue}" font-style="italic">${svgLabel(B.labels[j])}</tspan><tspan fill="#6f8290">${S.rtl?" ∶ ":" ↦ "}</tspan><tspan fill="${purple}">${svgLabel(H.labels[S.f[j]])}</tspan>`;
        badge+=group(text(tx,ty,inflate>.5?line:H.labels[S.f[j]],ts,purple,'paint-order="stroke" stroke="#fdfefd" stroke-width="5" font-weight="500"'),visible*assigned);
      }
    }
    // Follow the blue generator around each cycle. Hold briefly between pairs.
    const visit=words(B,S.bg).queue;
    be.sort((a,b)=>a.k-b.k||visit.indexOf(a.x)-visit.indexOf(b.x));
    if(S.showB)for(const [index,{x:j,y:k,k:gen,dir,c}] of be.entries()){
      const split=smooth(((u-4)*be.length-index)/.85);
      const color=colors.b[gen],p=ctr[j],q=ctr[k];
      const opacity=byHand?1-S.linked.length/A.n:1-smooth(split*2.4);
      const outerCurve=(!large&&dist(p,q)>w*.5)?50:0;
      if(opacity>0){
        halos+=group(arrow(p,q,br,color,large?4.6:3.1,outerCurve,dir,'',large?14:10),opacity);
        const center=point(p,q,.5);
        if(large)halos+=group(text(center[0]+(p[0]===q[0]?18:0),center[1]-(p[0]===q[0]?0:16),B.labels[c],20,color,'font-style="italic"'),opacity);
      }
      for(const a of A.el){
        const t=byHand?+S.linked.includes(a):split;if(!t)continue;
        const i=G.pair(a,j),v=G.pair(a,k);
        const start=point(p,pts[i],t),end=point(q,pts[v],t),r=mix(br,radius,t);
        const lit=seenEdge(i,v),fade=S.hover!=null&&S.hover!==a||S.trail?.length>1&&!lit;
        const horiz=Math.abs(q[0]-p[0])>Math.abs(q[1]-p[1]);
        
        const lane=horiz?slot[a][0]:slot[a][1];
        const dirSign=horiz?Math.sign(q[0]-p[0]):-Math.sign(q[1]-p[1]);
        // Paired vertices of a pentagon share a height. Separate their
        // horizontal arcs in the shorter span without crossing the next pair.
        const pentagon=A.n===5&&n===4;
        const preferred=(pentagon?(horiz?[-22,-52,68,-66,50]:[0,-65,22,-22,65])[a]*R/99:
            Math.abs(lane)<.01?0:Math.sign(lane)*R*.45)*dirSign;
        const curve=onGrid===1||G.n>64?0:pentagon&&horiz?preferred:route(base,i,v,nr,preferred);
        const wrap=Math.abs(j-k)>1;
        const aligned=Math.abs(pts[i][0]-pts[v][0])<2;
        const gridBend=wrap&&aligned?(pts[i][0]<w/2?-1:1)*Math.min(103,w*.72/A.n):wrap?-36:0;
        const routed=onGrid===1&&!rings&&wrap&&G.n<=64?route(pts,i,v,radius,gridBend):gridBend;
        const bend=mix(mix(curve,routed,onGrid),wrap?radius*3.9:0,rings)*t;
        const active=lit||S.hover===a;
        bEdges+=group(arrow(start,end,r,color,active?3.8:Math.min(1.85,radius*.175),bend,dir,'',active?10:Math.min(8.4,radius*.72)),clamp(t*3)*(fade?.14:1));
        lines.push([i,v,color,dir,bend]);
      }
    }
    if(insert>0)for(const j of B.el){
      const m=H.maps[S.f[j]],mapped=i=>G.pair(i,j);
      if(S.showA)for(const e of ae){
        const mi=mapped(m[e.x]),mv=mapped(m[e.y]);
        const old=actionChange?H.maps[actionChange[0][j]]:A.el;
        const t=actionChange?actionChange[1]:rewire;
        const oldEnd=mapped(old[A.mul(old.indexOf(m[e.x]),e.c)]);
        const x=e.dir?pts[mi]:sweep(pts[mapped(old[e.x])],pts[mi],t);
        const y=sweep(pts[e.dir?oldEnd:mapped(old[e.y])],pts[mv],t);
        const color=colors.a[e.k],lit=seenEdge(mi,mv);
        const span=Math.abs(y[0]-x[0]),dx=w*.79/(A.n-1);
        const bend=A.id==='Q8'&&onGrid<1?quaternionBend(x,y,ctr[j],R*.77)*(1-onGrid):span>dx*1.1?(j===0&&x[0]>y[0]?1:-1)*Math.min(104,h*.68/B.n)*(span>dx*2.2?1:.92)*(onGrid-rings):0;
        const fade=S.trail?.length>1&&!lit||S.hover!=null&&connect>0;
        aEdges+=group(arrow(x,y,radius,color,lit?4:Math.min(2.85,radius*.22),bend,e.dir,'',Math.min(11,radius*.7)),insert*(fade?.22:1));
        lines.push([mi,mv,color,e.dir,bend]);
      }
      for(const a of A.el){
        const i=mapped(a),p=pts[i],sel=S.selected===i||S.hover===a;
        const global=S.global??(pop>.46||S.popped.includes(j));
        const str=label(i,global),ord=G.ord[i];
        const bg=S.imageFocus!=null&&C.originalMap?.[j]===S.imageFocus?'#b6f1cb':S.subset?.includes(i)?'#ffe193':S.colorOrders?orderColor(ord):sel?'#ffecaa':'#dfe1e3';
        const edge=sel?'#a06a08':S.trail?.includes(i)?green:'#516a75';
        const fs=Math.min(radius*1.19,(radius*3.55)/(str.length+.55));
        let node=circ(p,radius,bg,edge,sel?2.7:1.35);
        if(S.labels)node+=text(...p,str,fs,ink,'font-style="italic"');
        const tooltip=label(i,true)+(!S.error&&u>=5?' · order '+ord:'');
        vertices+=group('<title>'+tooltip+'</title>'+node,insert,`data-node="${i}" tabindex="0" role="button" aria-label="${tooltip}"`);
        tags.push([p,S.labels?str:'',bg,radius]);
      }
    }
    // The coset overlay follows the existing positions, never a new layout.
    let outlines='';
    if(S.bubbles&&pop>0){
      for(const j of B.el){
        const row=A.el.map(a=>pts[G.pair(a,j)]);
        const xs=row.map(p=>p[0]),ys=row.map(p=>p[1]);
        const pad=radius+Math.min(10,radius*.5);
        const x=Math.min(...xs)-pad,y=Math.min(...ys)-pad;
        const width=Math.max(...xs)-x+pad,height=Math.max(...ys)-y+pad;
        const style='data-coset="'+j+'" fill="#84929c" fill-opacity=".1" stroke="#8d989e" stroke-width="1.6"';
        if(rings>.5){
          const rad=h*(.435-.30*j/Math.max(1,n-1));
          outlines+=`<circle cx="${w/2}" cy="${h/2}" r="${rad}" fill="none" stroke="#84929c" stroke-opacity=".18" stroke-width="${pad*2}" data-coset="${j}"/>`;
        }else{
          const corner=onGrid<.5?Math.min(width,height)/2:pad;
          outlines+=`<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${corner}" ${style}/>`;
        }
      }
      outlines=group(outlines,pop);
    }
    return {body:outlines+skin+halos+bEdges+aEdges+vertices+badge,outlines,pts,tags,lines,w,h};
  }
  const orderColor=o=>`hsl(${(o*137.5+78)%360} 78% 85%)`;
  return {svg,scene,autoGraph,mini,arrow,edges,text,circ,group,orderColor,colors,clamp,point,smooth,red,blue,purple};
})();
