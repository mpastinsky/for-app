// obloha: jedna guľa s textúrou nakreslenou raz pri načítaní – prechod od obzoru do modra + prirodzené biele kopovité oblaky (nehýbu sa).
// Oblaky sa počítajú ako šum na rovine vo výške nad ihriskom, premietnutej na oblohu, takže pri obzore sú menšie a riedke ako v skutočnosti.
// v578 (Martin 25.12.: „pri jazde vozíkom akoby zhaslo“): spoločná obloha aj svetlo pre hru jamky (3d/index.html) a prehľad/jazdu po areáli (3d/ihrisko.html).
// Predtým mal prehľad jednofarebnú bledú oblohu, slnko z opačnej strany a tmavšiu zem → pri prechode vozíkom za okraj jamky sa farby zmenili.
export const SKY={low:0xc4dbee,top:0x4f8fd8},HEMI=[0xdff1ff,0x3a5a2a,1.15],SUN=[0xffffff,1.6];
// seed = rozloženie oblakov, rot = natočenie (hra je otočená v smere jamky, prehľad na sever), edge = vzdialenosť okraja zeme: pri pohľade z výšky obloha klesne až k nemu (inak pás medzi zemou a oblohou)
export const skySeed=(crs,h)=>(crs==="apex"?77:11)+h*131;
export function makeSky(THREE,scene,{seed,rot=0,sky=SKY.low,skyTop=SKY.top,cov0=.62,hq=false,edge=0}){const Wd=1024,Hh=256,cv=document.createElement("canvas");cv.width=Wd;cv.height=Hh*2;const x=cv.getContext("2d"),im=x.createImageData(Wd,Hh),o=im.data;
 const cA=new THREE.Color(sky),cB=new THREE.Color(skyTop);let sd=seed;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647);
 const P=new Uint8Array(512),pm=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(rnd()*(i+1));[pm[i],pm[j]]=[pm[j],pm[i]]}for(let i=0;i<512;i++)P[i]=pm[i&255];
 const sm=t=>t*t*(3-2*t),vn=(X,Y)=>{const xi=Math.floor(X),yi=Math.floor(Y),fx=sm(X-xi),fy=sm(Y-yi),a=P[(P[xi&255]+yi)&511],b=P[(P[(xi+1)&255]+yi)&511],c2=P[(P[xi&255]+yi+1)&511],d=P[(P[(xi+1)&255]+yi+1)&511];
   return((a+(b-a)*fx)+((c2+(d-c2)*fx)-(a+(b-a)*fx))*fy)/255},
   fbm=(X,Y)=>{let s=0,am=.5,f=1;for(let k=0;k<5;k++){s+=am*vn(X*f+k*17.3,Y*f-k*9.1);f*=2.03;am*=.5}return s/.97};
 const cov=cov0,ox=rnd()*50,oy=rnd()*50;
 for(let j=0;j<Hh;j++){const el=Math.PI/2*(1-j/Hh),se=Math.sin(el),t=Math.pow(Math.max(0,se),.55);
   const br=cA.r+(cB.r-cA.r)*t,bg=cA.g+(cB.g-cA.g)*t,bb=cA.b+(cB.b-cA.b)*t,dist=el>.035?Math.cos(el)/Math.max(se,.035):30,fade=Math.exp(-dist/9)*Math.min(1,(el-.02)/.06);
   for(let i=0;i<Wd;i++){const az=i/Wd*Math.PI*2,px=Math.cos(az)*dist*1.15+ox,py=Math.sin(az)*dist*1.15+oy;let a=0,sh=0;
     if(fade>.01){const n=fbm(px,py)*.75+vn(px*.22+31,py*.22-7)*.35,d=(n-cov)/(1-cov);if(d>0){a=Math.min(1,d*2.2)*fade;sh=Math.min(1,d*1.3)}}
     // biele okraje, mierne sivšie hustejšie jadro
     const cr=1-.2*sh,cg=1-.18*sh,cb=1-.13*sh,q=(j*Wd+i)*4;
     o[q]=255*(br+(cr-br)*a);o[q+1]=255*(bg+(cg-bg)*a);o[q+2]=255*(bb+(cb-bb)*a);o[q+3]=255}}
 x.putImageData(im,0,0);x.fillStyle=hq?"#6f8c55":"#"+cA.getHexString();x.fillRect(0,Hh,Wd,Hh);if(hq){const g=x.createLinearGradient(0,Hh-6,0,Hh+10);g.addColorStop(0,"rgba(111,140,85,0)");g.addColorStop(.4,"#9fb3a0");g.addColorStop(1,"#6f8c55");x.fillStyle=g;x.fillRect(0,Hh-6,Wd,16)}
 const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.wrapS=THREE.RepeatWrapping;tx.anisotropy=4;
 const dome=new THREE.Mesh(new THREE.SphereGeometry(1300,48,24),new THREE.MeshBasicMaterial({map:tx,side:THREE.BackSide,fog:false,depthWrite:false}));dome.renderOrder=-10;dome.frustumCulled=false;
 // v415 (Martin 14.12.: biela kupola na TV): matica sa musí prepočítať hneď – inak pri delenej TV (2 kamery v jednom snímku) bola obloha
 // centrovaná na kameru druhého hráča; keď sa vozíky vzdialili > ~200 m, kraj oblohy presiahol far a v diere bolo vidieť pozadie
 dome.onBeforeRender=(r,sc,cam)=>{dome.position.copy(cam.position);if(edge)dome.position.y-=1300*Math.min(.35,Math.max(0,cam.position.y)/edge);dome.updateMatrixWorld();dome.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse,dome.matrixWorld)};dome.rotation.y=rot;scene.add(dome);return dome}
