'use strict';
let simMs=Date.now(),timeScale=1,paused=false,clockMode=true,anim=0,lastEphem=-1;
const startMs=Date.UTC(1900,0,1),endMs=Date.UTC(2100,11,31,23,59,59);
let target=B[6],frame=B[6],cam,route=null,ground=null,orbiting=false,map=false,hiddenUI=false,labelsOn=true,feature=0;
let pressed=new Set(),movement=O,velocity=0,level=13,turning=null,scrollDist=0,tilt=72,azimuth=23,range=2,span=52*AU,system=null,drawnAt=0;
const levels=[.001,.003,.01,.03,.1,.3,1,3,10,30,100,300,1000,3000,10000,30000,1e5,299792,1e6,3e6,1e7,3e7,1e8,3e8,1e9];
const systemNames=['内太阳系','小行星带','柯伊伯带外','卫星系统'],radii=[2.05,3.9,52,0];
let rotOffset=0, pilotTarget, pilotFeature;
function ephemeris(first=false){
 const old=frame.pos;
 updateUniverse(simMs);
 // Jupiter's changing cloud features are a texture, placed on the day side
 // at the starting epoch, then advected by the model's rotation.
 let b=B[5];
 if(first)rotOffset=atan2(dot(sunDir(b),b.y),dot(sunDir(b),b.x))+D*57;
 b.x=rot(b.x,b.axis,rotOffset);b.y=cross(b.axis,b.x);
 if(cam&&!route&&!ground)cam.p=plus(cam.p,minus(frame.pos,old));
 lastEphem=simMs
}
function basis(pos,fw,up){
 let f=norm(fw);
 if(len(f)<.01)f=X;
 let r=cross(f,up);
 if(len(r)<.0001)r=cross(f,abs(f[2])>.95?X:Z);
 r=norm(r);
 return {p:pos,f,r,u:cross(r,f)}
}
function viewport(){
 cx=W*.5; cy=H*(small?.442:.457);focal=H*1.27;
 if(ground){cy=H*.47;focal=min(W*.93,H*.94)}
 if(map){cy=H*(small?.444:.469);cx=W*(small?.5:.515);focal=H*1.58}
}
function standOff(b){
 const aim=b.id===6?min(.222*H,W*(small?.197:.125)):b.id===7?min(.227*H,W*.187):min((b.id===0?.226:.269)*H,W*(small?.317:.205));
 return b.r?sqrt(1+(H*1.27/aim)**2)*b.r:100;
}
function stopView(b,page=0){
 let north=b.axis,sun=sunDir(b),tilt=0,n;
 if(!b.id){n=geographic(b,20,7);tilt=-10}
 else if(b.id===6){
  let s=dot(north,sun)<0?-1:1;
  north=scale(north,s);
  n=norm(add(rot(flat(sun,north),north,46*D),north,.357));tilt=21
 }else if(b.id===5&&page===0){n=geographic(b,-35,-4);tilt=-9}
 else if(b.id===4&&page===0){n=geographic(b,-118,13);tilt=-12}
 else{
  n=rot(sun,north,(b.id===3?42:39)*D);
  if(b.id===7){n=norm(add(flat(n,north),north,dot(n,north)>0?.46:-.46));tilt=-66}
  else tilt=b.id===3?-18:-9;
 }
 if(!b.r){n=rot(sun,ECLZ,.7);north=ECLZ}
 let f=neg(n),u=rot(flat(north,f),f,tilt*D);
 return basis(add(b.pos,n,standOff(b)),f,u)
}
function resetView(b=target){
 cancelMotion();ground=null;map=false;target=b;frame=b;feature=0;
 viewport();cam=stopView(b);level=b.r>20000?13:b.r>1000?11:7;
 dirt();syncUI()
}
function altitude(b=target,c=cam){
 let d=minus(c.p,b.pos);return len(d)-localR(b,norm(d))
}
function cancelMotion(){
 orbiting=false;turning=null;route=null;movement=O;velocity=0;scrollDist=0;pressed.clear();$('curtain').style.opacity=0
}
function setShip(b){
 target=b;feature=0;dirt();syncUI()
}
function autoFlight(b,show=true){
 const start=map?chartCam():cam;
 if(ground){ground=null;viewport()}
 cancelMotion();map=false;setShip(b);viewport();
 let d=len(minus(start.p,b.pos)),end=stopView(b),endD=standOff(b);
 if(d<endD*1.24&&d>endD*.85&&dot(start.f,end.f)>.985){if(b.id===4&&dot(sunDir(b),geographic(b,-118,13))<.12)feature=1;cam=stopView(b,feature);frame=b;syncUI();return}
 route={kind:'go',elapsed:0,duration:d>endD*12?5.8:2.75,start,d,endD,delta:minus(start.p,b.pos),from:frame,origin:minus(start.p,frame.pos),via:!show};
 if(b.id===4&&dot(sunDir(b),geographic(b,-118,13))<.1)feature=1;
 if(b.id===5&&dot(sunDir(b),geographic(b,-47.9,-20))<-.05)feature=1;
 syncUI();chime(480)
}
function focusOn(b){
 if(map){setShip(b);return}
 if(ground)ground=null;
 cancelMotion();target=b;feature=0;
 const f=norm(minus(b.pos,cam.p));
 if(len(f)>.1)turning={begin:cam.f,up:cam.u,end:f,t:0};
 syncUI()
}
function featureView(){
 if(ground||route||map||!target.r)return;
 let b=target;
 if(b.id===5&&feature===0||b.id===4&&feature===0||b.id===0&&feature===0){
  let page=feature;autoFlight(b);feature=page;
  toast(b.id&&dot(sunDir(b),neg(stopView(b).f))<0?'特征正处于夜面，可调整观测时间':'正在对准特征区域')
 }else{focusOn(target);feature=featurePage;syncUI()}
}
function runRoute(dt){
 const a=route,b=target;
 a.elapsed+=dt;let t=clamp(a.elapsed/a.duration),s=smooth(t),old=cam;
 if(a.kind==='go'){
  let end=stopView(b,feature),out=neg(end.f),p0=a.start.p,rel=minus(p0,b.pos),N=norm(rel),n;
  const dist=len(rel),far=dist>a.endD*12;
  let d,p;
  if(far){
   let k=smooth(clamp((t-.08)/.92));
   d=a.endD*pow(max(1,dist/a.endD),1-k);
   n=turn(N,out,smooth((t-.31)/.63));p=add(b.pos,n,d);
   let local=norm(a.origin);
   if(a.from!==b&&len(a.origin)<a.from.r*15&&t<.28){
    let lift=sin(PI*t/.28)**2;
    p=add(p,local,lift*a.from.r*12);
    let delta=minus(p,a.from.pos);
    if(len(delta)<a.from.r*1.03)p=add(a.from.pos,local,a.from.r*1.03)
   }
  }else{
   n=turn(N,out,s);d=mix(dist,a.endD,s);
   p=add(b.pos,n,d);
  }
  let f=turn(a.start.f,norm(minus(b.pos,p)),smooth(t/(far?.23:.59)));
  let up=turn(a.start.u,end.u,smooth(t/.85));
  cam=basis(p,f,up);
  if(t>=1){
   cam=end;frame=b;route=null;velocity=0;level=b.r>20000?13:b.r>1000?11:7;
   if(!b.r)toast('定位完成 · 半径未知，仅显示位置标记');
   syncUI();chime(760);return
  }
 }else if(a.kind==='down'){
  let high=a.cloud?2000:0;
  if(t<.6){
   const k=smooth(t/.6),h=mix(Math.log(a.alt+1),Math.log(a.entry+1),k);
   let n=turn(a.dir,a.goal,k),p=add(b.pos,n,localR(b,n)+exp(h)-1);
   cam=basis(p,turn(a.start.f,neg(n),smooth(t*4)),a.start.u)
  }else{
   if(!ground)enterGround(a.goal,a.entry*1e3);
   const k=clamp((t-.6)/.4);
   ground.alt=high+(a.entry*1e3-high)*(1-k)**3;
   ground.pitch=mix(-.46,-.028,smooth(k*1.4));cam=localFrame(ground,b)
  }
  $('curtain').style.opacity=.94*exp(-((t-.6)**2)/.0013);
  if(t>=1){route=null;level=a.cloud?4:1;velocity=0;$('curtain').style.opacity=0;syncUI();chime(620);return}
 }
 velocity=len(minus(cam.p,old.p))/max(dt,.001);
}
function descend(){
 if(!target.r)return;
 if(ground){leaveGround();return}
 if(altitude()>max(target.r*22,standOff(target)*2)){autoFlight(target);return}
 let v=norm(minus(cam.p,target.pos)),goal=v;
 cancelMotion();frame=target;
 if(target.id&&dot(v,sunDir(target))<.13)goal=norm(add(flat(v,sunDir(target)),sunDir(target),.48));
 const entry=target.gas||!target.id?18:clamp(target.r*.004,.12,9);
 route={kind:'down',cloud:target.gas||!target.id,start:cam,dir:v,goal,alt:max(altitude(),.0001),entry,elapsed:0,duration:5.6};
 syncUI();chime(310)
}
function enterGround(n,alt){
 const b=target;
 ground={x:0,y:0,normal:[dot(n,b.x),dot(n,b.y),dot(n,b.axis)],alt,yaw:0,pitch:-.03};
 cam=localFrame(ground,b);
 const l=ground,light=sunDir(b);
 if(b.id)l.yaw=atan2(dot(l.east,light),dot(l.north,light))+.48;
 cam=localFrame(ground,b);frame=b;level=2;movement=O;syncUI()
}
function leaveGround(){
 ground=null;viewport();autoFlight(target);
}
function manualControl(dt){
 if(route){runRoute(min(.42,max(dt,lastRouteDelta)));return}
 const key=k=>pressed.has(k)?1:0;
 if(ground){
  const l=ground,cloud=target.gas||!target.id;
  const a=key('d')-key('a'),b=key('w')-key('s'),h=key('r')-key('f');
  let v=levels[min(level,9)]*1000*(key('shift')?4:1);
  l.yaw+=dt*(key('arrowright')-key('arrowleft')+(orbiting?.15:0));
  l.pitch=clamp(l.pitch+dt*(key('arrowup')-key('arrowdown')),-.87,.8);
  let dx=v*dt*a,dy=v*dt*b+scrollDist*1000;scrollDist=0;
  l.x+=cos(l.yaw)*dx+sin(l.yaw)*dy;l.y+=cos(l.yaw)*dy-sin(l.yaw)*dx;
  l.alt=clamp(l.alt+v*dt*h,cloud?80:0,30000);
  velocity=(h||a||b)?v*.001:0;
  if(l.alt>=30000&&h>0){leaveGround();return}
  cam=localFrame(l,target);return
 }
 if(turning){
  const a=turning;a.t+=dt*1.7;
  cam=basis(cam.p,turn(a.begin,a.end,smooth(a.t)),a.up);
  if(a.t>=1)turning=null
 }
 if(orbiting){
  const b=target,a=rot(minus(cam.p,b.pos),b.axis,dt*.128);
  cam=basis(plus(b.pos,a),neg(a),rot(cam.u,b.axis,dt*.128));velocity=len(projectOn(a,b.axis))*.128;return
 }
 const h=(key('arrowleft')-key('arrowright'))*dt,v=(key('arrowup')-key('arrowdown'))*dt;
 if(h||v)look(-h,v);
 let vec=add(add(scale(cam.f,key('w')-key('s')),cam.r,key('d')-key('a')),cam.u,key('r')-key('f'));
 movement=lerp(movement,scale(norm(vec),levels[level]*(key('shift')?5:1)),1-exp(-dt*10));
 if(len(vec)===0&&len(movement)<levels[level]*.001)movement=O;
 velocity=len(movement);
 const displacement=add(scale(movement,dt),cam.f,scrollDist);scrollDist=0;
 if(!len(displacement))return;
 let p=plus(cam.p,displacement),near=null,earliest=1,hitdir=null;
 for(let b of resolved){
  let dv=minus(cam.p,b.pos),rad=localR(b,norm(dv)),speed=len(displacement);
  if(len(dv)-b.r>speed+.02)continue;
  let a=dot(displacement,displacement),k=dot(dv,displacement);
  if(k>=0)continue;
  let disc=k*k-a*(dot(dv,dv)-(rad+.005)**2);
  if(disc<0)continue;
  let t=max(0,(-k-sqrt(disc))/a);
  if(t<=earliest){earliest=t;near=b;hitdir=norm(add(dv,displacement,t))}
 }
 if(near){
  cancelMotion();setShip(near);enterGround(hitdir,near.gas||!near.id?2200:0);return
 }
 cam.p=p;
 if(target.r&&len(minus(p,target.pos))<target.r*25)frame=target;
 else if(frame&&len(minus(p,frame.pos))>max(40*frame.r,1e6))frame=B[0]
}
function look(dx,dy){
 if(map){azimuth-=dx/D;tilt=clamp(tilt+dy/D,-90,90);return}
 if(ground){ground.yaw+=dx;ground.pitch=clamp(ground.pitch+dy,-.87,.83);return}
 if(route)return;
 orbiting=false;turning=null;
 const f=rot(cam.f,cam.u,-dx),r=norm(cross(f,cam.u));
 cam=basis(cam.p,rot(f,r,dy),rot(cam.u,r,dy))
}
function ringSpan(b){return max(b.r*6,...b.moons.filter(m=>m.r&&m.a<b.r*125).map(m=>m.a*1.15),target.parent===b?target.a*1.25:0)}
function mapRange(i){
 if(i===3){
  let b=target.parent||target;system=b.moons.length?b:B[6];span=ringSpan(system);
  if(!b.moons.length)setShip(system);
 }else{span=radii[i]*AU;system=null}
 range=i;dirt();syncUI()
}
function chartCam(){
 const n=system?system.axis:ECLZ;
 const ref=flat(abs(dot(n,X))>.95?Y:X,n),horizontal=rot(ref,n,azimuth*D);
 const radial=add(scale(horizontal,cos(tilt*D)),n,sin(tilt*D)),u=add(scale(n,cos(tilt*D)),horizontal,-sin(tilt*D));
 return basis(add(system?.pos||O,radial,focal*span/min((small?.23:.339)*H,(small?.435:.302)*W)),neg(radial),u);
}
function openMap(){
 if(map)return;
 pilotTarget=target;pilotFeature=feature;cancelMotion();map=true;tilt=74;azimuth=20;viewport();mapRange(2);
}
function fromMap(here=false){
 if(!map)return;
 if(here){cam=chartCam();ground=null;frame=system||B[0];level=system?13:22}
 if(!here&&pilotTarget){target=pilotTarget;feature=pilotFeature} map=false;viewport();dirt();syncUI()
}
function brake(){
 if(map)return;
 cancelMotion();syncUI();chime(200)
}
function mainAction(){
 if(map){autoFlight(target);return}
 if(route){runRoute(100);dirt();return}
 if(ground){leaveGround();return}
 if(!target.r&&frame===target){openMap();mapRange(3);return}
 if(!target.r||altitude()>max(target.r*12,standOff(target)*1.6)||frame!==target){autoFlight(target);return}
 descend()
}
function sideAction(){
 if(map){fromMap(true);return}
 if(route){brake();return}
 if(!target.r||frame!==target||altitude()>max(target.r*12,standOff(target)*1.6)){focusOn(target);return}
 orbiting=!orbiting;movement=O;velocity=0;turning=null;syncUI()
}
