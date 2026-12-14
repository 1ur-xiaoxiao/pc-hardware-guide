(() => {
'use strict';
const $=id=>document.getElementById(id), stage=$('stage'), canvas=$('scene'), T=window.THREE;
const icons={
 box:'M12 2 2.8 7v10l9.2 5 9.2-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
 chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9.1 9a3 3 0 1 1 4.8 2.4Q12 12.6 12 14m0 3v.1',
 layers:'M12 2 2 7l10 5L22 7ZM2 12l10 5 10-5M2 17l10 5 10-5',
 focus:'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 expand:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',
 collapse:'M3 9h6V3m12 6h-6V3M3 15h6v6m12-6h-6v6',
 power:'M12 2v10M6 5a9 9 0 1 0 12 0',glass:'M4 3h16v18H4zM9 13l5-5m-3 8 5-5',
 ruler:'M2 15 15 2l7 7L9 22zM6 11l3 3m1-7 3 3m1-7 3 3',
 left:'M6 7V3m0 4h4M6 7a9 9 0 1 1-2 9',right:'M18 7V3m0 4h-4m4 0a9 9 0 1 0 2 9',
 up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',minus:'M5 12h14',plus:'M5 12h14m-7-7v14',
 play:'M7 4v16l13-8z',list:'M3 5h1m-1 7h1m-1 7h1M8 5h13M8 12h13M8 19h13',
 undo:'M9 5 3 11l6 6m-6-6h12a6 6 0 0 1 6 6v2',reset:'M3 4v6h6m-6 0a9 9 0 1 1 2 8',
 close:'M5 5 19 19M5 19 19 5',check:'M4 12l5 5L20 6',look:'M4 4h6M4 4v6m16-6h-6m6 0v6M4 20h6m-6 0v-6m16 6h-6m6 0v-6M12 12h.1',
 wire:'M8 8V3m8 5V3M5 8h14v4a7 7 0 0 1-14 0zM12 19v3',
 tool:'M13 8a6 6 0 0 0 7 7l-3-3 4-4 2 2a6 6 0 0 0-9-4l-3 3-8 8a3 3 0 1 0 4 4l8-8'
};
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
function fallback(){
  const path='lab-lite.html';
  $('loading').style.pointerEvents='auto';
  $('loading').innerHTML='当前设备无法启动高清 3D。<br><a href="'+path+'">打开轻量版装机实训</a>';
  if(location.protocol!=='blob:' && !document.body.dataset.standalone)location.replace(path);
  else if(window.lightHTML){document.open();document.write(window.lightHTML);document.close()}
}
let renderer;
try{
  if(!T||!window.makeComputer||!canvas.getContext('webgl2',{alpha:true,antialias:true}))return fallback();
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
}catch(e){return fallback()}
const {root,parts:p,fans,light,blade,clips}=window.makeComputer(T);
const PI=Math.PI, V=(...a)=>new T.Vector3(...a), clamp=(v,a,b)=>Math.max(a,Math.min(v,b)), smooth=t=>t*t*(3-2*t);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,6,5600);
const mobile=matchMedia('(max-width:820px)'),quiet=matchMedia('(prefers-reduced-motion: reduce)');
scene.add(root);
renderer.setClearColor(0,0);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
const fill=new T.HemisphereLight(0xf5f8ff,0xc3cad6,1.08);scene.add(fill);
const key=new T.DirectionalLight(0xfff8ed,2.08);key.position.set(275,510,545);
key.castShadow=true;key.shadow.mapSize.set(1536,1536);
Object.assign(key.shadow.camera,{left:-406,right:406,bottom:-390,top:390,near:50,far:1600});
key.shadow.camera.updateProjectionMatrix();
key.shadow.normalBias=.56;key.shadow.bias=-.00017;
const rim=new T.DirectionalLight(0xe3efff,1.65);rim.position.set(-420,160,-230);
scene.add(key,rim);
const generator=new T.PMREMGenerator(renderer),room=new T.RoomEnvironment();
scene.environment=generator.fromScene(room,.035).texture;scene.environmentIntensity=.59;
room.dispose();generator.dispose();
const cables=['atx','eps','pcie','cpuFan','sysFan','front'];
const boardGroup=['board','lever','clip0','clip1','clip2','clip3'];
const partsOnBoard=[...boardGroup,'cpu','ram1','ram2','ssd','ssdFix','paste','cooler'];
const caseGroup=['case','key','plates'], psuGroup=['psu','switch'];
const inventory=[
 ['cpu','处理器','锐龙 6 核 · AM4','对准金色三角，再轻放进插槽。旋转可以查看底面。',['cpu'],[-84,91,-57,65,.28,.25],[40,40,5]],
 ['board','主板','B550 平台 · mATX','四条内存槽在 CPU 右侧，M.2 接口位于第一根显卡插槽上方。',boardGroup,[-61,41,-55,324,.15,.14],[244,244,0]],
 ['ram','内存','DDR4 · 16 GB × 2','两条内存装在 A2 和 B2，中间空着 B1。注意金手指上的偏心缺口。',['ram1','ram2'],[-2,85,-39,180,1.12,.20],[7,133.35,42]],
 ['ssd','固态硬盘','1 TB · NVMe M.2 2280','2280 代表宽 22 mm、长 80 mm。先斜插，再压平并固定。',['ssd'],[-81,22,-60,77,-.3,.4],[80,22,0]],
 ['cooler','CPU 散热器','单塔风冷 · 150 mm','风扇从内存侧进风，气流穿过鳍片后朝机箱后方排出。',['cooler'],[-73,91,21,234,.9,.33],[80,120,150]],
 ['gpu','独立显卡','双风扇 · 245 mm','常规横装时风扇朝下，8 针供电朝侧板，视频输出朝机箱后部。',['gpu'],[-62,-22,4,270,.36,-.96],[245,42,132]],
 ['psu','电源','650 W · ATX','这台机箱底部有通风口。电源风扇向下，后侧是外接电源插口和开关。',psuGroup,[-115,-157,17,254,-.79,-.57],[140,86,150]],
 ['case','机箱','中塔 · 三进一出','三把前置风扇进风，后置风扇排风。外壳尺寸不含脚垫和凸起的接口。',caseGroup,[0,0,0,625,.57,.22],[376,420,210]]
];
const stepData=[
 ['准备','断开外部电源','先在机箱外检查电源。关闭背面开关，拔下交流电源线。实操前请做好防静电准备。',['拔下电源线','按开机键'],'电源插头',[-204,-172,60],215,-1.16,.19,'ac'],
 ['准备','拆下玻璃侧板','扶稳玻璃，松开固定件，沿侧面移开。把拆下的侧板平放在柔软、稳固的表面。',['拆侧板','拆前置风扇'],'侧板固定件',[-179,186,110],610,.37,.16,'glass'],
 ['主板预装','装入处理器','先抬起 AM4 压杆，再按左下角的金色三角对齐 CPU。应能自然落入，遇到阻力请重新检查。',['锐龙处理器','M.2 固态硬盘','内存条'],'AM4 插槽',[-84,91,-59],128,.13,.15,'cpu'],
 ['主板预装','安装第一条内存','本主板双条优先 A2 和 B2。打开卡扣，对准偏心缺口，向下均匀按压。第一条选从 CPU 数第二槽。',['内存条','处理器','独立显卡'],'A2',[-11,85,-54],194,.15,.1,'ram1'],
 ['主板预装','安装第二条内存','从 CPU 数第四槽是 B2。它与 A2 之间隔着 B1。两条内存都插紧后检查卡扣。',['内存条','电源','固态硬盘'],'B2',[7,85,-54],194,.14,.1,'ram2'],
 ['主板预装','固定 M.2 固态硬盘','将金手指对准 M.2 键位，斜插到底。轻压到 80 mm 铜柱处，再拧入固定螺丝。',['M.2 固态硬盘','显卡','内存条'],'M.2 接口',[-41,22,-60],136,.12,.42,'ssd'],
 ['主板预装','准备导热硅脂','先检查散热器底座保护膜。本例底座未预涂硅脂，按说明在顶盖中心点涂。如果已有预涂硅脂，请勿重复涂抹。',['在 CPU 顶盖点涂','涂到插槽针脚上'],'顶盖中心',[-84,91,-54],107,.1,.16,'paste'],
 ['主板预装','安装塔式风冷','对准 AM4 扣具，让风扇靠近内存，气流吹向机箱后方。按散热器说明交替、均匀地锁紧螺丝。',['单塔风冷','独立显卡','ATX 电源'],'散热器底座',[-84,91,-54],304,.74,.32,'cooler'],
 ['装入机箱','安装主板铜柱','根据这块 mATX 主板的孔位检查铜柱。模拟器会同时安装八颗。不要在没有螺丝孔的位置多装铜柱。',['主板铜柱','内存条','显卡挡板'],'主板托盘',[-25,4,-74],417,.19,.16,'studs'],
 ['装入机箱','放入并固定主板','将一体式 I/O 挡板对准后窗，再把主板落到铜柱上。确认全部孔位对齐后依次紧固。',['已预装的主板','电源','固态硬盘'],'主板安装区',[-61,41,-68],528,.34,.21,'board'],
 ['装入机箱','安装电源','电源保持断开。底部留有进风空间，风扇朝下，插口和电源开关朝机箱后部。对准后方固定孔。',['ATX 电源','散热器','显卡'],'底部电源仓',[-115,-157,17],364,.36,.29,'psu'],
 ['装入机箱','安装独立显卡','卸下对应的两块挡片，打开插槽卡扣。让金手指对准靠近 CPU 的 PCIe ×16 插槽，插好后固定尾部挡板。',['独立显卡','M.2 固态硬盘','内存条'],'PCIe ×16',[-91,-6,-52],398,.1,-.26,'gpu'],
 ['连接线材','接主板主供电','找到主板右侧最长的双排接口。将电源配套的 24 针插头对齐卡扣，直插到底。',['ATX 24 针','CPU EPS 8 针','PCIe 显卡 8 针'],'ATX 24P',[51,91,-56],179,.38,.09,'atx'],
 ['连接线材','接 CPU 供电','主板左上角使用 CPU / EPS 4+4 针。不要混用外形相似的 PCIe 6+2 针显卡线。',['CPU EPS 8 针','PCIe 显卡 8 针','开关线'],'CPU EPS',[-130,155,-56],106,.03,.06,'eps'],
 ['连接线材','接显卡供电','本例双风扇显卡使用一组 PCIe 6+2 针供电。只用这台电源适配的模组线，确认卡扣锁上。',['PCIe 显卡 8 针','CPU EPS 8 针','CPU 风扇线'],'显卡 8P',[36,-12,65],170,.24,.23,'pcie'],
 ['连接线材','接处理器风扇','沿散热器风扇的线找到 4 针插头，按防呆槽对准主板上沿的 CPU_FAN，避开扇叶。',['CPU 风扇线','前面板开关线','ATX 24 针'],'CPU_FAN',[-34,155,-56],97,.06,.112,'cpuFan'],
 ['连接线材','接机箱风扇','本例用带独立供电的风扇集线器，控制线接到底边的 SYS_FAN。请按实物核对集线器电源与接口负载。',['机箱风扇控制线','PCIe 显卡 8 针','前面板开关线'],'SYS_FAN',[16,-73,-56],122,.3,-.10,'sysFan'],
 ['连接线材','连接前面板','本机使用组合开关线。对照主板说明书找到 F_PANEL，核对缺针位置及指示灯正负极。USB 和音频另有专用接口。',['前面板线组','CPU EPS 8 针','HDMI 线'],'F_PANEL',[40,-73,-56],117,.27,-.13,'front'],
 ['外设与自检','连接显示器和键盘','这颗处理器没有集成显卡。显示器接下方独显视频口，键盘接上方主板 USB。',['显卡视频口和 USB','主板视频口','PCIe 电源线'],'独显视频口',[-190,-13,38],313,-1.39,.04,'io'],
 ['外设与自检','检查并接通电源','检查插头是否插紧、机箱内是否有遗落螺丝，确认线材避开所有扇叶。接上电源线，再把电源开关拨到 I。',['接交流电源线','按开机键','拆 CPU 风扇线'],'电源插座',[-190,-172,60],190,-1.31,.18,'ac'],
 ['外设与自检','按下机箱开机键','按下顶面电源键，观察风扇启动和模拟开机自检。通过 POST 只表示这次模拟的硬件检查通过。',['按下开机键','拔掉电源线'],'开机键',[151,212,50],232,.48,1.09,'key'],
 ['完工','关机并装回侧板','自检已通过。先关机，关闭电源开关并拔下电源线。确认停转后扶稳侧板，装回并固定。',['关机并切断电源','带电拆线'],'关机并断电',[151,212,50],629,.52,.26,'glass']
];
// Precise intermediate actions inside each saved checkpoint.
const sequences={
 2:[['open','抬起压杆',[-60,72,-58]],['insert','放入处理器'],['lock','锁紧压杆',[-60,109,-24]]],
 5:[['insert','斜插固态硬盘'],['flat','轻压尾端',[-106,22,-21]],['screw','固定螺丝',[-119,22,-58]]],
 7:[['insert','放下散热器'],['tighten','交替锁紧',[-121,118,-41]]],
 9:[['insert','放入主板'],['tighten','紧固主板',[53,155,-63]]],
 11:[['remove','卸下两块挡片',[-189,-15,61]],['insert','插入显卡'],['tighten','固定显卡',[-170,-12,87]]],
 18:[['insert','接显示器'],['keyboard','接键盘',[-190,143,-54]]],
 19:[['insert','接入电源线'],['switch','拨到 I',[-190,-143,60]]],
 21:[['stop','关机并断电'],['install','装回侧板',[-179,186,106]]]
};
const trayImages={'处理器':'cpu','锐龙处理器':'cpu','内存条':'ram','独立显卡':'gpu','显卡':'gpu','M.2 固态硬盘':'ssd','固态硬盘':'ssd','单塔风冷':'cooler','散热器':'cooler','ATX 电源':'psu','电源':'psu','已预装的主板':'board'};
const keyName='pc-hardware-guide:3d:v1';
let saved=0;
try{const n=JSON.parse(localStorage.getItem(keyName));if(Number.isInteger(n)&&n>0&&n<=22)saved=n}catch{}
let mode='whole',step=saved,sub=0,chosen='',single=false,active='',on=false,showGlass=false,measuring=false,busy=false;
const current=()=>stepData[step],seq=()=>sequences[step]||[['insert',current()?.[4]]], action=()=>seq()[sub], target=()=>action()?.[2]||current()?.[5];
const small=()=>stage.clientWidth<600;
function setVisible(ids,value=true){for(const id of ids)p[id].visible=value}
function toggle(id,v){$(id).setAttribute('aria-pressed',String(v))}
function note(s,kind=''){$('feedback').textContent=s;$('feedback').className=kind}
const defaultCamera=[0,-6,0,610,.54,.22];
let cam=defaultCamera.slice(),width=1,height=1,camAnim=null,transition=null,spread=null,moving=false,raf=0,last=0,dirty=true;
function invalidate(shadows=false){
  dirty=true;if(shadows)renderer.shadowMap.needsUpdate=true;
  if(!raf)raf=requestAnimationFrame(render);
}
function orbitPath(){
  if(mode==='part')return inventory.find(c=>c[0]===active)[5].slice();
  if(mode==='explode')return [-48,-32,12,889,.49,.24];
  if(mode==='whole'||step===22)return defaultCamera.slice();
  if(step===7&&sub===1)return [-121,91,-41,124,-.54,.13];
  if(step===11&&sub===0)return [-179,-24,32,226,-1.02,.16];
  if(step===11&&sub===2)return [-163,-20,76,127,.31,.12];
  const [,, , , ,spot,span,yaw,pitch]=current();
  const centers={0:[-144,-155,18],1:[0,-6,0],2:[-84,91,-51],3:[-8,85,-50],4:[-8,85,-50],5:[-80,22,-51],7:[-84,91,3],8:[-54,38,-65],9:[-43,36,-12],10:[-76,-126,30],11:[-60,-22,8],18:[-184,55,0],19:[-168,-155,25],20:[118,190,28],21:[0,-6,0]};
  return [...(centers[step]||spot),span,yaw,pitch]
}
function fit(cameraPose){
  const v=cameraPose.slice();
  const minimum=mode==='lesson'&&[3,4,7,18].includes(step)?.81:mode==='explode'?1.27:mode==='part'&&['gpu','ssd'].includes(active)?1.42:1;
  const margin=small()?(mode==='explode'?1:1.12):height<600?1.08:1;
  v[3]*=Math.max(1,minimum/(width/height))*margin*(measuring?1.16:1);
  return v
}
function aim(animate=true){
  const end=fit(orbitPath());
  if(quiet.matches||!animate){cam=end;camAnim=null}
  else{
    const start=cam.slice();start[4]=end[4]+Math.atan2(Math.sin(cam[4]-end[4]),Math.cos(cam[4]-end[4]));
    camAnim={start,end,time:performance.now(),duration:500};
  }
  invalidate()
}
function positionCamera(){
  const [x,y,z,span,a,b]=cam,dist=span/(2*Math.tan(PI/12));
  camera.position.set(x+dist*Math.sin(a)*Math.cos(b),y+dist*Math.sin(b),z+dist*Math.cos(a)*Math.cos(b));
  camera.lookAt(x,y,z);camera.updateMatrixWorld()
}
function resize(){
  width=stage.clientWidth;height=stage.clientHeight;if(!width||!height)return;
  const scale=Math.min(devicePixelRatio||1,1.85,Math.sqrt(2350000/(width*height)));
  renderer.setPixelRatio(scale);renderer.setSize(width,height,false);
  camera.aspect=width/height;camera.updateProjectionMatrix();aim(false)
}
function project(pos){
  const v=V(...pos).project(camera);
  return [(1+v.x)*width/2,(1-v.y)*height/2,v.z]
}
// Arrangement and assembly state
function offset(ids,x,y,z){for(const id of ids)p[id].position.copy(p[id].userData.base).add(V(x,y,z))}
function prepare(){
  for(const obj of Object.values(p)){
    obj.position.copy(obj.userData.base);obj.rotation.set(0,0,0);obj.scale.setScalar(1);obj.visible=false;
  }
  let running=false;
  if(mode==='part'){
    setVisible(inventory.find(c=>c[0]===active)[4]);
    if(active==='ram'){p.ram1.position.x=-19;p.ram2.position.x=15}
  }else if(mode==='explode'){
    const shell=['case','key','plates'];
    const packs=[
      [shell,204,68,-110],[boardGroup,-72,30,78],[['cpu'],-130,180,69],[['ram1','ram2'],-397,-201,92],
      [['ssd'],-322,-289,94],[['cooler'],-329,28,94],[['gpu'],-57,-222,91],[psuGroup,319,-73,60]
    ];
    for(const [ids,x,y,z] of packs){setVisible(ids);offset(ids,x,y,z)}
    p.gpu.rotation.x=-.92;p.ram1.position.x-=22;p.ram2.position.x+=22;
    p.ram1.rotation.y=p.ram2.rotation.y=-.47;
  }else if(mode==='whole'){
    setVisible(['case','key','ground',...partsOnBoard,'studs','bolts',...psuGroup,'gpu','gpuFix',...cables]);
    p.glass.visible=showGlass;running=on;
  }else{
    const bench=step>=2&&step<8;
    if(step===0){setVisible([...psuGroup,'ac'])}
    if(!bench&&step!==0){
      setVisible(caseGroup);p.ground.visible=true;p.glass.visible=step===1||step===22;
      p.plates.visible=step<11||(step===11&&sub===0);
      p.studs.visible=step>8;p.bolts.visible=step>9;
      if(step>10)setVisible(psuGroup);
      p.gpu.visible=step>11||(step===11&&sub===2);
      p.gpuFix.visible=step>11;
      cables.forEach((id,i)=>p[id].visible=step>12+i);
      p.io.visible=(step>18||step===18&&sub===1)&&step<22;
      p.keyboard.visible=step>18&&step<22;
      p.ac.visible=(step>19||step===19&&sub===1)&&step<22&&!(step===21&&sub===1);
      running=step===21&&sub===0;
    }
    if(bench||step>9||step===9&&sub===1){
      setVisible(boardGroup);
      p.cpu.visible=step>2||step===2&&sub===2;
      p.lever.rotation.x=step===2&&sub>0?-1.46:0;
      p.ram1.visible=step>3;p.ram2.visible=step>4;
      if(step===3||step===4)clips[step===3?1:3].rotation.x=-.84;
      p.ssd.visible=step>5||step===5&&sub>0;
      if(step===5&&sub===1)p.ssd.rotation.y=PI/6;
      p.ssdFix.visible=step>5;
      p.paste.visible=step>6&&step<=7;
      p.cooler.visible=step>7||step===7&&sub===1;
      if(step===7&&sub===1)p.cooler.position.z+=4;
    }
  }
  p.switch.rotation.z=(running||mode==='lesson'&&step===20) ? .25 : -.25;
  spin=running;light.emissiveIntensity=running?1.55:.03;
  blade.emissive.setHex(running?0x932300:0x000000);
  $('post').hidden=!(running&&mode==='lesson');
  $('machine').classList.toggle('on',running);
  $('machine').textContent=mode==='part'?'配件特写':mode==='explode'?'分解视图':mode==='whole'?(on?'模拟运行中':'整机预览'):running?'自检通过':step===0?'准备断电':step===20?'待开机':step===22?'装机完成':step>=2&&step<8?'主板预装台':'已断电';
  const lit=mode==='part'||mode==='explode';
  key.castShadow=mode!=='explode';
  fill.intensity=lit?1.22:1.08;
  invalidate(true)
}
let spin=false;
// Interpolate rigid assemblies between their mounted and exploded positions.
function arrange(from) {
  const nodes=Object.values(p).filter(o=>o.visible&&from.has(o)).map(o=>({
    o,start:from.get(o),pos:o.position.clone(),q:o.quaternion.clone()
  }));
  for(const o of Object.values(p))if(!from.has(o))o.visible=false;
  spread={nodes,time:performance.now()};
}
function spreadFrame(time){
  const f=smooth(clamp((time-spread.time)/610,0,1));
  for(const {o,start,pos,q} of spread.nodes){
    o.position.lerpVectors(start[0],pos,f);
    o.quaternion.slerpQuaternions(start[1],q,f);
  }
  if(f===1){spread=null;prepare()}
  dirty=true;
}
function insertFrame(t){
  const op=action()[0],k=smooth(t),u=1-k,item=current()[9];
  const show=(name,dx=0,dy=0,dz=0)=>{
    p[name].visible=true;offset([name],dx,dy,dz)
  };
  const rotateScrew=(id)=>{show(id,0,0,18*u);p[id].rotation.z=-u*PI*4};
  if(step===0){show('ac',-k*95)}
  else if(step===1){show('glass',k*40,k*22,k*245)}
  else if(step===2){
    if(op==='open')p.lever.rotation.x=-1.46*k;
    else if(op==='lock')p.lever.rotation.x=-1.46*u;
    else show('cpu',0,0,46*u);
  }else if(step===3||step===4){
    show(item,0,0,62*u);
    clips[step===3?1:3].rotation.x=-.84*clamp(u*6,0,1);
  }else if(step===5){
    if(op==='screw')rotateScrew('ssdFix');
    else {show('ssd',op==='insert'?-24*u:0,0,op==='insert'?14*u:0);p.ssd.rotation.y=PI/6*(op==='flat'?u:1)}
  }else if(step===6){show('paste');p.paste.scale.setScalar(k)}
  else if(step===7){
    if(op==='insert')show('cooler',0,0,90*u+4);
    else show('cooler',0,0,4*u)
  }else if(step===8)show('studs',0,0,52*u);
  else if(step===9){
    if(op==='insert'){
      setVisible(partsOnBoard);p.paste.visible=false;
      offset(partsOnBoard,20*Math.min(1,u*3),0,210*u);
    }else show('bolts',0,0,46*u)
  }else if(step===10){setVisible(psuGroup);offset(psuGroup,0,0,179*u)}
  else if(step===11){
    if(op==='remove')show('plates',-85*k,0,0);
    else if(op==='insert')show('gpu',0,0,160*u);
    else show('gpuFix',0,0,26*u)
  }else if(step<18){show(item,0,0,26*u)}
  else if(step===18)show(op==='keyboard'?'keyboard':'io',-57*u);
  else if(step===19){
    if(op==='switch')p.switch.rotation.z=-.25+.5*k;
    else show('ac',-76*u)
  }else if(step===20){
    p.key.position.y=-1.7*Math.sin(PI*t);
    if(t>.24){spin=true;light.emissiveIntensity=1.55;$('machine').textContent=t<.6?'检测处理器和内存':'检测硬盘和显卡'}
    if(t>.65){$('post').hidden=false;$('machine').textContent='自检通过'}
  }else if(step===21){
    if(op==='stop'){spin=false;light.emissiveIntensity=.03;$('post').hidden=true;p.switch.rotation.z=.25-k*.5;show('ac',-75*k)}
    else show('glass',u*40,u*22,u*231)
  }
  renderer.shadowMap.needsUpdate=true;
}
const measureLines={
 case:[[-188,-210,105],[188,-210,105],-25,'376 mm'],
 board:[[-183,-81,-63],[61,-81,-63],-19,'244 mm'],
 cpu:[[-104,71,-58],[-64,71,-58],-12,'40 mm'],
 ssd:[[-121,11,-60],[-41,11,-60],-17,'80 mm'],
 ram:[[15,18.325,-18],[15,151.675,-18],21,'133.35 mm'],
 cooler:[[-55,31,-54.3],[-55,31,95.7],-22,'150 mm'],
 gpu:[[-184,1,67],[61,1,67],24,'245 mm'],
 psu:[[-185,-200,92],[-45,-200,92],21,'140 mm']
};
function dimensions(){
  const list=mode==='whole'?['case']:mode==='part'?[active]:[];
  const lines=list.map(id=>measureLines[id]);
  if(list[0]==='case')lines.push([[-188,-210,105],[-188,210,105],-22,'420 mm'],[[188,210,105],[188,210,-105],25,'210 mm']);
  if(list[0]==='ssd')lines.push([[-121,11,-59],[-121,33,-59],-22,'22 mm']);
  $('dims').innerHTML=lines.map(([a,b,off,label])=>{
    const [x,y]=project(a),[s,t]=project(b),l=Math.hypot(x-s,y-t);if(l<22)return '';
    const u=(t-y)/l,v=(x-s)/l,move=(x,y,k)=>[x+k*u,y+k*v];
    const h=off+Math.sign(off)*5,[a1,a2]=move((x+s)/2,(y+t)/2,off);
    const deg=Math.atan2(t-y,s-x)*180/PI;
    const ang=deg>90?deg-180:deg< -90?deg+180:deg;
    return '<path d="M'+[x,y]+'L'+move(x,y,h)+'M'+[s,t]+'L'+move(s,t,h)+'M'+move(x,y,off)+'L'+move(s,t,off)+'"/><text text-anchor="middle" dominant-baseline="central" transform="translate('+a1+' '+a2+') rotate('+ang+')">'+label+'</text>';
  }).join('')
}
let markers=[],placement=null;
function slotList(){
  if(step===3||step===4)return ['A1','A2','B1','B2'].map((name,i)=>({name,pos:[-20+i*9,28+i*33,-51],ok:i===(step===3?1:3)}));
  if(step===18&&sub===0)return [{name:'独显输出',pos:target(),ok:true},{name:'主板视频口',pos:[-188,96,-48],ok:false}];
  if(step===16||step===17)return [
    {name:'SYS_FAN',pos:[16,-73,-56],ok:step===16},
    {name:'F_PANEL',pos:[40,-73,-56],ok:step===17}
  ];
  return [{name:action()[1],pos:target(),ok:true}]
}
const tags={
  cpu:[-214,292,12],board:[-101,196,14],ram:[-393,-45,61],ssd:[-402,-281,32],
  cooler:[-398,187,110],gpu:[-115,-263,49],psu:[221,-163,72],case:[203,286,-90]
};
function createMarkers(){
  const layer=$('marks');layer.replaceChildren();markers=[];placement=null;
  if(mode==='explode'){
    for(const [id,title] of inventory){
      const b=document.createElement('button');
      b.className='tag';b.textContent=title.replace('CPU ','');b.hidden=true;
      if(['ssd','gpu'].includes(id))b.classList.add('below');
      b.onclick=()=>changeMode('part',id);layer.append(b);
      markers.push({b,pos:tags[id],tag:true});
    }
    return
  }
  if(mode!=='lesson'||!current()||busy)return;
  for(const opt of slotList()){
    const b=document.createElement('button');
    b.setAttribute('aria-label',opt.name);b.innerHTML='<b>+</b><span>'+opt.name+'</span>';
    b.classList.toggle('alt',!opt.ok);
    const mk={...opt,b};markers.push(mk);layer.append(b);b.onclick=()=>apply(mk);
    if(opt.ok){b.id='target';placement=mk}
  }
}
function updateMarkers(){
  const boxes=[];
  for(const m of markers){
    const [x,y,z]=project(m.pos);
    m.b.hidden=z>1||z< -1||x<16||x>width-16||y<18||y>height-24;
    m.b.style.left=x+'px';m.b.style.top=y+'px';
    if(m.tag){
      const overlap=boxes.some(([u,v])=>Math.abs(u-x)<(small()?40:65)&&Math.abs(v-y)<(small()?20:32));
      m.b.hidden=m.b.hidden||!!spread||overlap||x<33||x>width-33||y<54||y>height-64;
      if(!m.b.hidden)boxes.push([x,y]);
      continue
    }
    const flip=step===16||step===17?m.name==='SYS_FAN':(step===3||step===4)?m.name[1]==='1':x>width*.62;
    m.b.classList.toggle('flip',flip)
  }
}
function render(time){
  raf=0;
  if(spread)spreadFrame(time);
  if(camAnim){
    const {start,end,duration}=camAnim,f=clamp((time-camAnim.time)/duration,0,1);
    cam=end.map((n,i)=>start[i]+(n-start[i])*smooth(f));
    if(f===1)camAnim=null;dirty=true;
  }
  if(transition){
    const f=clamp((time-transition.time)/transition.duration,0,1);insertFrame(f);dirty=true;
    if(f===1){transition=null;advance()}
  }
  if(spin&&!quiet.matches&&time-last>=33&&!document.hidden){
    const dt=Math.min(55,time-last);last=time;
    for(const f of fans)f.rotateZ(dt*.005);
    dirty=true;
  }
  if(dirty){
    positionCamera();renderer.render(scene,camera);
    updateMarkers();if(measuring)dimensions();dirty=false;
  }
  if(!raf&&(camAnim||spread||transition||spin&&!quiet.matches&&!document.hidden))raf=requestAnimationFrame(render)
}
// Catalogue, training controls and navigation
const list=$('parts');
for(const [id,title,spec] of inventory){
  const b=document.createElement('button');b.dataset.part=id;
  b.innerHTML='<img src="'+id+'.webp" alt=""><span><b>'+title+'</b><small>'+spec+'</small></span>'+icon('look');
  b.onclick=()=>{if(mode==='part'&&active===id)changeMode('whole');else changeMode('part',id);if(mobile.matches)stage.scrollIntoView({block:'start'})};
  list.append(b)
}
function changeMode(next,id=''){
  if(busy)return;
  const motion=!quiet.matches&&((mode==='whole'&&next==='explode')||(mode==='explode'&&next==='whole'));
  const from=motion&&new Map(Object.values(p).filter(o=>o.visible).map(o=>[o,[o.position.clone(),o.quaternion.clone()]]));
  spread=null;
  mode=next;active=id;measuring=false;chosen='';sub=0;
  $('dims').innerHTML='';$('readout').hidden=true;toggle('measure',false);
  const lesson=mode==='lesson',isolated=mode==='part',whole=mode==='whole';
  $('catalog').hidden=lesson;$('lesson').hidden=!lesson;
  $('modes').hidden=lesson||isolated;
  $('back').hidden=!isolated;$('locate').hidden=!lesson;
  $('measure').parentElement.hidden=lesson||mode==='explode';
  $('side').hidden=!whole;$('power').hidden=!whole;
  toggle('whole',whole);toggle('explode',mode==='explode');toggle('power',on);toggle('side',showGlass);
  for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.part===active));
  const piece=inventory.find(i=>i[0]===id);
  $('partName').textContent=isolated?piece[1]:whole?'整机配置':'分解视图';
  $('partHelp').textContent=isolated?piece[3]:whole?'点击零件独立查看，或开始 22 步装机练习。':'已分离八种硬件。点选零件查看细节，线缆和紧固件已隐藏。';
  $('start').querySelector('span').textContent=saved===22?'查看实训成果':saved?'继续装机 · '+saved+' / 22':'开始装机';
  if(!lesson)single=false;
  $('practicePart').hidden=!isolated;
  if(isolated)$('practicePart').textContent='练习安装'+(id==='case'?'机箱侧板':piece[1])+' ↗';
  $('catalog').parentElement.scrollTop=0;
  if(lesson)showStep();else {prepare();if(motion)arrange(from);createMarkers();aim(motion)}
}
function save(){
  if(single)return;
  saved=step;try{localStorage.setItem(keyName,String(step))}catch{}
}
function basicHint(){
  if(!current())return;
  if(!chosen)note('先选择配件或操作，再点橙色标记。也可以直接拖到安装位。');
  else note('已选「'+chosen+'」。点击目标位置，或用下方按钮确认。')
}
function choose(name){
  if(busy)return;
  chosen=name;
  for(const b of $('tray').children){
    const selected=b.dataset.name===name;
    b.setAttribute('aria-pressed',String(selected));b.querySelector('.check').hidden=!selected;
  }
  $('confirm').disabled=false;basicHint();
  if(placement?.b.hidden)aim()
}
function trayButtons(){
  $('tray').replaceChildren();
  if(!current()||sub>0&&action()[0]!=='insert')return;
  const opts=sub?[current()[3][0]]:current()[3],index=(step+1)%opts.length;
  for(const name of opts.slice(index).concat(opts.slice(0,index))){
    const b=document.createElement('button');b.dataset.name=name;b.setAttribute('aria-pressed','false');
    b.innerHTML=(trayImages[name]?'<img src="'+trayImages[name]+'.webp" alt="" draggable="false">':icon(step>=12&&step<=19?'wire':step>=20?'power':'tool'))+'<span>'+name+'</span><span class="check" hidden>'+icon('check')+'</span>';
    b.onclick=()=>{if(!ignoreClick)choose(name)};
    b.addEventListener('pointerdown',dragStart);
    $('tray').append(b);
    if(sub)choose(name)
  }
}
function lockUI(v){
  busy=v;for(const b of $('lesson').querySelectorAll('button'))b.disabled=v;
  $('locate').disabled=v||!current()
}
function showStep(previous='',reframe=true){
  const s=current();chosen=sub&&s?s[3][0]:'';
  lockUI(false);
  $('phase').textContent=(single?'单步练习 · ':'')+(s?s[0]:'装机完成');
  $('count').textContent=s?'第 '+(step+1)+' / 22 步':'22 / 22';
  $('progress').value=step;
  $('step-title').textContent=s?s[1]:single?'本步练习完成':'整机装配完成';
  $('step-help').textContent=s?s[2]:'已完成整机装配、接线和模拟自检。电源已断开，玻璃侧板已装回。可以返回整机预览，或撤销最后一步再看一次自检。';
  $('undo').disabled=step===0&&!sub;
  $('reset').textContent=single?'返回实训':'重新开始';
  $('reset').insertAdjacentHTML('afterbegin',icon('reset'));
  $('confirm').disabled=!!s&&!chosen;
  $('confirm').textContent=s?((seq().length>1?(sub+1)+' / '+seq().length+'　':'')+action()[1]):'返回整机预览';
  if(s&&seq().length===1)$('confirm').textContent='确认操作';
  trayButtons();prepare();createMarkers();
  if(s)basicHint();else note('已完成 22 步，自检通过。','good');
  if(previous&&s)note('✓ '+previous+'。'+(sub?'继续'+action()[1]+'。':'请选择下一项操作。'),'good');
  if(reframe)aim();else invalidate();
  if(!sub)$('lesson').parentElement.scrollTop=0;
}
function apply(hit){
  if(busy||mode!=='lesson'||!current())return;
  if(!chosen){note('先选一个配件或操作，再来确认位置。','error');return}
  if(chosen!==current()[3][0]){
    const detail=step===13||step===14?'CPU 用 EPS 4+4 针，显卡用 PCIe 6+2 针，不能互换。':step===18?'本例 CPU 没有核显，请找独立显卡的视频输出。':step===0?'按开机键不能把外部电源隔离。':'请对照当前步骤，换一个配件或操作。';
    note('「'+chosen+'」不适用。'+detail,'error');return
  }
  if(!hit?.ok){
    const hint=step===3||step===4?'这块主板优先装 A2、B2。当前应选 '+current()[4]+'。':step===18?'主板视频口无法用这颗无核显的处理器输出画面。':'SYS_FAN 用于风扇，F_PANEL 用于前面板开关和指示灯。';
    note(hint,'error');return
  }
  lockUI(true);createMarkers();
  note('正在'+(seq().length>1?action()[1]:current()[1])+'…');
  $('confirm').textContent='操作中…';
  transition={time:performance.now(),duration:quiet.matches?1:step===20?(single?3550:1480):step===9?885:640};invalidate()
}
function advance(){
  const prev=action()[1];
  if(sub+1<seq().length){sub++;showStep(prev,step===7||step===11);return}
  if(single){
    const previous=step;single=false;step=saved;sub=0;
    showStep();note('「'+stepData[previous][1]+'」练习完成，已回到原进度。','good');return;
  }
  const title=current()[1];step++;sub=0;save();showStep(title);
}
function undo(){
  if(busy)return;
  if(sub){sub--;showStep('',step===7||step===11)}
  else if(single){single=false;step=saved;showStep()}
  else if(step>0){step--;save();showStep()}
  note('已撤销，当前步骤可以重做。')
}
function modal(title,html){
  $('modal-title').textContent=title;$('dialogBody').innerHTML=html;$('modal').showModal();$('modal').scrollTop=0
}
$('help').onclick=()=>modal('操作说明',
  '<p><strong>整机与零件</strong><br>拖动旋转，右键拖动平移。滚轮或双指缩放，双指移动可平移。点选模型或清单中的零件，可单独查看并标注尺寸。双击画布复位。</p>'+
  '<p><strong>装机实训</strong><br>选择配件或操作，再点击橙色标记，也可以直接拖过去。键盘可用方向键旋转、加减号缩放、Home 复位，用 Tab 和回车选择操作。阶段进度保存在本机浏览器。单步练习不改变原进度。</p>'+
  '<p><strong>模型范围</strong><br>按游戏入门配置建模，1 个场景单位为 1 mm。显卡长 245 mm，风冷高 150 mm。机箱轮廓、孔位与走线为教学近似，螺丝和部分线组联动演示。请按实物手册装配，切断外部电源并做好防静电。</p>'+
  '<p><a href="index.html#builder">检查配件兼容性</a> · <a href="lab-lite.html">轻量版实训</a></p>'+
  '<p>参考资料　<a href="https://www.msi.com/Motherboard/MAG-B550M-Mortar/Specification" target="_blank" rel="noopener">微星 B550M 规格</a> · <a href="https://www.amd.com/zh-cn/resources/support-articles/faqs/CPU-7.html" target="_blank" rel="noopener">AMD 散热器安装</a></p>');
$('close').onclick=()=>$('modal').close();
$('modal').onclick=e=>{if(e.target===$('modal')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}};
$('routeBtn').onclick=()=>{
  modal('装机步骤','<p>点选任一步进行单步练习，结束后会回到原进度。</p>'+stepData.map((s,i)=>'<button data-index="'+i+'" '+(step===i?'aria-current="step"':'')+'><b>'+String(i+1).padStart(2,'0')+'</b>'+s[1]+(i<saved?'<em>已完成</em>':'')+'</button>').join(''));
  for(const b of $('dialogBody').querySelectorAll('button'))b.onclick=()=>{
    $('modal').close();single=true;step=Number(b.dataset.index);sub=0;showStep()
  }
};
$('reset').onclick=()=>{
  if(single){single=false;step=saved;sub=0;showStep();return}
  if(step||sub){
    modal('重新开始装机？','<p>将清空这台设备上本次实训的进度，回到断电准备。</p><button id="clear">确认重新开始</button><button id="keep">保留进度</button>');
    $('clear').onclick=()=>{$('modal').close();step=0;sub=0;save();showStep()};
    $('keep').onclick=()=>$('modal').close()
  }else showStep()
};
$('start').onclick=()=>{step=saved;changeMode('lesson');if(mobile.matches)stage.scrollIntoView({block:'start'})};
$('practicePart').onclick=()=>{
  step=({cpu:2,board:9,ram:3,ssd:5,cooler:7,gpu:11,psu:10,case:21})[active];
  single=true;changeMode('lesson');
  if(mobile.matches)stage.scrollIntoView({block:'start'});
};
$('exit').onclick=()=>changeMode('whole');
$('confirm').onclick=()=>{if(!current())changeMode('whole');else apply(placement)};
$('undo').onclick=undo;
$('locate').onclick=()=>{aim();if(mobile.matches)stage.scrollIntoView({block:'start'})};
$('whole').onclick=$('back').onclick=()=>changeMode('whole');
$('explode').onclick=()=>changeMode('explode');
$('side').onclick=()=>{showGlass=!showGlass;toggle('side',showGlass);prepare()};
$('power').onclick=()=>{on=!on;toggle('power',on);prepare()};
$('measure').onclick=()=>{
  measuring=!measuring;toggle('measure',measuring);
  if(!measuring)$('dims').innerHTML='';
  const clearance=mode==='whole'?'显卡余量 70 mm　·　风冷余量 10 mm':
    active==='gpu'?'机箱限长 315 mm　·　余量 70 mm':
    active==='cooler'?'机箱限高 160 mm　·　余量 10 mm':'';
  $('readout').hidden=!measuring||!clearance;
  $('readout').textContent=clearance;
  aim()
};
function fullscreen(value){
  stage.classList.toggle('big',value);$('full').innerHTML=icon(value?'collapse':'expand');
  $('full').title=value?'收起视窗':'展开视窗';$('full').setAttribute('aria-label',$('full').title);
  $('catalog').parentElement.inert=value;document.body.style.overflow=value?'hidden':'';
  resize();
}
$('full').onclick=()=>fullscreen(!stage.classList.contains('big'));
// Pointer capture keeps a touch drag distinct from rotating the camera.
let drag=null,ignoreClick=false;
function dragStart(e){
  if(e.button!==0||busy)return;
  const b=e.currentTarget;
  drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,b,visible:false};
  b.setPointerCapture(e.pointerId)
}
function nearest(x,y){
  let found=null,best=Number.MAX_VALUE;
  for(const m of markers){
    if(m.b.hidden)continue;
    const r=m.b.getBoundingClientRect();
    if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return m;
    const a=m.b.querySelector('b').getBoundingClientRect();
    const d=Math.hypot(x-a.left-a.width/2,y-a.top-a.height/2);
    if(d<best&&d<(markers.length>1?32:54)){found=m;best=d}
  }
  return found
}
function dragMove(e){
  if(drag?.id!==e.pointerId)return;
  const x=e.clientX,y=e.clientY;
  if(!drag.visible){
    if(Math.hypot(x-drag.startX,y-drag.startY)<7)return;
    drag.visible=true;choose(drag.b.dataset.name);ignoreClick=true;
    const el=document.createElement('div');el.id='dragCard';el.textContent=chosen;document.body.append(el);
  }
  $('dragCard').style.left=x+'px';$('dragCard').style.top=y+'px';
  const near=nearest(x,y);
  for(const m of markers)m.b.classList.toggle('over',m===near);
  const rect=canvas.getBoundingClientRect();
  const canPlace=chosen===current()[3][0]&&action()[0]==='insert'&&[2,3,4,5,7,9,10,11].includes(step);
  if(!canPlace)return;
  const ids=step===9?partsOnBoard:step===10?psuGroup:[current()[9]];
  if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom){setVisible(ids,false);invalidate();return}
  setVisible(ids);p.paste.visible=step===7;
  const v=V(...target()),z=v.clone().project(camera).z;
  const delta=V((x-rect.left)/width*2-1,1-(y-rect.top)/height*2,z).unproject(camera).sub(v);
  const distance=[9,10,11].includes(step)?123:step===7?45:24;
  offset(ids,near?.ok?0:delta.x,near?.ok?0:delta.y,distance);
  if(step===5)p.ssd.rotation.y=PI/6;
  invalidate()
}
function dragEnd(e){
  if(drag?.id!==e.pointerId)return;
  const was=drag.visible;drag=null;
  if(!was)return;
  setTimeout(()=>ignoreClick=false,0);
  $('dragCard')?.remove();
  for(const m of markers)m.b.classList.remove('over');
  prepare();
  if(e.type==='pointercancel')return;
  const near=nearest(e.clientX,e.clientY);
  if(near)apply(near);else note('还没对准。请把配件拖到安装位，或直接点标记。','error')
}
window.addEventListener('pointermove',dragMove);
window.addEventListener('pointerup',dragEnd);
window.addEventListener('pointercancel',dragEnd);
function rotate(a,b){camAnim=null;cam[4]+=a;cam[5]=clamp(cam[5]+b,-1.54,1.54);invalidate()}
function zoom(f){camAnim=null;cam[3]=clamp(cam[3]*f,43,2300);invalidate()}
function pan(dx,dy){
  camAnim=null;
  const f=cam[3]/height,change=V(-dx*f,dy*f,0).applyQuaternion(camera.quaternion);
  cam[0]+=change.x;cam[1]+=change.y;cam[2]+=change.z;invalidate()
}
$('left').onclick=()=>rotate(-.31,0);$('right').onclick=()=>rotate(.31,0);
$('up').onclick=()=>rotate(0,.22);$('down').onclick=()=>rotate(0,-.22);
$('out').onclick=()=>zoom(1.18);$('in').onclick=()=>zoom(1/1.18);
$('home').onclick=()=>aim();
canvas.ondblclick=()=>aim();
canvas.oncontextmenu=e=>e.preventDefault();
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?16:1)*.0013,-.35,.35)))},{passive:false});
window.addEventListener('keydown',e=>{
  if($('modal').open)return;
  if(e.key==='Escape'){
    if(stage.classList.contains('big'))fullscreen(false);
    else if(mode==='part')changeMode('whole');return
  }
  if(e.ctrlKey||e.metaKey||e.altKey||!stage.contains(e.target))return;
  const k={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out',Home:'home'}[e.key];
  if(k){e.preventDefault();$(k).click()}
});
const ray=new T.Raycaster(),pointers=new Map();
function pick(e){
  if(spread)return;
  const r=canvas.getBoundingClientRect();
  ray.setFromCamera({x:(e.clientX-r.left)/width*2-1,y:1-2*(e.clientY-r.top)/height},camera);
  const meshes=root.children.filter(o=>o.visible&&!['glass','ground'].includes(o.name));
  const hits=ray.intersectObjects(meshes,true);
  if(!hits.length)return;
  let obj=hits[0].object;
  while(obj.parent!==root)obj=obj.parent;
  const id=inventory.find(a=>a[4].includes(obj.name))?.[0]||({studs:'board',bolts:'board',gpuFix:'gpu',ssdFix:'ssd',pcie:'gpu',front:'case',cpuFan:'cooler',sysFan:'case',atx:'psu',eps:'psu'})[obj.name];
  if(id)changeMode('part',id)
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  moving=pointers.size>1||e.button!==0;
};
canvas.onpointermove=e=>{
  const a=pointers.get(e.pointerId);if(!a)return;
  const dx=e.clientX-a.x,dy=e.clientY-a.y;
  if(!moving&&Math.hypot(dx,dy)<4)return;moving=true;
  if(pointers.size===2){
    const b=[...pointers.values()].find(q=>q!==a);
    const before=Math.hypot(a.x-b.x,a.y-b.y),after=Math.hypot(e.clientX-b.x,e.clientY-b.y);
    if(before>6&&after>6)zoom(before/after);pan(dx/2,dy/2)
  }else if(e.buttons===2||e.shiftKey)pan(dx,dy);
  else rotate(-dx*.008,dy*.008);
  a.x=e.clientX;a.y=e.clientY
};
canvas.onpointerup=e=>{
  if(!moving&&pointers.size===1&&e.button===0){
    if(mode==='whole'||mode==='explode')pick(e);
    else if(mode==='lesson'){const m=nearest(e.clientX,e.clientY);if(m)apply(m)}
  }
  pointers.delete(e.pointerId)
};
canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('loading').hidden=false;$('loading').textContent='图形设备已暂停，正在等待恢复…'});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)invalidate()});
quiet.addEventListener?.('change',()=>invalidate());
new ResizeObserver(resize).observe(stage);
resize();changeMode('whole');$('loading').hidden=true;
})();
