// v360: objekty areálu z DATA.objects (kôlne/chatky, patio so stolmi, tribúna, slnečník) a lem jazier (kamene, trstina).
// Spoločné pre hru jamky (3d/index.html) a prehľad/vozík (3d/ihrisko.html), aby v prehľade nič nechýbalo a vyzeralo rovnako.
// loc([e,n]) → miestne [x,y]; W(x,y,h) → THREE.Vector3; hL(x,y) = výška terénu; inside(x,y) = či bod patrí do scény.
// v456 (Martin 19.12., fotky): občerstvenie „Halfway“ pri green 9 / odpaliskách 10 = zrubová chatka s hnedou plechovou škridlou, terasa z dlažby (rybia kosť),
// 2 okrúhle sklenené stolíky, 2 stohy čiernych stoličiek, zložený béžový slnečník pri žalúzii. {t:"halfway",p,a(° os od východu, ku dverám),fa(° smer čela s terasou),L,W,h,rh,patio:[u0,u1,hĺbka]}
// Čelo (od dverí): dvojkrídlové dvere so sklom, menu nad výdajným okienkom, menu nad mriežkou, veľké okno, hnedá rolovacia žalúzia; zadná stena a štíty hladké so zrubovými stĺpikmi.
const HWT={};
function hwCanvas(w,h,f){const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);return c}
function hwTex(THREE,k){if(HWT[k])return HWT[k];let rs=7;const rr=()=>(rs=(rs*16807)%2147483647)/2147483647;let c;
  if(k==="log")c=hwCanvas(256,256,(x,w,h)=>{const n=7,bh=h/n;for(let i=0;i<n;i++){const v=.9+rr()*.2;x.fillStyle=`rgb(${248*v|0},${204*v|0},${128*v|0})`;x.fillRect(0,i*bh,w,bh);
      for(let j=0;j<14;j++){x.strokeStyle=`rgba(120,85,40,${.08+rr()*.12})`;x.beginPath();const y=i*bh+rr()*bh;x.moveTo(0,y);x.bezierCurveTo(w*.3,y+rr()*4-2,w*.6,y+rr()*4-2,w,y);x.stroke()}
      if(rr()<.5){x.fillStyle="rgba(110,70,30,.35)";x.beginPath();x.ellipse(rr()*w,i*bh+bh/2,3,2,0,0,7);x.fill()}
      x.fillStyle="rgba(70,50,25,.55)";x.fillRect(0,i*bh,w,2);x.fillStyle="rgba(255,240,200,.25)";x.fillRect(0,i*bh+2,w,2)}});
  else if(k==="roof")c=hwCanvas(128,128,(x,w,h)=>{x.fillStyle="#4a3933";x.fillRect(0,0,w,h);const rows=3,cols=6;
      for(let r=0;r<rows;r++){const y=r*h/rows;const g=x.createLinearGradient(0,y,0,y+h/rows);g.addColorStop(0,"#5b4740");g.addColorStop(.8,"#46352f");g.addColorStop(1,"#2a1f1b");x.fillStyle=g;x.fillRect(0,y,w,h/rows);
        for(let c2=0;c2<cols;c2++){const cx=c2*w/cols;const gg=x.createLinearGradient(cx,0,cx+w/cols,0);gg.addColorStop(0,"rgba(0,0,0,.25)");gg.addColorStop(.5,"rgba(255,255,255,.08)");gg.addColorStop(1,"rgba(0,0,0,.2)");x.fillStyle=gg;x.fillRect(cx,y,w/cols,h/rows)}}});
  else if(k==="pave")c=hwCanvas(256,256,(x,w,h)=>{x.fillStyle="#8a8781";x.fillRect(0,0,w,h);const b=32;   // 256 px = 0,8 m, tehlička 20×10 cm, rybia kosť (mriežka (b,b),(2b,−2b) – periodická po 8b)
      const br=(X,Y,W2,H2)=>{const v=.86+rr()*.18;x.fillStyle=`rgb(${200*v|0},${197*v|0},${190*v|0})`;x.fillRect(X+1.5,Y+1.5,W2-3,H2-3)};
      for(let i=-6;i<=6;i++)for(let k2=-14;k2<=14;k2++){const X=i*2*b+k2*b,Y=-i*2*b+k2*b;if(X<-3*b||X>w+b||Y<-3*b||Y>h+b)continue;br(X,Y,2*b,b);br(X,Y+b,b,2*b)}
      for(let k2=0;k2<40;k2++){x.fillStyle=`rgba(90,110,60,${.15+rr()*.25})`;x.fillRect(rr()*w,rr()*h,2+rr()*6,1+rr()*2)}});
  else if(k==="menu")c=hwCanvas(96,160,(x,w,h)=>{x.fillStyle="#f7f5ef";x.fillRect(0,0,w,h);x.fillStyle="#555";x.font="bold 11px sans-serif";x.textAlign="center";x.fillText("APEX",w/2,18);x.fillText("GOLF.",w/2,30);
      x.fillStyle="#b2524a";x.font="bold 8px sans-serif";x.fillText("HALFWAY",w/2,44);x.fillStyle="#888";for(let y=56;y<h-30;y+=7)x.fillRect(w*.25+rr()*8,y,w*.5-rr()*16,2);x.strokeStyle="#bbb";x.strokeRect(w*.2,h-26,22,18);x.strokeRect(w*.55,h-24,18,16)});
  else if(k==="shutter")c=hwCanvas(32,128,(x,w,h)=>{for(let y=0;y<h;y+=4){x.fillStyle="#a8632e";x.fillRect(0,y,w,4);x.fillStyle="#7a4520";x.fillRect(0,y+3,w,1);x.fillStyle="#c27a3e";x.fillRect(0,y,w,1)}});
  else if(k==="vent")c=hwCanvas(32,64,(x,w,h)=>{x.fillStyle="#d7d9da";x.fillRect(0,0,w,h);for(let y=2;y<h;y+=4){x.fillStyle="#9ea2a5";x.fillRect(1,y,w-2,1)}});
  // v484: pivnica a plechová kôlňa v parku pri akadémii (Martinove fotky 21.12.)
  else if(k==="plaster")c=hwCanvas(128,128,(x,w,h)=>{x.fillStyle="#eeece6";x.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=200+rr()*55|0;x.fillStyle=`rgba(${v},${v-2},${v-8},.5)`;x.fillRect(rr()*w,rr()*h,1+rr()*2,1+rr()*2)}
      for(let i=0;i<6;i++){x.fillStyle=`rgba(150,140,120,${.06+rr()*.08})`;x.beginPath();x.ellipse(rr()*w,h-rr()*30,10+rr()*20,4+rr()*10,0,0,7);x.fill()}});
  else if(k==="stone")c=hwCanvas(128,128,(x,w,h)=>{x.fillStyle="#6f685c";x.fillRect(0,0,w,h);for(let y=0;y<h;){const rh2=6+rr()*9;for(let X=-rr()*20;X<w;){const sw=14+rr()*26,v=.75+rr()*.35;
        x.fillStyle=`rgb(${190*v|0},${178*v|0},${158*v|0})`;x.fillRect(X+1,y+1,sw-2,rh2-2);X+=sw}y+=rh2}});
  else if(k==="mound")c=hwCanvas(256,256,(x,w,h)=>{x.fillStyle="#7a5c3e";x.fillRect(0,0,w,h);   // v541: hlina – hrudky a tiene, len málo lístia a trávy; periodická (opakuje sa bez švu)
      const at=(X,Y,f)=>{for(const a of[-w,0,w])for(const b2 of[-h,0,h]){x.save();x.translate(X+a,Y+b2);f();x.restore()}};
      for(let i=0;i<60;i++){const R2=14+rr()*30,X=rr()*w,Y=rr()*h,c2=rr()<.5?"70,48,30":"150,118,84",g=x.createRadialGradient(0,0,0,0,0,R2);g.addColorStop(0,`rgba(${c2},.28)`);g.addColorStop(1,`rgba(${c2},0)`);at(X,Y,()=>{x.fillStyle=g;x.fillRect(-R2,-R2,2*R2,2*R2)})}
      for(let i=0;i<3200;i++){const v=.6+rr()*.75,q=.6+rr()*1.9;x.fillStyle=`rgba(${122*v|0},${92*v|0},${62*v|0},.75)`;x.beginPath();x.ellipse(rr()*w,rr()*h,q,q*.7,rr()*3,0,7);x.fill()}
      for(let i=0;i<150;i++){x.fillStyle=rr()<.6?"rgba(150,105,55,.6)":"rgba(95,108,58,.6)";x.save();x.translate(rr()*w,rr()*h);x.rotate(rr()*6.3);x.fillRect(-2,-.7,3+rr()*3,1.4);x.restore()}});
  else if(k==="rust")c=hwCanvas(256,128,(x,w,h)=>{x.fillStyle="#8a4f26";x.fillRect(0,0,w,h);for(let i=0;i<1400;i++){const v=rr();x.fillStyle=v<.5?`rgba(${150+rr()*40|0},${80+rr()*30|0},${35},.35)`:`rgba(${80+rr()*30|0},${45+rr()*15|0},${25},.35)`;x.fillRect(rr()*w,rr()*h,1+rr()*5,1+rr()*3)}
      for(let X=0;X<w;X+=w/4){x.fillStyle="rgba(50,25,10,.55)";x.fillRect(X,0,2,h);x.fillStyle="rgba(190,120,60,.25)";x.fillRect(X+2,0,1,h)}
      for(let i=0;i<10;i++){x.fillStyle=`rgba(60,30,12,${.1+rr()*.15})`;x.fillRect(rr()*w,0,1+rr()*3,h*(.3+rr()*.7))}});
  else if(k==="corr")c=hwCanvas(64,64,(x,w,h)=>{const n=4;for(let i=0;i<n;i++){const X=i*w/n,g=x.createLinearGradient(X,0,X+w/n,0);g.addColorStop(0,"#8c9296");g.addColorStop(.35,"#b6bcbf");g.addColorStop(.6,"#9aa0a4");g.addColorStop(1,"#6d7276");x.fillStyle=g;x.fillRect(X,0,w/n,h)}
      for(let i=0;i<40;i++){x.fillStyle=`rgba(70,72,74,${rr()*.12})`;x.fillRect(rr()*w,rr()*h,2+rr()*6,1+rr()*4)}});
  else if(k==="ibc")c=hwCanvas(64,64,(x,w,h)=>{x.fillStyle="#e6e3d8";x.fillRect(0,0,w,h);x.fillStyle="rgba(190,185,170,.5)";x.fillRect(0,h*.6,w,h*.4);x.fillStyle="#8d9092";for(let i=0;i<=4;i++){x.fillRect(i*w/4-1,0,2,h);x.fillRect(0,i*h/4-1,w,2)}});
  else if(k==="wood")c=hwCanvas(32,128,(x,w,h)=>{x.fillStyle="#8a6a48";x.fillRect(0,0,w,h);for(let i=0;i<30;i++){x.fillStyle=`rgba(${60+rr()*40|0},${40+rr()*20|0},20,.4)`;x.fillRect(rr()*w,rr()*h,1,4+rr()*30)}});
  const t=new THREE.CanvasTexture(c);if(THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return HWT[k]=t}
// UV v metroch podľa polohy (textúra sa opakuje rovnako na každej stene bez ohľadu na rozmer)
function hwUV(THREE,g,s,rot){g.computeVertexNormals&&!g.attributes.normal&&g.computeVertexNormals();const P=g.attributes.position,N=g.attributes.normal,uv=new Float32Array(P.count*2);
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),ax=Math.abs(N.getX(i)),ay=Math.abs(N.getY(i)),az=Math.abs(N.getZ(i));let u,v;
    if(ay>ax&&ay>az){u=x;v=z;if(rot)[u,v]=[v,u]}else if(ax>=az){u=z;v=y}else{u=x;v=y}uv[i*2]=u/s;uv[i*2+1]=v/s}
  g.setAttribute("uv",new THREE.BufferAttribute(uv,2));return g}
// v540: rozbíjanie vozíkom (lib/breakall.js) – spoločný predmet pre siete L v skupine g (rozmer = ich spoločný kváder v súradniciach g)
export function brkTag(THREE,g,L,n,k,v,o){const B=new THREE.Box3(),q=new THREE.Box3(),M=new THREE.Matrix4();
  for(const m of L){m.updateMatrix();M.copy(m.matrix);for(let p=m.parent;p&&p!==g;p=p.parent){p.updateMatrix();M.premultiply(p.matrix)}m.geometry.boundingBox||m.geometry.computeBoundingBox();B.union(q.copy(m.geometry.boundingBox).applyMatrix4(M))}
  const S=Object.assign({n,o:g,b:[B.min.x,B.max.x,B.min.y,B.max.y,B.min.z,B.max.z],k,v},o);for(const m of L)m.userData.brk=S;return S}
const brkHid=THREE=>new THREE.MeshBasicMaterial({visible:false});
const openAt=(THREE,g,x,y,z,ry,o)=>{const f=new THREE.Object3D();f.position.set(x,y,z);f.rotation.y=ry;g.add(f);(g.userData.openings=g.userData.openings||[]).push(Object.assign({f,y:0},o))};
export function buildHalfway(THREE,O,{loc,W,hL}){
  const[x,y]=loc(O.p),A=O.a*Math.PI/180,F=(O.fa??O.a+90)*Math.PI/180,[ax,ay]=loc([O.p[0]+Math.cos(A),O.p[1]+Math.sin(A)]),[fx,fy]=loc([O.p[0]+Math.cos(F),O.p[1]+Math.sin(F)]);
  const R=Math.atan2(ay-y,ax-x),fs=Math.sign((fx-x)*Math.sin(R)-(fy-y)*Math.cos(R))||1;   // lokálne +z = os otočená v smere hod. ručičiek; fs = znamienko čela
  const L=O.L||6.8,Wd=O.W||4,H=O.h||2.25,rh=O.rh||1.15,pt=O.patio||[-3.3,4.6,4.4];
  const loc2=(u,v)=>[x+Math.cos(R)*u+Math.sin(R)*fs*v,y+Math.sin(R)*u-Math.cos(R)*fs*v];   // u pozdĺž osi, v smerom k terase → miestne [x,y]
  let z0=1e9;for(const[u,v]of[[-L/2,-Wd/2],[L/2,-Wd/2],[-L/2,Wd/2],[L/2,Wd/2],[pt[0],pt[2]],[pt[1],pt[2]]]){z0=Math.min(z0,hL(...loc2(u,v)))}
  const g=new THREE.Group(),L3=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
  const mLog=L3(0xffffff,{map:hwTex(THREE,"log")}),mRoof=L3(0xffffff,{map:hwTex(THREE,"roof"),side:THREE.DoubleSide}),mPave=L3(0xffffff,{map:hwTex(THREE,"pave"),side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
    mTrim=L3(0xb08a55),mDark=L3(0x2f2723),mGlass=L3(0x1d2226),mGlW=L3(0x1d2226),mSteel=L3(0x9a9da0),mBlack=L3(0x1b1b1c),mUmb=L3(0xd8c69a,{flatShading:true}),mBase=L3(0xe4e2dc),
    mMenu=L3(0xffffff,{map:hwTex(THREE,"menu")}),mShut=L3(0xffffff,{map:hwTex(THREE,"shutter")}),mVent=L3(0xffffff,{map:hwTex(THREE,"vent")});
  const put=(geo,m,u,yy,v,cs)=>{const o=new THREE.Mesh(geo,m);o.position.set(u,yy,fs*v);o.castShadow=cs!==false;o.receiveShadow=true;g.add(o);return o};
  const box=(w,h,d,m,u,yy,v,cs,uvS)=>{const b=new THREE.BoxGeometry(w,h,d);if(uvS)hwUV(THREE,b,uvS);return put(b,m,u,yy,v,cs)};
  mGlW.userData.glass=1;   // v548: okná a sklo dverí rozbije aj loptička (lib/breakall.js)
  const base=hL(x,y)-z0;   // podlaha chatky ~ 15 cm nad terénom v strede
  const fl=Math.max(.12,base+.12);
  // zrubové steny (od z0 – na svahu podmurovka zakrytá spodnými trámami)
  box(L,H+fl,Wd,mLog,0,(H+fl)/2,0,true,1);
  // vyčnievajúce konce trámov v rohoch a zrubové stĺpiky (priečky) na stenách
  for(const su of[-1,1])for(const sv of[-1,1]){box(.34,H+fl-.05,.34,mLog,su*(L/2-.02),(H+fl)/2,sv*(Wd/2-.02),true,1)}
  for(const u of[-1.05,1.65])box(.16,H+fl-.2,.16,mLog,u,(H+fl)/2-.1,Wd/2+.05,false,1);    // čelo (medzi dverami/menu, menu/okno)
  for(const u of[-1.2,1.3])box(.16,H+fl-.2,.16,mLog,u,(H+fl)/2-.1,-Wd/2-.05,false,1);     // zadná stena
  for(const su of[-1,1])box(.16,H+fl-.2,.16,mLog,su*(L/2+.05),(H+fl)/2-.1,0,false,1);     // štíty (stredný stĺpik)
  // štíty (trojuholník zrubu) a strecha s presahom
  {const sh=new THREE.Shape([new THREE.Vector2(-Wd/2,0),new THREE.Vector2(Wd/2,0),new THREE.Vector2(0,rh)]);const gg=new THREE.ExtrudeGeometry(sh,{depth:L,bevelEnabled:false});gg.translate(0,0,-L/2);gg.rotateY(Math.PI/2);hwUV(THREE,gg,1);put(gg,mLog,0,H+fl,0)}
  const ov=.35,oe=.45,he=Wd/2+oe,dy=rh*he/(Wd/2),sl=Math.hypot(he,dy),ang=Math.atan2(rh,Wd/2);
  for(const s of[-1,1]){const p=new THREE.BoxGeometry(L+2*ov,.05,sl);hwUV(THREE,p,1);const m=new THREE.Mesh(p,mRoof);m.castShadow=true;m.receiveShadow=true;
    m.position.set(0,H+fl+rh-dy/2+.03,s*he/2);m.rotation.x=s*ang;g.add(m)}
  box(L+2*ov,.08,.12,mDark,0,H+fl+rh+.03,0);                                   // hrebeň
  for(const s of[-1,1]){const zz=he-.05,yy=H+fl+rh-dy+.03;const gu=new THREE.CylinderGeometry(.06,.06,L+2*ov,8);gu.rotateZ(Math.PI/2);put(gu,mDark,0,yy-.04,s*zz)}   // žľaby
  for(const[su,sv]of[[-1,1],[1,1],[-1,-1],[1,-1]]){const zz=Wd/2+.1,yy=H+fl-.4;box(.08,yy,.08,mDark,su*(L/2-.25),yy/2,sv*zz,false)}   // zvody
  {const an=new THREE.CylinderGeometry(.012,.012,1.4,4);put(an,mSteel,.6,H+fl+rh+.7,0,false)}   // anténa (bleskozvod)
  // čelo s terasou: dvere (dvojkrídlové, horná časť sklo s priečkami), menu + výdajné okienko, menu + mriežka, okno, žalúzia
  const F0=Wd/2+.02;
  {const du=2.55,dw=1.3;box(dw+.12,2.08,.05,mTrim,du,fl+1.04,F0);box(dw-.04,.9,.03,mGlW,du,fl+1.45,F0+.03,false);
   for(const k of[-1,0,1])box(.05,.9,.04,mTrim,du+k*dw/4,fl+1.45,F0+.045,false);for(const k of[0,1])box(dw-.04,.04,.04,mTrim,du,fl+1.15+k*.3,F0+.045,false);
   box(.03,2.0,.04,mDark,du+.02,fl+1.0,F0+.05,false);box(.12,.025,.05,mBlack,du+.12,fl+1.0,F0+.07,false)}
  box(.62,.86,.02,mMenu,1.0,fl+1.55,F0+.03,false);box(.62,.5,.02,mGlW,1.0,fl+.85,F0+.03,false);box(.7,1.5,.03,mTrim,1.0,fl+1.27,F0+.01,false);
  box(.62,.9,.02,mMenu,-.3,fl+1.55,F0+.03,false);box(.62,.9,.02,mVent,-.3,fl+.6,F0+.03,false);box(.7,1.92,.03,mTrim,-.3,fl+1.07,F0+.01,false);
  box(.95,1.1,.03,mGlW,-1.85,fl+1.45,F0+.03,false);box(1.05,1.2,.03,mTrim,-1.85,fl+1.45,F0+.01,false);
  box(.95,2.05,.04,mShut,-2.85,fl+1.02,F0+.02,false);box(1.0,.22,.2,mLog,-2.85,fl+2.1,F0+.1,false);
  // terasa – dlažba (rybia kosť) pred čelom, presahuje za dverný koniec
  const PC=[[pt[0],Wd/2],[pt[1],Wd/2],[pt[0],Wd/2+pt[2]],[pt[1],Wd/2+pt[2]],[(pt[0]+pt[1])/2,Wd/2+pt[2]/2]].map(q=>hL(...loc2(...q))-z0),tz=PC.reduce((a,b)=>a+b)/PC.length+.06;   // výška dlažby nad z0
  {const nu=Math.ceil((pt[1]-pt[0])/.5),nv=Math.ceil(pt[2]/.5),P=[],UV=[],I=[];   // dlažba kopíruje terén (sieť 0,5 m, 4 cm nad zemou) – tenká, nie je prekážka (bldAdd)
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=pt[0]+(pt[1]-pt[0])*i/nu,v=Wd/2-.05+(pt[2]+.05)*j/nv;P.push(u,hL(...loc2(u,v))-z0+.06,fs*v);UV.push(u/.8,v/.8)}
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;fs>0?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}
   const pg=new THREE.BufferGeometry();pg.setAttribute("position",new THREE.Float32BufferAttribute(P,3));pg.setAttribute("uv",new THREE.Float32BufferAttribute(UV,2));pg.setIndex(I);pg.computeVertexNormals();
   const pm=new THREE.Mesh(pg,mPave);pm.receiveShadow=true;pm.renderOrder=1;pm.userData.noColl=1;g.add(pm)}   /* v472: dlažba kopíruje terén – vozík po nej len prejde (jej kváder na svahu ho zasekával) */
  // stolíky: okrúhla sklenená doska, čierny ratanový podstavec, 4 nohy
  for(const tu of[1.0,-.25]){const v=Wd/2+.75,i0=g.children.length;put(new THREE.CylinderGeometry(.5,.5,.025,20),mGlass,tu,tz+.74,v);put(new THREE.CylinderGeometry(.22,.26,.28,12),mBlack,tu,tz+.2,v);
    for(let k=0;k<4;k++){const a=k*Math.PI/2+.4;box(.035,.74,.035,mBlack,tu+Math.cos(a)*.36,tz+.37,v+Math.sin(a)*.36,false)}
    brkTag(THREE,g,g.children.slice(i0),"stolík","metal",[1.2,3],{snd:"wood"})}
  // stohy čiernych stoličiek (6 a 5 kusov) pri okne
  // v466 (Martin): stoh = samostatná skupina userData.chair → vozík aj loptička ho prevrátia / rozbijú (lib/chairbreak.js); g.userData.chairs
  const chairs=[],chPM=new THREE.MeshBasicMaterial({visible:false});
  for(const[cu,n]of[[-1.45,6],[-2.15,5]]){const v=Wd/2+.45,sg=new THREE.Group();sg.position.set(cu,tz,fs*v);sg.userData.chair=true;g.add(sg);chairs.push(sg);
    const sb=(w,h,d,u,yy,vv,cs)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mBlack);o.position.set(u-cu,yy-tz,fs*(vv-v));o.castShadow=!!cs;o.receiveShadow=true;sg.add(o);return o};
    for(let i=0;i<n;i++){const yy=tz+.45+i*.07;sb(.5,.03,.48,cu,yy,v+i*.01,i===n-1);sb(.5,.5,.03,cu,yy+.27,v-.24-i*.01,i===n-1)}
    for(const su of[-1,1])for(const sv of[-1,1])sb(.025,.45,.025,cu+su*.23,tz+.22,v+sv*.22);for(const su of[-1,1])sb(.03,.05+n*.07,.45,cu+su*.25,tz+.66+n*.035,v);
    const ph=.75+n*.07,px=new THREE.Mesh(new THREE.BoxGeometry(.56,ph,.56),chPM);px.position.y=ph/2;px.userData.chairProxy=true;px.userData.noMerge=true;sg.add(px)}
  g.userData.chairs=chairs;
  // slnečník (zložený) na betónovom podstavci pred žalúziou
  {const uu=-2.5,v=Wd/2+1.0,i0=g.children.length;put(new THREE.CylinderGeometry(.4,.45,.14,16),mBase,uu,tz+.07,v);put(new THREE.CylinderGeometry(.03,.03,3.0,8),mSteel,uu,tz+1.5,v);
   const c=new THREE.CylinderGeometry(.1,.26,1.9,10,1);put(c,mUmb,uu,tz+2.0,v);put(new THREE.ConeGeometry(.1,.25,10),mUmb,uu,tz+3.05,v);put(new THREE.CylinderGeometry(.06,.06,.06,10),mDark,uu,tz+3.2,v);brkTag(THREE,g,g.children.slice(i0),"slnečník","metal",[1.5,1e9],{snd:"pole"});for(const m of g.children.slice(i0))m.userData.pad=.28}
  // v540: dvere, výdajné okienko, mriežka, okno a žalúzia sa dajú vozíkom vybiť
  for(const[u,w,y,h,n,k,gl]of[[2.55,1.46,0,2.1,"dvere","wood",1],[1,.74,.5,1.54,"okienko","glass"],[-.3,.74,.08,1.98,"mriežku","wood"],[-1.85,1.1,.82,1.26,"okno","glass"],[-2.85,1,-.03,2.1,"žalúziu","wood"]])openAt(THREE,g,u,fl,fs*Wd/2,fs>0?0:Math.PI,{n,k,glass:gl,w,h,y,d:[-.03,.16],hole:{w:w-.1,h:h-.06,y:y+.03,z:.02}});
  g.rotation.y=R;g.position.copy(W(x,y,z0-.02));g.userData.halfway=1;return g}
// v484 (Martin 21.12., fotky IMG_1498/1499 + snímka prehľadu): v parku medzi Kaštieľom a akadémiou (za tujami pri odpalisku 3)
// 1) pivnica: biely omietnutý vstupný portál s dreveným rámom, tmavý otvor so schodmi dole, plechová strieška; za ním zemný násyp (tráva + lístie),
//    vpravo od portálu vytŕča kamenná klenba s malým otvorom. {t:"cellar",p:[x,y] stred násypu,a:° smer čela (portálu) od východu,L,W,H násypu}
// 2) plechová kôlňa: hrdzavé oceľové steny, sivá vlnitá sedlová strecha, pred ňou haraburdie (tabule, vozík za auto, 2 IBC nádrže, kruh trampolíny).
//    {t:"steelshed",p,a:° os hrebeňa od východu,L,W,h,rh} – čelo s haraburdím je na strane +Z (a−90°)
function tm(THREE,k,c){return new THREE.MeshLambertMaterial({map:hwTex(THREE,k),color:c||0xffffff})}
function pose(THREE,O,{loc,W,hL}){const[x,y]=loc(O.p),ar=O.a*Math.PI/180,[x2,y2]=loc([O.p[0]+Math.cos(ar),O.p[1]+Math.sin(ar)]),R=Math.atan2(y2-y,x2-x),c=Math.cos(R),s=Math.sin(R);
  // miestne (X dopredu po osi a, Z doprava) → mapa; výška terénu relatívne k stredu
  const z0=hL(x,y),M=(X,Z)=>[x+X*c+Z*s,y+X*s-Z*c],hr=(X,Z)=>hL(...M(X,Z))-z0;return{x,y,z0,R,M,hr}}
export function buildCellar(THREE,O,io){const{x,y,z0,R,hr}=pose(THREE,O,io),g=new THREE.Group(),L=O.L||8.5,Wd=O.W||10.6,H=O.H||1.6;
  const a=L/2,b=Wd/2,pw=1.75,ph=2.05,pd=1.25,px=a-.55;   // portál: šírka, výška, hĺbka; predná stena na X = px+pd/2
  // v541 (Martin 23.12.: „nech je to skôr ako zem a umožni na to výjsť s vozíkom“): násyp = plynulý kopček (kosínusový profil, sklon do ~0,5 – predtým elipsoid
  // s takmer zvislým okrajom); mh(X,Z) = výška nad terénom, tá istá funkcia pre vzhľad aj podlahu vozíka (userData.floors)
  const cX=O.cx??.8,rF=O.rf||5,rB=O.rb||6.5,fx0=px+pd/2,sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  const mh=(X,Z)=>{const t=Math.hypot((X-cX)/(X>cX?rF:rB),Z/b);if(t>=1)return 0;let h=H*.5*(1+Math.cos(Math.PI*t));
    const k=sm((X-(px-pd/2))/pd)*(1-sm((Math.abs(Z)-pw/2)/1.4));return h*(1-k)};   // pred vchodom je zem odkopaná
  const X0=cX-rB,X1=cX+rF,nu=56,nv=48,pos=[],uv=[],idx=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const X=X0+(X1-X0)*i/nu,Z=-b+2*b*j/nv;let h=mh(X,Z);h-=.01+.3*(1-sm(h/.1));   /* okraj zapustený pod trávu – bez hnedých ostrovčekov */
    if(X>px-pd/2+.05&&X<fx0+.2&&Math.abs(Z)<pw/2-.1)h=-.3;   /* vnútro portálu bez násypu */pos.push(X,hr(X,Z)+h,Z);uv.push(X/3,Z/3)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const A=i*(nv+1)+j,B=A+nv+1;idx.push(A,A+1,B,B,A+1,B+1)}
  const mg=new THREE.BufferGeometry();mg.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));mg.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));mg.setIndex(idx);mg.computeVertexNormals();
  const mound=new THREE.Mesh(mg.toNonIndexed(),tm(THREE,"mound"));mound.receiveShadow=true;mound.castShadow=true;mound.userData.floor=mound.userData.hill=1;g.add(mound);
  {const c=Math.cos(R),s=Math.sin(R),r=Math.max(X1,-X0,b)+.5,B=[x-r,x+r,y-r,y+r],hh=(mx,my)=>{const dx=mx-x,dy=my-y;return mh(dx*c+dy*s,dx*s-dy*c)};
   g.userData.floors=[{b:B,h:(mx,my)=>{const h=hh(mx,my);return h>.02?io.hL(mx,my)+h:null}}];g.userData.hill={b:B,h:hh}}   // hill: v hre je kopček terénom aj pre loptičku (index.html gS)
  const mP=tm(THREE,"plaster"),mWd=tm(THREE,"wood"),mDk=new THREE.MeshBasicMaterial({color:0x14110e}),mSt=tm(THREE,"stone"),mRf=new THREE.MeshLambertMaterial({map:hwTex(THREE,"corr"),color:0x8a7a66});
  const yb=Math.min(hr(px,0),hr(px+pd/2,-pw/2),hr(px+pd/2,pw/2))-.12;   // spodok portálu (svah)
  const bx=(m,w,h,d,X,Y,Z,s=.5)=>{const ge=hwUV(THREE,new THREE.BoxGeometry(w,h,d),s);const me=new THREE.Mesh(ge,m);me.position.set(X,Y,Z);me.castShadow=me.receiveShadow=true;g.add(me);return me};
  const fx=px+pd/2,ow=.95,oh=1.62,jw=(pw-ow)/2,top=yb+.12+ph;
  // múriky portálu (ľavý/pravý), preklad, zadná časť zarezaná do násypu
  bx(mP,pd,top-yb,jw,px,(top+yb)/2,-(ow/2+jw/2));bx(mP,pd,top-yb,jw,px,(top+yb)/2,ow/2+jw/2);bx(mP,pd,top-(yb+.12+oh),ow,px,(top+yb+.12+oh)/2,0);
  {const bk=bx(mDk,.05,oh+.1,ow,px-pd/2+.05,yb+.12+oh/2,0);bk.castShadow=false;bx(mP,.05,oh+.1,ow,px-pd/2+.02,yb+.12+oh/2,0)}   // tma vzadu (schody idú dole pod násyp); biele vnútorné steny a strop = múriky a preklad
  // tmavý otvor so schodmi dole: čierna šachta + niekoľko schodov
  const sh=bx(mDk,pd-.1,.02,ow-.02,px,yb+.13,0);sh.castShadow=false;sh.userData.noColl=1;
  for(let i=0;i<3;i++){const st=bx(mDk,.28,.06,ow-.04,fx-.2-i*.3,yb+.1-i*.18,0);st.castShadow=false;st.userData.noColl=1}
  // drevený rám dverí (bez krídla, ako na fotke)
  const fr=.09;bx(mWd,.1,oh+.06,fr,fx+.02,yb+.12+oh/2,-(ow/2-fr/2+.04),.4);bx(mWd,.1,oh+.06,fr,fx+.02,yb+.12+oh/2,ow/2-fr/2+.04,.4);bx(mWd,.1,fr,ow+.1,fx+.02,yb+.12+oh+.02,0,.4);
  // plechová strieška (mierne šikmá dopredu), presahuje
  const rf=bx(mRf,pd+.55,.04,pw+.3,px-.05,top+.06,0,.25);rf.rotation.z=-.07;
  // kamenná klenba vpravo (pri pohľade na vstup) – vytŕča z násypu, malý tmavý otvor dole
  const vz=-(pw/2+.95),vx=px-.45,vy=Math.min(hr(vx,vz),hr(vx+.6,vz))-.05;bx(mSt,.7,1.05,1.5,vx,vy+.45,vz,.6);
  const vh=bx(mDk,.02,.22,.45,vx+.36,vy+.2,vz+.15);vh.castShadow=false;vh.userData.noColl=1;
  bx(mP,.3,.35,1.3,vx+.25,vy+.12,vz-.05,.5);   // omietnutý sokel pod kameňmi
  g.rotation.y=R;g.position.copy(io.W(x,y,z0));g.name="cellar";return g}
export function buildSteelShed(THREE,O,io){const{x,y,z0,R,hr}=pose(THREE,O,io),g=new THREE.Group(),L=O.L||6.2,Wd=O.W||3.8,H=O.h||2.15,rh=O.rh||.95;
  const mR=tm(THREE,"rust"),mC=new THREE.MeshLambertMaterial({map:hwTex(THREE,"corr"),side:THREE.DoubleSide}),mI=tm(THREE,"ibc"),mG=new THREE.MeshLambertMaterial({color:0x8e8c86}),mT=new THREE.MeshLambertMaterial({color:0x1d1d1d}),
    mW=new THREE.MeshLambertMaterial({color:0xeeeeea}),mDg=new THREE.MeshLambertMaterial({color:0x4f5152}),mFe=new THREE.MeshLambertMaterial({color:0x8d9092}),mY=new THREE.MeshLambertMaterial({color:0xd9b532}),mBl=new THREE.MeshLambertMaterial({color:0x2f3f9a}),mMr=new THREE.MeshLambertMaterial({color:0x6b2a35});
  let lo=1e9;for(const X of[-L/2,0,L/2])for(const Z of[-Wd/2,Wd/2])lo=Math.min(lo,hr(X,Z));const yb=lo-.1;
  const bx=(m,w,h,d,X,Y,Z,s=1)=>{const ge=hwUV(THREE,new THREE.BoxGeometry(w,h,d),s);const me=new THREE.Mesh(ge,m);me.position.set(X,Y,Z);me.castShadow=me.receiveShadow=true;g.add(me);return me};
  // steny (hrdzavý plech, panely ~1 m)
  bx(mR,L,H-yb,Wd,0,(H+yb)/2,0,4);
  // štíty
  {const p=[],u=[];for(const s of[-1,1]){const X=s*L/2;p.push(X,H,-Wd/2, X,H+rh,0, X,H,Wd/2);u.push(-Wd/8,H/4,0,(H+rh)/4,Wd/8,H/4)}const ge=new THREE.BufferGeometry();ge.setAttribute("position",new THREE.Float32BufferAttribute(p,3));ge.setAttribute("uv",new THREE.Float32BufferAttribute(u,2));ge.computeVertexNormals();
    const me=new THREE.Mesh(ge,new THREE.MeshLambertMaterial({map:hwTex(THREE,"rust"),side:THREE.DoubleSide}));me.castShadow=true;g.add(me)}
  // vlnitá strecha: dve roviny, vlny idú po spáde (kolmo na hrebeň)
  {const ov=.35,sl=Math.hypot(Wd/2+ov,rh*(Wd/2+ov)/(Wd/2)),ang=Math.atan2(rh,Wd/2);for(const s of[-1,1]){const ge=new THREE.PlaneGeometry(L+.5,sl),U=ge.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*(L+.5)/.6,U.getY(i)*sl/1.5);
      const me=new THREE.Mesh(ge,mC);me.rotation.order="YXZ";me.rotation.x=-Math.PI/2+s*ang;me.position.set(0,H+rh/2-rh*ov/(Wd/2)/2,s*(Wd/2+ov)/2);me.castShadow=me.receiveShadow=true;if(s<0){me.rotation.x=-Math.PI/2-ang;me.rotation.y=0}g.add(me)}
    bx(mFe,L+.5,.06,.08,0,H+rh+.02,0)}   // hrebeňový plech
  // haraburdie pred čelom (+Z)
  const fz=Wd/2,gy=X=>hr(X,fz+1)-.02;
  const lean=(m,w,h,X,dz,tilt,ry=0)=>{const b=bx(m,w,h,.035,X,gy(X)+Math.cos(tilt)*h/2,fz+dz+Math.sin(tilt)*h/2);b.rotation.set(tilt,ry,0);return b};
  const J0=g.children.length;lean(mDg,2.0,1.65,-1.9,.12,.12);lean(mW,1.9,.95,-1.0,.35,.2,.05);lean(mW,1.7,.6,-1.3,.5,.25,-.05);lean(new THREE.MeshLambertMaterial({color:0x3f7d5a}),2.1,.5,-.9,.62,.3,.08);lean(mDg,.9,1.1,.6,.25,.15);
  // kruh trampolíny (žltý rám) opretý o stenu
  {const t=new THREE.Mesh(new THREE.TorusGeometry(.75,.035,6,24),mY);t.position.set(.3,gy(.3)+.78,fz+.3);t.rotation.x=-.12;t.castShadow=true;g.add(t)}
  brkTag(THREE,g,g.children.slice(J0),"haraburdie","metal",[1,1.01]);
  // vozík za auto: korba, kolesá, oje
  {const X=-.2,Z=fz+1.25,y0=gy(X),i0=g.children.length;bx(mG,1.55,.38,1.05,X,y0+.62,Z,.5);bx(mT,.5,.25,.6,X-.2,y0+.88,Z-.05,.5);for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.14,14),mT);w.rotation.x=Math.PI/2;w.position.set(X+.1,y0+.24,Z+s*.6);w.castShadow=true;g.add(w)}
    const d=bx(mFe,1.3,.05,.05,X-1.35,y0+.42,Z,.5);d.rotation.z=.12;d.userData.noColl=1;brkTag(THREE,g,g.children.slice(i0),"príves","metal",[3,7],{snd:"heavy",slow:.5,dmg:1})}
  // 2 IBC nádrže (biela nádoba v kovovej mriežke na palete), jedna nakrivo
  {const ibc=(X,Z,ry,tl)=>{const q=new THREE.Group(),y0=gy(X);const t=new THREE.Mesh(hwUV(THREE,new THREE.BoxGeometry(1.0,1.0,1.2),1.15),mI);t.position.y=.62;t.castShadow=t.receiveShadow=true;q.add(t);
      const p=new THREE.Mesh(new THREE.BoxGeometry(1.06,.14,1.24),mFe);p.position.y=.07;p.castShadow=true;q.add(p);q.position.set(X,y0,Z);q.rotation.set(0,ry,tl);g.add(q);brkTag(THREE,q,[t,p],"nádrž","metal",[2.5,1e9],{snd:"heavy",slow:.5,dmg:1})};
    ibc(1.55,fz+1.05,.25,.22);ibc(2.75,fz+1.2,-.05,0)}
  // tabuľa na stĺpiku vľavo, modrá tabuľa ležiaca na zemi
  {const X=-2.65,Z=fz+1.1,a1=bx(mW,.36,1.6,.05,X,gy(X)+.9,Z,.5),a2=bx(mMr,.32,.5,.055,X,gy(X)+1.2,Z,.5);a1.userData.pad=.2;brkTag(THREE,g,[a1,a2],"tabuľu","wood",[1,6]);const b=bx(mBl,1.1,.03,.6,X-.9,gy(X-.9)+.04,Z+.7,.5);b.rotation.y=.35;b.userData.noColl=1}
  g.rotation.y=R;g.position.copy(io.W(x,y,z0));g.name="steelshed";return g}
// v700 (Martin 30.12., „nemám fotku“): omietnutá kôlňa pri jazere (jamky 9/18). Z leteckej snímky je známy len pôdorys a svetlá plechová strecha,
// omietka, dvere (na sever, z juhu sú kríky), okno a mriežky v štítoch sú odhad – pri fotke od Martina treba upraviť. Platí pre hut bez open/wood s L > 4.
export function buildPlasterShed(THREE,O,io){const{x,y,z0,R,hr}=pose(THREE,O,io),g=new THREE.Group(),L=O.L,Wd=O.W,H=O.h||2.4,rh=O.rh||Math.min(1.6,Wd*.3);
  const lit=(k,c,e)=>{const m=tm(THREE,k,c);m.emissive.set(c);m.emissiveMap=m.map;m.emissiveIntensity=e;return m},L3=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));   // steny v tieni trochu svietia vlastnou farbou, inak sú sivé
  const mP=lit("plaster",0xf0dcb0,.2),mS=lit("plaster",0xa39a8c,.12),mC=new THREE.MeshLambertMaterial({map:hwTex(THREE,"corr"),color:0xffffff,emissive:0xffffff,emissiveMap:hwTex(THREE,"corr"),emissiveIntensity:.12,side:THREE.DoubleSide}),
    mD=lit("wood",0xffffff,.15),mF=L3(0x5a4028,{emissive:0x5a4028,emissiveIntensity:.15}),mZ=L3(0xa9afb2),mK=L3(0x23262a),mG=L3(0x6f8fa3,{emissive:0x33454f,emissiveIntensity:.5}),mV=tm(THREE,"vent");mG.userData.glass=1;
  let lo=1e9,hi=-1e9;for(const X of[-L/2,0,L/2])for(const Z of[-Wd/2,0,Wd/2]){const q=hr(X,Z);lo=Math.min(lo,q);hi=Math.max(hi,q)}
  const yb=lo-.2,D=-1,fz=D*Wd/2;   // D = strana dverí (−z = sever)
  const bx=(m,w,h,d,X,Y,Z,s=1,rot)=>{const me=new THREE.Mesh(hwUV(THREE,new THREE.BoxGeometry(w,h,d),s,rot),m);me.position.set(X,Y,Z);me.castShadow=me.receiveShadow=true;g.add(me);return me};
  const dx=-1.1,fl=Math.max(hr(dx-.8,fz),hr(dx+.8,fz))+.06,top=Math.max(H,fl+2.35);   // podlaha pri dverách nad terénom
  bx(mP,L,top-yb,Wd,0,(top+yb)/2,0,2);
  {const pl=Math.min(fl,hi)+.12;for(const s of[-1,1]){bx(mS,L+.08,pl-yb,.04,0,(pl+yb)/2,s*(Wd/2+.02));bx(mS,.04,pl-yb,Wd,s*(L/2+.02),(pl+yb)/2,0)}}
  {const p=[],u=[];for(const s of[-1,1]){const X=s*L/2;for(const[Y,Z]of s>0?[[top,Wd/2],[top,-Wd/2],[top+rh,0]]:[[top,-Wd/2],[top,Wd/2],[top+rh,0]]){p.push(X,Y,Z);u.push(Z/2,Y/2)}}   // štíty
    const ge=new THREE.BufferGeometry();ge.setAttribute("position",new THREE.Float32BufferAttribute(p,3));ge.setAttribute("uv",new THREE.Float32BufferAttribute(u,2));ge.computeVertexNormals();const me=new THREE.Mesh(ge,mP);me.castShadow=me.receiveShadow=true;g.add(me)}
  // strecha: vlnitý plech, hrebeň, štítové a odkvapové dosky, žľaby
  {const ov=.35,Lr=L+.6,k=rh/(Wd/2),hw=Wd/2+ov,sl=Math.hypot(hw,k*hw),an=Math.atan(k);
    for(const s of[-1,1]){const ge=new THREE.PlaneGeometry(Lr,sl),U=ge.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*Lr/.6,U.getY(i)*sl/1.5);
      ge.rotateX(-Math.PI/2+s*an);const me=new THREE.Mesh(ge,mC);me.position.set(0,top+rh-k*hw/2+.05,s*hw/2);me.castShadow=me.receiveShadow=true;g.add(me);
      for(const e of[-1,1]){const b=bx(mF,.05,.16,sl,e*(Lr/2-.03),top+rh-k*hw/2-.04,s*hw/2);b.rotation.x=s*an;b.userData.noColl=1}
      const Y=top-k*ov;bx(mF,Lr-.04,.14,.04,0,Y-.04,s*(hw-.05)).userData.noColl=1;
      const c=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,Lr,8),mZ);c.rotation.z=Math.PI/2;c.position.set(0,Y-.03,s*(hw+.04));c.castShadow=true;c.userData.noColl=1;g.add(c);
      const X=L/2-.12,yg=hr(X,s*Wd/2)+.1,d=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,Y-.1-yg,8),mZ);d.position.set(X,(Y-.1+yg)/2,s*(Wd/2+.1));d.castShadow=true;d.userData.noColl=1;g.add(d);
      const q=bx(mZ,.06,.06,ov,X,Y-.1,s*(Wd/2+ov/2+.04));q.userData.noColl=1}
    bx(mZ,Lr,.05,.2,0,top+rh+.06,0).userData.noColl=1}
  // dvojkrídlové doskové dvere s pántmi
  {const w=1.6,h=2.05,Z=fz+D*.03,y0=fl;for(const s of[-1,1]){bx(mD,w/2-.01,h,.05,dx+s*w/4,y0+h/2,Z,.5);for(const v of[.3,h-.3])bx(mK,.5,.05,.02,dx+s*(w/2-.27),y0+v,Z+D*.035)}
    bx(mK,.03,.16,.05,dx+.08,y0+1.02,Z+D*.05);for(const s of[-1,1])bx(mF,.09,h+.09,.08,dx+s*(w/2+.045),y0+h/2+.045,Z);bx(mF,w+.18,.09,.08,dx,y0+h+.045,Z);
    bx(mS,w+.4,.5,.7,dx,y0-.27,fz+D*.35);   // prah
    openAt(THREE,g,dx,0,fz,Math.PI,{n:"dvere",k:"wood",w:w+.2,h:h+.1,y:y0,d:[-.02,.12],hole:{w:w-.04,h:h-.02,y:y0+.01,z:.02}})}
  // okno vedľa dverí a okno vo východnom štíte
  const win=(X,Z,ry,yc)=>{const q=new THREE.Group(),w=.9,h=.8,b=(m,W2,H2,D2,a,c,z)=>{const me=new THREE.Mesh(new THREE.BoxGeometry(W2,H2,D2),m);me.position.set(a,c,z);me.castShadow=true;q.add(me)};
    b(mG,w,h,.015,0,yc,.02);for(const s of[-1,1]){b(mF,.07,h+.14,.07,s*(w/2+.035),yc,.03);b(mF,w,.07,.07,0,yc+s*(h/2+.035),.03)}b(mF,.045,h,.05,0,yc,.03);b(mF,w,.035,.045,0,yc,.03);b(mS,w+.3,.05,.16,0,yc-h/2-.1,.08);
    q.position.set(X,0,Z);q.rotation.y=ry;g.add(q);openAt(THREE,g,X,0,Z,ry,{n:"okno",k:"glass",w:w+.16,h:h+.16,y:yc-h/2-.08,d:[-.02,.075],hole:{w,h,y:yc-h/2,z:.012}})};
  const yw=Math.min(top-.65,fl+1.55);win(1.6,fz,Math.PI,yw);win(L/2,0,Math.PI/2,yw);
  for(const s of[-1,1])bx(mV,.03,.32,.42,s*(L/2+.015),top+rh*.45,0,.42).userData.noColl=1;   // vetracie mriežky v štítoch
  g.rotation.y=R;g.position.copy(io.W(x,y,z0));g.name="plastershed";return g}
export function buildObjects(THREE,DATA,{loc,W,hL}){const out=[];
// objekty z leteckých záberov (DATA.objects: [{t:"shade",p:[e,n],r}] – slnečník/prístrešok pri odpalisku)
// hut: {t:"hut",p,L,W,a(° os L od východu),h(odkvap),rh(výška hrebeňa nad odkvapom),roof:"light"|"dark"|"red",wall:"wood",open:1 = len stĺpy} – kôlňa/prístrešok (jamka 9), drevená chatka s červenou strechou (jamka 15)
for(const O of (DATA.objects||[])){if(O.t!=="hut")continue;if(!O.open&&O.wall!=="wood"&&O.L>4){out.push(buildPlasterShed(THREE,O,{loc,W,hL}));continue}const[x,y]=loc(O.p),ar=O.a*Math.PI/180,[x2,y2]=loc([O.p[0]+Math.cos(ar),O.p[1]+Math.sin(ar)]),R=Math.atan2(y2-y,x2-x),z=hL(x,y)-.1,L=O.L,Wd=O.W,H=O.h||2.4,rh=O.rh||Math.min(1.6,Wd*.3),g=new THREE.Group();
  const mW=new THREE.MeshLambertMaterial({color:O.open||O.wall==="wood"?0x7a6048:0xe8e2d2}),mR=new THREE.MeshLambertMaterial({color:O.roof==="dark"?0x4b4f55:O.roof==="red"?0xa5432f:0xdfe2e2,side:THREE.DoubleSide,flatShading:true});
  if(O.open){for(const sx of[-1,0,1])for(const sz of[-1,1]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,H,6),mW);c.position.set(sx*(L/2-.3),H/2,sz*(Wd/2-.3));c.castShadow=true;g.add(c)}
    const b=new THREE.Mesh(new THREE.BoxGeometry(L*.6,.45,.4),mW);b.position.set(0,.23,-Wd/4);g.add(b);brkTag(THREE,g,[b],"lavicu","wood",[2,5])}
  else{const b=new THREE.Mesh(new THREE.BoxGeometry(L,H,Wd),mW);b.position.y=H/2;b.castShadow=b.receiveShadow=true;g.add(b);
    const dr=new THREE.Mesh(new THREE.PlaneGeometry(1.6,2),new THREE.MeshLambertMaterial({color:0x5d5245}));dr.position.set(0,1,Wd/2+.01);g.add(dr);openAt(THREE,g,0,0,Wd/2,0,{n:"dvere",k:"wood",w:1.64,h:2,d:[-.02,.05]})}
  const sh=new THREE.Shape([new THREE.Vector2(-Wd/2-.35,0),new THREE.Vector2(Wd/2+.35,0),new THREE.Vector2(0,rh)]),rg=new THREE.ExtrudeGeometry(sh,{depth:L+.5,bevelEnabled:false});rg.translate(0,0,-(L+.5)/2);rg.rotateY(Math.PI/2);
  const rf=new THREE.Mesh(rg,mR);rf.position.y=H;rf.castShadow=true;g.add(rf);g.rotation.y=R;g.position.copy(W(x,y,z));out.push(g)}
// v288 (Martin 3.12.: prístrešok pri jamke 9/10 nesedel): patio = betónová plocha so stolmi s lavicami {t:"patio",p,L,W,a,tables};
for(const O of (DATA.objects||[])){if(O.t!=="patio")continue;const[x,y]=loc(O.p),ar=O.a*Math.PI/180,[x2,y2]=loc([O.p[0]+Math.cos(ar),O.p[1]+Math.sin(ar)]),R=Math.atan2(y2-y,x2-x),g=new THREE.Group();
  const mC=new THREE.MeshLambertMaterial({color:0xd9d6cf}),mT=new THREE.MeshLambertMaterial({color:0x9a6a3c});
  const pd=new THREE.Mesh(new THREE.BoxGeometry(O.L,.3,O.W),mC);pd.position.y=-.1;pd.receiveShadow=true;g.add(pd);
  const nT=O.tables||1;for(let i=0;i<nT;i++){const t=new THREE.Group(),dx=(i-(nT-1)/2)*O.L/nT,bx=(w,h,d,px,py,pz)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mT);b.position.set(px,py,pz);b.castShadow=true;t.add(b)};
    bx(.8,.05,1.8,0,.74,0);bx(.3,.04,1.8,-.6,.44,0);bx(.3,.04,1.8,.6,.44,0);for(const s of[-1,1])bx(1.5,.06,.08,0,.4,s*.7),bx(.08,.72,.08,s*.3,.37,s*.7),bx(.08,.72,.08,-s*.3,.37,-s*.7);
    t.position.x=dx;t.rotation.y=Math.PI/2;g.add(t);brkTag(THREE,t,t.children.slice(),"stôl","wood",[2,4.5],{slow:.7})}
  g.rotation.y=R;g.position.copy(W(x,y,hL(x,y)));out.push(g)}
// v457 (Martin 19.12., fotky + letecký záber 2023): „tribúna“ pri jamke 9/10 je v skutočnosti javisko – zakrivená mušľa (čierne rebrá, béžový vnútrajšok,
// nástenné svietidlá, stožiar a komín vzadu), drevené pódium s ozdobným železným zábradlím a hnedým lamelovým panelom vpredu, schody na bokoch,
// pod ním dlhá oblúková drevená terasa na vrchu kopčeka. {t:"tribune",p:[e,n] stred zadnej steny,a:° smer otvorenia od východu,W,H,D (mušľa),Ws,Ds,hs (pódium),c:[[e,n]..] os terasy,w}
for(const O of (DATA.objects||[])){if(O.t!=="tribune")continue;const g=new THREE.Group(),L=(c)=>new THREE.MeshLambertMaterial({color:c}),
  mBe=new THREE.MeshLambertMaterial({color:0xf0dba2,emissive:0x3a311c,side:THREE.DoubleSide}),mBk=L(0x1c1d1f),mBk2=new THREE.MeshLambertMaterial({color:0x1c1d1f,side:THREE.DoubleSide}),mWd=L(0x9f998c),mWd2=new THREE.MeshLambertMaterial({color:0x958b7b,side:THREE.DoubleSide}),mWd3=L(0x6f6a60),mFe=L(0x202725),mBr=L(0x5e2e22),mSt=L(0xa9adb2),mLa=L(0xd9dbdd);
  const[px,py]=loc(O.p),ar=O.a*Math.PI/180,[qx,qy]=loc([O.p[0]+Math.cos(ar),O.p[1]+Math.sin(ar)]),R=Math.atan2(qy-py,qx-px),fx=Math.cos(R),fy=Math.sin(R),rx=fy,ry=-fx;
  const Wd=O.W||5.6,H=O.H||4,D=O.D||3.7,Ws=O.Ws||6.2,Ds=O.Ds||4,hs=O.hs||.55;
  // miestne súradnice: X dopredu (otvorenie), Y hore, Z doprava; P(X,Z) → mapa
  const P=(X,Z)=>[px+fx*X+rx*Z,py+fy*X+ry*Z];
  let zf=-1e9,za=-1e9;for(const X of[-.3,Ds/2,Ds+1.2])for(const Z of[-Ws/2,0,Ws/2]){const h=hL(...P(X,Z));za=Math.max(za,h);if(X>Ds)zf=Math.max(zf,h)}
  // vpredu stojí pódium nad svahom (čelo + terasa), vzadu je vrch pódia v úrovni trávy na vrchole kopčeka (ako na fotkách)
  const Zd=Math.max(zf+.15,za+.05-hs),Zs=Zd+hs;   // terasa okolo pódia, vrch pódia
  const bx=(m,w,h,d,x,y,z,ry0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);if(ry0)b.rotation.y=ry0;b.castShadow=b.receiveShadow=true;g.add(b);return b};
  // pódium (doskový podest), schody po bokoch, tmavé stĺpiky na čele
  // v459 (Martin): pódium pokračuje na juh (−Z) o ex, južné schody sú až na jeho konci
  const ex=O.ex||0,zL=-Ws/2-ex,zR=Ws/2,zC=(zL+zR)/2,wS=zR-zL;
  // v472 (Martin: vyjsť vozíkom po schodoch): podstavec pódia siaha až do terénu (vpredu bol kopček nižšie → pódium a schody viseli nad trávou)
  let tmin=1e9;for(let X=-.3;X<=Ds;X+=.5)for(let Z=zL;Z<=zR+.01;Z+=.5)tmin=Math.min(tmin,hL(...P(X,Z)));
  const yb=Math.min(Zd-Zs-.6,tmin-Zs-.15);bx(mWd,Ds+.3,-yb,wS,(Ds-.3)/2,yb/2,zC).userData.floor=1;
  for(const y of[-.18,-.36])bx(mWd3,.02,.025,wS-.1,Ds+.005,y,zC);
  const sw=1.6;for(const z of[zL+sw+.05,-1.9,1.9,Ws/2-sw-.05])bx(mBk,.06,hs,.06,Ds+.02,-hs/2,z);
  // v458 (Martin): schody vpredu v rohoch pódia, schádzajú dopredu (k divákom)
  // v472 (Martin: vyjsť vozíkom po schodoch): pôvodné 3 stupne z pódia na terasu + nové schody z predného okraja terasy až na trávu (stupeň ≤ 20 cm), šírka 1,6 m (vozík 1,16 m)
  const tr=.32,ns=3,STR=[];let Xd=Ds+ns*tr;if(O.c)for(const q of O.c){const X=(q[0]-O.p[0])*Math.cos(ar)+(q[1]-O.p[1])*Math.sin(ar);Xd=Math.min(Xd===Ds+ns*tr?1e9:Xd,X+(O.w||4)/2)}Xd=Math.max(Xd,Ds+ns*tr);
  const XdAt=zc=>{if(!O.c||O.c.length<2)return Xd;const Q=O.c.map(q=>{const dx=q[0]-O.p[0],dy=q[1]-O.p[1];return[dx*Math.cos(ar)+dy*Math.sin(ar),dx*Math.sin(ar)-dy*Math.cos(ar)]});   // [X,Z] osi terasy
    let best=null;for(let i=1;i<Q.length;i++){const[a0,b0]=Q[i-1],[a1,b1]=Q[i],t=Math.max(0,Math.min(1,(zc-b0)/((b1-b0)||1e-9)));const X=a0+(a1-a0)*t,dz=Math.abs(zc-(b0+(b1-b0)*t));if(!best||dz<best[1])best=[X,dz]}return Math.max(Ds+ns*tr,best[0]+(O.w||4)/2)};
  for(const s of[-1,1]){const zc=s>0?Ws/2-sw/2:zL+sw/2,Xd=XdAt(zc);for(let i=0;i<ns;i++){const h=hs*(ns-i)/(ns+1)+.6;bx(mWd,tr,h,sw,Ds+tr*(i+.5),-hs-.6+h/2,zc).userData.floor=1}
    let n2=0,hf=Zd;for(;n2<14;n2++){hf=Math.min(hL(...P(Xd+n2*tr+.15,zc)),hL(...P(Xd+n2*tr+.45,zc)));if((Zd-hf)/(n2+1)<=.18)break}
    const dz=Math.max(0,Zd-hf),hb=Zs-Math.min(hf,...[0,.5,1].map(k=>hL(...P(Xd+n2*tr*k,zc))))+.15;if(dz<.12)n2=0;STR.push({z0:zc-sw/2,z1:zc+sw/2,n2,dz,Xd});
    for(let i=0;i<n2;i++){const top=-hs-dz*(i+1)/(n2+1);bx(mWd,tr,hb+top,sw,Xd+tr*(i+.5),(top-hb)/2,zc).userData.floor=1}}
  // mušľa: profil zadnej steny prechádzajúcej oblúkom do strechy (vnútro béžové, vonkajšok čierny), rebrá čierne
  const prof=[];{const P0=[.05,0],P1=[.2,H*.45],C=[.3,H],P2=[1.9,H];prof.push(P0);for(let i=0;i<=12;i++){const t=i/12,u=1-t;prof.push([u*u*P1[0]+2*u*t*C[0]+t*t*P2[0],u*u*P1[1]+2*u*t*C[1]+t*t*P2[1]])}
    for(let i=1;i<=6;i++){const t=i/6;prof.push([P2[0]+(D-P2[0])*t,H-.2*t])}}
  const nrm=prof.map((p,i)=>{const a=prof[Math.max(0,i-1)],b=prof[Math.min(prof.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[dy/l,-dx/l]});   // dovnútra
  const rib=(o,z0,z1,m)=>{const pos=[];const q=prof.map((p,i)=>[p[0]+nrm[i][0]*o,p[1]+nrm[i][1]*o]);
    for(let i=1;i<q.length;i++){const[a0,a1]=q[i-1],[b0,b1]=q[i];pos.push(a0,a1,z0,b0,b1,z0,b0,b1,z1, a0,a1,z0,b0,b1,z1,a0,a1,z1)}
    const ge=new THREE.BufferGeometry();ge.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));ge.computeVertexNormals();const me=new THREE.Mesh(ge,m);me.castShadow=me.receiveShadow=true;me.userData.noColl=1;g.add(me);return me};
  rib(0,Wd/2,-Wd/2,mBe);rib(-.12,-Wd/2,Wd/2,mBk2);   // vnútro (normála dovnútra) a vonkajšok (normála von)
  const band=(o0,o1,z,t,m)=>{const S=new THREE.Shape(),A=prof.map((p,i)=>[p[0]+nrm[i][0]*o0,p[1]+nrm[i][1]*o0]),B=prof.map((p,i)=>[p[0]+nrm[i][0]*o1,p[1]+nrm[i][1]*o1]).reverse();
    S.moveTo(...A[0]);for(const p of A.slice(1))S.lineTo(...p);for(const p of B)S.lineTo(...p);const ge=new THREE.ExtrudeGeometry(S,{depth:t,bevelEnabled:false,curveSegments:1});ge.translate(0,0,z-t/2);
    const me=new THREE.Mesh(ge,m);me.castShadow=me.receiveShadow=true;me.userData.noColl=1;g.add(me)};
  const nb=O.bays||5;for(let i=0;i<=nb;i++){const z=-Wd/2+Wd*i/nb,end=i===0||i===nb;band(-.14,end?.3:.24,end?z+(i?-.11:.11):z,end?.22:.16,mBk)}
  bx(mBk,.12,.3,Wd+.1,D+.02,H-.32,0);   // čelo strechy
  bx(mBk,.16,.16,Wd,.26,H*.36,0);   // vodorovný trám v dolnej časti steny
  {const y=H*.62,x=.42;for(const s of[-1,1]){const b=bx(mBk,.06,1.2,.06,x,y,0);b.rotation.x=s*.72}bx(mBk,.08,.08,Wd/nb-.1,x,y+.45,0);bx(mBk,.08,.08,Wd/nb-.1,x,y-.45,0)}   // kríž v strednom poli
  for(let i=0;i<nb;i++){const z=-Wd/2+Wd*(i+.5)/nb,c=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.26,8),mLa);c.position.set(.36,H*.5,z);g.add(c)}   // nástenné svietidlá
  {const c=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.4,10),mSt);c.position.set(1.1,H+.15,-.6);g.add(c)}   // komín/odvetranie na streche
  {const zp=Wd/2-.35,pole=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,H+1.1,10),mSt);pole.position.set(-.45,(H+1.1)/2-.1,zp);pole.castShadow=true;g.add(pole);
   for(const[x2,dz]of[[.9,0],[.6,-.7]]){const a=new THREE.Vector3(-.45,H+.75,zp),b=new THREE.Vector3(x2,H+.05,zp+dz),m=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,a.distanceTo(b),5),mSt);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());g.add(m)}}
  // lamelový panel (čierny rám, hnedé vodorovné lamely) za zábradlím v strede čela
  // v459 (Martin): je to barový pult – bližšie k stene, za ním ostáva priestor pre barmana (~1,1 m)
  {const pw=3.8,ph=1.15,dp=.55,x=1.55+dp/2,i0=g.children.length;bx(mBk,dp,ph,pw,x,ph/2,0);bx(mBk,dp+.12,.05,pw+.1,x+.03,ph+.025,0);for(let k=0;k<10;k++)bx(mBr,.03,.075,pw-.16,x+dp/2+.01,.1+k*(ph-.2)/9,0);brkTag(THREE,g,g.children.slice(i0),"barový pult","wood",[2.5,4],{slow:.5,dmg:1})}
  // ozdobné železné zábradlie: celé čelo + boky za schodmi (stĺpiky, madlo, priečky, husté zvislé prúty – zlúčené do jednej siete na úsek)
  const rail=(x0,z0,x1,z1)=>{const pos=[],len=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/len,uz=(z1-z0)/len,box=(cx,cy,cz,sx,sy,sz)=>{const ge=new THREE.BoxGeometry(sx,sy,sz);ge.rotateY(-Math.atan2(uz,ux));ge.translate(cx,cy,cz);const a=ge.toNonIndexed().attributes.position.array;for(const v of a)pos.push(v);ge.dispose()};
    const hh=1.1;box((x0+x1)/2,hh,(z0+z1)/2,len,.05,.05);box((x0+x1)/2,.1,(z0+z1)/2,len,.03,.03);box((x0+x1)/2,.26,(z0+z1)/2,len,.02,.02);box((x0+x1)/2,hh-.16,(z0+z1)/2,len,.02,.02);
    const n=Math.round(len/.11);for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,post=i%14===0||i===n;box(x,hh/2,z,post?.05:.016,hh,post?.05:.016);if(i%2&&i<n)box(x+ux*.055,.2,z+uz*.055,.11,.016,.016)}
    const ge=new THREE.BufferGeometry();ge.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));ge.computeVertexNormals();const me=new THREE.Mesh(ge,mFe);me.castShadow=true;g.add(me);brkTag(THREE,g,[me],"zábradlie","metal",[1.5,4],{snd:"pole"})};
  const xr=Ds-.06;rail(xr,-(Ws/2-sw),xr,Ws/2-sw);   // v459 (Martin): čelné zábradlie končí pri schodoch (vstup na pódium)
  // v460 (Martin): bez bočného zábradlia
  // v472 (Martin: vozík sa tu zasekával, chce vyjsť po schodoch a skočiť z pódia): oblúky mušle nie sú kváder cez celé pódium – pre vozík
  // len zadná stena (cartBoxes); pódium, schody a terasa sú podlahy (userData.floors: výška povrchu v mieste [x,y] miestnej mapy, inak null)
  g.userData.cartBoxes=[[.5,H*.5,Wd+.2,.1,H*.25,0]];
  const toL=(x,y)=>[(x-px)*fx+(y-py)*fy,(x-px)*rx+(y-py)*ry],bb=(X0,X1,Z0,Z1)=>{const q=[P(X0,Z0),P(X1,Z0),P(X0,Z1),P(X1,Z1)];return[Math.min(...q.map(a=>a[0])),Math.max(...q.map(a=>a[0])),Math.min(...q.map(a=>a[1])),Math.max(...q.map(a=>a[1]))]};
  const stX=Math.max(...STR.map(q=>q.Xd+q.n2*tr)),FL=[];
  FL.push({b:bb(-.3,stX,zL,zR),h:(x,y)=>{const[X,Z]=toL(x,y);if(Z<zL||Z>zR||X<-.3)return null;if(X<=Ds)return Zs;
    for(const q of STR)if(Z>=q.z0&&Z<=q.z1){if(X<Ds+ns*tr)return Zs-hs*(Math.floor((X-Ds)/tr)+1)/(ns+1);if(X>=q.Xd&&X<q.Xd+q.n2*tr)return Zd-q.dz*(Math.floor((X-q.Xd)/tr)+1)/(q.n2+1)}return null}});
  g.userData.floors=FL;
  g.rotation.y=R;g.position.copy(W(px,py,Zs));out.push(g);
  // dlhá oblúková drevená terasa (sivé zvetrané dosky) na vrchu kopčeka – kúsky po ~1 m, okraj zakrytý doskou až po terén
  if(O.c){const gd=new THREE.Group(),C=O.c.map(p=>loc(p)),w=O.w||4,sm=[];for(let i=1;i<C.length;i++){const[a0,a1]=C[i-1],[b0,b1]=C[i],l=Math.hypot(b0-a0,b1-a1),k=Math.max(1,Math.round(l));for(let j=(i>1?1:0);j<=k;j++){const t=j/k;sm.push([a0+(b0-a0)*t,a1+(b1-a1)*t])}}
    const N=sm.map((p,i)=>{const a=sm[Math.max(0,i-1)],b=sm[Math.min(sm.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]});
    let top=sm.map((p,i)=>{let m=-1e9;for(const q of[-.25,0,.25])m=Math.max(m,hL(p[0]+N[i][0]*w*q,p[1]+N[i][1]*w*q));return m+.12});
    top=top.map((v,i)=>Math.max(...top.slice(Math.max(0,i-1),i+2)));
    // pri pódiu je terasa rovná (rovnaká výška ako okolo pódia)
    for(let i=0;i<sm.length;i++){const[x,y]=sm[i],X=(x-px)*fx+(y-py)*fy,Z=(x-px)*rx+(y-py)*ry;if(X>-1&&X<Ds+2&&Math.abs(Z)<Ws/2+1.6)top[i]=Zd}
    for(let i=1;i<sm.length;i++){const pos=[],Lp=[sm[i-1][0]+N[i-1][0]*w/2,sm[i-1][1]+N[i-1][1]*w/2],Rp=[sm[i-1][0]-N[i-1][0]*w/2,sm[i-1][1]-N[i-1][1]*w/2],L2=[sm[i][0]+N[i][0]*w/2,sm[i][1]+N[i][1]*w/2],R2=[sm[i][0]-N[i][0]*w/2,sm[i][1]-N[i][1]*w/2],t0=top[i-1],t1=top[i];
      const v=(p,h)=>{const q=W(p[0],p[1],h);return[q.x,q.y,q.z]},quad=(a,b,c,d)=>{pos.push(...a,...b,...c,...a,...c,...d)},gl=p=>hL(...p)-.25;
      quad(v(Lp,t0),v(Rp,t0),v(R2,t1),v(L2,t1));quad(v(Rp,t0),v(Rp,gl(Rp)),v(R2,gl(R2)),v(R2,t1));quad(v(L2,t1),v(L2,gl(L2)),v(Lp,gl(Lp)),v(Lp,t0));
      if(i===1)quad(v(Lp,t0),v(Lp,gl(Lp)),v(Rp,gl(Rp)),v(Rp,t0));if(i===sm.length-1)quad(v(R2,t1),v(R2,gl(R2)),v(L2,gl(L2)),v(L2,t1));
      const ge=new THREE.BufferGeometry();ge.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));ge.computeVertexNormals();const me=new THREE.Mesh(ge,mWd2);me.receiveShadow=true;me.userData.floor=1;gd.add(me)}
    // v472: terasa = podlaha pre vozík (výška dosiek pozdĺž osi, šírka w)
    const xs=sm.map(p=>p[0]),ys=sm.map(p=>p[1]);gd.userData.floors=[{b:[Math.min(...xs)-w,Math.max(...xs)+w,Math.min(...ys)-w,Math.max(...ys)+w],h:(x,y)=>{let r=null;
      for(let i=1;i<sm.length;i++){const[a0,a1]=sm[i-1],[b0,b1]=sm[i],vx=b0-a0,vy=b1-a1,l=vx*vx+vy*vy||1,t=((x-a0)*vx+(y-a1)*vy)/l;if(t<-.02||t>1.02)continue;
        const d=Math.abs((x-a0)*vy-(y-a1)*vx)/Math.sqrt(l);if(d>w/2)continue;const h=top[i-1]+(top[i]-top[i-1])*Math.max(0,Math.min(1,t));if(r==null||h>r)r=h}return r}}];
    out.push(gd)}}
for(const O of (DATA.objects||[]))if(O.t==="halfway")out.push(buildHalfway(THREE,O,{loc,W,hL}));
for(const O of (DATA.objects||[])){if(O.t!=="shade")continue;const[x,y]=loc(O.p),z=hL(x,y),r=O.r||3,H=2.7,g=new THREE.Group();
  // v528 (Martin 23.12., letecká fotka jamky 5): rovnaký „hríb“ ako pri klubovni – čierny lievikový stĺp, biela nízka strecha s krátkym stožiarom, pri päte okrúhly drevený pult
  const mBl=new THREE.MeshLambertMaterial({color:0x1d1b1a,flatShading:true}),mWh=new THREE.MeshLambertMaterial({color:0xf1efea,side:THREE.DoubleSide,flatShading:true}),mWo=new THREE.MeshLambertMaterial({color:0xb98a5c,side:THREE.DoubleSide}),mTp=new THREE.MeshLambertMaterial({color:0xa9a59c,side:THREE.DoubleSide});
  const add=(q,m,h)=>{const o=new THREE.Mesh(q,m);o.position.y=h;o.castShadow=true;g.add(o);return o};
  add(new THREE.CylinderGeometry(.85,.32,H-.1,12),mBl,(H-.1)/2);
  add(new THREE.ConeGeometry(r,.55,24,1,true),mWh,H+.2);add(new THREE.CylinderGeometry(r,r,.09,24,1,true),mWh,H-.08);
  add(new THREE.CylinderGeometry(.05,.07,.7,8),mBl,H+.75);
  brkTag(THREE,g,[add(new THREE.CylinderGeometry(1.35,1.35,1,24,1,true),mWo,.5),add(new THREE.RingGeometry(1.05,1.45,24).rotateX(-Math.PI/2),mTp,1.01)],"pult","wood",[1.5,1.5],{burst:44,size:.26,slow:.7});
  g.position.set(x,z,-y);out.push(g)}
for(const O of (DATA.objects||[]))if(O.t==="cellar")out.push(buildCellar(THREE,O,{loc,W,hL}));else if(O.t==="steelshed")out.push(buildSteelShed(THREE,O,{loc,W,hL}));
// v461 (Martin 19.12.: fotka búdky na javore pri chodníku medzi jamkami 7 a 9): vtáčia búdka na kmeni {t:"birdbox",p:[e,n] = kmeň stromu,h:výška spodku búdky nad zemou,off:polomer kmeňa,a:° smer otvoru od východu}
// hranatá drevená búdka ~28 cm, šikmá strieška, tmavý štvorcový otvor hore vpredu, latka na kmeni
for(const O of (DATA.objects||[])){if(O.t!=="birdbox")continue;const[x,y]=loc(O.p),z0=hL(x,y);if(z0==null||isNaN(z0))continue;const ar=O.a*Math.PI/180,[x2,y2]=loc([O.p[0]+Math.cos(ar),O.p[1]+Math.sin(ar)]),R=Math.atan2(y2-y,x2-x),g=new THREE.Group(),off=O.off||.18,bw=.28,bd=.24,bh=.3;
  const mF=new THREE.MeshLambertMaterial({color:0xc2ad8e}),mS=new THREE.MeshLambertMaterial({color:0xa69378}),mD=new THREE.MeshBasicMaterial({color:0x1c1712});
  const lat=new THREE.Mesh(new THREE.BoxGeometry(.03,.55,.07),mS);lat.position.set(off-.01,bh/2-.06,0);g.add(lat);
  const box=new THREE.Mesh(new THREE.BoxGeometry(bd,bh,bw),mS);box.position.set(off+.02+bd/2,bh/2,0);box.castShadow=true;g.add(box);
  const fr=new THREE.Mesh(new THREE.BoxGeometry(.012,bh,bw),mF);fr.position.set(off+.02+bd+.006,bh/2,0);g.add(fr);
  const hole=new THREE.Mesh(new THREE.PlaneGeometry(.13,.11),mD);hole.rotation.y=Math.PI/2;hole.position.set(off+.02+bd+.014,bh-.09,.02);g.add(hole);
  const rf=new THREE.Mesh(new THREE.BoxGeometry(bd+.1,.025,bw+.06),mS);rf.position.set(off+.02+bd/2+.03,bh+.025,0);rf.rotation.z=-.18;rf.castShadow=true;g.add(rf);
  g.name="birdbox";g.rotation.y=R;g.position.copy(W(x,y,z0+(O.h||1.3)));out.push(g)}
return out}
export function buildShores(THREE,DATA,{loc,W,hL,inside}){const out=[];inside=inside||(()=>true);
// kamene na okraji jazier (3D, nízke) a trstina (DATA.reeds: [[e,n,r]]) – podľa 3D záberov mapy.com (jamka 5)
{let sd=99;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;const R=[],C=[];
 for(const S of (DATA.shores||[])){const w=S.w||1.6,gv=S.t==="gravel",ea=S.t==="earth",big=S.big||1,dn=S.n||(gv?.8:ea?.25:1.8);for(let i=1;i<S.p.length;i++){const[x1,y1]=loc(S.p[i-1]),[x2,y2]=loc(S.p[i]),L=Math.hypot(x2-x1,y2-y1),nx=-(y2-y1)/(L||1),ny=(x2-x1)/(L||1);
   for(let k=0;k<L*dn;k++){const t=rr(),o=(rr()-.5)*w,x=x1+(x2-x1)*t+nx*o,y=y1+(y2-y1)*t+ny*o;if(!inside(x,y))continue;R.push([x,y,((gv?.12:.18)+rr()*(gv?.15:.3))*big,rr()*6]);const v=.75+rr()*.4;C.push(gv?[.8*v,.76*v,.66*v]:[.43*v,.39*v,.33*v])}}}
 if(R.length){const m=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),R.length),o=new THREE.Object3D(),col=new THREE.Color();
  R.forEach(([x,y,s,a],i)=>{o.position.copy(W(x,y,hL(x,y)+s*.15));o.rotation.set(a,a*1.7,a*.6);o.scale.set(s*1.3,s*.55,s);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,col.setRGB(...C[i]))});
  m.receiveShadow=true;out.push(m);
  // v407: kamene aj ako kolízne telesá pre loptičku (rovnaká poloha, natočenie a sploštenie ako vykreslený dvanásťsten)
  out.stones=R.map(([x,y,s,a])=>({x,y,z:hL(x,y)+s*.15,s,a}))}
 const B=[];for(const[e,n,r]of (DATA.reeds||[])){const[cx,cy]=loc([e,n]);if(!inside(cx,cy))continue;for(let k=0;k<r*r*30;k++){const a=rr()*7,d=Math.sqrt(rr())*r;B.push([cx+Math.cos(a)*d,cy+Math.sin(a)*d,1.1+rr()*.9,rr()*6,(rr()-.5)*.35])}}
 if(B.length){const g=new THREE.ConeGeometry(.05,1,4);g.translate(0,.5,0);const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:0xffffff}),B.length),o=new THREE.Object3D(),col=new THREE.Color();
  B.forEach(([x,y,h,a,tl],i)=>{o.position.copy(W(x,y,hL(x,y)-.05));o.rotation.set(tl,a,tl*.6);o.scale.set(1,h,1);o.updateMatrix();m.setMatrixAt(i,o.matrix);const v=rr();m.setColorAt(i,v<.45?col.setRGB(.62,.58,.36):v<.8?col.setRGB(.5,.55,.3):col.setRGB(.72,.66,.45))});
  m.castShadow=true;out.push(m)}}
return out}
// v528 (Martin 23.12., letecká fotka jamky 5): drobnosti bez kolízií – červené kolíky trestnej oblasti {t:"stake",p:[[e,n],…]}, červená čiara pri chodníku {t:"redline",p:[…],w},
// hrable v bunkri {t:"rake",p,a} (kreslí lib/rakes.js), podložka z umelej trávy {t:"mat",p,a,L,W}, lavička {t:"bench",p,a}. DATA.marks; a = ° od východu.
export function buildMarks(THREE,DATA,{loc,W,hL,inside}){const out=[],MK=DATA.marks||[];inside=inside||(()=>true);if(!MK.length)return out;
  const lam=c=>new THREE.MeshLambertMaterial({color:c}),dir=(p,a)=>{const r=(a||0)*Math.PI/180,[x,y]=loc(p),[x2,y2]=loc([p[0]+Math.cos(r),p[1]+Math.sin(r)]);return[x,y,Math.atan2(y2-y,x2-x)]};
  const ST=MK.filter(M=>M.t==="stake").flatMap(M=>M.p).map(loc).filter(([x,y])=>inside(x,y));
  if(ST.length){const g=new THREE.CylinderGeometry(.035,.035,.8,6);g.translate(0,.3,0);const m=new THREE.InstancedMesh(g,lam(0xd8301f),ST.length),o=new THREE.Object3D();
    ST.forEach(([x,y],i)=>{o.position.copy(W(x,y,hL(x,y)));o.rotation.set(((i*37)%7-3)*.02,0,((i*53)%7-3)*.02);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=true;m.frustumCulled=false;m.name="stakes";
    // v540: neviditeľné kvádre pre vozík – kolík sa zlomí (samotná inštančná sieť nie je prekážka)
    const cg=new THREE.Group(),hg=new THREE.BoxGeometry(.6,.7,.6),hm=brkHid(THREE);ST.forEach(([x,y],i)=>{const p=new THREE.Mesh(hg,hm);p.position.copy(W(x,y,hL(x,y)+.35));p.userData.brk={n:"kolík",o:p,b:[-.3,.3,-.35,.35,-.3,.3],k:"wood",v:[.8,7],slow:.97,inst:[m,i]};p.userData.noBall=true;cg.add(p)});cg.userData.cartOnly=1;m.userData.cartCol=cg;out.push(m)}
  for(const M of MK){
    if(M.t==="redline"){const P=M.p.map(loc),w=(M.w||.12)/2,V=[],I=[];let k=0,brk=true;
      for(let i=1;i<P.length;i++){const[x1,y1]=P[i-1],[x2,y2]=P[i],L=Math.hypot(x2-x1,y2-y1)||1,nx=-(y2-y1)/L,ny=(x2-x1)/L,n=Math.max(1,Math.ceil(L/.7));
        for(let j=i>1?1:0;j<=n;j++){const x=x1+(x2-x1)*j/n,y=y1+(y2-y1)*j/n;if(!inside(x,y)){brk=true;continue}for(const q of[-w,w]){const v=W(x+nx*q,y+ny*q,hL(x+nx*q,y+ny*q)+.1);V.push(v.x,v.y,v.z)}if(!brk)I.push(k-2,k-1,k,k-1,k+1,k);k+=2;brk=false}}
      if(!I.length)continue;const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(V,3));g.setIndex(I);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xc23a2c,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}));m.renderOrder=4;m.name="redline";out.push(m);continue}
    if(M.t==="stake"||M.t==="rake")continue;   /* v544: hrable kreslí lib/rakes.js */
    const[x,y,a]=dir(M.p,M.a);if(!inside(x,y))continue;const g=new THREE.Group(),bx=(L,h,B,m,px,py,pz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(L,h,B),m);o.position.set(px,py,pz);o.castShadow=true;g.add(o);return o};g.name=M.t;
    if(M.t==="mat"){const L=M.L||2.3,B=M.W||2.3,fr=lam(0x2f3a2a);bx(L,.05,B,lam(0x3f9a5c),0,.09,0);for(const q of[-1,1]){bx(L+.12,.07,.06,fr,0,.09,q*(B/2+.03));bx(.06,.07,B,fr,q*(L/2+.03),.09,0)}}
    else if(M.t==="bench"){const wh=lam(0xd9d6ce),gr=lam(0x77736b);bx(1.8,.07,.42,wh,0,.45,0);bx(1.8,.3,.05,wh,0,.72,-.22);for(const q of[-.7,.7])bx(.08,.45,.4,gr,q,.22,0);brkTag(THREE,g,g.children.slice(),"lavičku","wood",[1.8,4.5],{slow:.75})}
    g.rotation.y=a;g.position.copy(W(x,y,hL(x,y)));out.push(g)}
  return out}
// Prehľad: diely objektu s rovnakým materiálom sa zlúčia do jednej siete (málo kresliacich volaní na iPhone).
// Kolízie vozíka (lib/cart.js) potrebujú pôvodné diely ako samostatné kvádre → vráti aj neviditeľné náhrady (material.visible=false, nekreslia sa).
// v472: neviditeľné kvádre len pre kolíziu vozíka (napr. zadná stena mušle tribúny) – root.userData.cartBoxes [[w,h,d,x,y,z]] v súradniciach skupiny
export function cartProxies(THREE,root,hid){root.updateMatrixWorld(true);hid=hid||new THREE.MeshBasicMaterial({visible:false});return(root.userData.cartBoxes||[]).map(([w,h,d,x,y,z])=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);
  const p=new THREE.Mesh(g,hid);p.matrixAutoUpdate=false;p.matrix.copy(root.matrixWorld);p.matrixWorld.copy(root.matrixWorld);p.userData.proxy=1;return p})}
// v472: kolízne kvádre pre vozík v hre jamky – každý diel zvlášť (pred zlúčením podľa materiálu), bez podláh a dlažby
export function cartColliders(THREE,root){root.updateMatrixWorld(true);const hid=new THREE.MeshBasicMaterial({visible:false}),col=new THREE.Group();col.matrixAutoUpdate=false;
  root.traverse(o=>{if(!o.isMesh||o.userData.floor||o.userData.noColl)return;for(let q=o;q;q=q.parent)if(q.userData.chair)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,s=new THREE.Vector3(),c=new THREE.Vector3();b.getSize(s);b.getCenter(c);
    const bg=new THREE.BoxGeometry(Math.max(s.x,.001),Math.max(s.y,.001),Math.max(s.z,.001));bg.translate(c.x,c.y,c.z);const p=new THREE.Mesh(bg,hid);p.matrixAutoUpdate=false;p.matrix.copy(o.matrixWorld);p.matrixWorld.copy(o.matrixWorld);if(o.userData.pad)p.userData.pad=o.userData.pad;if(o.userData.brk)p.userData.brk=o.userData.brk;col.add(p)});
  {const cp=cartProxies(THREE,root,hid);if(cp.length)col.add(...cp)}return col}
export function mergeForOverview(THREE,root){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),by=new Map(),col=new THREE.Group(),hid=new THREE.MeshBasicMaterial({visible:false}),M=new THREE.Matrix4(),L=[];
 root.traverse(o=>{if(o.isMesh)L.push(o)});
 for(const o of L){M.multiplyMatrices(inv,o.matrixWorld);const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(M);
  const k=o.material.uuid+"|"+o.castShadow+"|"+o.receiveShadow;let B=by.get(k);if(!B)by.set(k,B={m:o.material,cs:o.castShadow,rs:o.receiveShadow,L:[]});B.L.push(q);
  if(!o.userData.floor&&!o.userData.noColl){const p=new THREE.Mesh(o.geometry,hid);p.matrixAutoUpdate=false;p.matrix.copy(o.matrixWorld);p.userData.proxy=1;if(o.userData.pad)p.userData.pad=o.userData.pad;if(o.userData.brk)p.userData.brk=o.userData.brk;col.add(p)}o.parent.remove(o)}
 {const cp=cartProxies(THREE,root,hid);if(cp.length)col.add(...cp)}
 for(const B of by.values()){let n=0;for(const q of B.L)n+=q.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=B.m.map?new Float32Array(n*2):null;let a=0;   // v456: + uv pre materiály s textúrou (chatka Halfway)
  for(const q of B.L){P.set(q.attributes.position.array,a*3);N.set(q.attributes.normal.array,a*3);if(U&&q.attributes.uv)U.set(q.attributes.uv.array,a*2);a+=q.attributes.position.count;q.dispose()}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("normal",new THREE.BufferAttribute(N,3));if(U)g.setAttribute("uv",new THREE.BufferAttribute(U,2));
  const m=new THREE.Mesh(g,B.m);m.castShadow=B.cs;m.receiveShadow=B.rs;root.add(m)}
 return col}
