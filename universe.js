'use strict';
// Positions are kept in double precision, in heliocentric EQJ kilometres.
// Only offsets in units of each body's own radius reach the GPU.
const PI=Math.PI, TAU=PI*2, D=PI/180, AU=149597870.7, DAY=86400000, J2000=946728000000;
const {sin,cos,sqrt,abs,max,min,floor,pow,round,exp,atan2,asin,acos}=Math;
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],O=[0,0,0], ECLY=[0,cos(23.43929111*D),sin(23.43929111*D)],ECLZ=[0,-ECLY[2],ECLY[1]];
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], scale=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 add=(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 len=a=>sqrt(dot(a,a)),norm=a=>scale(a,1/(len(a)||1)),neg=a=>scale(a,-1),projectOn=(a,n)=>add(a,n,-dot(a,n)), flat=(a,n)=>norm(projectOn(a,n)),clamp=(x,a=0,b=1)=>max(a,min(b,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),mix=(x,y,t)=>x+(y-x)*t,lerp=(a,b,t)=>add(a,minus(b,a),t),
 rot=(v,n,x)=>add(add(scale(v,cos(x)),cross(n,v),sin(x)),n,dot(n,v)*(1-cos(x))),
 pole=(ra,de)=>[cos(de*D)*cos(ra*D),cos(de*D)*sin(ra*D),sin(de*D)], eqj=v=>[v.x,v.y,v.z],km=v=>scale(eqj(v),AU);
function turn(a,b,t) {
 const n=cross(a,b);
 if(len(n)<1e-7)return dot(a,b)>0?b:rot(a,norm(cross(a,abs(a[2])<.9?Z:X)),PI*t);
 return rot(a,norm(n),acos(clamp(dot(a,b),-1,1))*t);
}
function rng(seed){ return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296) }
const planets=[
 ['太阳','Sun','G 型主序星',695700,695700,25.38,0,274,'#ffac54'],
 ['水星','Mercury','类地行星',2440.53,2439.4,58.6462,.2408467,3.7,'#bbaea2'],
 ['金星','Venus','类地行星',6051.8,6051.8,-243.018,.61519726,8.87,'#efd098'],
 ['地球','Earth','类地行星',6378.1366,6371.0084,.99726968,1.0000174,9.8,'#63bbff'],
 ['火星','Mars','类地行星',3396.19,3389.5,1.02595676,1.8808476,3.71,'#ec8a5b'],
 ['木星','Jupiter','气态巨行星',71492,69911,.41354,11.862615,24.79,'#e2b288'],
 ['土星','Saturn','气态巨行星',60268,58232,.44401,29.447498,10.44,'#efd29a'],
 ['天王星','Uranus','冰巨行星',25559,25362,-.71833,84.016846,8.87,'#9ae4e8'],
 ['海王星','Neptune','冰巨行星',24764,24622,.67125,164.79132,11.15,'#6895ed'],
 ['冥王星','Pluto','矮行星',1188.3,1188.3,-6.3872,247.92065,.62,'#dab898']
].map(([name,en,type,r,mean,day,year,g,color],id)=>({id,name,en,type,r,mean,day,year,g,color,pos:O,axis:Z,x:X,y:Y,moons:[],ratio:(mean/r)**3,tex:en.toLowerCase(),gas:id>=5&&id<=8}));
const lunarMap={301:'月球',401:'火卫一',402:'火卫二',501:'木卫一',502:'木卫二',503:'木卫三',504:'木卫四',505:'木卫五',506:'木卫六',514:'木卫十四',515:'木卫十五',516:'木卫十六',601:'土卫一',602:'土卫二',603:'土卫三',604:'土卫四',605:'土卫五',606:'土卫六',607:'土卫七',608:'土卫八',609:'土卫九',610:'土卫十',611:'土卫十一',612:'土卫十二',615:'土卫十五',616:'土卫十六',617:'土卫十七',618:'土卫十八',701:'天卫一',702:'天卫二',703:'天卫三',704:'天卫四',705:'天卫五',715:'天卫十五',801:'海卫一',802:'海卫二',803:'海卫三',804:'海卫四',805:'海卫五',806:'海卫六',807:'海卫七',808:'海卫八',901:'冥卫一',902:'冥卫二',903:'冥卫三',904:'冥卫四',905:'冥卫五'};
const moons=SATELLITES.map(row=>{
 const [id,en,p,r,frame,epoch,a,e,w,M,i,node,P,aps,nod,ra,de]=row;
 const parent=planets[p],tex=[301,501,502,503,504,606,801].includes(id)?'satellites/'+en.toLowerCase():null;
 const b={id,name:lunarMap[id]||en.replace(/^S(\d+)_(.)_(\d+)$/,'S/$1 $2 $3'),en,r,mean:r,ratio:1,type:parent.name+'的卫星',parent,frame,base:frame===0?ECLZ:frame===2?pole(ra,de):null,epoch,a,e,w,M,i,node,P,aps,nod,tex,color:'#c9cdcf',pos:O,axis:Z,x:X,y:Y};
 parent.moons.push(b);return b;
});
const B=Object.fromEntries([...planets,...moons].map(b=>[b.id,b]));
for(const b of planets)b.moons.sort((a,c)=>(c.r-a.r)||a.a-c.a);
const resolved=[...planets,...moons.filter(m=>m.r)];
const astro=window.Astronomy, jmoons=['io','europa','ganymede','callisto'];
function orbitAxes(n,ref,inc,node,w) {
 const l=rot(ref,n,node*D),k=rot(n,l,inc*D),u=rot(l,k,w*D);
 return [u,cross(k,u),k];
}
function ellipse(axes,a,e,E) {return add(scale(axes[0],a*(cos(E)-e)),axes[1],a*sqrt(1-e*e)*sin(E))}
function satellitePosition(b,days) {
 let n=b.base || (b.parent.id===7?neg(b.parent.axis):b.parent.axis);
 let ref=b.frame===0?X:norm(cross(Z,n));
 const t=days-b.epoch,year=t/365.25,precess=(b.nod&&b.i>.001?-(b.i>90?-1:1)*360*year/b.nod:0);
 // Keep the mean longitude advancing at the tabulated period. Secular terms
 // change the orientation of the ellipse, not its fundamental frequency.
 let dw=b.aps&&b.e>.0001?360*year/b.aps:0;
 const axes=orbitAxes(n,ref,b.i,b.node+precess,b.w+dw);
 const M=((b.M+360*(t/b.P%1)-dw-precess*(b.i>90?-1:1))%360)*D;
 let E=M;
 for(let i=0;i<6;i++)E-=(E-b.e*sin(E)-M)/(1-b.e*cos(E));
 b.axes=axes;
 return ellipse(axes,b.a,b.e,E);
}
const realMoon=b=>b.id===301||jmoons.includes(b.en.toLowerCase());
function osculating(s,mu){
 const r=eqj(s),v=[s.vx,s.vy,s.vz],h=cross(r,v),N=norm(h);
 const evec=minus(scale(cross(v,h),1/mu),norm(r)),e=len(evec),u=norm(evec);
 return {axes:[u,cross(N,u),N],a:AU/(2/len(r)-dot(v,v)/mu),e};
}
function updateUniverse(ms){
 const t=astro.MakeTime(new Date(ms)),d=t.tt;
 for(const p of planets){
  p.pos=p.id?km(astro.HelioVector(p.en,t)):O;
  const axis=astro.RotationAxis(p.en,t);
  p.axis=norm(eqj(axis.north));
  const node=p.id===3?flat(X,p.axis):norm(cross(Z,p.axis));
  p.x=rot(node,p.axis,(axis.spin+(p.id===3?90:0))%360*D);
  p.y=cross(p.axis,p.x);
 }
 const gal=astro.JupiterMoons(t);
 for(const b of moons){
  let rel=satellitePosition(b,d);
  if(realMoon(b)){
   const moon=b.id===301,state=moon?astro.GeoMoonState(t):gal[jmoons[b.id-501]];
   const mu=moon?astro.MassProduct('Earth')+astro.MassProduct('Moon'):astro.MassProduct('Jupiter')+[5959.91547,3202.7121,9887.83275,7179.2834][b.id-501]*86400**2/AU**3;
   b.osc=osculating(state,mu);b.axes=b.osc.axes;rel=km(state);
  }
  b.rel=rel;
  if(b.r){
   if(b.id===301){
    const a=astro.RotationAxis('Moon',t);
    b.axis=norm(eqj(a.north)); b.x=rot(norm(cross(Z,b.axis)),b.axis,(a.spin%360)*D);
   }else{
    b.axis=b.axes[2]; b.x=flat(neg(rel),b.axis);
   }
   b.y=cross(b.axis,b.x);
  }
 }
 // Pluto ephemeris is treated as the system barycentre.
 const bary=planets[9].pos;
 planets[9].pos=add(bary,B[901].rel,-.10855);
 for(const b of moons)b.pos=plus(b.parent.id===9&&b.id!==901?bary:b.parent.pos,b.rel);
}
function orbitLine(b,ms){
 let ax,a,e,ctr=O;
 if(b.parent){
  const ellipseFit=b.osc||b;ax=ellipseFit.axes;a=ellipseFit.a;e=ellipseFit.e;ctr=b.parent.pos;
  if(b.parent.id===9)ctr=add(ctr,B[901].rel,.10855);
  if(b.id===901)a*=.89145;
 }else {
  const t=(ms-J2000)/(36525*DAY);
  const el=ELEMENTS[b.id]||[39.48211675,.2488273,17.14001206,238.92903833,224.06891629,110.30393684,-.00031596,.0000517,.00004818,145.20780515,-.04062942,-.01183482];
  const v=el.slice(0,6).map((x,i)=>x+t*el[i+6]);
  ax=orbitAxes(ECLZ,X,v[2],v[5],v[4]-v[5]);a=v[0]*AU;e=v[1];
 }
 const N=b.parent?100:320;
 return Array.from({length:N+1},(_,i)=>plus(ctr,ellipse(ax,a,e,TAU*i/N)));
}
const inBody=(b,u)=>add(add(scale(b.x,u[0]),b.y,u[1]),b.axis,u[2]);
function localR(b,n){return (b.r||0)/sqrt(1+dot(n,b.axis)**2*(1/(b.ratio*b.ratio)-1))}
function sunDir(b){return b.id?norm(neg(b.pos)):X}
function geographic(b,lon,lat){
 return inBody(b,pole(lon,lat));
}
const starData=[];
for(let j=0;j<SKY.length;j+=4)starData.push([...pole(SKY[j],SKY[j+1]),SKY[j+2],SKY[j+3]]);
const rand=rng(707);
for(let i=0;i<11500;i++){
 const a=TAU*rand(),z=2*rand()-1,r=sqrt(1-z*z);
 starData.push([cos(a)*r,sin(a)*r,z,6+rand()*2,rand()*.8]);
}
const belts=[[],[]];
for(let g=0;g<2;g++){
 for(let j=0;j<(g?5400:2200);j++){
  const a=g?30+20*rand():2.1+1.2*rand(),i=(rand()+rand()-1)*(g?.34:.20);
  const theta=rand()*TAU;
  belts[g].push([a*AU,theta,TAU/(365.25*a**1.5),sin(i),rand()*TAU,rand()]);
 }
}
