// Headless test odrazu loptičky: vytiahne CLUBS, SURF, AERO/aeroStep a bounceV priamo z 3d/index.html
// a odsimuluje plné údery na rovinu (alebo svah) pre každý povrch – rovnako ako flySim() v hre.
// Použitie: node tools/bounce-test.js [cesta k index.html] [--json]
const fs=require("fs");const file=process.argv[2]&&!process.argv[2].startsWith("--")?process.argv[2]:__dirname+"/../3d/index.html";
const H=fs.readFileSync(file,"utf8"),L=H.split("\n");
const grab=(start,endRe)=>{const i=L.findIndex(l=>l.includes(start));if(i<0)throw Error("nenájdené: "+start);let j=i;while(!endRe.test(L[j]))j++;return L.slice(i,j+1).join("\n")};
const src=[grab("const CLUBS=[",/\];\s*$/),grab("const SURF={",/SURF\.ogreen=/),grab("const AERO=",/o\.vz\+=\(lz/),
  L.slice(L.findIndex(l=>l.includes("function bounceV(")),L.findIndex(l=>l.includes("scene.children.filter(o=>o.isLine)"))).join("\n")].join("\n");
let SLOPE=[0,0],SLOPES=[[0,0],[0,-.04],[0,.04],[.06,0]];
const mk=new Function("PAR","grad","S",src+"\nreturn{CLUBS,SURF,AERO,aeroStep,bounceV}");
const S={club:0};const M=mk(4,()=>SLOPE,S),{CLUBS,SURF,AERO,aeroStep,bounceV}=M,G=9.81;
// ladenie: OVR='{"fair":{"f":1.2,"ph":{"ek":0.9}}}' node tools/bounce-test.js
if(process.env.OVR)for(const[k,o]of Object.entries(JSON.parse(process.env.OVR))){const{ph,...r}=o;Object.assign(SURF[k],r);if(ph)Object.assign(SURF[k].ph,ph)}
if(process.env.ONLY)SLOPES=[[0,0]];
// let + odskoky + kotúľanie (ako flySim; rovina so sklonom SLOPE = [dz/dx, dz/dy])
function sim(ci,v,th,sf){S.club=ci;const dt=1/240;let x=0,y=0,z=0,vx=0,vy=v*Math.cos(th),vz=v*Math.sin(th),nb=0,w=0,md=0,t=0,land=null,b1=null,bn=0,hmax=0,lastB=null;const o={},[KD,KL]=AERO(CLUBS[ci]),[KD2]=AERO();
  const gz=(x,y)=>SLOPE[0]*x+SLOPE[1]*y;
  while(t<60){t+=dt;
    if(!md){vz-=G*dt;Object.assign(o,{vx,vy,vz});aeroStep(o,nb?KD2:KD,nb?0:KL,dt);({vx,vy,vz}=o);x+=vx*dt;y+=vy*dt;z+=vz*dt;
      if(nb===1)hmax=Math.max(hmax,z-gz(x,y));
      if(z<=gz(x,y)){z=gz(x,y);if(!land)land=[x,y];else if(nb===1&&!b1)b1={len:Math.hypot(x-land[0],y-land[1]),h:hmax};
        if(sf===SURF.sand)break;const b=bounceV(sf,x,y,vx,vy,vz,nb++,w);bn++;vx=b[0];vy=b[1];vz=b[2];w=b[3]||0;
        const roll=b.length>4?b[4]:vz<1.2;if(roll){vz=0;md=1}}}
    else{const[gx,gy]=SLOPE,sp=Math.hypot(vx,vy),sl=Math.hypot(G*gx*.71,G*gy*.71);let ax=-G*gx*.71,ay=-G*gy*.71;if(sp>1e-3){ax-=sf.f*vx/sp;ay-=sf.f*vy/sp}
      const nvx=vx+ax*dt,nvy=vy+ay*dt;if(sp<.06&&sl<sf.f||nvx*vx+nvy*vy<0&&sl<sf.f)break;vx=nvx;vy=nvy;x+=vx*dt;y+=vy*dt}}
  land=land||[x,y];if(!b1&&nb>1)b1={len:0,h:hmax};
  return{carry:land[1],b1len:b1?b1.len:0,b1h:b1?b1.h:0,bounces:bn,run:y-land[1],total:y}}
function vFor(ci,L,th,sf){let lo=5,hi=120;for(let i=0;i<40;i++){const m=(lo+hi)/2;const r=sim(ci,m,th,SURF.sand).carry;if(r<L)lo=m;else hi=m}return(lo+hi)/2}
const out=[];const surfs=["green","fair","rough","road","path"].filter(k=>SURF[k]);
const clubs=["D","5ž","7ž","PW","SW"];
for(const sl of SLOPES){SLOPE=sl;
  for(const k of clubs){const ci=CLUBS.findIndex(c=>c.k===k),cl=CLUBS[ci],th=cl.la*Math.PI/180,v=vFor(ci,cl.c,th);
    for(const s of surfs){const r=sim(ci,v,th,SURF[s]);out.push({slope:sl.join(","),club:k,surf:s,...r})}}}
if(process.argv.includes("--json"))console.log(JSON.stringify(out));
else{const f=n=>n.toFixed(1).padStart(6);console.log("svah   palica povrch  dolet 1.odskok(m dĺžka/výška) odskokov dojazd spolu");
  for(const r of out)console.log(r.slope.padEnd(7),r.club.padEnd(4),r.surf.padEnd(6),f(r.carry),f(r.b1len),f(r.b1h),String(r.bounces).padStart(5),f(r.run),f(r.total))}
