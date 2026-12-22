/**
 * The portfolio's illustrative materials exploration artwork.
 * Its synthetic surface and periodic lattices are not research data.
 * @param {CanvasRenderingContext2D} ctx
 */
export function createMaterialsRenderer(ctx) {
const W=1440,H=650, tau=Math.PI*2;
const bg='#101111', pale='#eeeae1', rust='#f9ce43', gold='#fef0a2', colors=['#1675ff','#20cee7','#4ce0bd','#82e28b','#ffce3d'];
const mix=(a,b,t)=>a+(b-a)*t, clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const resolution=13;
function height(u,v){
 return .18+.58*Math.exp(-((u-.69)**2+(v-.31)**2)*11)+.29*Math.exp(-((u-.25)**2+(v-.72)**2)*15)+.075*Math.cos(u*9+v*5);
}
function space(u,v,z=height(u,v)){return [303+(u-v)*224,489-(u+v)*115-z*133];}
function ramp(t){
 const c=[[19,81,192],[22,166,221],[47,210,176],[126,224,108],[250,206,61]];
 const v=clamp(t)*4,i=Math.min(3,Math.floor(v)),a=v-i;
 return c[i].map((n,k)=>Math.round(mix(n,c[i+1][k],a)));
}
const picks=[[.68,.32],[.30,.68],[.85,.46],[.54,.54]].map(x=>space(...x.map(n=>Math.round(n*(resolution-1))/(resolution-1))));
const tiles=[],vertices=[];
for(let i=0;i<resolution;i++)for(let j=0;j<resolution;j++){
 const u=i/(resolution-1),v=j/(resolution-1),z=height(u,v);
 vertices.push({u,v,z,p:space(u,v)});
 if(i<resolution-1&&j<resolution-1){
  const d=1/(resolution-1),q=[[u,v],[u+d,v],[u+d,v+d],[u,v+d]];
  tiles.push({depth:u+v,points:q.map(x=>space(...x)),z:q.reduce((a,x)=>a+height(...x)/4,0)});
 }
}
tiles.sort((a,b)=>b.depth-a.depth);vertices.sort((a,b)=>(b.u+b.v)-(a.u+a.v));
function path(list,stroke,width=1){ctx.beginPath();list.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
function dot(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill()}
function text(s,x,y,size=14,color=pale){ctx.fillStyle=color;ctx.font=size+'px monospace';ctx.fillText(s,x,y)}
function ring(x,y,r,color,width=1){ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
const modelColors={
 A:['#d0e7ff','#80a9cf','#354f72'],
 B:['#fff0ac','#e8b645','#825f20'],
 O:['#c4ffed','#37c9b5','#187470'],
 X:['#d3f8ff','#53b8e5','#286387'],
 Y:['#fff1ac','#efb739','#8c6723'],
 C:['#cff3ff','#6ebbd3','#34687e']
};
const faces=[[0,2,4],[0,4,3],[0,3,5],[0,5,2],[1,4,2],[1,3,4],[1,5,3],[1,2,5]];
const model=(name,extent)=>({name,extent,atoms:new Map(),bonds:[],poly:[]});
function add(m,x,y,z,kind){
 const k=[x,y,z].join(',');
 if(!m.atoms.has(k))m.atoms.set(k,{v:[x,y,z],kind});
 return m.atoms.get(k);
}
const perov=model('PEROVSKITE',3);
for(let x=0;x<=3;x++)for(let y=0;y<=3;y++)for(let z=0;z<=3;z++)add(perov,x,y,z,'A');
const offsets=[[.5,0,0],[-.5,0,0],[0,.5,0],[0,-.5,0],[0,0,.5],[0,0,-.5]];
for(let x=0;x<3;x++)for(let y=0;y<3;y++)for(let z=0;z<3;z++){
 const c=[x+.5,y+.5,z+.5],b=add(perov,...c,'B');
 const o=offsets.map(v=>add(perov,...v.map((n,i)=>n+c[i]),'O'));
 for(const a of o)perov.bonds.push([b,a]);
 if(x===1&&y===1&&z===1)for(const f of faces)perov.poly.push(f.map(i=>o[i]));
}
const rock=model('ROCK SALT',2);
for(let x=0;x<=4;x++)for(let y=0;y<=4;y++)for(let z=0;z<=4;z++)
 add(rock,x/2,y/2,z/2,(x+y+z)%2?'Y':'X');
for(const a of rock.atoms.values())for(const v of [[.5,0,0],[0,.5,0],[0,0,.5]]){
 const b=rock.atoms.get(a.v.map((x,i)=>x+v[i]).join(','));
 if(b)rock.bonds.push([a,b]);
}
const diamond=model('DIAMOND',2);
const fcc=[[0,0,0],[0,.5,.5],[.5,0,.5],[.5,.5,0]];
const basis=[...fcc,...fcc.map(p=>p.map(q=>q+.25))];
for(let x=0;x<=2;x++)for(let y=0;y<=2;y++)for(let z=0;z<=2;z++)
 for(const p of basis){const v=[x+p[0],y+p[1],z+p[2]];
  if(v.every(q=>q<=2))add(diamond,...v,'C');
 }
const diam=[...diamond.atoms.values()];
for(let i=0;i<diam.length;i++)for(let j=i+1;j<diam.length;j++){
 const r2=diam[i].v.reduce((a,v,k)=>a+(v-diam[j].v[k])**2,0);
 if(Math.abs(r2-3/16)<1e-9)diamond.bonds.push([diam[i],diam[j]]);
}
const diamondConnected=new Set(diamond.bonds.flat());
for(const [key,atom] of diamond.atoms)if(!diamondConnected.has(atom))diamond.atoms.delete(key);
const structures=[perov,rock,diamond];
const furniture=(x,y)=>{path([[x-7,y],[x+7,y]],'#b7b4a7');path([[x,y-7],[x,y+7]],'#b7b4a7')};
// The crystal changes when the forward evaluation signal reaches its endpoint.
const iterationSeconds=8, evaluationStart=2.55, signalTravelSeconds=1.35;
function frame(seconds){
 const loop=seconds%(iterationSeconds*picks.length), iter=Math.floor(loop/iterationSeconds), t=loop%iterationSeconds;
 const p=picks[iter], prev=picks[(iter+3)%4], move=ease(t/1.2), pick=[mix(prev[0],p[0],move),mix(prev[1],p[1],move)];
 const checking=t>=evaluationStart&&t<5.4, finished=t>=5.4;
 const phase=t<evaluationStart?'MODEL / PROPOSE':checking?'DFT / EVALUATE':'MODEL / UPDATE';
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 text('01 / MATERIAL CANDIDATES',45,58,17);text('02 / NEURAL NETWORK',620,58,17);text('03 / ATOMIC STRUCTURE',1060,58,17);
 path([[45,76],[1395,76]],'#54504a');
 for(let i=0;i<=12;i++){
   const q=i/12;
   path([space(q,0,0),space(q,1,0)],'#303836');
   path([space(0,q,0),space(1,q,0)],'#303836');
 }
 for(const tile of tiles){
   const rgb=ramp(tile.z);
   ctx.beginPath();tile.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
   ctx.fillStyle='rgba('+rgb.join(',')+',.38)';ctx.fill();
   ctx.strokeStyle='rgba('+rgb.join(',')+',.72)';ctx.lineWidth=.9;ctx.stroke();
 }
 for(const v of vertices){
   const rgb=ramp(v.z);
   dot(...v.p,3.1,'rgb('+rgb.join(',')+')');
 }
 const scale=ctx.createLinearGradient(65,522,202,522);colors.forEach((c,i)=>scale.addColorStop(i/(colors.length-1),c));ctx.fillStyle=scale;ctx.fillRect(65,517,137,5);text('LOW',65,510,10,'#b6b0a4');text('HIGH',178,510,10,'#b6b0a4');
 for(let l=0;l<3;l++){let q=picks[(iter+3-l)%4];ring(...q,4,'#9b9c89');}
 const pulse=8+5*(.5+.5*Math.sin(t*3));
 ring(...pick,pulse+4,'rgba(255,211,63,.5)',1.5);ring(...pick,6,rust,2);dot(...pick,3.4,pale);
 path([[pick[0]-20,pick[1]],[pick[0]-10,pick[1]]],rust);path([[pick[0],pick[1]-20],[pick[0],pick[1]-10]],rust);
 const target=[1000,318];
 const net=[5,7,7,7,5].map((n,k)=>Array.from({length:n},(_,i)=>[603+64*k,315+(i-(n-1)/2)*38]));
 const [input,output]=[net[0][2],net[4][2]];
 const con=(p,q)=>[p,[mix(p[0],q[0],.5),p[1]],[mix(p[0],q[0],.5),q[1]],q];
 const get=(a,z)=>{const b=1-z;return [0,1].map(k=>b*b*b*a[0][k]+3*b*b*z*a[1][k]+3*b*z*z*a[2][k]+z*z*z*a[3][k]);};
 const route=(a,b,color)=>{const c=con(a,b);path(Array.from({length:36},(_,i)=>get(c,i/35)),color,1.5);return c;};
 const inRoute=route(pick,input,'#347eca'),outRoute=route(output,target,'#8fa14b');
 const drive=t<evaluationStart?ease(t/evaluationStart)*4:checking?4:4*(1-ease((t-5.4)/2.6));
 for(let k=0;k<4;k++) for(let i=0;i<net[k].length;i++) for(let j=0;j<net[k+1].length;j++){
   const a=net[k][i],b=net[k+1][j],strong=((i*3+j*5+k+iter)%7)<2;
   ctx.save();ctx.globalAlpha=.64;
   const g=ctx.createLinearGradient(...a,...b);g.addColorStop(0,colors[k]);g.addColorStop(1,colors[k+1]);
   path([a,b],g,1.7);
   ctx.restore();
   const phase=drive-k;
   if(strong&&phase>0&&phase<1)dot(mix(a[0],b[0],phase),mix(a[1],b[1],phase),3.3,'#fffbe0');
 }
 net.forEach((layer,k)=>layer.forEach((p,i)=>{
   const selected=Math.abs(drive-k)<.65&&(i+k+iter)%3!==0;
   dot(...p,12,bg);
   dot(...p,10,colors[k]);
   ring(...p,12.8,colors[k],1.3);
   if(selected)dot(p[0]-2,p[1]-2,2.4,'#fcfff2');
 }));
 if(t<evaluationStart)dot(...get(inRoute,ease(t/1.45)),4,'#58d6ff');
 if(checking)dot(...get(outRoute,ease((t-evaluationStart)/signalTravelSeconds)),4.3,gold);
 if(finished){
   const f=ease((t-5.4)/2.6), pt=f<.5?get(outRoute,1-2*f):get(inRoute,2-2*f);
   dot(...pt,4,'#54e6b4');
 }
 const cycle=(seconds+iterationSeconds-evaluationStart-signalTravelSeconds)/iterationSeconds, index=Math.floor(cycle)%structures.length, local=cycle-Math.floor(cycle);
 const crystal=structures[index],opacity=Math.min(ease(local/.075),ease((1-local)/.075),1);
 const az=-.60+.18*Math.sin(seconds*tau/40), el=.34;
 function project([x,y,z]){
  const n=crystal.extent/2,xx=(x-n)/n,yy=(y-n)/n,zz=(z-n)/n;
  const a=xx*Math.cos(az)-zz*Math.sin(az),b=xx*Math.sin(az)+zz*Math.cos(az);
  const sy=yy*Math.cos(el)-b*Math.sin(el),depth=yy*Math.sin(el)+b*Math.cos(el),s=113*(1+depth*.085);
  return [1170+a*s,303+sy*s,depth,s];
 }
 const primitives=[], radii={A:9,B:8,O:5.7,X:11,Y:9.2,C:8.2};
 for(const [a,b] of crystal.bonds){
   const p=project(a.v),q=project(b.v);
   primitives.push({depth:(p[2]+q[2])/2,draw:()=>{
     path([p,q],'rgba(18,22,25,.75)',3.6);
     path([p,q],'rgba(190,223,228,.57)',1.8);
   }});
 }
 for(const poly of crystal.poly){
  const p=poly.map(a=>project(a.v));primitives.push({depth:p.reduce((s,q)=>s+q[2]/3,0),draw:()=>{
   ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
   ctx.fillStyle='rgba(65,210,187,.17)';ctx.fill();ctx.strokeStyle='rgba(93,226,207,.46)';ctx.lineWidth=1;ctx.stroke();
  }});
 }
 for(const atom of crystal.atoms.values()){
  const [x,y,z,s]=project(atom.v),r=radii[atom.kind]*s/113,stops=modelColors[atom.kind];
  primitives.push({depth:z,draw:()=>{
   const g=ctx.createRadialGradient(x-r*.34,y-r*.4,r*.06,x,y,r);
   g.addColorStop(0,stops[0]);g.addColorStop(.62,stops[1]);g.addColorStop(1,stops[2]);dot(x,y,r,g);
   // A thin dark outline prevents overlapping repeated sites from blending together.
   ring(x,y,r,'rgba(4,12,16,.42)',.65);
  }});
 }
 ctx.save();ctx.globalAlpha=opacity;primitives.sort((a,b)=>a.depth-b.depth).forEach(o=>o.draw());ctx.restore();
 furniture(51,522);furniture(1389,522);
 path([[45,545],[1395,545]],'#54504a');
 text('ILLUSTRATIVE SEARCH LANDSCAPE',45,577,14,'#b6b0a4');text('AI / PREDICT',620,577,14,'#b6b0a4');
 text(crystal.name+' / STRUCTURE MODEL',1060,577,13,'#b6b0a4');
 text(phase,45,615,22,rust);
 const seg=300, b=1060;path([[b,613],[b+seg,613]],'#655f56');path([[b,613],[b+seg*t/8,613]],rust,2);
 ctx.fillStyle='#aba497';ctx.font='13px monospace';ctx.fillText('ITERATION  0'+(iter+1),1060,601);
}

return frame;
}
