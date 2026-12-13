(() => {
"use strict";
const steps = [
 // 阶段、标题、说明、可选动作（首个正确）、热点标签、3D 坐标
 ["准备","断电再操作","关掉电源开关，拔下电源线，再开始拆装。真实操作请同时做好防静电。",["拔下电源线","按机箱开机键"],"电源插口",[-2.7,-2.85,2.3]],
 ["准备","拆下侧板","先松开侧板固定件。扶住侧板拆下，玻璃不要直接放在瓷砖上。",["拆侧板","拆前置风扇"],"侧板固定处",[-2.65,1.95,2.66]],
 ["主板预装","装入处理器","在机箱外预装。打开插槽压杆，对准角上的三角标记，轻放 CPU，再锁紧压杆。",["CPU","M.2 固态硬盘","内存条"],"CPU 插槽",[-.77,1.48,.53]],
 ["主板预装","装第一根内存","本实训主板的双条推荐槽位是 A2 和 B2。对准缺口，把第一根按入 A2，确认卡扣扣住。",["内存条","CPU","显卡"],"内存 A2",[.73,1.08,.78]],
 ["主板预装","装第二根内存","第二根装入 B2。本实训的 A2 与 B2 中间隔着 A/B 组的另一槽位。",["内存条","电源","固态硬盘"],"内存 B2",[1.21,1.08,.78]],
 ["主板预装","安装 M.2 固态硬盘","沿 M.2 接口斜插 SSD，轻压后固定另一端。本实训使用免螺丝卡扣。",["M.2 固态硬盘","显卡","内存条"],"M.2 插槽",[.1,-.44,.53]],
 ["主板预装","准备 CPU 散热","按散热器说明涂硅脂；散热器已有预涂硅脂时无需重复涂。装之前记得检查底座保护膜。",["确认底座与硅脂","涂在内存上"],"CPU 顶盖",[-.77,1.48,.77]],
 ["主板预装","固定 CPU 散热器","对准扣具，按说明均匀锁紧。这里用塔式风冷，风向对着机箱后部排风。",["塔式风冷","显卡","机箱电源"],"CPU 上方扣具",[-.77,1.48,.95]],
 ["装入机箱","准备主板铜柱","把铜柱装到与主板孔位相对应的位置。多出来或位置错误的铜柱可能造成短路；这里用一体式 I/O 挡板。",["铜柱","显卡螺丝","内存条"],"主板托盘",[-1.72,-.61,.38]],
 ["装入机箱","放入并固定主板","让背板接口先对准机箱后部，再把主板落在铜柱上，逐一固定。",["已预装的主板","固态硬盘","电源"],"铜柱与 I/O 位置",[-1.1,-.23,.56]],
 ["装入机箱","安装电源","电源仍不通电。把电源装进底部电源位；这里下方有进气滤网，风扇朝下。",["ATX 电源","显卡","散热器"],"底部电源仓",[-1.6,-2.74,1.2]],
 ["装入机箱","插入并固定显卡","取下对应挡片，打开 PCIe 锁扣，把显卡插到底，再用机箱螺丝固定。",["独立显卡","M.2 固态硬盘","内存条"],"PCIe x16 插槽",[-.62,-1.02,.62]],
 ["接线","接主板 24 针","将主板主供电插头对准右侧 24 针接口，推到卡扣扣住。",["ATX 24 针","CPU EPS 8 针","PCIe 显卡 8 针"],"主板 24 针",[1.59,.9,.71]],
 ["接线","接 CPU 供电","把标有 CPU/EPS 的接头插入主板上方接口。别把外形相似的 PCIe 显卡线混用。",["CPU EPS 8 针","PCIe 显卡 8 针","前面板开关线"],"CPU EPS",[-1.5,2.3,.71]],
 ["接线","接显卡供电","本实训显卡用 PCIe 8 针。用与该电源配套的线材，不混用其他型号电源的模组线。",["PCIe 显卡 8 针","CPU EPS 8 针","CPU 风扇线"],"显卡电源口",[.91,-.92,1.93]],
 ["接线","接 CPU 风扇","把塔式散热器风扇线接到 CPU_FAN，而不是随便找一个插座。",["CPU 风扇线","前面板开关线","ATX 24 针"],"CPU_FAN",[.13,2.15,.71]],
 ["接线","接机箱风扇","本实训接 SYS_FAN。整理线材，确保线不碰风扇叶片。",["机箱风扇线","PCIe 显卡 8 针","前面板开关线"],"SYS_FAN",[1.36,-1.46,.71]],
 ["接线","接前面板","按主板针脚图连接开关和指示灯。本实训把前置 USB 和音频一起示意。",["前面板线组","CPU EPS 8 针","HDMI 线"],"前面板排针",[1.69,-1.87,.69]],
 ["开机自检","接显示器和键盘","先将显示器线接到独立显卡输出，键盘接主板 USB。别误把显示器插进主板视频口。",["显卡视频口 + 主板 USB","主板视频口","PCIe 电源线"],"显卡输出区",[-2.76,-1.04,1.86]],
 ["开机自检","检查并接通电源","确认没有遗落螺丝、线材避开风扇。接上电源线，把电源开关拨到 I。",["接电并开启电源","按开机键","拔下 CPU 风扇线"],"电源开关",[-2.75,-2.85,1.83]],
 ["开机自检","按下机箱开机键","观察风扇和模拟 POST 自检。自检能过不代表安装了系统，实际可按主板说明进 BIOS。",["按下开机键","拔下电源线"],"机箱电源键",[2.6,3.15,1.58]],
 ["完工","关机后装回侧板","先关机、切断电源，再装回侧板。装好后可以进入 BIOS 检查内存与硬盘，下一步才是安装系统。",["断电并装回侧板","带电拆线"],"侧板固定处",[-2.65,1.95,2.66]]
];
const $=id=>document.getElementById(id);
const phase=$("phase"), count=$("count"), title=$("step-title"), help=$("step-help"), tray=$("tray");
const feedback=$("feedback"), target=$("target"), post=$("post"), machine=$("machine");
const canvas=$("scene"), ctx=canvas.getContext("2d"), stage=$("stage");
if(!ctx){title.textContent="浏览器未能启动 3D 画面";return;}
const compact=window.matchMedia("(max-width:720px)");
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
const saveKey="pc-hardware-guide:3d:v1";
let step=0, selected="";
try{const n=JSON.parse(localStorage.getItem(saveKey));if(Number.isInteger(n)&&n>=0&&n<=steps.length)step=n;}catch(_){}
const done=i=>step>i;
const wantsBench=()=>step>=2&&step<=7;
const optionsFor=(entry,i)=>entry[3].slice(i%entry[3].length).concat(entry[3].slice(0,i%entry[3].length));
function notice(msg,mode=""){feedback.textContent=msg;feedback.className=mode;}
function update(){
  const s=steps[step];
  phase.textContent=s?s[0]:"已完工";
  count.textContent=step+" / "+steps.length;
  $("progress").max=steps.length;$("progress").value=step;
  title.textContent=s?s[1]:"装机完成";
  help.textContent=s?s[2]:"已完成安装、接线和模拟自检。可以撤销最后一步再查看 BIOS，或重新从空机箱开始。";
  tray.replaceChildren();
  if(s) for(const name of optionsFor(s,step)){
    const b=document.createElement("button");b.type="button";b.textContent=name;b.draggable=true;
    b.setAttribute("aria-pressed","false");
    b.onclick=e=>{select(name);if(compact.matches||e.detail===0)aim();};
    b.ondragstart=e=>{select(name);e.dataTransfer.setData("text/plain",name);e.dataTransfer.effectAllowed="move";};
    tray.append(b);
  }
  $("undo").disabled=step===0;
  $("locate").disabled=!s;
  target.hidden=!s;target.classList.remove("ready");
  if(s){$("target-label").textContent=s[4];target.setAttribute("aria-label",s[4]+"：执行当前操作");}
  post.hidden=step!==21;
  machine.textContent=step===21?"模拟自检通过":step>=22?"装机完成 · 已断电":step===20?"待开机":wantsBench()?"机箱外 · 主板工作台":step===0?"等待断开电源":"电源断开";
  const ol=$("route");ol.replaceChildren(...steps.map((item,i)=>{
    const li=document.createElement("li");li.textContent=(i<step?"✓ ":"")+item[1];
    if(i<step)li.className="done";if(i===step)li.setAttribute("aria-current","step");return li;
  }));
  try{localStorage.setItem(saveKey,JSON.stringify(step));}catch(_){}
  draw();armAnimation();
}
function select(name){
  selected=name;
  for(const b of tray.children)b.setAttribute("aria-pressed",String(b.textContent===selected));
  target.classList.add("ready");
  notice("已选「"+name+"」，点击画面中的标记确认位置。");
}
function apply(){
  const s=steps[step];if(!s)return;
  if(!selected){notice("先选下方步骤卡里的配件或工具，再点安装位。","error");return;}
  if(selected!==s[3][0]){notice("「"+selected+"」不适用于这一步，换一个试试。","error");return;}
  const previous=s[1];step++;selected="";update();
  notice(step===steps.length?"已完成："+previous+"。整条流程通过。":"已完成："+previous+"。","good");
  if(compact.matches||document.activeElement===target){
    const focus=tray.querySelector("button")||$("undo");
    focus.focus({preventScroll:true});
    if(compact.matches)focus.scrollIntoView({block:"center",behavior:"instant"});
  }
}
target.onclick=apply;
function aim(){
  if(target.hidden)return;
  target.focus({preventScroll:true});target.scrollIntoView({block:"center",behavior:"instant"});
}
$("locate").onclick=aim;
function nearDrop(e){
  const circle=target.querySelector("b").getBoundingClientRect();
  return !target.hidden&&(target.contains(e.target)||Math.hypot(e.clientX-(circle.left+circle.right)/2,e.clientY-(circle.top+circle.bottom)/2)<=38);
}
stage.addEventListener("dragover",e=>{
  if(!selected)return;
  e.preventDefault();
  const near=nearDrop(e);stage.classList.toggle("drop-ready",near);
  e.dataTransfer.dropEffect="move";
});
stage.addEventListener("dragleave",e=>{if(!stage.contains(e.relatedTarget))stage.classList.remove("drop-ready");});
stage.addEventListener("drop",e=>{
  e.preventDefault();stage.classList.remove("drop-ready");
  if(!selected||e.dataTransfer.getData("text/plain")!==selected)return;
  if(nearDrop(e))apply();
  else notice("还没对准安装位。把配件拖到橙色标记附近再松手。","error");
});
tray.addEventListener("dragend",()=>stage.classList.remove("drop-ready"));
$("undo").onclick=()=>{if(!step)return;step--;selected="";update();notice("已撤销一步。");};
$("reset").onclick=()=>{if(step&&!window.confirm("清空当前进度，从拆机准备重新开始？"))return;step=0;selected="";resetCamera();update();notice("从第一步开始。");};

let angles=[-.44,.29], zoom=1, W=0, H=0, ratio=1, polygons=[], wires=[];
let fanTurn=0, animation=0, lastFrame=0;
function armAnimation(){
  if(step!==21||reduced.matches){
    if(animation)cancelAnimationFrame(animation);
    animation=0;lastFrame=0;fanTurn=0;return;
  }
  if(animation)return;
  function tick(now){
    animation=0;
    if(step!==21||reduced.matches)return;
    if(!lastFrame||now-lastFrame>=32){fanTurn=now/145;lastFrame=now;draw();}
    animation=requestAnimationFrame(tick);
  }
  animation=requestAnimationFrame(tick);
}
const pi=Math.PI, clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const palette={metal:"#98a8bb",edge:"#65758b",base:"#2c3749",dark:"#171d28",slate:"#3d4c60",pcb:"#21594f",pcbDark:"#1b423e",silver:"#c0c9d1",gold:"#e1bb6d",amber:"#f69b46"};
function polygon(vertices,color){polygons.push({vertices,color});}
function block(x,y,z,w,h,d,color){
 const X=w/2,Y=h/2,Z=d/2;
 const pts=[[-X,-Y,-Z],[X,-Y,-Z],[X,Y,-Z],[-X,Y,-Z],[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z]].map(p=>[p[0]+x,p[1]+y,p[2]+z]);
 const faces=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]];
 for(const f of faces){
   const [a,b,,d]=f.map(i=>pts[i]), u=b.map((n,i)=>n-a[i]), v=d.map((n,i)=>n-a[i]);
   const U=Math.max(1,Math.ceil(Math.hypot(...u)/1.05)), V=Math.max(1,Math.ceil(Math.hypot(...v)/1.05));
   const at=(s,t)=>a.map((n,i)=>n+u[i]*s/U+v[i]*t/V);
   for(let i=0;i<U;i++)for(let j=0;j<V;j++)polygon([at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],color);
 }
}
function disc(x,y,z,r,d,color,orientation="z",n=24){
 const verts=(side,i)=>{const a=i/n*2*pi;const p=Math.cos(a)*r,q=Math.sin(a)*r,t=side*d/2;return orientation==="x"?[x+t,y+p,z+q]:[x+p,y+q,z+t];};
 polygon(Array.from({length:n},(_,i)=>verts(1,i)),color);
 polygon(Array.from({length:n},(_,i)=>verts(-1,n-i-1)),color);
 for(let i=0;i<n;i++){const j=(i+1)%n;polygon([verts(-1,i),verts(-1,j),verts(1,j),verts(1,i)],color);}
}
function cable(points,color,width=2){wires.push({points,color,width});}
function fan(x,y,z,r,d,theme="#1d2631",orientation="z"){
 const radial=(u,v,t)=>orientation==="x"?[x+t,y+u,z+v]:[x+u,y+v,z+t];
 const box=(xx,yy,zz,a,b,c,col)=>{const p=radial(xx,yy,zz);orientation==="x"?block(...p,c,a,b,col):block(...p,a,b,c,col);};
 disc(x,y,z,r,d,theme,orientation);
 const high=d/2+.01;
 for(let i=0;i<7;i++){
   const a=pi*2*i/7 + (step===21?fanTurn:0);
   const at=(q,r)=>radial(Math.cos(a+q)*r,Math.sin(a+q)*r,high);
   polygon([at(0,r*.23),at(-.32,r*.75),at(.10,r*.87),at(.42,r*.59),at(.6,r*.28)],step===21?"#588c8b":"#617589");
 }
 const p=radial(0,0,high+.015);
 disc(...p,r*.25,.04,step===21?"#49e3b0":"#303b49",orientation,14);
 for(const xx of [-1,1])for(const yy of [-1,1])box(.79*r*xx,.79*r*yy,0,r*.18,r*.18,d+.04,palette.edge);
}
function panel(){
 const z=2.55;
 block(0,0,z,5.72,6.72,.06,"#334861");
 for(const xx of [-2.78,2.78])block(xx,0,z+.05,.11,6.73,.08,palette.metal);
 for(const yy of [-3.3,3.3])block(0,yy,z+.05,5.6,.11,.08,palette.metal);
 for(let i=0;i<4;i++)block(0,2.54-i*.31,z+.05,4.87,.06,.05,"#4e6982");
}
function chassis(){
 const {metal,edge,base}=palette;
 block(0,-3.35,1.27,5.93,.22,2.64,metal);
 block(0,3.36,1.27,5.93,.22,2.64,metal);
 block(0,0,-.05,5.69,6.75,.13,base);
 block(2.89,0,1.21,.16,6.64,2.55,edge);
 block(-2.87,2.43,1.21,.13,1.8,2.45,edge);
 block(-2.87,-2.45,1.21,.13,1.73,2.45,edge);
 for(const x of [-2.87,2.87])for(const z of [0,2.57])block(x,0,z,.14,6.58,.14,metal);
 for(const x of [-2.07,2.07])block(x,-3.6,1.04,.73,.28,1.46,"#171c25");
 for(const y of [1.72,-.05,-1.82])fan(2.75,y,1.27,.83,.18,"#26303d","x");
 for(const z of [.78,1.14,1.50])block(2.64,3.14,z,.28,.2,.18,"#232a32");
 disc(2.63,3.2,1.71,.16,.05,step===21?"#44e5a7":palette.amber);
 for(let i=0;i<7;i++)block(-2.78,-.65-i*.17,1.87,.17,.079,.85,"#555f70");
 if(!done(1)||step===steps.length)panel();
}
const mounts=[[-2.48,2.49],[-.54,2.49],[1.65,2.49],[-2.48,.5],[1.65,.5],[-2.48,-1.99],[1.65,-1.99]];
function motherboard(bench){
 const {pcb,pcbDark,silver,gold,dark}=palette;
 block(-.4,.26,.34,4.35,4.76,.15,pcbDark);
 block(-.4,.29,.43,4.24,4.7,.04,pcb);
 for(const [x,y] of mounts)disc(x,y,.49,.068,.04,gold,"z",12);
 for(let i=0;i<9;i++){
   const y=1.75-i*.38;
   cable([[-2.08,y,.456],[-1.65,y,.456],[-1.05,y-.32,.456],[1.46,y-.32,.456]],i%2?"#377c70":"#347065",.7);
 }
 for(let i=0;i<4;i++){
   const x=.49+.24*i;
   block(x,1.08,.51,.09,2.13,.13,i%2?"#c4844f":dark);
   for(const y of [.03,2.13])block(x,y,.55,.12,.14,.14,silver);
 }
 block(-.77,1.48,.50,1.02,1.02,.14,silver);
 block(-.77,1.48,.58,.75,.75,.06,dark);
 block(-2.14,1.61,.59,.57,1.73,.33,"#a9b7c3");
 for(let i=0;i<6;i++)block(-2.15,2.17-.23*i,.78,.46,.14,.07,dark);
 for(let i=0;i<7;i++)block(-1.51,2.31-.19*i,.68,.14,.11,.13,"#789191");
 block(-.62,-1.02,.55,2.19,.13,.19,dark);
 block(.07,-.44,.55,1.57,.12,.15,"#a1aaa3");
 block(1.13,-1.3,.54,.69,.83,.17,"#444e59");
 for(let i=0;i<7;i++)block(1.13,-1.64+i*.10,.68,.67,.047,.1,"#77879a");
 for(const [x,y,w,h] of [[1.62,.91,.23,1.15],[-1.5,2.3,.41,.24],[.13,2.15,.29,.13],[1.36,-1.46,.24,.15],[1.69,-1.87,.33,.17]])block(x,y,.61,w,h,.21,"#c9d0d6");
 if(done(2)){block(-.77,1.48,.65,.77,.77,.12,"#d6dad4");block(-.77,1.48,.72,.52,.52,.04,"#a6b5b4");}
 if(done(3))memory(.73);
 if(done(4))memory(1.21);
 if(done(5)){
   block(.04,-.44,.64,1.63,.32,.13,"#21352d");
   for(let i=0;i<3;i++)block(-.36+i*.31,-.43,.73,.23,.23,.06,"#202933");
   disc(.78,-.44,.71,.075,.08,"#d0d3c9","z",12);
 }
 if(done(6)&&!done(7))disc(-.77,1.48,.761,.13,.04,"#e7d9c4","z",14);
 if(done(7)){
   block(-.77,1.48,1.01,.88,.84,.51,"#727e89");
   for(let i=0;i<9;i++)block(-.85,1.48,.95+.13*i,1.14,1.18,.05,"#b8c5cf");
   fan(-.79,1.47,2.09,.58,.20);
 }
 if(bench)block(-.4,-2.25,.09,4.5,.12,.3,"#8c7154");
}
function memory(x){
 block(x,1.08,.78,.17,1.93,.33,"#af5e2f");
 block(x,1.08,.97,.13,1.9,.07,"#f79247");
 for(let i=0;i<5;i++)block(x,1.74-i*.32,1.01,.12,.2,.025,"#ba692f");
}
function psu(){
 block(-1.54,-2.78,1.0,2.12,1.12,1.6,"#343c49");
 block(-1.68,-2.75,1.82,1.75,.81,.05,"#202731");
 for(let i=0;i<7;i++)block(-1.66,-3.03+i*.083,1.86,1.17,.029,.035,"#495464");
 block(-2.71,-2.78,1.38,.18,.42,.42,"#10161c");
}
function gpu(){
 block(-.98,-1.02,1.17,3.38,.18,1.18,"#294238");
 block(-.91,-1.08,1.38,3.46,.55,.92,"#26313e");
 block(-2.72,-1.08,1.48,.15,.65,1.1,"#79899d");
 block(.91,-.91,1.93,.45,.32,.13,"#999fa7");
 for(const x of [-1.63,-.25])fan(x,-1.08,1.87,.254,.12);
 if(step===21)block(-1.02,-1.31,1.92,2.76,.044,.039,"#5ae7ba");
}
function buildGeometry(){
 const {base,edge,gold,silver}=palette;
 if(wantsBench()){
   block(-.38,.24,.13,4.7,4.97,.18,"#8a745e");motherboard(true);
 }else{
   chassis();
   if(done(8)&&!done(9)){for(const [x,y] of mounts)disc(x,y,.21,.09,.25,gold,"z",8);}
   if(done(9))motherboard(false);
   if(done(10))psu();
   if(done(11))gpu();
 }
 if(done(12))cable([[-.45,-2.66,1.37],[.85,-2.64,.94],[2.05,-1.9,.66],[2.05,.91,.72],[1.58,.91,.75]],"#f79354",3.1);
 if(done(13))cable([[-1.88,-2.74,.54],[-2.68,-2.23,.36],[-2.71,2.72,.41],[-1.48,2.74,.6],[-1.5,2.3,.77]],"#dbb478",2.8);
 if(done(14))cable([[-.26,-2.76,1.7],[.9,-2.56,1.66],[1.18,-1.74,1.83],[1.12,-1.2,2.03],[.91,-.91,2.02]],"#d99a5c",3.1);
 if(done(15))cable([[-.55,1.94,2.04],[-.28,2.5,1.49],[.11,2.58,.88],[.13,2.15,.78]],"#75c1a6",2.2);
 if(done(16))cable([[2.75,-.42,1.22],[2.6,-1.36,.63],[1.36,-1.46,.75]],"#77bdc9",2.2);
 if(done(17))cable([[2.62,3.07,1.4],[2.5,2.88,.16],[2.55,-2.02,.41],[1.69,-1.87,.75]],"#a393d6",2.1);
 if(done(18)&&step<22)cable([[-2.7,-1.07,1.86],[-3.07,-1.07,1.87],[-3.27,-1.92,1.94],[-3.94,-2.98,1.99]],"#8aa6d4",2.4);
 if(step===0||done(19)&&step<22)cable([[-2.7,-2.82,1.75],[-3.03,-2.87,1.76],[-3.42,-3.23,1.8],[-3.95,-3.5,1.67]],"#aab3bd",3);
}
function rotate(p){
 const [x,y,z]=p,[a,b]=angles;
 const cx=Math.cos(a),sx=Math.sin(a),cy=Math.cos(b),sy=Math.sin(b);
 const X=cx*x+sx*(z-1.12),Z=-sx*x+cx*(z-1.12);
 return [X,cy*y-sy*Z,sy*y+cy*Z];
}
function project(q){
 const factor=(wantsBench()?1.16:1)*zoom*Math.min(W/9.4,H/9.14)*11/(11-q[2]);
 return [W/2+q[0]*factor,H/2-q[1]*factor,q[2]];
}
function shade(c,s){
 const n=parseInt(c.slice(1),16);
 return "rgb("+[16,8,0].map(bits=>clamp(Math.round(((n>>bits)&255)*s),0,255)).join(",")+")";
}
function line(points,color,width){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}

// 使用逐像素深度测试；没有 WebGL 时保留软件绘制。
function createDepthRenderer(){
 const surface=document.createElement("canvas");
 try {
  const gl=surface.getContext("webgl",{alpha:true,antialias:true,depth:true});
  if(!gl||!(gl.getParameter(gl.DEPTH_BITS)>0))return null;
  const compile=(kind,source)=>{
   const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error("shader");
   return s;
  };
  const program=gl.createProgram();
  gl.attachShader(program,compile(gl.VERTEX_SHADER,"attribute vec3 p;attribute vec3 c;varying vec3 color;void main(){gl_Position=vec4(p,1.0);color=c;}"));
  gl.attachShader(program,compile(gl.FRAGMENT_SHADER,"precision mediump float;varying vec3 color;void main(){gl_FragColor=vec4(color,1.0);}"));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
  const buffer=gl.createBuffer(),p=gl.getAttribLocation(program,"p"),c=gl.getAttribLocation(program,"c");
  let lost=false;surface.addEventListener("webglcontextlost",()=>{lost=true;});
  function color(css){
   if(css[0]==="#"){const n=parseInt(css.slice(1),16);return [n>>16&255,n>>8&255,n&255];}
   return css.match(/\d+/g).map(Number);
  }
  return function(render){
   if(lost||gl.isContextLost())return false;
   if(surface.width!==canvas.width)surface.width=canvas.width;
   if(surface.height!==canvas.height)surface.height=canvas.height;
   const vertices=[];
   const write=([x,y,z],rgb,bias=0)=>{
    vertices.push(x*2/W-1,1-y*2/H,clamp(-z/(11-z)-bias,-.98,.98),rgb[0]/255,rgb[1]/255,rgb[2]/255);
   };
   for(const item of render){
    const rgb=color(item.color);
    if(item.poly){
     for(let i=1;i+1<item.points.length;i++)for(const k of [0,i,i+1])write(item.points[k],rgb);
    }else{
     const [a,b]=item.points, dx=b[0]-a[0],dy=b[1]-a[1],scale=item.width/2/Math.max(Math.hypot(dx,dy),.001);
     const offset=(q,dir)=>[q[0]-dy*scale*dir,q[1]+dx*scale*dir,q[2]];
     const corners=[offset(a,1),offset(a,-1),offset(b,-1),offset(b,1)];
     for(const k of [0,1,2,0,2,3])write(corners[k],rgb,.0012);
    }
   }
   gl.viewport(0,0,surface.width,surface.height);gl.clearColor(0,0,0,0);
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.DYNAMIC_DRAW);
   gl.enableVertexAttribArray(p);gl.enableVertexAttribArray(c);
   gl.vertexAttribPointer(p,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(c,3,gl.FLOAT,false,24,12);
   gl.drawArrays(gl.TRIANGLES,0,vertices.length/6);
   ctx.drawImage(surface,0,0,W,H);
   return true;
  };
 }catch(_){return null;}
}
const depthRenderer=createDepthRenderer();

function draw(){
 if(!W||!H)return;
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);
 ctx.lineJoin="round";ctx.lineCap="round";
 for(let i=-6;i<=6;i++){
   line([[i,-3.77,-4],[i,-3.77,5]].map(p=>project(rotate(p))),"#42618042",.7);
   line([[-6,-3.77,i],[6,-3.77,i]].map(p=>project(rotate(p))),"#42618042",.7);
 }
 polygons=[];wires=[];buildGeometry();
 const render=[];
 for(const {vertices,color} of polygons){
   const source=vertices.map(rotate);
   const [a,b,c]=source, u=b.map((n,i)=>n-a[i]),v=c.map((n,i)=>n-a[i]);
   const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
   if(-n[0]*a[0]-n[1]*a[1]+n[2]*(11-a[2])<=0)continue;
   const len=Math.hypot(...n)||1;
   const light=.62+.31*Math.max(0,(n[0]*-.42+n[1]*.72+n[2]*.54)/len)+.10*Math.max(0,n[2]/len);
   render.push({poly:true,points:source.map(project),depth:source.reduce((sum,p)=>sum+p[2],0)/source.length,color:shade(color,light)});
 }
 for(const {points,color,width} of wires){
   // 将走线路径切成短段，与部件表面一起按深度绘制。
   for(let i=1;i<points.length;i++)for(let j=0;j<7;j++){
      const mix=k=>points[i-1].map((n,t)=>n+(points[i][t]-n)*k/7);
      const pair=[mix(j),mix(j+1)].map(p=>project(rotate(p)));
      render.push({points:pair,depth:(pair[0][2]+pair[1][2])/2+.007,color,width});
   }
 }
 const gpuDrawn=depthRenderer?.(render)===true;
 canvas.dataset.renderer=gpuDrawn?"webgl":"canvas";
 if(!gpuDrawn){
 render.sort((a,b)=>a.depth-b.depth);
 for(const p of render){
   if(!p.poly){line(p.points,p.color,p.width);continue;}
   ctx.beginPath();p.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=p.color;ctx.fill();
   ctx.strokeStyle=p.color;ctx.lineWidth=.42;ctx.stroke();
 }
 }
 if(steps[step]){
   const [x,y]=project(rotate(steps[step][5]));
   target.style.left=clamp(x,23,W-23)+"px";target.style.top=clamp(y,23,H-23)+"px";
   target.classList.toggle("align-left",x>W-113);
 }
}
function resize(){
 W=stage.clientWidth;H=stage.clientHeight;ratio=Math.min(2,window.devicePixelRatio||1);
 canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);draw();
}
const resetCamera=()=>{angles=[-.44,.29];zoom=1;draw();};
$("left").onclick=()=>{angles[0]-=.24;draw();};
$("right").onclick=()=>{angles[0]+=.24;draw();};
$("up").onclick=()=>{angles[1]=clamp(angles[1]+.20,-1.36,1.36);draw();};
$("down").onclick=()=>{angles[1]=clamp(angles[1]-.20,-1.36,1.36);draw();};
$("out").onclick=()=>{zoom=clamp(zoom-.12,.62,1.9);draw();};
$("in").onclick=()=>{zoom=clamp(zoom+.12,.62,1.9);draw();};
$("home").onclick=resetCamera;
let pointer=null;
canvas.onpointerdown=e=>{if(pointer!==null)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);};
canvas.onpointermove=e=>{
 if(!pointer||pointer.id!==e.pointerId)return;
 angles[0]+=(e.clientX-pointer.x)*.012;angles[1]=clamp(angles[1]+(e.clientY-pointer.y)*.011,-1.36,1.36);
 pointer.x=e.clientX;pointer.y=e.clientY;draw();
};
canvas.onlostpointercapture=()=>{pointer=null;};
canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0012),.62,1.9);draw();},{passive:false});
if(typeof ResizeObserver==="function")new ResizeObserver(resize).observe(stage);
else window.addEventListener("resize",resize);
reduced.addEventListener?.("change",armAnimation);
update();resize();
})();
