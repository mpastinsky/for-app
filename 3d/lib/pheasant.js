// Bažant (Akadémia Apex, v203 → v345): sedí schovaný v kríkoch vpravo od greenu 1. Keď loptička dopadne do kríkov / do 2 m od nich,
// alebo okolo prejde vozík, vzlietne a odletí preč od ihriska (Martin 10.12.: nebeží na green, nezobe). Zásah loptičkou = oblak peria.
// Spoločný modul pre hru (3d/index.html) aj prehľad s vozíkom (3d/ihrisko.html). Súradnice: lokálne x=východ, y=sever; W(x,y,z) → THREE.
export function makePheasant({THREE,scene,W,hL,camera,zone,out,test=false,nearP=.4,msg=null}){
  // v346 (Martin): bažant je len jeden – keď raz odletí (alebo ho trafíš), v tejto relácii sa už neukáže (ani na inej jamke, ani pri vozíku)
  const SK="for.bazant",gone=()=>{if(test)return false;try{return sessionStorage.getItem(SK)==="1"}catch(_){return false}},setGone=()=>{try{sessionStorage.setItem(SK,"1")}catch(_){}};
  const ZONE=zone,zc=ZONE.reduce((a,p)=>[a[0]+p[0]/ZONE.length,a[1]+p[1]/ZONE.length],[0,0]),OUT=out;
  const G=new THREE.Group(),body=new THREE.Group();G.add(body);
  const cv=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
  let sd=4242;const rn=()=>((sd=(sd*16807)%2147483647)/2147483647);
  const bodyTex=cv(256,128,(g,w,h)=>{   // x = okolo trupu (0 a w = chrbát, w/2 = brucho), y = spredu (hruď) dozadu
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#7a2a22");gr.addColorStop(.3,"#9c3d1e");gr.addColorStop(.45,"#c4661f");gr.addColorStop(.75,"#b25a22");gr.addColorStop(.88,"#7a3324");gr.addColorStop(1,"#5c2a22");g.fillStyle=gr;g.fillRect(0,0,w,h);
    const bl=g.createLinearGradient(0,0,w,0);bl.addColorStop(.32,"rgba(40,18,10,0)");bl.addColorStop(.5,"rgba(40,18,10,.85)");bl.addColorStop(.68,"rgba(40,18,10,0)");g.fillStyle=bl;g.fillRect(0,0,w,h);
    for(let i=0;i<520;i++){const x=rn()*w,y=rn()*h,back=Math.min(x,w-x)/w;   // čierne kvapky / šípky na bokoch a hrudi
      if(back<.08&&y>h*.3&&y<h*.8){g.fillStyle=rn()<.5?"rgba(245,232,200,.85)":"rgba(60,40,25,.8)";g.beginPath();g.ellipse(x,y,2.2,1.4,0,0,7);g.fill();continue}
      g.fillStyle="rgba(20,10,6,.75)";g.beginPath();g.moveTo(x,y-2.6);g.lineTo(x+1.6,y+1.2);g.lineTo(x-1.6,y+1.2);g.fill()}
    for(let i=0;i<160;i++){const x=rn()*w,y=rn()*h*.3;g.strokeStyle="rgba(30,10,20,.55)";g.lineWidth=1;g.beginPath();g.arc(x,y,2.4,.2,2.9);g.stroke()}});   // šupiny na hrudi
  const wingTex=cv(64,64,(g,w,h)=>{g.fillStyle="#a8774a";g.fillRect(0,0,w,h);for(let i=0;i<9;i++){g.fillStyle=i%2?"rgba(90,45,25,.5)":"rgba(215,185,140,.4)";g.fillRect(0,i*7+rn()*3,w,3)}
    for(let i=0;i<60;i++){g.fillStyle="rgba(60,40,28,.6)";g.fillRect(rn()*w,rn()*h,3,1.5)}});
  const tailTex=cv(32,256,(g,w,h)=>{g.fillStyle="#b9956a";g.fillRect(0,0,w,h);for(let y=6;y<h;y+=13){g.fillStyle="#2a1a10";g.fillRect(0,y,w,3.5)}
    const e=g.createLinearGradient(0,0,w,0);e.addColorStop(0,"rgba(120,70,40,.7)");e.addColorStop(.35,"rgba(0,0,0,0)");e.addColorStop(.65,"rgba(0,0,0,0)");e.addColorStop(1,"rgba(120,70,40,.7)");g.fillStyle=e;g.fillRect(0,0,w,h)});
  const M=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.8},o));
  const mBody=M({map:bodyTex}),mWing=M({map:wingTex}),mTail=M({map:tailTex,side:THREE.DoubleSide}),mNeck=M({color:0x1f5f78,metalness:.5,roughness:.35}),
    mHead=M({color:0x124234,metalness:.45,roughness:.38}),mRed=M({color:0xd8201a,roughness:.6,emissive:0x400000}),mWh=M({color:0xf2f0e8}),mBk=M({color:0xe2d6b2}),mEye=M({color:0xe8b830}),mLeg=M({color:0x9c8a7c});
  const sph=new THREE.SphereGeometry(1,14,10).rotateZ(-Math.PI/2),sph6=new THREE.SphereGeometry(1,8,6),cyl=new THREE.CylinderGeometry(1,1,1,6),cone=new THREE.ConeGeometry(1,1,6);
  const add=(geo,mat,par,p,s,r)=>{const m=new THREE.Mesh(geo,mat);m.position.set(...p);m.scale.set(...s);if(r)m.rotation.set(...r);m.castShadow=true;par.add(m);return m};
  // trup (model smeruje na +X, pôvod medzi nohami na zemi)
  add(sph,mBody,body,[0,.235,0],[.2,.1,.085],[0,0,.12]);
  const wFold=[-1,1].map(s=>add(sph6,mWing,body,[-.04,.255,s*.06],[.12,.065,.035],[s*.1,0,.08]));
  // v344: roztvorené krídla na let (na zemi skryté)
  const wFly=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(.02,.28,s*.05);body.add(g);add(sph6,mWing,g,[-.02,0,s*.15],[.1,.014,.16]);g.visible=false;return g});
  // chvost: 3 dlhé pruhované perá, mierne zdvihnuté a roztvorené
  const tail=new THREE.Group();tail.position.set(-.17,.27,0);body.add(tail);
  const fGeo=(L,W)=>{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute([0,-W,0,0,W,0,-L,W*.15,0,-L,-W*.15,0],3));g.setAttribute("uv",new THREE.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return g};
  [[.58,.024,0,0,.5],[.46,.022,.012,.1,-.6],[.46,.022,-.012,-.1,.6],[.34,.02,.02,.2,-.9],[.34,.02,-.02,-.2,.9]].forEach(([L,Wd,z,a,rx])=>add(fGeo(L,Wd),mTail,tail,[0,0,z],[1,1,1],[rx,a,0]));
  // krk, golier, hlava
  const neck=new THREE.Group();neck.position.set(.14,.3,0);body.add(neck);
  add(new THREE.CylinderGeometry(.026,.04,.14,8),mNeck,neck,[.03,.06,0],[1,1,1],[0,0,-.38]);
  add(new THREE.TorusGeometry(.037,.008,5,12),mWh,neck,[.005,.012,0],[1,1,1],[Math.PI/2,.0,0]).rotation.y=0;
  const head=new THREE.Group();head.position.set(.065,.135,0);neck.add(head);
  add(sph6,mHead,head,[0,0,0],[.05,.038,.034]);
  [-1,1].forEach(s=>{add(sph6,mRed,head,[.014,-.004,s*.024],[.026,.03,.012]);add(sph6,mEye,head,[.02,.006,s*.033],[.006,.006,.004]);
    add(cone,mHead,head,[-.012,.036,s*.012],[.008,.035,.008],[s*.25,0,.55])});   // červené líca, oko, „uško“
  add(cone,mBk,head,[.055,-.006,0],[.011,.034,.01],[0,0,-Math.PI/2-.25]);
  // nohy (kolená schované v perí)
  const legs=[-1,1].map(s=>{const l=new THREE.Group();l.position.set(.015,.155,s*.035);G.add(l);add(cyl,mLeg,l,[0,-.078,0],[.012,.155,.012]);
    [-.5,0,.5].forEach(a=>add(cyl,mLeg,l,[.02*Math.cos(a),-.153,.02*Math.sin(a)],[.004,.045,.004],[a,0,-Math.PI/2]));return l});
  G.visible=false;scene.add(G);
  // perie po zásahu
  const FEA={m:null,P:[]},fq=new THREE.Quaternion(),fe=new THREE.Euler(),fs=new THREE.Vector3(),fp=new THREE.Vector3(),fm=new THREE.Matrix4();
  const featherTex=cv(32,64,(g,w,h)=>{g.fillStyle="#fff";g.beginPath();g.moveTo(w/2,2);g.quadraticCurveTo(w-2,h*.35,w/2+2,h-4);g.lineTo(w/2-2,h-4);g.quadraticCurveTo(2,h*.35,w/2,2);g.fill();
    g.strokeStyle="rgba(0,0,0,.35)";g.lineWidth=1.5;g.beginPath();g.moveTo(w/2,4);g.lineTo(w/2,h-2);g.stroke();for(let y=10;y<h-8;y+=9){g.fillStyle="rgba(0,0,0,.25)";g.fillRect(4,y,w-8,2)}});
  const FCOL=[0xb8601e,0xc87a30,0x8a3a20,0xb09070,0xd8c8a8,0x3a2418,0x1c4a3a,0xa04a24].map(c=>new THREE.Color(c));
  function feathers(x,y,z){if(!FEA.m){FEA.m=new THREE.InstancedMesh(new THREE.PlaneGeometry(.07,.14),new THREE.MeshLambertMaterial({map:featherTex,alphaTest:.4,side:THREE.DoubleSide}),46);FEA.m.frustumCulled=false;scene.add(FEA.m)}
    FEA.P=[];for(let i=0;i<46;i++){const a=rn()*6.28,v=.6+rn()*1.8;FEA.P.push({x,y,z:z+rn()*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:1.2+rn()*2.2,ph:rn()*6,sp:1.5+rn()*2.5,t:0,s:.6+rn()*.9});FEA.m.setColorAt(i,FCOL[i%FCOL.length])}
    FEA.m.instanceColor.needsUpdate=true;FEA.m.count=46;FEA.m.visible=true}
  function featherTick(dt){if(!FEA.P.length)return;let alive=0;
    FEA.P.forEach((f,i)=>{f.t+=dt;const gz=hL(f.x,f.y)+.01;if(f.z>gz){f.vx*=Math.exp(-2.2*dt);f.vy*=Math.exp(-2.2*dt);f.vz=Math.max(f.vz-6*dt,-.45-.25*Math.sin(f.t*f.sp+f.ph));
        f.x+=(f.vx+Math.sin(f.t*f.sp+f.ph)*.35)*dt;f.y+=(f.vy+Math.cos(f.t*f.sp*.8+f.ph)*.3)*dt;f.z=Math.max(gz,f.z+f.vz*dt)}
      const k=Math.max(0,Math.min(1,(9-f.t)/2));if(k>0)alive++;
      fe.set(Math.sin(f.t*3+f.ph)*1.1,f.ph+f.t*.9,f.z>gz?Math.cos(f.t*2.4+f.ph)*.9:Math.PI/2);fq.setFromEuler(fe);fs.setScalar(f.s*k+1e-4);fp.set(f.x,f.z,-f.y);fm.compose(fp,fq,fs);FEA.m.setMatrixAt(i,fm)});
    FEA.m.instanceMatrix.needsUpdate=true;if(!alive){FEA.P=[];FEA.m.visible=false}}

  const inPoly=(x,y)=>{let s=false;for(let i=0,j=ZONE.length-1;i<ZONE.length;j=i++){const[a,b]=ZONE[i],[c,d]=ZONE[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)s=!s}return s};
  const edge=(x,y)=>{let best=null,bd=1e9;for(let i=0,j=ZONE.length-1;i<ZONE.length;j=i++){const[a,b]=ZONE[j],[c,d]=ZONE[i],vx=c-a,vy=d-b,l=vx*vx+vy*vy,t=Math.max(0,Math.min(1,((x-a)*vx+(y-b)*vy)/l)),px=a+vx*t,py=b+vy*t,dd=Math.hypot(x-px,y-py);if(dd<bd){bd=dd;best=[px,py]}}return best};
  const zdist=(x,y)=>{if(inPoly(x,y))return 0;const e=edge(x,y);return Math.hypot(x-e[0],y-e[1])};
  // stav: 0 schovaný, 4 letí preč
  const ST={s:0,t:0,p:[0,0],dir:0,dur:0,arm:true,carArm:true,trig:-1,last:null,near:null,next:test?3:1e9};
  const AWAY=Math.atan2(zc[1]-OUT[1],zc[0]-OUT[0]);   // od greenu cez kríky von z ihriska
  function start(from){if(gone())return;setGone();const e=edge(...from);ST.a=[e[0],e[1]];ST.z0=hL(e[0],e[1]);ST.dir=AWAY+(rn()-.5)*.5;ST.dist=70+rn()*30;ST.s=4;ST.t=0;ST.dur=5+rn()*1.5;ST.trig=-1;
    wFold.forEach(m=>m.visible=false);wFly.forEach(g=>g.visible=true);G.visible=true}
  function hit(){setGone();const p=G.position;feathers(ST.p[0],ST.p[1],p.y+.25);G.visible=false;ST.s=0;ST.t=0;ST.next=test?6:1e9;if(msg)msg("Zásah! Bažant zmizol v oblaku peria 🪶")}
  const _bp=new THREE.Vector3();
  // ball: THREE.Vector3 loptičky (alebo null), key: objekt jamky (raz za jamku „vzlietne sám“), cart: [x,y,rýchlosť m/s] vozíka (alebo null)
  function tick(dt,now,ball,key,cart){featherTick(dt);const cp=camera.position;if(Math.hypot(cp.x-zc[0],-cp.z-zc[1])>220){if(ST.s){ST.s=0;G.visible=false}return}
    if(ball){const bx=ball.x,by=-ball.z,low=ball.y-hL(bx,by)<2.5,mv=ST.last?Math.hypot(bx-ST.last[0],by-ST.last[1],ball.y-ST.last[2]):0;ST.last=[bx,by,ball.y];
      const ed=zdist(bx,by);if(ed>2)ST.arm=true;else if(low&&ST.arm&&ST.s===0){ST.arm=false;ST.trig=.5+rn()*.5;ST.from=[bx,by]}
      // v342: keď loptička zastane do 2 m od kríkov (v347, predtým 40 m), raz za jamku s 40 % šancou vzlietne aj sám
      if(!mv&&low&&ST.s===0&&ST.trig<0&&ed<2&&ST.near!==key){ST.near=key;if(test||Math.random()<nearP){ST.trig=1.5+rn()*2;ST.from=zc}}
      if(G.visible&&mv>.004){_bp.set(G.position.x,G.position.y+.25,G.position.z);if(_bp.distanceTo(ball)<.4){hit();return}}}
    // v347 (Martin 11.12.): okruh vyplašenia 2 m (predtým 6 m loptička, 40 m zastavená loptička, 12 m vozík)
    // v345 (Martin): vyplaší ho aj vozík – prejde do 2 m od kríkov rýchlejšie ako krokom
    if(cart){const cd=zdist(cart[0],cart[1]);if(cd>30)ST.carArm=true;else if(cd<2&&Math.abs(cart[2])>1&&ST.carArm&&ST.s===0&&ST.trig<0){ST.carArm=false;ST.trig=.15+rn()*.35;ST.from=[cart[0],cart[1]]}}
    if(ST.trig>=0){ST.trig-=dt;if(ST.trig<0)start(ST.from)}
    ST.t+=dt;
    if(ST.s===0){if(test&&ST.t>ST.next){start(zc);ST.next=12+rn()*10}return}
    const k=Math.min(1,ST.t/ST.dur),d=ST.dist*(k*k*.35+k*.65),h=Math.min(1,ST.t/1.2),z=ST.z0+.2+14*(1-Math.pow(1-h,2))*(.6+.4*k)+k*6;
    const x=ST.a[0]+Math.cos(ST.dir)*d,y=ST.a[1]+Math.sin(ST.dir)*d;ST.p=[x,y];G.position.copy(W(x,y,z));G.rotation.y=ST.dir;
    const f=now/1000*(ST.t<1.2?22:k>.55?0:14),fl=k>.55?.25:Math.sin(f)*1.1;wFly[0].rotation.x=-fl;wFly[1].rotation.x=fl;   // trepotanie, potom plachtí
    legs[0].rotation.z=legs[1].rotation.z=1.3;body.rotation.z=ST.t<1.2?.45:.08;neck.rotation.z=-.15;tail.rotation.z=.05;
    if(k>=1){ST.s=0;ST.t=0;G.visible=false}}
  return {tick,start,hit,G,ST,ZONE,feathers,zdist}}
