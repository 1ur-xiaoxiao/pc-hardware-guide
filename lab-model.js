/* Units are millimetres. +X faces the intakes, +Y is up, +Z is the open side.
   An illustrative AM4 / micro-ATX machine, not a manufacturer CAD model. */
window.makeComputer = function (T) {
  const root=new T.Group(), parts={}, fans=[], palette=new Map(), geometry=new Map();
  const PI=Math.PI, V=(...v)=>new T.Vector3(...v);
  function group(parent,x=0,y=0,z=0) {
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  function part(name,x=0,y=0,z=0){
    const g=group(root,x,y,z);g.name=name;g.userData.base=g.position.clone();parts[name]=g;return g;
  }
  function material(color,metalness=.22,roughness=.52,extras={}){
    return new T.MeshStandardMaterial({color,metalness,roughness,...extras});
  }
  const white=material(0xeff1f5,.32,.32),edge=material(0xbcc3cc,.57,.35),
    steel=material(0x9ba6b2,.78,.31), silver=material(0xd8dce0,.74,.23),
    metal=material(0x333944,.64,.35),black=material(0x161a20,.24,.44),rubber=material(0x101218,.03,.68),
    grey=material(0x525965,.37,.39),board=material(0x1d262d,.21,.66),plastic=material(0x2c3139,.05,.51),
    copper=material(0xda7d48,.8,.35),gold=material(0xffbd4a,.64,.35),orange=material(0xff6007,.27,.34),
    light=material(0xff8028,.16,.33,{emissive:0xff5100,emissiveIntensity:.05}),
    blade=material(0xff650d,.15,.37,{side:T.DoubleSide}),darkBlade=material(0x3a414d,.22,.4,{side:T.DoubleSide});
  function mat(m){if(m.isMaterial)return m;if(!palette.has(m))palette.set(m,material(m));return palette.get(m)}
  function geo(key,fn){if(!geometry.has(key))geometry.set(key,fn());return geometry.get(key)}
  function mesh(g,shape,m,x,y,z,axis='z'){
    const o=new T.Mesh(shape,mat(m));o.position.set(x,y,z);g.add(o);
    if(axis==='x')o.rotation.y=PI/2;if(axis==='-x')o.rotation.y=-PI/2;
    if(axis==='y')o.rotation.x=-PI/2;if(axis==='-y')o.rotation.x=PI/2;
    if(axis==='-z')o.rotation.y=PI;return o;
  }
  function box(g,m,x,y,z,w,h,d,r=0){
    const shape=geo([w,h,d,r].join(','),()=>r?new T.RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d));
    return mesh(g,shape,m,x,y,z);
  }
  function cyl(g,m,x,y,z,r,d,axis='z',n=18){
    return mesh(g,geo('c'+[r,d,n],()=>new T.CylinderGeometry(r,r,d,n).rotateX(PI/2)),m,x,y,z,axis);
  }
  function ring(g,m,x,y,z,r,t,axis='z',n=48){
    return mesh(g,geo('o'+[r,t,n],()=>new T.TorusGeometry(r,t,6,n)),m,x,y,z,axis);
  }
  function pipe(g,m,r,pts,segments=24,n=7){
    const curve=new T.CatmullRomCurve3(pts.map(a=>V(...a)),false,'centripetal');
    return mesh(g,new T.TubeGeometry(curve,segments,r,n,false),m,0,0,0);
  }
  function screw(g,x,y,z,r=2.75,m=steel){
    cyl(g,m,x,y,z,r,1.5,'z',12);box(g,rubber,x,y,z+.77,r*1.4,r*.25,.13);box(g,rubber,x,y,z+.78,r*.25,r*1.4,.13);
  }
  function printed(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
  }
  function plane(g,m,x,y,z,w,h,axis='z'){return mesh(g,new T.PlaneGeometry(w,h),m,x,y,z,axis)}
  function label(g,txt,x,y,z,w,h,col='#f5f6fa',axis='z',rot=0){
    const t=printed(Math.max(128,Math.round(64*w/h)),64,(c,a,b)=>{
      c.font='bold 49px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(txt,a/2,b/2,a);
    });
    const m=material(0xffffff,.08,.58,{map:t,transparent:true,depthWrite:false});
    const o=plane(g,m,x,y,z,w,h,axis);o.rotateZ(rot);return o;
  }
  function vent(g,x,y,z,w,h,axis,col='#e3e5eb',pitch=4){
    const tex=printed(Math.ceil(w*3),Math.ceil(h*3),(c,W,H)=>{
      c.fillStyle=col;c.fillRect(0,0,W,H);
      for(let j=0;j<H/pitch/3;j++)for(let i=0;i<W/pitch/3;i++){
        c.beginPath();c.arc((i+.4+.5*(j%2))*pitch*3,(j+.6)*pitch*3,pitch*1.02,0,2*PI);c.fillStyle='#141921';c.fill();
      }
    });
    return plane(g,material(0xffffff,.35,.52,{map:tex}),x,y,z,w,h,axis);
  }
  const shadowTex=printed(128,128,c=>{const d=c.createRadialGradient(64,64,0,64,64,64);d.addColorStop(0,'#000c');d.addColorStop(.62,'#0007');d.addColorStop(1,'#0000');c.fillStyle=d;c.fillRect(0,0,128,128)});
  function shade(g,x,y,z,w,h,axis='z',opacity=.78){
    const m=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity});
    plane(g,m,x,y,z,w,h,axis);
  }
  // Twisted blades with swept leading edges and convex profiles.
  function bladeGeometry(r){
    return geo('b'+r,()=>{
      const a=[],indices=[];
      for(let i=0;i<=8;i++)for(let j=0;j<=5;j++){
        const t=i/8,u=j/5,q=(.205+t*(.75-.06*(u-.5)**2))*r;
        const phi=.42*t*t+(.83-.29*t)*(u-.5);
        a.push(q*Math.cos(phi),q*Math.sin(phi),r*((.52-u)*(.21-.07*t)+.055*Math.sin(u*PI)));
        const k=i*6+j;if(i<8&&j<5)indices.push(k,k+6,k+1,k+6,k+7,k+1);
      }
      const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(a,3));geom.setIndex(indices);geom.computeVertexNormals();return geom;
    })
  }
  function fan(parent,x,y,z,d,axis,shell,bright=true,depth=25){
    const g=group(parent,x,y,z),r=d*.46;
    if(axis==='x')g.rotation.y=PI/2;if(axis==='-x')g.rotation.y=-PI/2;
    if(axis==='-y')g.rotation.x=PI/2;
    for(const i of [-1,1]){
      box(g,shell,0,i*d*.475,0,d,d*.05,depth,1);
      box(g,shell,i*d*.475,0,0,d*.05,d,depth,1);
      for(const j of [-1,1]){
        box(g,shell,i*d*.42,j*d*.42,0,d*.15,d*.15,depth,2);
        screw(g,i*d*.434,j*d*.434,depth/2+.3,2.3,metal);
        const arm=box(g,plastic,i*r*.46,j*r*.46,-depth*.43,r*1.28,4,3);arm.rotation.z=i*j*.785;
      }
    }
    const rad=geo('rim'+r+','+depth,()=>new T.CylinderGeometry(r,r,depth,48,1,true).rotateX(PI/2));
    const rim=mesh(g,rad,metal,0,0,0);rim.material.side=T.DoubleSide;
    ring(g,shell,0,0,depth*.42,r,2.4);ring(g,bright?light:grey,0,0,depth*.5,r-.7,1.15);
    ring(g,shell,0,0,-depth*.42,r,2);
    const spinner=group(g);fans.push(spinner);spinner.userData.dynamic=true;
    for(let i=0;i<9;i++)mesh(spinner,bladeGeometry(r),bright?blade:darkBlade,0,0,0).rotation.z=i*2*PI/9;
    cyl(g,black,0,0,0,r*.29,depth*.95,'z',32);
    cyl(g,shell,0,0,depth*.49,r*.255,1.3,'z',32);
    ring(g,bright?edge:grey,0,0,depth*.522,r*.205,.6,'z',26);
    cyl(g,metal,0,0,-depth*.49,r*.23,1);
    for(let i=-1;i<=1;i++)box(g,bright?orange:edge,i*3,0,depth*.5+.7,1.55,7,.4).rotation.z=-.32;
    return g;
  }

  // Mid tower: 376 deep, 420 high, 210 wide, removable glass on the +Z side.
  const chassis=part('case'),glass=part('glass'),feet=part('ground');
  shade(feet,0,-224,0,660,398,'y',.52);shade(feet,0,-223.8,0,526,292,'y',.64);
  for(const s of [-1,1]){
    if(s===1)box(chassis,white,0,205,0,376,10,210,3);
    for(const k of [-1,1]){
      box(chassis,white,181*s,0,k*96,14,410,14,2);
      box(chassis,black,141*s,-216,k*76,46,12,31,2);
      box(chassis,grey,141*s,-222,k*76,43,3,28,1);
    }
    box(chassis,white,0,s*194,97,363,12,12,2);
    box(chassis,white,0,s*6+183,-37,363,5,59,1);
  }
  // Leave a filtered opening below the power supply.
  box(chassis,white,69,-205,0,238,10,210,2);
  box(chassis,white,-183,-205,0,10,10,210,2);
  box(chassis,white,-114,-205,-77,129,10,56,1);
  box(chassis,white,-114,-205,93,129,10,24,1);
  vent(chassis,-114,-209,16,129,131,'-y','#474c52',3.4);
  vent(chassis,-114,-201,16,129,131,'y','#393d42',3.4);
  box(chassis,white,0,0,-102,367,405,5,2);
  box(chassis,edge,-62,-18,-76,244,364,3);
  box(chassis,white,132,0,-76,44,400,3);
  // The cable chase stands 315 mm forward of the GPU bracket.
  box(chassis,white,141,31,-49,20,270,54,3);
  box(chassis,grey,140,29,-21.4,10,255,1.5,.6);
  for(let i=0;i<3;i++)box(chassis,orange,140,134-i*6,-20.4,8,2,1).rotation.z=-.38;
  for(let i=0;i<5;i++)box(chassis,plastic,140,-57+i*8,-20.5,12,4,1.4);
  for(const y of [177,0,-175])box(chassis,white,83,y,-76,60,44,3);
  for(const y of [80,-78]){
    box(chassis,rubber,85,y,-76,51,118,3,1);
    for(let i=-5;i<=5;i++)box(chassis,plastic,85,y+10*i,-74,45,1,1);
    box(chassis,black,85,y,-73,3,114,2);
  }
  const panel=material(0x6d889a,.2,.17,{transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false});
  box(glass,panel,0,0,107.2,370,405,3,1.4);
  for(const s of [-1,1]){
    box(glass,metal,s*180,0,107,9,406,3);
    box(glass,metal,0,s*198,107,360,10,3);
    for(const y of [-186,186])screw(glass,s*179,y,110,5,black);
  }
  // Top magnetic dust filter and front I/O.
  box(chassis,grey,-29,210.5,0,268,2,146,1);
  vent(chassis,-29,211.7,0,263,141,'y','#b2b6bd',3.6);
  cyl(chassis,metal,151,210,50,11,2,'y',32);
  ring(chassis,light,151,211,50,9,1.15,'y');
  const key=part('key');cyl(key,white,151,211,50,7.6,2,'y',32);
  label(key,'⏻',151,212.15,50,9,9,'#404959','y',-PI/2);
  for(const z of [14,-7]){
    box(chassis,black,151,210.5,z,7,2,16,1);
    box(chassis,0x1879bc,153,211.6,z,1,1,12);
  }
  for(const z of [-31,-47])cyl(chassis,black,151,210.4,z,3.5,2,'y');
  // Front surround leaves the rotors open, with rails and intake slots.
  for(const s of [-1,1]){
    box(chassis,white,174,0,81*s,28,411,44,3);
    for(let i=0;i<28;i++)box(chassis,grey,188.15,7+i*12-168,75*s,.6,3.8,15);
    box(chassis,white,174,s*194,0,28,19,136,2);
  }
  for(const y of [125,0,-125])fan(chassis,171,y,0,120,'x',white);
  box(chassis,orange,180,-146,104.1,10,42,1);
  box(chassis,metal,181,0,103,3,389,.8);
  // Rear cutouts for the board, PCI brackets and PSU.
  for(const [y,h] of [[183,34],[-110,10]])box(chassis,white,-185,y,0,6,h,190);
  for(const [z,d] of [[-74,43],[84,15]])box(chassis,white,-185,-54,z,6,102,d);
  for(const [z,d] of [[-77,37],[94,4]])box(chassis,white,-185,-157,z,6,86,d);
  box(chassis,white,-185,79,-80,6,175,32);
  box(chassis,white,-185,79,92,6,175,18);
  box(chassis,white,-185,20,31,6,36,104);
  box(chassis,white,-185,159,31,6,14,104);
  fan(chassis,-169,98,26,108,'x',white,false,22);
  for(let n=1;n<=5;n++)ring(chassis,metal,-188,98,26,9*n,1,'x',36);
  for(let i=0;i<4;i++)box(chassis,grey,-188,98,26,2,2,98).rotation.x=i*PI/4;
  const plates=part('plates');
  for(let i=0;i<5;i++){
    const p=i<2?plates:chassis;
    box(p,edge,-188,-15-20*i,12,2,17,129,1);
    vent(p,-189.1,-15-20*i,12,117,12,'-x','#969fa8',3);
  }
  for(const x of [-125,54])box(chassis,white,x,-110,10,106,4,173,1.5);
  box(chassis,white,0,-110,91,360,5,20,1.5);
  box(chassis,white,74,-154,91,201,89,9,2);
  vent(chassis,73,-158,95.65,138,45,'z','#e6e8ec',4);
  for(const s of [-1,1])box(chassis,black,79+s*83,-158,96,1,47,.6);
  label(chassis,'PC   /   LAB',71,-124,96,65,10,'#424652');
  const mounts=[[-175,155],[-25,155],[53,155],[-175,4],[53,4],[-175,-73],[-25,-73],[53,-73]];
  const studs=part('studs'),bolts=part('bolts');
  for(const [x,y] of mounts){cyl(studs,gold,x,y,-70.5,3.3,8,'z',6);screw(bolts,x,y,-63,3.5)}
  // Board and socket details
  const mb=part('board');
  box(mb,board,-61,41,-65.8,244,244,1.6);
  const pcbTexture=printed(1024,1024,(c,W,H)=>{
    let seed=233;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    c.fillStyle='#202730';c.fillRect(0,0,W,H);
    for(let j=0;j<32;j++){
      const x=rand()*W,y=rand()*H,len=rand()*420-210;
      c.strokeStyle=j%2?'#44505a':'#333c47';c.lineWidth=1.6;
      for(let i=0;i<10;i++){
        c.beginPath();c.moveTo(x+i*5,y);c.lineTo(x+i*5,y+len);c.lineTo(x+i*5+len*.45,y+len*1.45);c.lineTo(x+i*5+len*.45,y+len*1.95);c.stroke();
      }
    }
    for(let i=0;i<1500;i++){
      let x=rand()*W,y=rand()*H;
      c.fillStyle='#b4ab89';c.fillRect(x,y,6,2);c.fillRect(x,y+9,6,2);
      c.fillStyle='#141820';c.fillRect(x,y+2,6,7);
    }
  });
  plane(mb,material(0xffffff,.18,.66,{map:pcbTexture}),-61,41,-64.91,244,244);
  for(const [x,y] of mounts){
    cyl(mb,gold,x,y,-64.6,4,.5);cyl(mb,black,x,y,-64.3,2.2,.6);
  }
  // I/O shield and actual rear-facing sockets.
  box(mb,metal,-182,87,-43,6,152,45,1);
  box(mb,grey,-162,81,-45,34,136,39,2);
  box(mb,metal,-160,82,-24.5,36,131,8,2);
  for(let i=0;i<9;i++)box(mb,steel,-160,61+i*5,-20,30,1,1).rotation.z=-.41;
  label(mb,'M  /  4',-160,127,-20.2,34,9);
  for(const y of [143,127,72,56])for(const z of [-54,-36]){
    box(mb,silver,-186,y,z,4,9,16);box(mb,black,-188.1,y,z,.5,7,14);box(mb,0x2169a7,-188.6,y-1,z,.7,2,11);
  }
  for(const y of [110,96])box(mb,black,-186.5,y,-48,5,7,18,1);
  for(let i=0;i<3;i++){cyl(mb,[0x78bddb,0x92c496,0xdd737e][i],-187,31,-56+i*12,5,5,'x');cyl(mb,black,-190,31,-56+i*12,2,1,'x')}
  for(const [x,y,w,h] of [[-125,92,17,81],[-85,148,65,14],[21,-36,46,39]]){
    box(mb,metal,x,y,-57,w,h,14,1);
    for(let i=0;i<7;i++)box(mb,steel,x-w*.41+i*w*.135,y,-47,w*.09,h-1,7);
  }
  for(let i=0;i<10;i++){
    const y=53+i*8.5;box(mb,grey,-116,y,-60,5,7,9);cyl(mb,steel,-110,y,-60,2.8,10);
    cyl(mb,edge,-110,y,-54.8,2.25,.4);
    cyl(mb,black,32,y,-60,3,9);cyl(mb,silver,32,y,-55,2.6,1);
  }
  for(let i=0;i<7;i++)cyl(mb,gold,-170,-61+i*8,-58,3.4,12);
  for(const [x,y] of [[-143,-39],[-117,-50],[-45,-31],[40,21],[28,136],[-137,29]]){
    box(mb,black,x,y,-63,14,12,2);
    for(let i=0;i<10;i++)for(let j of [-1,1])box(mb,steel,x-5+i*1.1,y+j*6.5,-63.5,.5,2,1);
  }
  cyl(mb,black,-78,-36,-62,11.6,5);cyl(mb,silver,-78,-36,-59,10,1);
  label(mb,'+   2032',-78,-36,-58.39,17,5,'#33383e');
  label(mb,'B550M    /    AM4',-82,-52,-64.7,61,6);
  label(mb,'PCIe  ×16',-112,-15,-64.6,34,5);
  // PGA socket with keep-out zone and matching gold registration corners.
  box(mb,black,-84,91,-62,44,44,6,1);
  const grid=[];
  for(let i=-19;i<=19;i++)for(let j=-19;j<=19;j++){
    if(Math.max(Math.abs(i),Math.abs(j))<7||Math.abs(i)+Math.abs(j)>36)continue;
    if(Math.abs(i)===7&&Math.abs(j)===1||Math.abs(j)===7&&Math.abs(i)===1||i===0&&j===7)continue;
    grid.push([i*.96,j*.96]);
  }
  const pinTex=printed(420,420,(c,w,h)=>{
    c.fillStyle='#353639';c.fillRect(0,0,w,h);c.fillStyle='#0d0e0c';
    for(const [x,y] of grid){
      c.beginPath();c.arc(w/2+x*10,h/2-y*10,3.1,0,PI*2);c.fill();
    }
  });
  plane(mb,material(0xffffff,.18,.4,{map:pinTex}),-84,91,-58.92,42,42);
  label(mb,'AM4',-84,91,-58.8,12,5,'#fff');
  label(mb,'◣',-105,70,-58.5,5,5,'#ffd13f');
  const lever=part('lever',-60,112,-59);
  pipe(lever,silver,.96,[[0,0,0],[0,-5,1],[0,-37,1],[-1,-41,1]],14);
  for(let x of [-121,-47])for(let y of [64,118])cyl(mb,edge,x,y,-62,2.6,6);
  const cpu=part('cpu',-84,91,-59);
  box(cpu,0x17564e,0,0,.8,40,40,1.6,.35);
  box(cpu,silver,0,0,3,37,37,3.2,1);
  label(cpu,'RYZEN',0,2,4.7,28,6,'#4a4d53');label(cpu,'AM4    •    6 CORE',0,-7,4.7,26,2.7,'#52545b');
  label(cpu,'◣',-17.7,-17.7,4.8,4.4,4.4,'#ffa808');
  // Gold contacts are real relief, visible from the back of the package.
  for(const [x,y] of grid)cyl(cpu,gold,x,y,-.75,.17,1.5,'z',5);
  const paste=part('paste',-84,91,-54.3);cyl(paste,edge,0,0,.3,4.3,.65);
  // Four DIMM slots with individual end clips and an offset key.
  const clips=[];
  for(const [i,x] of [-20,-11,-2,7].entries()){
    const m=i%2?edge:plastic;
    box(mb,m,x,85,-60,6.2,139,10,.5);
    box(mb,black,x,85,-54.8,2.2,134,.6);
    box(mb,m,x,78,-54.4,2.1,3,1);
    const clip=part('clip'+i,x,154,-60);clips.push(clip);
    box(clip,m,0,0,4,6,4,12,1);box(clip,m,0,-1,10,6,5,3,.7);
    box(mb,m,x,15,-55,6,5,15,.75);
    label(mb,['A1','A2','B1','B2'][i],x,7,-64.5,8,4.7,i%2?'#ff9032':'#eee');
  }
  function memory(name,x){
    const p=part(name,x,85,-60);
    box(p,board,0,0,16,1.6,133.35,31,.4);
    for(const [a,b] of [[-37,58],[30,71]])box(p,gold,0,a,2,1.82,b,4);
    box(p,metal,0,0,23,5.8,133.35,32,1);
    for(const sign of [-1,1]) {
      for(let i=0;i<8;i++)box(p,orange,sign*3,i*15.8-55,25,.9,10.5,22).rotation.x=-.19;
      box(p,black,sign*3.5,0,25,1,56,13);
      label(p,'DDR4   /   16 GB',sign*4.12,0,25,46,7,'white',sign>0?'x':'-x',PI/2);
    }
    box(p,orange,0,0,39,7,133.35,5,1.6);
    box(p,light,0,0,41.5,3.6,127,1.2,.5);
    for(let i of [-1,1])box(p,metal,0,i*39,42.1,6.6,6,.6);
  }
  memory('ram1',-11);memory('ram2',7);
  // M.2 2280 pivot is at its edge connector.
  box(mb,black,-39,22,-62,7,24,5);
  box(mb,gold,-42.7,22,-60.5,.5,20,1.2);
  cyl(mb,gold,-119,22,-62.5,2.25,4);
  const ssd=part('ssd',-41,22,-60);
  box(ssd,0x174839,-40,0,0,80,22,1.1);
  for(let i=0;i<3;i++)box(ssd,black,-16-21*i,0,1.3,18,17,1.8,.4);
  box(ssd,plastic,-43,0,2.4,64,19,.5);
  label(ssd,'NVMe     1 TB',-40,0,2.75,52,7);box(ssd,orange,-70,0,2.82,4,18,.35);
  cyl(ssd,gold,-78,0,.6,2,.25);screw(part('ssdFix'),-119,22,-58,2.2);
  for(let y of [-6,-64]){
    box(mb,y===-6?steel:black,-92,y,-58.5,98,9,13,1);box(mb,rubber,-92,y,-51.7,92,2.3,.7);
    box(mb,grey,-38,y,-57,9,9,15,1);
  }
  // Header housings, keyed pin rows and printed identifiers.
  function header(p,x,y,z,cols,rows,pitch,m=black){
    box(p,m,x,y,z,cols*pitch+2,rows*pitch+2,8,.6);
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const a=x+(i-(cols-1)/2)*pitch,b=y+(j-(rows-1)/2)*pitch;
      box(p,rubber,a,b,z+4.13,pitch*.78,pitch*.78,.4);
      box(p,gold,a,b,z+4.45,.7,.7,1);
    }
  }
  header(mb,51,91,-61,2,12,4.2);header(mb,-130,155,-61,4,2,4.2);
  header(mb,-34,155,-61,4,1,2.5);header(mb,16,-73,-61,4,1,2.5);
  header(mb,40,-73,-61,5,2,2.54);
  for(const [x,y,t,w] of [[-130,145,'EPS 8P',22],[-34,147,'CPU_FAN',24],[36,-65,'F_PANEL',22],[11,-65,'SYS_FAN',22],[-25,21,'M.2',10]])
    label(mb,t,x,y,-64.5,w,4.3);
  label(mb,'ATX 24P',41,91,-64.55,26,5,'#fff','z',PI/2);
  // Single tower
  const cool=part('cooler',-84,91,-54.3);
  box(cool,silver,0,0,4,41,41,8,2);
  for(const i of [-1,1]){
    box(cool,metal,0,27*i,6,81,8,4,1);
    for(const x of [-37,37]){cyl(cool,steel,x,27*i,.5,3,16);screw(cool,x,27*i,9,3.6)}
  }
  for(let x of [-18,-6,6,18]){
    pipe(cool,copper,3.1,[[x,-42,145],[x,-42,29],[x,-34,13],[x,-18,6],[x,18,6],[x,34,13],[x,42,29],[x,42,145]],36);
    for(const y of [-42,42])cyl(cool,edge,x,y,148,3.6,4);
  }
  for(let i=0;i<46;i++)box(cool,i%4?steel:edge,0,0,31+2.5*i,55,117,.7);
  box(cool,metal,0,0,146,57,120,4,2);
  box(cool,grey,0,0,148,45,63,1,1);
  for(const s of [-1,1])box(cool,light,24*s,0,148.1,1.8,96,1);
  for(let i=0;i<3;i++)box(cool,white,0,(i-1)*6,149,19,3,1).rotation.z=-.31;
  fan(cool,40,0,86,119,'x',black,false,24);
  for(const s of [-1,1])pipe(cool,edge,.82,[[47,s*51,32],[33,s*60,37],[7,s*59.3,52],[7,s*59.3,119],[33,s*60,136],[47,s*51,137]],24);
  // PSU and underside intake.
  const ps=part('psu',-115,-157,17);
  box(ps,black,0,4.8,0,140,76.4,150,2);
  for(const s of [-1,1]){
    box(ps,black,s*63.25,-38.2,0,13.5,9.6,150,.7);
    box(ps,black,0,-38.2,s*65.75,113,9.6,18.5,.7);
  }
  box(ps,metal,0,0,75,132,73,1.6,1);
  box(ps,rubber,0,-1,76,111,54,.65);
  label(ps,'650 W',-8,3,76.55,69,25);
  label(ps,'ATX     POWER     SUPPLY',-5,-17,76.55,82,6,'#c8ced4');
  box(ps,orange,-1,22,76.8,108,3,.4);
  for(const a of [-1,1])for(const b of [-1,1])screw(ps,61*a,34*b,76.5,2.2);
  vent(ps,-70.4,0,-24,89,73,'-x','#383e47',4.2);
  box(ps,plastic,-71,-5,43,4,50,36,2);
  box(ps,rubber,-73,-15,43,3,21,28,1);
  for(const z of [37,49])box(ps,steel,-75,-16,z,4,5,2);
  box(ps,steel,-75,-10,43,4,5,2);
  const switcher=part('switch',-190,-143,60);
  box(switcher,rubber,0,0,0,6,14,19,1.1);
  label(switcher,'I    O',-3.15,0,0,17,8,'white','-x');
  fan(ps,0,-38,0,113,'-y',metal,false,10);
  // Dual-fan card. Ports face the back, fans face down, 8-pin latch faces side panel.
  const gpu=part('gpu',-184,-6,-65);
  box(gpu,0x1b352e,121,0,64,240,2,100);
  box(gpu,board,93,0,9,93,1.8,12);
  box(gpu,gold,93,0,6,91,2,8);
  box(gpu,steel,-2.5,-19,72,3,39,120,.9);
  box(gpu,steel,-2.5,-19,142,3,39,22,.9);
  box(gpu,steel,8,-19,151,22,39,2,1);
  for(const z of [34,57,80,103]){
    box(gpu,black,-4,-7,z,3,8,18,1);box(gpu,grey,-5.7,-7,z,.5,3,14);
  }
  vent(gpu,-4.2,-24,70,96,11,'-x','#868d95',3.4);
  for(let i=0;i<78;i++)box(gpu,steel,9+2.94*i,-11,71,1,18,101);
  for(const z of [42,92])pipe(gpu,copper,3,[[13,-11,z],[44,-14,z],[187,-14,z],[232,-13,z]],12);
  box(gpu,metal,123,3.4,71,238,4.5,111,2);
  for(let i=0;i<13;i++)box(gpu,black,169+5*i,5.8,72,3,.9,66).rotation.y=-.29;
  for(const [x,z] of [[16,25],[16,117],[228,24],[228,117],[68,46],[68,92],[118,46],[118,92]]){
    cyl(gpu,steel,x,6,z,2.4,1,'y',10);
  }
  label(gpu,'X  /  16',94,5.84,70,42,14,'#9299a3','y');
  box(gpu,black,124,-27,128,242,26,8,3);
  box(gpu,black,124,-27,17,242,27,9,2);
  for(const x of [65,181])fan(gpu,x,-31,72,107,'-y',metal,false,19);
  for(const x of [7,123,239])box(gpu,metal,x,-29,72,9,23,113,2);
  label(gpu,'GRAPHICS',77,-26.5,132.2,112,16);
  for(let i=0;i<3;i++)box(gpu,light,190+i*9,-26,132.3,5,18,1).rotation.z=-.38;
  box(gpu,orange,111,-11,126,192,3,3);
  header(gpu,220,-6,125,4,2,4.2);
  // Cable bundles pass through the tray and return at the corresponding header.
  function bundle(id,pts,count,axis,r=1.5,accent=false){
    const p=part(id);
    for(let i=0;i<count;i++){
      const line=pts.map(v=>v.map((a,k)=>a+(i-(count-1)/2)*(axis[k]||0)*r*2.13));
      pipe(p,accent&&[1,count-2].includes(i)?orange:(i%2?black:plastic),r,line,38,6);
    }
    return p;
  }
  const atx=bundle('atx',[[51,91,-42],[51,91,-23],[63,91,-11],[85,91,-27],[87,91,-81],[71,91,-89],[69,-115,-90],[47,-152,-74],[-8,-157,-33],[-46,-157,-33]],12,[0,1,0],1.8,true);
  box(atx,black,51,91,-49,11,52,18,1);box(atx,grey,44.8,91,-50,3,11,13);
  for(let y of [91,-80])box(atx,black,y>0?63:69,y,y>0?-11:-90,5,49,6,1);
  const eps=bundle('eps',[[-130,155,-41],[-130,158,-31],[-130,170,-37],[-130,170,-75],[-133,138,-92],[-133,-103,-92],[-67,-128,-86],[-25,-140,-60],[-45,-141,-28]],8,[1,0,0],1.09);
  box(eps,black,-130,155,-48,20,11,18,1);
  const pcie=bundle('pcie',[[36,-12,79],[36,-18,90],[36,-45,95],[32,-76,80],[23,-88,59],[5,-95,25],[-10,-117,22],[-22,-151,24],[-46,-151,24]],8,[1,0,0],1.38,true);
  box(pcie,black,36,-12,73,23,13,17,1);box(pcie,grey,36,-4,74,8,3,12);
  label(pcie,'PCI-E',36,-11,81.64,19,5);
  box(pcie,metal,36,-47,94,26,5,7,1);
  const cf=bundle('cpuFan',[[-34,155,-57],[-32,155,-32],[-21,162,-20],[-26,158,24],[-34,148,35]],4,[1,0,0],.71);
  box(cf,plastic,-34,155,-53,12,5,9);
  const sf=bundle('sysFan',[[16,-73,-56],[23,-83,-41],[88,-90,-54],[115,-60,-29],[132,-46,-15],[140,-41,-20]],4,[0,1,0],.69);
  box(sf,black,16,-73,-52,12,6,9);
  const fp=bundle('front',[[40,-73,-55],[46,-82,-43],[82,-91,-64],[102,-98,-89],[126,153,-88],[135,180,-72],[151,199,49]],4,[1,0,0],.75);
  box(fp,plastic,40,-73,-51,15,7,12,.8);
  const ac=part('ac');box(ac,rubber,-203,-172,60,33,22,29,3);
  for(let i=0;i<5;i++)cyl(ac,black,-221-2*i,-172,60,7-i*.45,2,'x');
  pipe(ac,black,4.5,[[-229,-172,60],[-250,-174,60],[-283,-212,51],[-323,-222,26],[-407,-223,-65]]);
  const io=part('io'),keyboard=part('keyboard');
  for(const [y,z,r] of [[-13,38,2.7],[143,-54,1.9]]){
    const g=y>0?keyboard:io;
    box(g,black,-205,y,z,32,10,17,1.8);
    pipe(g,plastic,r,[[-217,y,z],[-238,y,z],[-270,y-32,z-6],[-300,-117,z-42],[-336,-209,z-80],[-410,-223,z-112]]);
  }
  const fix=part('gpuFix');
  for(const y of [-12,-32])screw(fix,-170,y,87.5,3,steel);
  // Static subassemblies are batched once. Rotors remain independent.
  function bake(parent){
    parent.updateWorldMatrix(true,true);
    const inv=parent.matrixWorld.clone().invert(),collections=new Map(),moving=[];
    function collect(o){
      if(o.userData.dynamic){moving.push(o);return}
      if(o.isMesh){
        if(!o.visible)return;
        if(!collections.has(o.material))collections.set(o.material,[]);
        collections.get(o.material).push(o);
      }
      o.children.forEach(collect);
    }
    parent.children.forEach(collect);
    const moves=moving.map(o=>inv.clone().multiply(o.matrixWorld));
    parent.clear();
    for(const [mat,items] of collections){
      let count=0;
      for(const o of items)count+=o.geometry.index?.count||o.geometry.attributes.position.count;
      const positions=new Float32Array(count*3),normals=new Float32Array(count*3),uvs=new Float32Array(count*2);
      let j=0;
      for(const o of items){
        const transform=inv.clone().multiply(o.matrixWorld),m3=new T.Matrix3().getNormalMatrix(transform);
        const {index,attributes:a}=o.geometry,pt=V();
        for(let i=0,n=index?.count||a.position.count;i<n;i++,j++){
          let k=index?index.getX(i):i;
          pt.fromBufferAttribute(a.position,k).applyMatrix4(transform).toArray(positions,j*3);
          pt.fromBufferAttribute(a.normal,k).applyNormalMatrix(m3).toArray(normals,j*3);
          if(a.uv){uvs[2*j]=a.uv.getX(k);uvs[2*j+1]=a.uv.getY(k)}
        }
      }
      const buffer=new T.BufferGeometry();
      buffer.setAttribute('position',new T.BufferAttribute(positions,3));
      buffer.setAttribute('normal',new T.BufferAttribute(normals,3));
      buffer.setAttribute('uv',new T.BufferAttribute(uvs,2));
      const obj=mesh(parent,buffer,mat,0,0,0);
      obj.castShadow=!mat.transparent;obj.receiveShadow=!mat.transparent;
    }
    moving.forEach((o,i)=>{moves[i].decompose(o.position,o.quaternion,o.scale);parent.add(o);bake(o)});
  }
  for(const g of Object.values(parts))bake(g);
  return {root,parts,fans,light,blade,clips};
};
