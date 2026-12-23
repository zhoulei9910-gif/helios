'use strict';
const paths={
 ruler:'<path d="M2 15 15 2l7 7L9 22zM6 11l3 3m0-6 2 2m1-5 3 3"/>',
 cockpit:'<path d="M3 18v-6a9 9 0 0 1 18 0v6l-6-2-2 3h-2l-2-3-6 2ZM7 5l2 4m8-4-2 4M12 11v3m-2-2h4"/>',
 orbit:'<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="11.5" ry="6" transform="rotate(-35 12 12)"/><path d="M7 3C10 2 15 5 18 9s4 10 1 12M6 13c2 4 4 6 7 8"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',play:'<path d="M6 4l13 8-13 8Z" fill="currentColor"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 help:'<circle cx="12" cy="12" r="9.25"/><path d="M9.4 9a2.7 2.7 0 1 1 4.4 2.1q-1.8.9-1.8 2.7M12 17v.1" stroke-width="2"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 frame:'<path d="M3 8V4h5m8 0h5v4m0 8v4h-5m-8 0H3v-4M9 12h6"/>',
 focus:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1" stroke-width="2.25"/>',
 tag:'<path d="M3 6a2 2 0 0 1 2-2h14q2 0 2 2v10q0 2-2 2h-5l-3 3-3-3H5q-2 0-2-2V6zM7 9h10M7 13h6"/>',
 satellite:'<path d="M18 8a8.5 8.5 0 1 1-6-4M3 15c0-4 5-9 10-9M9 21c5-1 9-5 10-10"/><circle cx="18" cy="5" r="3"/><circle cx="10" cy="11" r="1.2"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor" stroke="none"/>',
 up:'<path d="M5 15l7-6 7 6M5 9l7-6 7 6M5 21l7-6 7 6"/>',
 down:'<path d="M5 9l7 6 7-6M5 3l7 6 7-6M5 15l7 6 7-6"/>',
 fore:'<path d="M5 15l7-7 7 7" stroke-width="2.5"/>',left:'<path d="M15 5l-7 7 7 7" stroke-width="2.5"/>',right:'<path d="M9 5l7 7-7 7" stroke-width="2.5"/>',aft:'<path d="M5 9l7 7 7-7" stroke-width="2.5"/>',
 land:'<path d="M4 20h16M12 3v12m-6-5 6 5 6-5M3 5h3m12 0h3"/>',
 ship:'<path d="M9 14c-2-5 5-11 12-11 0 7-6 14-11 12l-1-1Zm5-8-7 1-4 4 6 1m9-2-1 7-4 4-1-6m-6 1-3 5 5-3"/><circle cx="16" cy="8" r="1"/>',
 scan:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17m-15 5h13m-13-10h13M12 3c-5 4-5 14 0 18M12 3c5 4 5 14 0 18"/>',
 wind:'<path d="M3 8h10a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 0-2.5-2.5M5 16h8a2.5 2.5 0 1 1-2.5 2.5"/>'
};
const icon=s=>'<i aria-hidden="true"><svg viewBox="0 0 24 24">'+paths[s]+'</svg></i>';
for(let i of document.querySelectorAll('[data-icon]'))i.outerHTML=icon(i.dataset.icon);
const setText=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s},setClass=(id,flag,cls='on')=>$(id).classList.toggle(cls,flag);
const fmt=(n,k=0)=>n.toLocaleString('en-US',{maximumFractionDigits:k}),unit=(n,u)=>n+' <small>'+u+'</small>',kv=(k,v)=>'<div><span>'+k+'</span><b>'+v+'</b></div>';
function distance(n){
 n=abs(n);return n>=AU*.1?unit(fmt(n/AU,3),'AU'):n<1?unit(fmt(n*1e3,1),'m'):unit(fmt(n,n<100?1:0),'km')
}
function speed(n){
 return n>=299792?unit(fmt(n/299792.458,2),'c'):n&&n<1?unit(fmt(n*1000,1),'m/s'):unit(fmt(n,n<100?1:0),'km/s')
}
let hintTimeout,lastUi='',lastSpec='',featurePage=0,lastDock=-1;
function toast(msg){
 $('hint').hidden=false;setText('hint',msg);
 clearTimeout(hintTimeout);hintTimeout=setTimeout(()=>$('hint').hidden=true,2600)
}
const sizes=[88,55,73,77,64,97,73,76,75,53];
function thumb(b){
 return '<div class="thumb"><i class="world w'+b.id+'" style="--d:'+sizes[b.id]+'%;--img:url(tex/'+b.tex+'.jpg);--shade:'+b.color+'"></i></div>'
}
for(const b of planets){
 const btn=document.createElement('button');btn.id='body'+b.id;btn.innerHTML=thumb(b)+'<span>'+b.name+'</span>';btn.title='飞往'+b.name+' · '+b.en;
 btn.onclick=()=>{if(map){if(range===3||b.id>=5&&range<2)mapRange(2);setShip(b)}else autoFlight(b)};
 $('dock').append(btn)
}
function updateSpecs(){
 const b=target,par=b.parent;
 let html=b.r?kv(par?'平均半径':'赤道半径',unit(fmt(b.r,2),'km')):kv('平均半径','未收录');
 if(b.id===0)html+=kv('光球温度',unit('5,772','K'))+kv('赤道自转',unit('约 25','天'))+kv('引力加速度',unit('274','m/s²'));
 else if(par)html+=kv('轨道半长轴',distance(b.a))+kv('公转周期',unit(fmt(b.P,4),'天'))+'<button id="parent"><span>主天体</span><b>'+par.name+icon('orbit')+'</b></button>';
 else html+=kv('日心距离',unit(fmt(len(b.pos)/AU,3),'AU'))+kv('公转周期',b.year<1?unit(fmt(b.year*365.25,1),'天'):unit(fmt(b.year,2),'年'))+(b.moons.length?'<button id="family"><span>已收录卫星</span><b>'+b.moons.length+' <small>颗</small>'+icon('list')+'</b></button>':kv('天然卫星',unit(0,'颗')));
 if(lastSpec!==html){$('specs').innerHTML=lastSpec=html;if($('family'))$('family').onclick=()=>catalog(b);if($('parent'))$('parent').onclick=()=>autoFlight(par)}
}
function flightMode(){
 return map?'map':route?route.kind:ground?'ground':!target.r||frame!==target||altitude()>max(target.r*12,standOff(target)*1.6)?'far':'near'
}
function syncUI(){
 const mode=flightMode(),b=target;
 lastUi=[b.id,mode,orbiting,feature,labelsOn,range,tilt===90,tilt===0,tilt===-90].join();
 setText('cn',b.name);setClass('cn',b.name.length>3,'long');setText('en',b.en===b.name||b.name.startsWith('S/')?'':b.en);
 setText('type',b.type+(b.id===9?' · 柯伊伯带':''));
 updateSpecs();
 setClass('pilot',!map,'sel');setClass('overview',map,'sel');
 setClass('deck',map,'chart');setClass('deck',!!ground&&!map,'surface');
 setClass('around',orbiting);setClass('labels',labelsOn);
 for(const p of planets)setClass('body'+p.id,p===b,'sel');
 if(lastDock!==b.id&&!b.parent){let item=$('body'+b.id),dock=$('dock');dock.scrollLeft=item.offsetLeft+item.clientWidth/2-dock.clientWidth/2;lastDock=b.id}
 setClass('satellites',!!b.parent,'sel');
 let primary=mode==='far'&&!b.r&&frame===target?['orbit','查看轨道']:mode==='map'||mode==='far'?['ship',b.r?'飞往目标':'飞往标记']:route?['play','跳过航程']:ground?['ship','返回太空']:!b.id?['scan','抵近光球']:b.gas?['land','深入云层']:['land','降落'];
 let other=map?['cockpit','在此驾驶']:route?['stop','中止']:mode==='far'?['focus','对准']:['orbit',orbiting?'停止环绕':'环绕'];
 $('go').innerHTML=icon(primary[0])+primary[1];$('around').innerHTML=icon(other[0])+other[1];
 setText('targetLabel',map?'导航目标':ground?'近距观测':'当前目标');
 $('mapTools').hidden=!map;
 $('note').hidden=map||!labelsOn||!!route||mode==='far'&&!!target.r;
 let guide=ground?[weatherFor(b)]:infoFor(b);
 if(feature>=guide.length)feature=0;featurePage=feature;
 $('featureTitle').innerHTML=icon(ground?'wind':'focus')+guide[feature][0];
 $('featureTitle').title=ground?'了解近距观测模式':'查看观测资料';
 setText('featureText',guide[feature][1]);
 $('pages').innerHTML='';
 guide.forEach(([title],i)=>{
  if(guide.length<2)return;
  let tab=document.createElement('button');tab.title=title;tab.setAttribute('aria-label',title);tab.className=i===feature?'on':'';
  tab.onclick=()=>{feature=i;syncUI();if((b.id===5||b.id===4||b.id===0)&&!i)featureView()};
  $('pages').append(tab)
 });
 if(map){
  $('ranges').innerHTML=systemNames.map((v,i)=>'<button data-range="'+i+'" class="'+(i===range?'on':'')+'">'+v+'</button>').join('');
  $('tilts').innerHTML=[['俯视',90],['侧视',0],['仰视',-90]].map(([name,deg])=>'<button data-tilt="'+deg+'" class="'+(tilt===deg?'on':'')+'">'+name+'</button>').join('')
 }
 updateHud()
}
function updateHud(){
 const state=flightMode(),b=target;
 if([b.id,state,orbiting,feature,labelsOn,range,tilt===90,tilt===0,tilt===-90].join()!==lastUi){syncUI();return}
 let date=new Date(simMs).toISOString();
 setText('date',date.slice(0,10).replaceAll('-','.'));setText('time',date.slice(11,19));
 if(map){
  $('mapInfo').innerHTML=(system?system.name+'卫星系':'黄道纬度 '+(tilt>0?'+':'')+round(tilt)+'°')+'　·　视点距'+(system?.name||'太阳')+' '+distance(len(minus(chartCam().p,system?.pos||O)));
  return
 }
 setText('distLabel',ground?(b.id===0?'光球上方':b.gas?'云顶上方':'离地高度'):state==='far'||!b.r?'目标距离':b.gas?'距参考云顶':b.id===0?'距光球':'距地表');
 $('dist').innerHTML=distance(ground?ground.alt/1e3:max(0,altitude()));
 $('vel').innerHTML=speed(velocity);setText('speedLabel',route?'模拟速度':'相对速度');
 const cap=ground?9:levels.length-1;
 if(level>cap)level=cap;
 const setting=levels[level];
 if($('bars').dataset.speed!==String(setting)+cap){
  $('bars').dataset.speed=String(setting)+cap;
  $('bars').innerHTML=Array.from({length:28},(_,i)=>'<i class="'+(i<=level/cap*27?'on':'')+'"></i>').join('');
  $('setting').innerHTML='巡航设定　'+speed(setting)
 }
 let status=route?(route.kind==='down'?'正在下降':'自动导航')+'　'+round(100*clamp(route.elapsed/route.duration))+'%　·　压缩航程':ground?(b.gas?'云层悬浮':!b.id?'光球上方':ground.alt<.005?'已着陆':'低空飞行')+'　·　模拟景观':orbiting?'环绕观测':state==='far'?'自由飞行　·　'+fmt(len(cam.p)/AU,2)+' AU':levels[level]>=299792?'超光速巡航模拟':'';
 setText('flightState',status)
}
function setRate(rate){
 timeScale=rate;paused=false;clockMode=false;syncTime();$('timePop').hidden=true
}
const rateTable=[[1,'1×'],[60,'1 分 / 秒'],[3600,'1 时 / 秒'],[86400,'1 天 / 秒'],[864000,'10 天 / 秒'],[31557600,'1 年 / 秒']];
function syncTime(){
 $('pause').innerHTML=icon(paused?'play':'pause');$('pause').title=paused?'继续天体运行':'暂停天体运行';
 setText('rate',rateTable.find(x=>x[0]===timeScale)[1].replaceAll(' ',''));
 $('rates').innerHTML=rateTable.map(([v,n])=>'<button data-rate="'+v+'" class="'+(v===timeScale?'on':'')+'">'+n+'</button>').join('')
}
function modal(title,body){
 $('sheetBody').onclick=null;$('sheet').classList.remove('wide');$('timePop').hidden=true;$('sheet').hidden=$('veil').hidden=false;
 setText('sheetName',title);$('sheetBody').innerHTML=body;$('sheetBody').scrollTop=0;pressed.clear();
 $('close').focus({preventScroll:true})
}
function closeModal(){$('sheet').hidden=$('veil').hidden=true}
function catalog(group){
 let par=group?.moons?.length?group:group?.parent||null;
 modal('天体目录','<input id="query" placeholder="搜索中文名、英文名或卫星编号" aria-label="搜索天体" autocomplete="off"><div class="filter" id="filters"></div><button class="panelBtn" id="fromCat">等比对照</button><div id="results"></div>');
 $('fromCat').onclick=()=>compareWorlds(par?3:0);
 const choices=[null,...planets.filter(p=>p.moons.length)];
 function redraw(){
  let s=$('query').value.trim().toLowerCase();
  $('filters').innerHTML=choices.map(g=>'<button class="'+(g===par&&!s?'on':'')+'" data-par="'+(g?.id||0)+'">'+(g?g.name:'日与行星')+'</button>').join('');
  const rows=s?[...planets,...moons].filter(b=>[b.name,b.en,b.id+''].some(n=>n.toLowerCase().includes(s))):par?par.moons:planets;
  $('results').innerHTML=(par&&!s?'<button class="panelBtn" id="localSystem">'+icon('orbit')+'查看'+par.name+'卫星系统</button>':'')+
   '<p class="muted">'+rows.length+' 个目标 · 选择即可飞往，虚线圆仅表示轨道位置。</p>'+
   rows.map(b=>'<button class="moonRow" data-dest="'+b.id+'">'+(b.parent?'<span class="little '+(!b.r?'empty':'')+'"></span>':thumb(b))+'<b>'+b.name+' <small>'+(b.en!==b.name&&b.name.indexOf('/')<0?b.en:'')+'</small></b><span>'+(!b.r?'轨道标记':b.parent?'R '+fmt(b.r,2)+' km':b.type)+'</span></button>').join('')||'';
  if($('localSystem'))$('localSystem').onclick=()=>{closeModal();openMap();setShip(par);mapRange(3)}
 }
 $('filters').onclick=e=>{let n=e.target.closest('[data-par]');if(n){par=+n.dataset.par?B[n.dataset.par]:null;$('query').value='';redraw()}};
 $('results').onclick=e=>{let n=e.target.closest('[data-dest]');if(n){closeModal();autoFlight(B[n.dataset.dest])}};
 $('query').oninput=redraw;redraw()
}
function angles(b){
 let par=b.parent||B[0],v=minus(b.pos,par.pos);
 if(!b.id)return kv('日心坐标原点','太阳中心');
 let dist=len(v);
 let lon=(atan2(dot(v,ECLY),dot(v,X))/D+360)%360,lat=asin(clamp(dot(v,ECLZ)/dist,-1,1))/D;
 const place=b.parent?'相对'+par.name:'日心';
 return kv(place+'距离',unit(fmt(dist),'km'))+
  kv(place+'黄经 / 黄纬',fmt(lon,2)+'° / '+(lat>=0?'+':'')+fmt(lat,2)+'°')+
  kv('光行时',dist>17987547?unit(fmt(dist/299792.458/60,2),'分钟'):unit(fmt(dist/299792.458,2),'秒'))
}
function notes(){
 const b=target;
 modal(b.name+' · 观测记录','<div class="facts">'+angles(b)+(b.r?kv('平均半径',unit(fmt(b.mean,2),'km')):'')+(b.day?kv('自转周期',unit(fmt(abs(b.day),4),'天')+(b.day<0?'　逆向':'')):'')+(b.g?kv(b.gas?'参考重力':'引力加速度',unit(b.g,'m/s²')):'')+(b.parent?kv('轨道偏心率',b.e)+kv('轨道倾角',unit(b.i,'°'))+kv('参考面',['黄道面','主星赤道面','拉普拉斯面'][b.frame]):'')+'</div><p class="muted">J2000 黄道坐标系 · '+new Date(simMs).toISOString().slice(0,19).replace('T',' ')+' UTC</p>'+
 infoFor(b).map(([n,t],i)=>'<h3>'+n+'</h3><p>'+t+'</p>'+((b.id===5||b.id===4||b.id===0)&&!i&&!ground?'<button class="panelBtn" id="findSpot">'+icon('focus')+'定位'+n+'</button>':'')).join('')+
 (b.r?'<h3>近距观测 · '+weatherFor(b)[0]+'</h3><p>'+weatherFor(b)[1]+'</p>':'')+
 '<p class="muted">天气和活动为科学示意。'+(b.parent?(realMoon(b)?'位置由解析星历模型计算。':'位置由平均根数估算，瞬时相位有偏差。'):'')+(b.parent&&!b.tex&&b.r?'此卫星采用替代材质，表面细节仅为示意。':'')+'</p>');
 if($('findSpot'))$('findSpot').onclick=()=>{closeModal();feature=featurePage=0;featureView()}
}

function manual(){
 modal('飞行手册',`<h3>从土星出发</h3><p>点选底部天体开始自动航行，途中可跳过或中止。点击当前天体可重新靠近。点天体名称或右侧标题查看黄经、黄纬和观测记录，点「等比对照」直接比较天体大小，点下方短线切换特征。</p>
 <div class="keys">
 <p>鼠标拖动 / 触屏拖动 <b>转动视线</b></p><p>滚轮 / 双指缩放 <b>推进与后退</b></p>
 <p>W / S　 A / D <b>前进后退　左右平移</b></p>
 <p>R / F　 方向键 <b>升降　转向</b></p><p>＋ / −　 Shift <b>调节巡航　临时加速</b></p>
 <p>空格　 C <b>刹停　对准目标</b></p>
 <p>M　L　H　P <b>总览　标注　仪表　时间暂停</b></p></div>
 <p>右下角也能按住驾驶。点击速度条选挡。速度相对当前跟随天体计算，c 表示真空光速。离开附近区域后可转为日心参考。点击左上角图标返回土星。</p>
 <h3>试飞路线</h3>
 <p>选木星，在观测记录里定位大红斑。进入高空云层后，用 R 和 F 调整观测高度。想看地表，可以试试火星、月球或土卫六。着陆后可沿地面探索，也可以升空。</p>
 <p>切换轨道总览，滚动缩放，拖动旋转。选择「仰视」或「俯视」，再用右上角时间倍率加速公转。点「在此驾驶」保留当前空间位置。卫星列表里能单独打开各个卫星系统。</p>
 <h3>尺度与精度</h3>
 <p>统一使用千米和 J2000 赤道坐标系。行星采用赤道半径及等体积扁球，卫星近似为等体积球。总览的定位符号、星点和底栏缩略图为可视化标记，不按半径缩放。1 AU = 149,597,870.7 km。</p>
 <p>星历从设备时钟开始，显示 UTC，可切换至 1900—2100 年。太阳系为同一时刻的几何位置，未计入光行时。行星、冥王星、月球和伽利略卫星采用 Astronomy Engine，行星轨道线为参考椭圆，月球和伽利略卫星的轨道线依瞬时位置和速度计算。冥王星按矮行星归类。</p>
 <p>JPL 平均根数表去重后收录 460 颗卫星，46 颗有配套的半径数据。其他卫星使用定位点。平均根数传播忽略了大部分摄动，部分卫星的相位可有明显误差。卫星数为本次收录量。主带与柯伊伯带粒子表示分布。</p>
 <p>飞船可悬停并压缩航程，省略燃料、引力积分和光速上限。近地阶段切换为局部程序地形。天气、日珥、黑子、太阳风与云层相位为动态示意，未接入实时观测。大红斑在启动时置于受光面。部分地形存在测绘空白。观景曝光增强了暗面和恒星亮度，座舱声音为合成提示。</p>
 <h3>数据与图像</h3>
 <p class="links"><a href="https://ssd.jpl.nasa.gov/planets/phys_par.html">JPL 行星物理参数</a> · <a href="https://ssd.jpl.nasa.gov/planets/approx_pos.html">轨道根数</a><br>
 <a href="https://ssd.jpl.nasa.gov/sats/elem/">JPL 卫星轨道</a> · <a href="https://ssd.jpl.nasa.gov/sats/phys_par/">卫星半径</a><br>
 <a href="https://github.com/cosinekitty/astronomy">Astronomy Engine 2.1.19 · Don Cross · MIT</a><br>
 <a href="https://science.nasa.gov/solar-system/">NASA 太阳系科学</a> · <a href="https://science.nasa.gov/sun/facts/">太阳活动</a> · <a href="https://science.nasa.gov/resource/musical-rings-2/">土星环</a><br>
 <a href="https://www.solarsystemscope.com/textures/">© Solar System Scope</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>，太阳、行星及月球贴图经过投影与色调调整。其他卫星影像来自 NASA / USGS，<a href="https://github.com/Sanghel/solar-system-3d/tree/develop/public/textures">贴图出处</a>。缺图的卫星使用月面替代材质。<br>
 <a href="https://science.nasa.gov/photojournal/pluto-color-map/">冥王星 · NASA / JHUAPL / SwRI</a> · <a href="https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets">地球夜景及云图 · three.js</a><br>
 <a href="https://svs.gsfc.nasa.gov/4851/">银河 · NASA SVS / Ernie Wright</a> · <a href="https://github.com/ofrohn/d3-celestial">星表 · © Olaf Frohn</a>，补充模拟暗星。<br>
 <a href="stars-license.txt">星表许可</a> · <a href="fonts/space-grotesk-LICENSE.txt">Space Grotesk</a> · <a href="fonts/ibm-plex-mono-LICENSE.txt">IBM Plex Mono</a> · <a href="fonts/barlow-condensed-LICENSE.txt">Barlow Condensed</a></p>`);
 for(const a of $('sheetBody').querySelectorAll('a')){a.target='_blank';a.rel='noopener noreferrer'}
}
let hitboxes=[],labelRects=[];
function caption(s,x,y,col='#d9e4f4',align='left',sz=13){
 hud.save();hud.font=sz+'px Space,"PingFang SC","Noto Sans CJK SC",sans-serif';hud.textBaseline='middle';hud.textAlign=align;
 hud.shadowBlur=5;hud.shadowColor='#000';hud.fillStyle=col;hud.fillText(s,x,y);hud.restore()
}
function marker(b,p,rad,chart=false){
 let [x,y]=p,active=target===b,base=active?'#ff9c60':b.color;
 if(x<3||x>W-3||y<60||y>H-90)return;
 if(!chart&&W>850&&((x<W*.23&&y<H*.65)||(x>W*.77&&y<H*.60)||y>H*.74))return;
 if(chart&&W>=1000&&(x<W*.219&&y<H*.7||x>W*.825&&y<H*.58))return;
 let size=b.r?clamp(rad,chart?2.8:1.7,6.2):2.5;
 if(rad<7||!b.r){
  if(b.r)bubble(hud,x,y,size,base);else bubble(hud,x,y,2.8,base,1);
  if(chart&&b.id===0)glow(hud,x,y,15,[[0,'#ffbb69ba'],[1,'#ff8a1800']])
 }
 if(active)bubble(hud,x,y,clamp(rad+4,8,42),'#ff934d',1.4);
 let str=b.name,w=str.length*14+8,q=clamp(rad,3,40);
 for(const [dx,dy] of [[q+8,-9],[-q-6-w,8],[q+8,12],[-q-w-2,-14],[-w*.5,26],[-w*.5,-28],[12,45],[12,-45]]){
  let xx=x+dx,yy=y+dy;
  if(xx<8||xx+w>W-8||yy<72||yy>H-96)continue;
  if(labelRects.some(r=>xx<r[2]&&xx+w>r[0]&&yy<r[3]&&yy>r[1]))continue;
  if(!chart&&labelRects.length>=3&&!active)break;
  labelRects.push([xx-3,yy-19,xx+w+3,yy+19]);
  if(abs(dy)>18)line(hud,[[x,y],[xx+w*.45,yy+(dy>0?-9:9)]],'#9daaba66');
  caption(str,xx,yy,active?'#ffac72':chart?'#e6ebf2':'#aebcce','left',chart?14:13);
  hitboxes.push([xx,yy-12,w,24,b]);break
 }
 hitboxes.push([x-10,y-10,20,20,b])
}
function fieldOverlay(c){
 hitboxes=[];labelRects=[];
 if(hiddenUI)return;
 if(!ground){
  let col='rgba(254,251,243,.68)';
  for(let k=0;k<4;k++){
   let a=k*PI/2;
   line(hud,[[cx+cos(a)*9,cy+sin(a)*9],[cx+cos(a)*17,cy+sin(a)*17]],col,1.2)
  }
  bubble(hud,cx,cy,2,'#fff8dfc9');
  if(!small&&H>575){
   const base=W<1100?87:Math.max(70,H*.09)+29;
   let deg=(atan2(dot(c.f,ECLY),c.f[0])/D+360)%360;
   for(let i=Math.ceil(deg-23);i<deg+23;i++){
    let x=cx+(i-deg)*7.6,l=i%5===0?9:4;
    let a=clamp(1-abs(i-deg)/23);
    hud.globalAlpha=a*.75;
    line(hud,[[x,base],[x,base+l]],'#a2b5cc',1);
    if(i%10===0)caption((i+360)%360+'°',x,base+21,'#c8d4de','center',12);
   }
   hud.globalAlpha=1;line(hud,[[cx-3,base-6],[cx,base-2],[cx+3,base-6]],'#ff914a',2)
  }
 }
 if(!labelsOn)return;
 if(!ground&&!route&&len(c.p)>6*AU&&(!frame.id||altitude()>AU*.7)&&!target.parent&&dot(c.f,neg(norm(c.p)))>.25){
  // For a distant pilot, use the same heliocentric paths as the map.
  mapDrawing(c,null,len(c.p)*.226,2);
  return
 }
 if(ground){
  if(!route&&!small&&W>=990){
   const box=$('note').getBoundingClientRect(),x1=box.left-13,y1=box.top+14;
   const y=clamp(cy+focal*Math.tan(ground.pitch)+(target.gas||!target.id?71:-27),H*.21,H*.60);
   line(hud,[[W*.656,y],[x1-41,y1],[x1,y1]],'#fff9',1);
   bubble(hud,W*.656,y,7.7,'#ff955c',1.6);bubble(hud,W*.656,y,2.1,'#fff');
  }
  return
 }
 const b=target,p=project(b.pos,c),d=len(minus(c.p,b.pos));
 if(!p||p[0]<0||p[0]>W||p[1]<0||p[1]>H){
  let a=toCam(minus(b.pos,c.p),c),q=atan2(-a[1],a[0]),x=cx+.27*W*cos(q),y=cy+.26*H*sin(q);
  bubble(hud,x,y,6,'#ff914e',1.6);caption(b.name,x,y+21,'#ffae78','center');
  hitboxes.push([x-30,y-24,60,58,b]);
 }else if(d>max(b.r*12,standOff(b)*1.6)||!b.r){marker(b,p,focal*b.r/d)}
 if(!route&&d<max(12*b.r,standOff(b)*1.6)&&p&&b.r&&!$('note').hidden){
  let spot=featurePoint(b,feature,c),xy=spot&&project(spot,c);
  if(xy&&xy[0]>W*.09&&xy[0]<W*.94&&xy[1]>H*.135&&xy[1]<H*.77){
   let [x,y]=xy,box=$('note').getBoundingClientRect(),x1=box.left-13,y1=box.top+14;
   let x2=x1-min(42,max(16,(x1-x)/2));
   if(x1-x>16||W<990){
    if(W>=990)line(hud,[[x,y],[x2,y1],[x1,y1]],'#ffffff80',1);
    bubble(hud,x,y,8.5,'#ffae73bb',1.2);bubble(hud,x,y,3.7,'#ff873e');bubble(hud,x,y,2.2,'#fff5dd');
    hitboxes.push([x-12,y-12,24,24,'info']);
   }
  }
 }
 if(route||small)return;
 for(let {b:obj,d:dis,p:q,s} of visible.slice().reverse()){
  if(!q||q[1]<max(.18*H,130)||obj===target||s<.47||obj.parent&&obj.r<240||occluded(obj.pos,c,obj))continue;
  if(obj.parent&&obj.parent!==target&&obj.parent!==target.parent)continue;
  marker(obj,q,s)
 }
}
function chartSettings(){return {system,span,range}}
function mapDrawing(c,system=null,span=0,range=-1){if(range===-1){const v=chartSettings();system=v.system;span=v.span;range=v.range}
 hitboxes=[];labelRects=[];
 if(hiddenUI)return;
 if(!system){
  for(let g=0;g<=1;g++){
   if(range!==2&&g)continue;
   const col=g?'159,192,226':'221,178,116';
   for(let [r,a,m,i,k,l] of belts[g]){
    let u=a+m*(simMs-J2000)/DAY,v=sin(u+k)*i;
    const p=project(add(add(scale(X,r*cos(u)),ECLY,r*sin(u)),ECLZ,r*v),c);
    if(!p||p[0]<0||p[0]>W||p[1]<0||p[1]>H)continue;
    hud.fillStyle='rgba('+col+','+(.16+.46*l)+')';
    hud.fillRect(p[0],p[1],1.05+l,1.05+l)
   }
  }
 }
 let list=system?[system,...system.moons]:planets;
 let shown=list.filter(b=>b===target||!b.parent||b.a<span*1.8);
 for(const b of shown){
  if(!b.id||b===system||(!system&&span>17*AU&&b.id<=4&&b!==target)||!b.r&&b!==target||b.parent&&b.a<span*.021&&b!==target)continue;
  const active=b===target;
  hud.beginPath();let pen=false;
  for(const pt of orbitLine(b,simMs)){
   let q=project(pt,c);
   if(q&&abs(q[0])<W*20&&abs(q[1])<H*20){
    if(pen)hud.lineTo(q[0],q[1]);else hud.moveTo(q[0],q[1]);pen=true
   }else pen=false
  }
  hud.strokeStyle=active?'#ff995dcc':b.id===9?'#dcc2a66b':system?'#85a9c743':'#98bad372';hud.lineWidth=active?1.45:1;hud.stroke()
 }
 let order=[target,...shown.filter(b=>b!==target).sort((a,b)=>b.r-a.r)];
 for(let b of order){
  if(!shown.includes(b))continue;
  if(!system&&span>17*AU&&b.id>=1&&b.id<=4&&b!==target)continue;
  let p=project(b.pos,c);
  if(!p)continue;
  if(b!==target&&b.parent&&(!b.r||b.a<span*.05||labelRects.length>=15)){
   if(b.a<span*2)bubble(hud,p[0],p[1],1.45,'#b7d5ea86');
   continue
  }
  marker(b,p,b.r*focal/p[2],true)
 }
 if(!system&&!small){
  let belt=range===2?1:0,r=(belt?42:2.67)*AU;
  let v=add(scale(c.r,.65*r),flat(c.u,ECLZ),-.74*r);
  let p=project(v,c);
  if(p&&abs(dot(c.f,ECLZ))>.3&&p[1]<H*.81)caption(belt?'柯伊伯带':'小行星带',p[0],p[1],belt?'#b4c9df':'#e2c08d','center',14)
 }
}

let audioCtx,audioEnabled=false,hum;
function chime(freq=530){
 if(!audioEnabled||!audioCtx)return;
 const osc=audioCtx.createOscillator(),g=audioCtx.createGain(),now=audioCtx.currentTime;
 osc.type='sine';osc.frequency.value=freq;osc.connect(g);g.connect(audioCtx.destination);
 g.gain.setValueAtTime(.033,now);g.gain.exponentialRampToValueAtTime(.0001,now+.2);osc.start();osc.stop(now+.24)
}
$('sound').onclick=async()=>{
 try{
  audioCtx??=new AudioContext();audioEnabled=!audioEnabled;
  if(audioEnabled){
   await audioCtx.resume();chime(680);
   if(!hum){
    hum=audioCtx.createGain();hum.gain.value=.015;hum.connect(audioCtx.destination);
    for(const f of [57,57.42,85.5]){const o=audioCtx.createOscillator();o.frequency.value=f;o.connect(hum);o.start()}
   }
  }else audioCtx.suspend();
  $('sound').innerHTML=icon(audioEnabled?'sound':'mute');$('sound').title=audioEnabled?'关闭座舱音效':'开启座舱音效';setClass('sound',audioEnabled)
 }catch{toast('当前浏览器无法播放座舱音效')}
};
$('full').onclick=async()=>{
 try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}
 catch{toast('可使用浏览器菜单进入全屏')}
};
function toggleHidden(){
 hiddenUI=!hiddenUI;setClass('deck',hiddenUI,'hideUI');$('restore').hidden=!hiddenUI;
 $('timePop').hidden=true;dirt()
}
$('clean').onclick=$('restore').onclick=toggleHidden;
$('labels').onclick=()=>{labelsOn=!labelsOn;syncUI()};
$('lock').onclick=()=>{if(ground){ground.yaw=0;ground.pitch=-.03}else if(!route)focusOn(target);else toast('自动航行中，按空格可中止')};
$('brand').onclick=()=>resetView(B[6]);$('help').onclick=manual;
$('catalog').onclick=()=>catalog(null);
$('satellites').onclick=()=>catalog(target.parent||target.moons?.length&&target||B[3]);
$('featureTitle').onclick=$('cn').onclick=notes;$('cn').onkeydown=e=>{if(e.key==='Enter'&&$('sheet').hidden)notes()};$('compare').onclick=()=>compareWorlds(0);
$('close').onclick=$('veil').onclick=closeModal;
$('pilot').onclick=()=>fromMap(false);$('overview').onclick=openMap;
$('mapTools').onclick=e=>{
 const btn=e.target.closest('button');
 if(!btn)return;
 if(btn.dataset.tilt!==undefined){tilt=+btn.dataset.tilt;syncUI()}
 if(btn.dataset.range!==undefined)mapRange(+btn.dataset.range)
};
$('pause').onclick=()=>{if(paused&&simMs>=endMs)simMs=Date.now();paused=!paused;clockMode=false;syncTime()};
$('clock').onclick=$('rate').onclick=()=>{$('timePop').hidden=!$('timePop').hidden;$('datePick').value=new Date(simMs).toISOString().slice(0,16)};
$('rates').onclick=e=>{let v=e.target.closest('[data-rate]')?.dataset.rate;if(v)setRate(+v)};
$('now').onclick=()=>{setRate(1);clockMode=true;simMs=Date.now()};
$('dateForm').onsubmit=e=>{e.preventDefault();let v=Date.parse($('datePick').value+'Z');if(v>=startMs&&v<=endMs){simMs=v;clockMode=false;$('timePop').hidden=true;ephemeris();dirt()}};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#timePop,#timer,#clock'))$('timePop').hidden=true});
$('go').onclick=mainAction;$('around').onclick=sideAction;$('brake').onclick=brake;
function changeLevel(v){level=clamp(v,0,ground?9:levels.length-1);updateHud()}
$('scale').onclick=e=>{const r=$('scale').getBoundingClientRect();changeLevel(round((e.clientX-r.x)/r.width*(ground?9:levels.length-1)))};
function hold(btn,start,stop){
 let held=false;
 btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);held=true;btn.classList.add('held');start()};
 btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=()=>{if(held){held=false;btn.classList.remove('held');stop()}}
}
for(const [k,dx] of [['slower',-1],['faster',1]]){
 let repeat;hold($(k),()=>{changeLevel(level+dx);repeat=setInterval(()=>changeLevel(level+dx),185)},()=>clearInterval(repeat));
 $(k).onclick=e=>{if(!e.detail)changeLevel(level+dx)}
}
function input(k,state){
 if(state){
  if(map)return;
  if(route){cancelMotion();syncUI()}
  if(orbiting){orbiting=false;velocity=0;syncUI()}
  pressed.add(k)
 }else pressed.delete(k)
}
for(let btn of document.querySelectorAll('[data-key]')){
 const key=btn.dataset.key;hold(btn,()=>input(key,true),()=>input(key,false));
 btn.onclick=e=>{if(!e.detail){input(key,true);setTimeout(()=>input(key,false),180)}}
}
window.addEventListener('blur',()=>{pressed.clear();movement=O});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 let k=e.key.toLowerCase();
 if(k==='escape'){
  if(!$('sheet').hidden)closeModal();else if(!$('timePop').hidden)$('timePop').hidden=true;else if(hiddenUI)toggleHidden();else if(map)fromMap();else brake();return
 }
 if(!$('sheet').hidden||e.target.tagName==='INPUT')return;
 if(k===' '){e.preventDefault();brake();return}
 if(k==='='||k==='+'){changeLevel(level+1);return}
 if(k==='-'||k==='_'){changeLevel(level-1);return}
 if(['w','s','a','d','r','f','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
  e.preventDefault();input(k,true);return
 }
 if(e.repeat)return;
 if(k==='m')map?fromMap():openMap();
 if(k==='c')$('lock').click();
 if(k==='h')toggleHidden();
 if(k==='l')$('labels').click();
 if(k==='p')$('pause').click();
 if(k==='?')manual();
 if(k==='g')mainAction()
});
window.addEventListener('keyup',e=>input(e.key.toLowerCase(),false));
let dragCount=0,moves=new Map(),lastPinch=0;
const el=$('overlay');
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);moves.set(e.pointerId,[e.clientX,e.clientY]);dragCount=0;lastPinch=0};
function dolly(n){
 if(map){span=clamp(span*exp(clamp(n,-.65,.65)),system?system.r*1.15:.055*AU,system?max(4*ringSpan(system),target.a*3||0):450*AU);return}
 if(route)return;
 if(orbiting)orbiting=false;
 let distance=ground?max(.01,ground.alt/1000):max(.005,len(minus(target.pos,cam.p))-(target.r||0));
 scrollDist-=distance*clamp(n,-.33,.44)
}
el.onpointermove=e=>{
 let a=moves.get(e.pointerId),x=e.clientX,y=e.clientY;
 if(!a){el.style.cursor=hitboxes.some(([l,t,w,h])=>x>=l&&x<=l+w&&y>=t&&y<=t+h)?'pointer':'grab';return}
 let dx=x-a[0],dy=y-a[1];dragCount+=abs(dx)+abs(dy);
 moves.set(e.pointerId,[x,y]);
 if(moves.size===2){let [s,t]=Array.from(moves.values()),d=Math.hypot(t[0]-s[0],t[1]-s[1]);if(lastPinch)dolly((lastPinch-d)*.007);lastPinch=d;dragCount=10}
 else if(dragCount>3)look(-dx/H*(map?3:1.25),dy/H*(map?2.4:1.25))
};
el.onpointerup=e=>{
 moves.delete(e.pointerId);
 if(dragCount>5)return;
 let x=e.clientX,y=e.clientY;
 let hit=hitboxes.find(([l,t,w,h])=>x>=l&&x<=l+w&&y>=t&&y<=t+h)?.[4];
 if(hit==='info')notes();
 else if(hit){if(map)setShip(hit);else if(target===hit)focusOn(hit);else autoFlight(hit)}
};
el.onpointercancel=e=>moves.delete(e.pointerId);
el.addEventListener('wheel',e=>{e.preventDefault();dolly(e.deltaY*(e.deltaMode?16:1)*.0017)},{passive:false});
window.addEventListener('resize',()=>{let home=cam&&!map&&!ground&&!route&&abs(len(minus(cam.p,target.pos))/standOff(target)-1)<.002;resize();viewport();if(home)cam=stopView(target,feature);syncUI()});
let lastRouteDelta=0,prevFrame=0,prevUI=0,prevPhysics=0,lastRender=0,recentMove=0;
function animate(stamp){
 if(document.hidden){prevFrame=stamp;requestAnimationFrame(animate);return}
 let elapsed=(stamp-prevFrame)*.001,dt=clamp(elapsed,0,.12);prevFrame=stamp;lastRouteDelta=elapsed;
 if(!paused){
  simMs=clockMode?Date.now():min(endMs,simMs+min(elapsed,1)*timeScale*1e3);
  if(simMs>=endMs){paused=true;syncTime()}
  anim+=dt
 }
 if(abs(lastEphem-simMs)>300||lastEphem<0){ephemeris();prevPhysics=stamp}
 if(!map)manualControl(dt);
 viewport();
 let c=map?chartCam():cam;
 let moving=!!route||orbiting||moves.size>0||velocity>0||pressed.size>0||abs(scrollDist)>0||turning;
 if(moving)recentMove=stamp;
 let fast=moving||stamp-recentMove<200;
 quality=fast?(small?.93:.76):min(1.55,px);
 let key=[...c.f,...c.u,...minus(c.p,map?system?.pos||O:frame.pos),quality,focal,cy,ground&&!map?ground.x:0,ground&&!map?ground.y:0,map,feature,target.id].map(v=>typeof v==='number'?round(v*1e6):v).join();
 let every=ground&&!map?(target.gas||!target.id||[3,4,606].includes(target.id)?84:480):map?700:!target.id?70:timeScale>60?32:920;
 if(key!==drawStamp||stamp-lastRender>=every){
  drawStamp=key;lastRender=stamp;
  if(ground&&!map)landscape(c,ground,target,anim);
  else drawSpace(c,anim,map)
 }
 hud.clearRect(0,0,W,H);
 if(map)mapDrawing(c);else fieldOverlay(c);
 if(stamp-prevUI>110){
  updateHud();prevUI=stamp;
  if(!paused)updateSpecs();
  if(hum)hum.gain.setTargetAtTime(.012+(velocity>0?.028:0),audioCtx.currentTime,.22)
 }
 requestAnimationFrame(animate)
}
async function launch(){
 resize();viewport();ephemeris(true);cam=stopView(B[6]);syncTime();syncUI();
 await loadMaps();prevFrame=performance.now();animate(prevFrame);$('boot').style.opacity=0;setTimeout(()=>$('boot').hidden=true,300)
}
launch().catch(err=>{console.error(err);setText('bootText','启动错误 · '+err.message)})


function compareWorlds(idx){
 const sets=[planets.slice(1),[1,2,3,4,9,301].map(i=>B[i]),planets,[301,501,502,503,504,606,801,901].map(i=>B[i])];
 const choices=['八行星与冥王星','岩质与冰质天体','加入太阳','主要卫星'];
 const items=sets[idx],R=max(...items.map(b=>b.mean));
 modal('天体大小对照','<div id="sort" class="filter">'+choices.map((s,i)=>'<button data-set="'+i+'" class="'+(idx===i?'on':'')+'">'+s+'</button>').join('')+'</div><div id="rulerView"></div><p class="muted">同组圆盘按平均直径等比绘制，间距仅为排版。可点选下表中的天体前往观测。</p><div class="comparison"><div class="colhead"><span>天体</span><span>平均直径 / km</span><span>相对地球</span></div>'+
 items.map(b=>'<button data-fly="'+b.id+'"><span>'+b.name+'</span><span>'+fmt(b.mean*2,1)+'</span><span>'+fmt(b.mean/B[3].mean,3)+' ×</span></button>').join('')+'</div>');
 $('sheet').classList.add('wide');
 const el=$('rulerView'),w=el.clientWidth,h=min(H*.235,218),minW=min(small?22:43,w/(items.length+1));
 let lo=0,hi=h/R;
 for(let j=0;j<22;j++){
  const half=(lo+hi)*.5;
  if(items.reduce((a,b)=>a+max(minW,half*b.mean+8),0)>w-2)hi=half;else lo=half
 }
 el.innerHTML=items.map(b=>'<button data-fly="'+b.id+'" style="width:'+max(minW,lo*b.mean+7)+'px"><div class="roundView" style="height:'+max(lo*R,62)+'px"><div style="height:'+(lo*b.mean)+'px">'+thumb(b.tex?b:B[301])+'</div></div><small>'+b.name+'</small></button>').join('');
 $('sheetBody').onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.set!==undefined)compareWorlds(+btn.dataset.set);
  if(btn.dataset.fly!==undefined){closeModal();autoFlight(B[btn.dataset.fly])}
 };
}

