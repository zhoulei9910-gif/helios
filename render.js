'use strict';
const $=s=>document.getElementById(s);
const gfx=$('space').getContext('2d',{alpha:false}),hud=$('overlay').getContext('2d');
function layer(w=1,h=1){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})}
const stars=layer(),back=layer(),disk=layer(),maps={},sprites=[];
let W,H,px,cx,cy,focal,work,skyStamp='',drawStamp='',quality=1,small;
const dirt=()=>{drawStamp='';skyStamp=''};
function resize(){
 W=innerWidth;H=innerHeight;small=W<760;
 px=min(2,window.devicePixelRatio||1);
 for(const c of [gfx,hud,stars]){
  c.canvas.width=round(W*px);c.canvas.height=round(H*px);c.setTransform(px,0,0,px,0,0);
 }
 dirt();
}
const toCam=(a,c)=>[dot(a,c.r),dot(a,c.u),dot(a,c.f)];
function project(p,c=cam){
 const v=minus(p,c.p),z=dot(v,c.f);
 if(z<=0)return null;
 return [cx+focal*dot(c.r,v)/z,cy-focal*dot(c.u,v)/z,z];
}
function along(p,c=cam){return [cx+focal*dot(p,c.r)/dot(p,c.f),cy-focal*dot(p,c.u)/dot(p,c.f)]}
function line(ctx,points,color,w=1){ctx.beginPath();for(const p of points)ctx.lineTo(p[0],p[1]);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}
function bubble(ctx,x,y,r,col,stroke=0){ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(stroke){ctx.strokeStyle=col;ctx.lineWidth=stroke;ctx.stroke()}else{ctx.fillStyle=col;ctx.fill()}}
function glow(ctx,x,y,r,list){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 for(const [v,c] of list)g.addColorStop(v,c);
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function imageMap(key){
 return new Promise(resolve=>{
  const img=new Image();
  img.onload=()=>{
   let tmp=layer(img.width,img.height);
   tmp.drawImage(img,0,0);
   maps[key]={w:img.width,h:img.height,a:tmp.getImageData(0,0,img.width,img.height).data};
   tmp.canvas.width=tmp.canvas.height=1;dirt();resolve();
  };
  img.onerror=()=>{maps[key]=null;resolve()};
  img.src='tex/'+key+(['cloud','night'].includes(key)?'.png':'.jpg');
 })
}
async function loadMaps(){
 await Promise.all(['saturn','sky','satellites/moon'].map(imageMap));
 (async()=>{for(const k of ['earth','cloud','night','jupiter','mars','sun','mercury','venus','uranus','neptune','pluto','satellites/io','satellites/europa','satellites/ganymede','satellites/callisto','satellites/triton','satellites/titan'])await imageMap(k)})();
}
function sky(c,dim=false){
 let stamp=[W,H,focal,cy,cx,dim,...c.f,...c.u].map(x=>typeof x==='number'?round(x*10000):x).join(',');
 if(stamp===skyStamp)return;
 skyStamp=stamp;
 const k=.26,w=round(W*k),h=round(H*k);
 if(back.canvas.width!==w||back.canvas.height!==h){back.canvas.width=w;back.canvas.height=h}
 const im=back.createImageData(w,h),d=im.data,m=maps.sky;
 const [rx,ry,rz]=c.r,[ux,uy,uz]=c.u,[fx,fy,fz]=c.f;
 for(let j=0,q=0;j<h;j++){
  let v=(cy-j/k)/focal,A=fx+v*ux,B=fy+v*uy,C=fz+v*uz;
  for(let i=0;i<w;i++,q+=4){
   let u=(i/k-cx)/focal,x=A+u*rx,y=B+u*ry,z=C+u*rz;
   let s=0,t=0;
   if(m){
    const a=atan2(y,x)/TAU,b=asin(clamp(z/sqrt(x*x+y*y+z*z),-1,1))/PI;
    let tt=(floor((1.5-a)*m.w)%m.w+min(m.h-1,floor((.5-b)*m.h))*m.w)*4;
    s=m.a[tt+2];t=m.a[tt];
   }
   const sc=dim?.048:.29,vig=clamp(.98-u*u*.55-v*v*.55);
   d[q]=2+vig*(.35*s+.65*t)*sc;d[q+1]=3+vig*(1.13*s+.12*t)*sc;d[q+2]=6+vig*(s*1.58*sc+4);d[q+3]=255;
  }
 }
 back.putImageData(im,0,0);stars.drawImage(back.canvas,0,0,W,H);
 const f=c.f,u=c.u,r=c.r;
 for(const s of starData){
  let z=dot(f,s);if(z<=0)continue;
  let x=cx+focal*dot(r,s)/z,y=cy-focal*dot(u,s)/z;
  if(x<0||x>W||y<0||y>H)continue;
  let mag=s[3],lum=clamp((8.9-mag)*.179,.1,.98)*(dim?.41:1),radius=max(.43,1.72-.164*mag),col=s[4]>.84?'#ffdfbc':s[4]<.24?'#b2d4ff':'#f2f5ff';
  stars.globalAlpha=lum;
  if(mag<3.25)glow(stars,x,y,radius*5,[[0,col+'dd'],[.26,col+'43'],[1,col+'00']]);
  if(radius>.69)bubble(stars,x,y,radius*.82,col);
  else{stars.fillStyle=col;stars.fillRect(x,y,radius*1.7,radius*1.7)}
 }
 stars.globalAlpha=1;
}
// Ring optical depth, albedo and radial detail. Distances from Saturn's centre in km.
const ringLUT=new Float32Array(16384*2);
{
 let random=rng(6191),j=0;
 for(let i=0;i<16384;i++){
  let km=i/6553.6*60268,op=0,al=0;
  if(km>66500&&km<74658){op=.04;al=.18}
  if(km>=74658&&km<92000){op=.39+.1*cos(km/214);al=.42+.13*sin(km/600)}
  if(km>=92000&&km<117580){
   op=.99;al=.89-.07*cos(km/920)+.04*sin(km/358)+.04*cos(km/77);
   if(km<98500)al-=.2;
   if(km>106000)al+=.09
  }
  if(km>=117580&&km<122200){op=.23;al=.4+.18*sin(km/177)}
  if(km>=122200&&km<136780){op=.93;al=.66+.07*cos(km/1362)+.05*cos(km/153)}
  if(abs(km-133590)<175||abs(km-136530)<24){op=0;al=0}
  if(abs(km-140230)<85){op=.72;al=.55}
  if(i%11===0)j=random()-.5;
  ringLUT[i*2]=op;ringLUT[i*2+1]=clamp(al*(.97+.16*j+.14*(random()-.5)+.048*sin(km/26)),0,1.12)
 }
}
function shadowed(pt,sun,b){
 let a=dot(pt,sun);return a<0&&dot(pt,pt)-a*a<b*b
}
function globe(c,b,screen,dist,ratio){
 const id=b.id,r=b.r,ring=id===6||id===7,solar=!id;
 const m=maps[b.tex]||maps['satellites/moon'],data=m?.a,mw=m?.w||1,mh=m?.h||1;
 const cl=maps.cloud,nt=maps.night;
 const q=1/b.ratio**2, center=scale(minus(b.pos,c.p),1/r);
 let ax=toCam(b.x,c),ay=toCam(b.y,c),az=toCam(b.axis,c);
 const A=dot(b.x,center),B0=dot(b.y,center),C=dot(b.axis,center),l=sunDir(b),
       lx=dot(b.x,l),ly=dot(b.y,l),lz=dot(b.axis,l),c2=A*A+B0*B0+C*C*q-1;
 let shade=1;
 if(b.parent&&shadowed(b.rel,l,b.parent.r))shade=.092;
 let x0=0,y0=0,x1=W,y1=H;
 if(screen&&dist/r>1.25){
  let [x,y,z]=screen,rr=focal*r/sqrt(max(1,z*z-r*r)),margin=solar?1.35:1.12;
  let ex=rr*margin*(1+abs((x-cx)/focal)),ey=rr*margin*(1+abs((y-cy)/focal));
  x0=x-ex;y0=y-ey;x1=x+ex;y1=y+ey;
  if(ring){
   for(let j=0;j<48;j++){
    const a=TAU*j/48,s=plus(b.pos,add(scale(b.x,r*2.38*cos(a)),b.y,r*2.38*sin(a))),p=project(s,c);
    if(!p){x0=y0=0;x1=W;y1=H;break}
    x0=min(x0,p[0]);x1=max(x1,p[0]);y0=min(y0,p[1]);y1=max(y1,p[1])
   }
  }
  x0=max(0,floor(x0-3));x1=min(W,Math.ceil(x1+3));y0=max(0,floor(y0-3));y1=min(H,Math.ceil(y1+3));
 }
 if(x0>=x1||y0>=y1)return;
 const near=dist/r<1.08;
 const sc=clamp(min(quality,max(1,min(1.7,px))),.32,2),w=Math.ceil((x1-x0)*sc),h=Math.ceil((y1-y0)*sc);
 if(disk.canvas.width<w||disk.canvas.height<h){disk.canvas.width=max(w,disk.canvas.width);disk.canvas.height=max(h,disk.canvas.height);work=null}
 if(!work||work.width!==w||work.height!==h)work=disk.createImageData(w,h);else work.data.fill(0);
 const out=work.data;
 const slope=1/(focal*sc),u0=(x0-cx)/focal+slope/2,v0=(cy-y0)/focal-slope/2,
   kedge=clamp(focal*r/dist,.1,1e4)*sc*.6;
 const air=id===3?.036:id===606?.064:id===2?.033:id===4?.018:b.gas?.012:id===9?.009:0;
 let t0=anim*.2;
 for(let j=0,k=0;j<h;j++){
  let v=v0-j*slope;
  const a0=ax[2]+ax[1]*v,b0=ay[2]+ay[1]*v,cc=az[2]+az[1]*v;
  for(let i=0;i<w;i++,k+=4){
   const u=u0+slope*i,dx=a0+ax[0]*u,dy=b0+ay[0]*u,dz=cc+az[0]*u;
   const g=dx*dx+dy*dy+dz*dz*q,f=A*dx+B0*dy+C*dz*q,det=f*f-g*c2;
   let t=1e9,R=0,G=0,V=0,alpha=0;
   if(det>0&&f>0){
    t=(f-sqrt(det))/g;
    const x=t*dx-A,y=t*dy-B0,z=t*dz-C;
    let n=1/sqrt(x*x+y*y+z*z*q*q),cosL=(x*lx+y*ly+z*q*lz)*n,mu=clamp(sqrt(det/g)),lit=max(cosL,0);
    let su=(.5+atan2(y,x)/TAU),sv=.5-asin(clamp(z/b.ratio,-1,1))/PI;
    let tx=su*mw,ty=clamp(sv*mh,0,mh-1.001),ix=min(mw-1,floor(tx)),iy=floor(ty),fr=tx-ix,fy=ty-iy;
    let idx=4*(ix+iy*mw),p1=ix===mw-1?idx-4*ix:idx+4,p2=idx+mw*4,p3=p1+mw*4,s1=(1-fy)*(1-fr),s2=(1-fy)*fr,s3=fy*(1-fr),s4=fy*fr;
    if(data){
     R=data[idx]*s1+data[p1]*s2+data[p2]*s3+data[p3]*s4;
     G=data[idx+1]*s1+data[p1+1]*s2+data[p2+1]*s3+data[p3+1]*s4;
     V=data[idx+2]*s1+data[p1+2]*s2+data[p2+2]*s3+data[p3+2]*s4
    }else R=G=V=145;
    alpha=(solar||air>0)?1:clamp(det/g*kedge);
    if(solar){
     let fire=(R+G*.6+V*.3)*.00255+.21*(noise(su*550,sv*285)-.5)+.12*(noise(su*1100,sv*554)-.5);
     let a=(x-.788)**2+(y-.54)**2+(z-.294)**2,m2=(x-.816)**2+(y-.48)**2+(z-.322)**2,m3=(x-.902)**2+(y+.32)**2+(z+.29)**2;
     let spot=min(a*610,m2*1650,m3*980);
     fire*=clamp(spot,.135,1)*(.67+.37*mu);
     R=fire*398;G=fire*230-28;V=fire*104-45;
    }else{
     let spec=0,night=0;
     if(id===3){
      let cloud=cl?cl.a[(min(cl.w-1,floor(su*cl.w))+floor(sv*(cl.h-1))*cl.w)*4+3]/255:0;
      spec=V>R*1.35?pow(max(0,2*cosL*mu+(dx*lx+dy*ly+dz*lz)/sqrt(g)),32)*118:0;
      cloud=clamp(cloud*1.15);
      if(nt)night=nt.a[(min(nt.w-1,floor(su*nt.w))+floor(sv*(nt.h-1))*nt.w)*4]*clamp(-cosL*5)*.92;
      R=mix(R*.92,252,cloud);G=mix(G,254,cloud);V=mix(V*1.09+9,255,cloud);
     }
     if(id===2||id===606){
      let a=.5+sin(37*z+sin(x*7+y*13))*.1+sin(67*z+y*3)*.05+R/850;
      R=225*a+42;G=(id===2?193:160)*a+27;V=(id===2?130:73)*a+16;
     }
     if(id===5){
      const storm=clamp(1-((su-.367)/.052)**2-((sv-.609)/.042)**2);
      R=R*1.24-24+storm*20;G=G*1.25-31-storm*35;V=V*1.27-38-storm*35
     }
     if(id===6){
      let wave=1+.016*sin(z*440)+.034*sin(z*82)+.013*sin(z*1680);
      R=(R*1.12+7)*wave;G=(G*1.065+4)*wave;V=(V*.94+6)*wave;
      let ts=-z/lz;
      if(ts>0&&ts<10){
       let k2=floor(sqrt((x+lx*ts)**2+(y+ly*ts)**2)*6553.6)*2;
       if(k2>=0&&k2<32768)lit*=1-.96*ringLUT[k2]
      }
     }
     if(id===8){let a=V*.83+45;R=.51*a+R*.22;G=.64*a+G*.36;V=.73*a+V*.26}
     if(!b.tex&&b.parent){
      let v=clamp(R*1.26,35,205),ice=[602,603,604,605,701,703,704,705,901].includes(id);
      R=v*(ice?1.07:.92);G=v*(ice?1.14:.87);V=v*(ice?1.23:.79)
     }
     let light=(.035+1.04*sqrt(lit)*(.85+.15*mu))*shade;
     if(b.gas)light=(.035+1.01*pow(lit,.43)*(.82+.18*sqrt(mu)))*shade;
     if(id===4||id===1||b.parent)light*=1.12;
     let limb=air?pow(1-mu,3.3)*clamp((cosL+.22)*3):0;
     let blue=id===3||id===7||id===8||id===9;
     R=R*light+night+spec+limb*(blue?39:88);
     G=G*light+night*.66+spec+limb*(blue?138:77)+1;
     V=V*light+night*.28+spec*.95+limb*(blue?255:64)+3;
    }
   }else if(f>0&&(air||solar)){
    const h2=sqrt(max(0,1-det/g))-1;
    if(solar&&h2<.3){
     let beam=atan2(u+(cx-(screen?.[0]||cx))/focal,v+((screen?.[1]||cy)-cy)/focal);
     alpha=(.77*exp(-h2*99)+.5*exp(-h2*19))*(.86+.075*cos(beam*97+t0)+.11*sin(beam*251));
     R=255;G=109+98*exp(-h2*80);V=38;
    }else if(air&&h2<air*3){
     let ll=((dx*f/g-A)*lx+(dy*f/g-B0)*ly+(dz*f/g-C)*lz);
     alpha=clamp((ll+.15)*3)*exp(-h2*1.65/air)*(id===3?.94:.46);
     if([3,7,8,9].includes(id)){R=54;G=143;V=255}else{R=255;G=192;V=125}
    }
   }
   if(ring&&C*dz>0){
    let ts=C/dz;
    if(ts<t){
     let X0=ts*dx-A,Y0=ts*dy-B0,rr=X0*X0+Y0*Y0;
     if(rr>1.17&&rr<5.54){
      let rad=sqrt(rr),idx=floor(rad*6553.6)*2;
      let op=ringLUT[idx],al=ringLUT[idx+1];
      if(id===6&&idx>32&&idx<32735){const span=2*clamp(floor(5900/(2*kedge)),1,14);al=al*.46+.27*(ringLUT[idx+1+span]+ringLUT[idx+1-span]);op=op*.6+.2*(ringLUT[idx-span]+ringLUT[idx+span])}
      if(id===7){let rkm=rad*25559;op=(abs(rkm-51149)<95||abs(rkm-47860)<55||abs(rkm-44720)<55||abs(rkm-45660)<40)?.72:0;al=.38}
      if(op>0){
       let su=X0*lx+Y0*ly;
       const dark=su<0?clamp((rr-su*su-1)*27+.55,.09,1):1;
       let lum=(al*.87+.09)*dark*(C*lz<0?1:.66);
       let a2=alpha*(1-op)+op,blend=op/a2;
       R=mix(R,lum*239,blend);G=mix(G,lum*219+1,blend);V=mix(V,lum*191+4,blend);
       alpha=a2
      }
     }
    }
   }
   if(alpha>0){out[k]=R;out[k+1]=G;out[k+2]=V;out[k+3]=255*alpha}
  }
 }
 disk.clearRect(w,0,3,h+3);disk.clearRect(0,h,w+3,3);disk.putImageData(work,0,0);
 gfx.drawImage(disk.canvas,0,0,w,h,x0,y0,w/sc,h/sc)
}

function sunEffects(c,p,r,t){
 if(!p||r<12||r>Math.hypot(W,H)*2.3)return;
 let x=p[0],y=p[1],rand=rng(833);
 gfx.save();gfx.globalCompositeOperation='lighter';
 glow(gfx,x,y,r*2.1,[[0,'#ff7e1e44'],[.44,'#ff6d194e'],[.52,'#ff61252a'],[.72,'#ff6c1610'],[1,'#ff9a2200']]);
 for(let k=0;k<550;k++){
  let a=rand()*TAU,extent=rand()**2*.51+.10,phase=rand(),u=cos(a),v=sin(a);
  let er=1+extent*(.7+.3*sin(3*a));
  const grad=gfx.createLinearGradient(x+u*r,y+v*r,x+u*r*er,y+v*r*er);
  grad.addColorStop(0,'#ff882416');grad.addColorStop(1,'#ff903000');
  line(gfx,[[x+r*u,y+r*v],[x+u*r*er,y+v*r*er]],grad,rand()*4+.5);
  if(k%3===0){
   let b=1.04+((t*(.037+phase*.07)+phase*901)%1)*.95;
   line(gfx,[[x+r*b*u,y+r*b*v],[x+r*(b+.035)*u,y+r*(b+.035)*v]],'#ffbd7466',.9);
  }
 }
 for(const [a,size] of [[-.65,.19],[2.32,.12],[3.37,.074],[.53,.12],[-1.75,.045]]){
  gfx.save();gfx.translate(x,y);gfx.rotate(a);
  for(let n=0;n<62;n++){
   let w=size*r*(.45+.55*rand()),h=w*(.87+rand()*.54);
   gfx.beginPath();
   for(let j=0;j<=44;j++){
    const u=j*PI/44;
    gfx.lineTo(r*.976+h*sin(u)+w*.032*sin(9*u+t+n),w*(.68*cos(u)+.5*sin(u)+.04*sin(u*13+t+n)));
   }
   gfx.strokeStyle=n<50?'#ff42121a':'#ff99263c';gfx.lineWidth=n<50?max(1,r*.005):1;gfx.stroke();
  }
  gfx.restore();
 }
 gfx.restore()
}
let visible=[];
function drawSpace(c,time,dim=false){
 sky(c,dim);
 gfx.drawImage(stars.canvas,0,0,W,H);
 visible=[];
 for(let b of resolved){
  const delta=minus(b.pos,c.p),d=len(delta),z=dot(c.f,delta),s=focal*b.r/max(1,d),range=(b.id===6||b.id===7?2.5:1.25)*b.r;
  if(z< -range||d<.88*b.r||(!dim&&s<.035&&b!==target&&b.id))continue;
  const p=project(b.pos,c);
  if(d>range*2.2&&(!p||p[0]<-s*6||p[0]>W+s*6||p[1]<-s*6||p[1]>H+s*6))continue;
  visible.push({b,d,p,s});
 }
 visible.sort((a,b)=>b.d-a.d);
 for(const {b,d,p,s} of visible){
  if(b.id===0&&p){
   let rad=focal*b.r/sqrt(max(1,d*d-b.r*b.r));
   if(s<12){
    if(s>.12)glow(gfx,p[0],p[1],clamp(s*18,18,220),[[0,'#fffce2'],[.075,'#ffbd5c91'],[.25,'#ffa0412b'],[1,'#ff843000']]);
   }else sunEffects(c,p,rad,time);
  }
  if(s>=1.25||!p)globe(c,b,p,d,s);
  else if(s>.1&&p){
   let a=clamp(s*.8,.22,1);gfx.globalAlpha=a;bubble(gfx,p[0],p[1],max(.65,s),b.color);gfx.globalAlpha=1
  }
 }
}
function occluded(pos,c=cam,except=null){
 const v=minus(pos,c.p),d=len(v),a=norm(v);
 for(const {b,d:dist,s} of visible){
  if(b===except||s<1||dist-b.r>=d)continue;
  const diff=minus(b.pos,c.p),k=dot(diff,a);
  if(k>0&&k<d&&len(add(diff,a,-k))<b.mean)return true
 }
 return false;
}
function featurePoint(b,idx,c){
 const n=norm(minus(c.p,b.pos)),x=norm(cross(b.axis,n)),z=flat(b.axis,n);
 if(!b.r)return null;
 if(b.id===6&&idx!==1){
  const dir=norm(add(flat(c.r,b.axis),flat(n,b.axis),idx===0?.26:.35));
  return add(b.pos,dir,idx===0?119950:106500)
 }
 if(b.id===5&&idx===0){
  const v=geographic(b,-47.9,-18.45);if(dot(v,n)<b.r/len(minus(c.p,b.pos)))return null;
  return add(b.pos,v,localR(b,v));
 }
 if(b.id===0){
  if(!idx){const v=inBody(b,norm([.788,.54,.294]));return dot(v,n)>b.r/len(minus(c.p,b.pos))?add(b.pos,v,b.r):null}
  let a=[0,-.65,-.32,.29][idx],d=len(minus(c.p,b.pos)),r=b.r*(idx===1?1.11:idx===2?1.26:1.44);
  return add(b.pos,add(scale(c.r,cos(a)),c.u,-sin(a)),r*d/sqrt(max(1,d*d-b.r*b.r)));
 }
 let v=norm(add(add(n,x,.37),z,idx===1?.48:idx===2?-.27:.18));
 if(b.id===5&&idx===1||b.id===6&&idx===1)v=norm(add(flat(n,b.axis),b.axis,.18));
 if(b.id===3&&idx===0||b.id===4&&idx===1){
  const light=flat(sunDir(b),n),edge=norm(add(light,c.u,.94)),k=clamp(b.r/len(minus(c.p,b.pos)));
  v=add(scale(n,k),edge,sqrt(1-k*k))
 }
 if(b.id===4&&idx===0){v=geographic(b,-133,18.65);if(dot(n,v)<.27)return null}
 return add(b.pos,v,localR(b,v))
}
