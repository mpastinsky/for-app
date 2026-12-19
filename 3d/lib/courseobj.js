// v360: objekty areálu z DATA.objects (kôlne/chatky, patio so stolmi, tribúna, slnečník) a lem jazier (kamene, trstina).
// Spoločné pre hru jamky (3d/index.html) a prehľad/vozík (3d/ihrisko.html), aby v prehľade nič nechýbalo a vyzeralo rovnako.
// loc([e,n]) → miestne [x,y]; W(x,y,h) → THREE.Vector3; hL(x,y) = výška terénu; inside(x,y) = či bod patrí do scény.
export function buildObjects(THREE,DATA,{loc,W,hL}){const out=[];
// objekty z leteckých záberov (DATA.objects: [{t:"shade",p:[e,n],r}] – slnečník/prístrešok pri odpalisku)
// hut: {t:"hut",p,L,W,a(° os L od východu),h(odkvap),rh(výška hrebeňa nad odkvapom),roof:"light"|"dark"|"red",wall:"wood",open:1 = len stĺpy} – kôlňa/prístrešok (jamka 9), drevená chatka s červenou strechou (jamka 15)
for(const O of (DATA.objects||[])){if(O.t!=="hut")continue;const[x,y]=loc(O.p),ar=O.a*Math.PI/180,[x2,y2]=loc([O.p[0]+Math.cos(ar),O.p[1]+Math.sin(ar)]),R=Math.atan2(y2-y,x2-x),z=hL(x,y)-.1,L=O.L,Wd=O.W,H=O.h||2.4,rh=O.rh||Math.min(1.6,Wd*.3),g=new THREE.Group();
  const mW=new THREE.MeshLambertMaterial({color:O.open||O.wall==="wood"?0x7a6048:0xe8e2d2}),mR=new THREE.MeshLambertMaterial({color:O.roof==="dark"?0x4b4f55:O.roof==="red"?0xa5432f:0xdfe2e2,side:THREE.DoubleSide,flatShading:true});
  if(O.open){for(const sx of[-1,0,1])for(const sz of[-1,1]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,H,6),mW);c.position.set(sx*(L/2-.3),H/2,sz*(Wd/2-.3));c.castShadow=true;g.add(c)}
    const b=new THREE.Mesh(new THREE.BoxGeometry(L*.6,.45,.4),mW);b.position.set(0,.23,-Wd/4);g.add(b)}
  else{const b=new THREE.Mesh(new THREE.BoxGeometry(L,H,Wd),mW);b.position.y=H/2;b.castShadow=b.receiveShadow=true;g.add(b);
    const dr=new THREE.Mesh(new THREE.PlaneGeometry(1.6,2),new THREE.MeshLambertMaterial({color:0x5d5245}));dr.position.set(0,1,Wd/2+.01);g.add(dr)}
  const sh=new THREE.Shape([new THREE.Vector2(-Wd/2-.35,0),new THREE.Vector2(Wd/2+.35,0),new THREE.Vector2(0,rh)]),rg=new THREE.ExtrudeGeometry(sh,{depth:L+.5,bevelEnabled:false});rg.translate(0,0,-(L+.5)/2);rg.rotateY(Math.PI/2);
  const rf=new THREE.Mesh(rg,mR);rf.position.y=H;rf.castShadow=true;g.add(rf);g.rotation.y=R;g.position.copy(W(x,y,z));out.push(g)}
// v288 (Martin 3.12.: prístrešok pri jamke 9/10 nesedel): patio = betónová plocha so stolmi s lavicami {t:"patio",p,L,W,a,tables};
// tribune = oblúková betónová tribúna (stupne stúpajú od západu k zadnej stene) s drevenými schodmi {t:"tribune",c:[[e,n]..] os,w,steps,h,stairs:[[e,n] dole,[e,n] hore]}
for(const O of (DATA.objects||[])){if(O.t!=="patio")continue;const[x,y]=loc(O.p),ar=O.a*Math.PI/180,[x2,y2]=loc([O.p[0]+Math.cos(ar),O.p[1]+Math.sin(ar)]),R=Math.atan2(y2-y,x2-x),g=new THREE.Group();
  const mC=new THREE.MeshLambertMaterial({color:0xd9d6cf}),mT=new THREE.MeshLambertMaterial({color:0x9a6a3c});
  const pd=new THREE.Mesh(new THREE.BoxGeometry(O.L,.3,O.W),mC);pd.position.y=-.1;pd.receiveShadow=true;g.add(pd);
  const nT=O.tables||1;for(let i=0;i<nT;i++){const t=new THREE.Group(),dx=(i-(nT-1)/2)*O.L/nT,bx=(w,h,d,px,py,pz)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mT);b.position.set(px,py,pz);b.castShadow=true;t.add(b)};
    bx(.8,.05,1.8,0,.74,0);bx(.3,.04,1.8,-.6,.44,0);bx(.3,.04,1.8,.6,.44,0);for(const s of[-1,1])bx(1.5,.06,.08,0,.4,s*.7),bx(.08,.72,.08,s*.3,.37,s*.7),bx(.08,.72,.08,-s*.3,.37,-s*.7);
    t.position.x=dx;t.rotation.y=Math.PI/2;g.add(t)}
  g.rotation.y=R;g.position.copy(W(x,y,hL(x,y)));out.push(g)}
for(const O of (DATA.objects||[])){if(O.t!=="tribune")continue;const g=new THREE.Group(),mC=new THREE.MeshLambertMaterial({color:0xc7c3ba}),mC2=new THREE.MeshLambertMaterial({color:0xaaa59b}),mWd=new THREE.MeshLambertMaterial({color:0xb89668});
  const C=O.c.map(p=>loc(p)),w=O.w||5,n=O.steps||3,H=O.h||1.5,seg=[];
  // os vzorkovaná po ~1 m; normála na stranu „vyššie“ = zadná stena (východ = +x v ENU)
  for(let i=1;i<C.length;i++){const[a0,a1]=C[i-1],[b0,b1]=C[i],L=Math.hypot(b0-a0,b1-a1),k=Math.max(1,Math.round(L));for(let j=0;j<k;j++){const t0=j/k,t1=(j+1)/k;seg.push([a0+(b0-a0)*t0,a1+(b1-a1)*t0,a0+(b0-a0)*t1,a1+(b1-a1)*t1])}}
  const e0=loc([0,0]),e1=loc([1,0]),ex=[e1[0]-e0[0],e1[1]-e0[1]];
  for(const[ax,ay,bx,by]of seg){const L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L;let nx=-uy,ny=ux;if(nx*ex[0]+ny*ex[1]<0){nx=-nx;ny=-ny}
    const mx=(ax+bx)/2,my=(ay+by)/2,R=Math.atan2(uy,ux);
    const zs=Math.min(...[-1,0,1].map(q=>hL(mx+nx*q*w/2,my+ny*q*w/2)))-.15;
    for(let i=0;i<n;i++){const o=-w/2+w*(i+.5)/n,hh=H*(i+1)/n+.15,b=new THREE.Mesh(new THREE.BoxGeometry(L+.12,hh,w/n),i%2?mC2:mC);
      const px=mx+nx*o,py=my+ny*o;b.position.copy(W(px,py,zs+hh/2));b.rotation.y=R;b.castShadow=b.receiveShadow=true;g.add(b)}}
  if(O.stairs){const[s0,s1]=O.stairs.map(p=>loc(p)),L=Math.hypot(s1[0]-s0[0],s1[1]-s0[1]),ux=(s1[0]-s0[0])/L,uy=(s1[1]-s0[1])/L,R=Math.atan2(uy,ux),k=Math.max(3,Math.round(H/.18)),gz=hL(...s0),top=hL(...s1)-.15+H;
    for(let i=0;i<k;i++){const t=(i+.5)/k,h=Math.max(.05,gz+(top-gz)*(i+1)/k-gz),b=new THREE.Mesh(new THREE.BoxGeometry(L/k+.02,h,2.2),mWd);b.position.copy(W(s0[0]+ux*L*t,s0[1]+uy*L*t,gz+h/2));b.rotation.y=R;b.castShadow=true;g.add(b)}}
  out.push(g)}
for(const O of (DATA.objects||[])){if(O.t!=="shade")continue;const[x,y]=loc(O.p),z=hL(x,y),r=O.r||3,H=2.7,g=new THREE.Group();
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,H,8),new THREE.MeshLambertMaterial({color:0x8a7a62}));pole.position.y=H/2;g.add(pole);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(r,1.1,16,1,true),new THREE.MeshLambertMaterial({color:0xf1eadb,side:THREE.DoubleSide,flatShading:true}));roof.position.y=H+.45;roof.castShadow=true;g.add(roof);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(r,.05,4,16),new THREE.MeshLambertMaterial({color:0xcfc6b2}));rim.rotation.x=Math.PI/2;rim.position.y=H-.1;g.add(rim);
  g.position.set(x,z,-y);out.push(g)}
// v456 (Martin 19.12.: fotka búdky na javore pri chodníku medzi jamkami 7 a 9): vtáčia búdka na kmeni {t:"birdbox",p:[e,n] = kmeň stromu,h:výška spodku búdky nad zemou,off:polomer kmeňa,a:° smer otvoru od východu}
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
 for(const S of (DATA.shores||[])){const w=S.w||1.6,gv=S.t==="gravel";for(let i=1;i<S.p.length;i++){const[x1,y1]=loc(S.p[i-1]),[x2,y2]=loc(S.p[i]),L=Math.hypot(x2-x1,y2-y1),nx=-(y2-y1)/(L||1),ny=(x2-x1)/(L||1);
   for(let k=0;k<L*(gv?.8:1.8);k++){const t=rr(),o=(rr()-.5)*w,x=x1+(x2-x1)*t+nx*o,y=y1+(y2-y1)*t+ny*o;if(!inside(x,y))continue;R.push([x,y,(gv?.12:.18)+rr()*(gv?.15:.3),rr()*6]);const v=.75+rr()*.4;C.push(gv?[.8*v,.76*v,.66*v]:[.58*v,.56*v,.51*v])}}}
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
// Prehľad: diely objektu s rovnakým materiálom sa zlúčia do jednej siete (málo kresliacich volaní na iPhone).
// Kolízie vozíka (lib/cart.js) potrebujú pôvodné diely ako samostatné kvádre → vráti aj neviditeľné náhrady (material.visible=false, nekreslia sa).
export function mergeForOverview(THREE,root){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),by=new Map(),col=new THREE.Group(),hid=new THREE.MeshBasicMaterial({visible:false}),M=new THREE.Matrix4(),L=[];
 root.traverse(o=>{if(o.isMesh)L.push(o)});
 for(const o of L){M.multiplyMatrices(inv,o.matrixWorld);const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(M);
  const k=o.material.uuid+"|"+o.castShadow+"|"+o.receiveShadow;let B=by.get(k);if(!B)by.set(k,B={m:o.material,cs:o.castShadow,rs:o.receiveShadow,L:[]});B.L.push(q);
  const p=new THREE.Mesh(o.geometry,hid);p.matrixAutoUpdate=false;p.matrix.copy(o.matrixWorld);p.userData.proxy=1;col.add(p);o.parent.remove(o)}
 for(const B of by.values()){let n=0;for(const q of B.L)n+=q.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3);let a=0;
  for(const q of B.L){P.set(q.attributes.position.array,a*3);N.set(q.attributes.normal.array,a*3);a+=q.attributes.position.count;q.dispose()}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("normal",new THREE.BufferAttribute(N,3));
  const m=new THREE.Mesh(g,B.m);m.castShadow=B.cs;m.receiveShadow=B.rs;root.add(m)}
 return col}
