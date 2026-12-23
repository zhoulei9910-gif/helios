'use strict';
// Local tangent-frame height field. Rasterize back-lit ridges front to back.
// Local lengths are metres, with a curved horizon and atmospheric extinction.
const terrainCtx=layer(),tile=512,random0=rng(1723),nField=Float32Array.from({length:tile*tile},()=>random0());
function noise(x,y){
 const a=floor(x),b=floor(y);let u=x-a,v=y-b;
 u*=u*(3-2*u);v*=v*(3-2*v);
 let i=a&511,j=(a+1)&511,k=(b&511)<<9,l=((b+1)&511)<<9;
 return mix(mix(nField[i+k],nField[j+k],u),mix(nField[i+l],nField[j+l],u),v)
}
function hills(x,y){
 return noise(x,y)*.50+noise(2.12*x+7,2.12*y)*.26+noise(4.27*x,4.27*y+21)*.128+noise(x*9.5,y*9.5)*.066+noise(x*22,y*22)*.032+noise(x*54,y*54)*.014
}
const groundStyle={
 0:['#080205','#571204','#ff6a0b',[255,134,34]],1:['#020305','#010205','#100e0d',[170,150,126]],
 2:['#734017','#c57925','#ffd261',[183,111,36]],3:['#163874','#488cce','#d6e8ec',[117,125,77]],
 4:['#573834','#b4754d','#ffd098',[200,103,61]],5:['#422c23','#b98262','#ffe0b7',[248,183,128]],
 6:['#402e22','#c19b66','#f9ebbc',[240,208,151]],7:['#12374c','#509aa3','#bce8e4',[158,220,223]],
 8:['#0a1831','#265486','#8cb5e6',[123,175,228]],9:['#01020b','#09102b','#486998',[200,178,162]],
 301:['#010105','#030306','#080914',[153,151,146]],501:['#030206','#060302','#211706',[211,151,69]],
 606:['#593312','#99541d','#ebaa48',[144,85,37]],801:['#000205','#030713','#142232',[184,200,218]]
};
const glacier=['#010305','#020607','#080c12',[173,193,210]];
const rgbHex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
function height(x,y,b,t){
 const id=b.id;
 x+=id*336.2;y+=id*184.5;
 if(b.gas){
  const a=hills(x*.00019+t*.04,y*.0006);
  return 2900*a+950*hills(x*.0013+t*.035,y*.0014+a)-900
 }
 if(!id)return 900*hills(x*.001+t*.04,y*.001)+210*noise(x*.005,y*.005-t*.02);
 let a=hills(x*.00019,y*.00019);
 let m=abs(a-.54),k=noise(x*.000072,y*.000072);
 let ridge=pow(1-abs(hills(x*.00063,y*.00063)*2-1),2);
 let rock=hills(.009*x,.009*y);
 let h=(m*m*10050+ridge*(.13+k)*m*1150)*(id===3?1.52:1)+rock*22+noise(x*.037,y*.037)*2.3+noise(x*.126,y*.126)*.7+noise(x*.44,y*.44)*.19+noise(x*1.07,y*1.07)*.055;
 if(b.parent||id===1){
  let u=x/320+23.1,v=y/320+17.5;
  let r=sqrt((u-floor(u)-.5)**2+(v-floor(v)-.5)**2),a=noise(floor(u),floor(v));
  h+=a>.6?24*(clamp(1-abs(r-.231)*13)-clamp(1-r*4)):0
 }
 return h;
}
function floorHeight(x,y,b,t){
 if(!b.id||b.gas)return height(x,y,b,t);
 return height(x,y,b,t)*(.12+.88*smooth((sqrt(x*x+y*y)-35)/780))
}
function localFrame(l,b){
 let n=inBody(b,l.normal),e=flat(cross(b.axis,n),n);if(len(e)<.9)e=flat(Y,n);
 const north=cross(n,e),forward=add(scale(north,cos(l.yaw)),e,sin(l.yaw));
 let up=n,rt=cross(forward,n),ff=rot(forward,rt,l.pitch);
 l.forward=forward;l.radial=n;l.east=e;l.north=north;
 return {p:add(b.pos,n,localR(b,n)+l.alt*.001),f:ff,r:rt,u:cross(rt,ff)};
}
function landscape(c,l,b,t){
 const id=b.id,gas=b.gas,vac=!gas&&id!==0&&![2,3,4,9,606,801].includes(id);
 const [a0,a1,a2,col]=groundStyle[id]||(id<500?groundStyle[301]:glacier),fog=rgbHex(a2);
 let yaw=l.yaw,pitch=l.pitch,cosP=cos(pitch),sinP=sin(pitch);
 const rightX=cos(yaw),rightY=-sin(yaw),forwardX=sin(yaw),forwardY=cos(yaw);
 let horizon=cy+focal*Math.tan(pitch);
 let L=sunDir(b),sX=dot(L,l.east),sY=dot(L,l.north),sZ=dot(L,l.radial);
 let ambient=vac?.06:.14,illum=gas||!id?1:clamp((sZ+.22)*3,.18,1);
 if(vac||id===9||id===801){
  sky(c,false);gfx.drawImage(stars.canvas,0,0,W,H);gfx.fillStyle='#0000005a';gfx.fillRect(0,0,W,H)
 }else{
  let g=gfx.createLinearGradient(0,horizon-max(H*.93,focal*.77),0,horizon+H*.12);
  g.addColorStop(0,a0);g.addColorStop(.65,a1);g.addColorStop(1,a2);gfx.fillStyle=g;gfx.fillRect(0,0,W,H)
 }
 if(id){
  const sun=project(O,c);
  if(sun&&sZ>-.05){
   const rr=clamp(695700*focal/len(c.p),1,40);
   let x=sun[0],y=sun[1];
   glow(gfx,x,y,min(360,rr*12+75),[[0,'#ffffed'],[.08,'#fff5ccaa'],[.38,'#ffd79244'],[1,'#ffdfbd00']]);
   bubble(gfx,x,y,rr,'#ffffef')
  }
  for(const a of b.parent?[b.parent]:b.moons?.filter(v=>v.r>15)||[]){
   const p=project(a.pos,c),d=len(minus(a.pos,c.p));
   if(p&&a.r*focal/d>2&&dot(norm(minus(a.pos,c.p)),l.radial)>-.1)globe(c,a,p,d,1)
  }
 }
 if(!vac&&id&&id!==9&&id!==801){
  const step=quality<.8?6:4;
  for(let y=0;y<min(H,horizon);y+=step){
   let z=(horizon-y)/focal;
   if(z<.035)continue;
   let h=1/z,fade=clamp(z*6-.2);
   for(let x=0;x<W;x+=step){
    let r=(x-cx)/focal;
    const f=hills((r*rightX+forwardX)*h+2+l.x*.0001+t*.019,(r*rightY+forwardY)*h+l.y*.0001);
    const alpha=clamp((f-.47)*3.2)*fade;
    if(alpha>.02){gfx.globalAlpha=alpha*.72;gfx.fillStyle=id===3?'#f9fffe':a2;gfx.fillRect(x,y,step,step)}
   }
  }
  gfx.globalAlpha=1
 }
 let w=min(round(W*px),quality<.8?540:1100),sc=w/W,h=round(H*sc),fc=focal*sc;
 if(terrainCtx.canvas.width!==w||terrainCtx.canvas.height!==h){terrainCtx.canvas.width=w;terrainCtx.canvas.height=h}
 const buf=terrainCtx.createImageData(w,h),pix=buf.data,top=new Int32Array(w);top.fill(h);
 let depth=max(.28,l.alt*.185),eye=floorHeight(l.x,l.y,b,t)+l.alt+2.1,leftH=new Float32Array(w);
 let jump=gas?330:80,atmos=vac?.000005:id===3?.000051:gas?.000041:.000093;
 const zfar=max(42000,l.alt*12),seed=rng(159),thetaOffset=id*7.1;
 for(let j=0;depth<zfar&&j<545;j++){
  const inc=max(.065,depth*(quality<.8?.034:.022));
  const step=depth/fc,curve=depth*depth/(2000*b.r);
  let x=l.x+forwardX*depth-cx*sc*step*rightX,y=l.y+forwardY*depth-cx*sc*step*rightY;
  const foggy=min(.995,1-exp(-depth*atmos)),def=gas?.29:.08;
  let prev=0;
  for(let i=0;i<w;i++,x+=step*rightX,y+=step*rightY){
   if(top[i]<=0)continue;
   let off=(i-cx*sc)*step,hh=floorHeight(x,y,b,t);
   let high=hh-eye-curve-off*off/(2000*b.r),z=depth*cosP+high*sinP;
   const old=leftH[i],before=prev;prev=hh;leftH[i]=hh;
   if(z<.02)continue;
   let py=max(0,floor(cy*sc-fc*(high*cosP-depth*sinP)/z));
   if(py>=top[i])continue;
   let sx=(hh-before)/step,sy=(hh-old)/inc;
   let light=(sZ-(sX*rightX+sY*rightY)*sx-(sX*forwardX+sY*forwardY)*sy)/sqrt(1+sx*sx+sy*sy);
   let value=gas?clamp(.22+(hh/2250)*1.12+.37*light+.15*noise(x*.01,y*.01),.31,1.44):(.26+.9*max(0,light)+def*noise(x*1.2,y*1.2))*(.8+.32*noise(x*.02,y*.02));
   if(id===0)value=.35+hh*.00113+.28*noise(x*.01,y*.01+t*.06);
   let rr=col[0]*value,gg=col[1]*value,bb=col[2]*value;
   if(id===0){rr=value*334;gg=value*200-53;bb=value*95-61}
   if(id===3&&hh>520){let q=smooth((hh-520)*.004);rr=mix(rr,230*value,q);gg=mix(gg,239*value,q);bb=mix(bb,246*value,q)}
   if(id===501&&noise(x*.002,y*.002)>.85){rr=245;gg=85;bb=15}
   rr=mix(rr,fog[0],foggy);gg=mix(gg,fog[1],foggy);bb=mix(bb,fog[2],foggy);
   for(let k=(py*w+i)*4,ny=py;ny<top[i];ny++,k+=4*w){
    let grain=(seed()-.5)*clamp(140/sqrt(depth),1,24);pix[k]=rr+grain;pix[k+1]=gg+grain;pix[k+2]=bb+grain;pix[k+3]=255
   }
   top[i]=py
  }
  depth+=inc;
 }
 terrainCtx.putImageData(buf,0,0);
 gfx.drawImage(terrainCtx.canvas,0,0,W,H);
 outcrops(c,l,b,eye,sX,sY,sZ);
 if(illum<1){gfx.fillStyle='rgba(0,3,13,'+(1-illum)+')';gfx.fillRect(0,0,W,H)}
 if(id===606){
  for(let i=0;i<210;i++){const x=(seed()*W+t*54)%W,y=(seed()*H+t*(720+seed()*170))%H;line(gfx,[[x,y],[x+1,y+13]],'#ffdfa451',.85)}
 }
 if(id===5&&sin(t*1.16)>.964&&sin(t*28)>.05){
   let pts=[[.61*W,.28*H]];for(let k=1;k<13;k++)pts.push([(.61+(seed()-.5)*.029)*W,H*(.28+.016*k)]);
   line(gfx,pts,'#fffaf7aa',2);glow(gfx,W*.61,H*.36,H*.3,[[0,'#efeaffbb'],[1,'#dfedff00']])
 }
 if(!id){
  gfx.save();gfx.globalCompositeOperation='lighter';let pos=W*(.5-.52*sin(yaw-.28));
  for(let i=0;i<90;i++){
   let w=(.5+.5*seed())*H*.15;
   gfx.beginPath();gfx.moveTo(pos-w,horizon+72);
   gfx.bezierCurveTo(pos-w*1.5,horizon-2.8*w,pos+.7*w+sin(t)*14,horizon-w*2.8,pos+w,horizon+72);
   gfx.strokeStyle='#ff6a2124';gfx.lineWidth=seed()*5;gfx.stroke()
  }
  gfx.restore();
 }
}

// Surface details are fixed in the local frame. Facets are projected using
// the same flight camera as the horizon, including elevation and pitch.
function outcrops(c,l,b,eye,sX,sY,sZ) {
 const by=b.id,ice=by===9||by>=500&&by!==501;
 if(l.alt>280||b.gas||!by||by===3)return;
 const rx=cos(l.yaw),ry=-sin(l.yaw),fx=sin(l.yaw),fy=cos(l.yaw),cp=cos(l.pitch),sp=sin(l.pitch);
 const proj=(x,y,z)=>{
  const h=z-eye,d=(x-l.x)*fx+(y-l.y)*fy,dep=d*cp+h*sp;
  if(dep<.3)return null;
  return [cx+focal*((x-l.x)*rx+(y-l.y)*ry)/dep,cy-focal*(h*cp-d*sp)/dep]
 };
 let chunks=[];
 for(let k=0;k<3;k++){
  const tile=[2,8,24][k],offsetX=floor(l.x/tile),offsetY=floor(l.y/tile);
  for(let iy=offsetY-9;iy<=offsetY+9;iy++)for(let ix=offsetX-9;ix<=offsetX+9;ix++){
   const seed=(Math.imul(ix+654,283933)^Math.imul(iy+12,89723)^Math.imul(k+by,66179))>>>0,rand=rng(seed);
   if(rand()<.31)continue;
   let x=(ix+rand())*tile,y=(iy+rand())*tile,dist=Math.hypot(x-l.x,y-l.y);
   if(dist>tile*8||dist<1.8)continue;
   let r=(.006+.057*rand()**3)*tile*smooth((8-dist/tile)*.67);
   if(r<.009||dist<r*3)continue;
   const z=floorHeight(x,y,b,0),p=proj(x,y,z);
   if(!p||p[0]<-90||p[0]>W+90||p[1]<-30||p[1]>H+140||p[1]<cy+focal*Math.tan(l.pitch)-40)continue;
   let blocked=false;
   for(let k=.22;k<.98;k+=.18)if(floorHeight(mix(l.x,x,k),mix(l.y,y,k),b,0)>mix(eye,z+r*.7,k)){blocked=true;break}
   if(!blocked)chunks.push({x,y,z,r,p,rand,dist})
  }
 }
 chunks.sort((a,b)=>b.dist-a.dist);
 const col=by===4?[174,92,63]:by===606?[142,108,74]:by===2?[153,81,24]:by===501?[140,75,30]:ice?[176,191,205]:[133,132,133];
 const paint=(pts,color)=>{
  if(pts.some(p=>!p))return;
  gfx.beginPath();for(let p of pts)gfx.lineTo(...p);gfx.closePath();gfx.fillStyle=color;gfx.fill()
 };
 for(let {x,y,z,r,p,rand,dist} of chunks){
  let start=rand()*TAU,high=(.28+rand()*.6)*r,poly=[],crown=[],shade=[],mixAmt=.72+rand()*.49;
  for(let i=0;i<8;i++){
   const a=start+TAU*i/8,dx=r*cos(a)*(.81+rand()*.25),dy=r*sin(a)*(.81+rand()*.25);
   const scaleShadow=(.5+.5*cos(a-atan2(sY,sX)))*high/max(.25,sZ);
   poly.push(proj(x+dx,y+dy,z-.1*r));
   crown.push(proj(x+dx*.6,y+dy*.6,z+high*(.6+rand()*.5)));
   shade.push(proj(x+dx*1.26-sX*scaleShadow,y+dy*1.22-sY*scaleShadow,z-.08*r))
  }
  const rgb=l=>'rgb('+col.map(ch=>round(ch*l*mixAmt)).join(',')+')';
  paint(shade,'#0e09086e');
  for(let i=0;i<8;i++){
   let j=(i+1)%8,a=start+TAU*(i+.5)/8;
   if(cos(a)*(l.x-x)+sin(a)*(l.y-y)>0)paint([poly[i],poly[j],crown[j],crown[i]],rgb(.27+max(0,sX*cos(a)+sY*sin(a)+sZ*.46)*.81))
  }
  let cap=proj(x+r*(rand()-.5)*.6,y+r*(rand()-.5)*.6,z+high*1.13);
  for(let i=0;i<8;i++)paint([cap,crown[i],crown[(i+1)%8]],rgb(.32+.65*max(0,sZ)+.23*rand()))
 }
}

