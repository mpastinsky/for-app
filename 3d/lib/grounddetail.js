// v362: jemný detail povrchu zblízka (steblá trávy, trsy, zrnká a hrabanie piesku) – rovnaká textúra a shader ako v hre (3d/index.html DN + grassDetail, HQ vetva).
// Prehľad ihriska / jazda vozíkom: podklad je namaľovaná textúra (max 10 px/m) → zblízka rozmazaná; tento shader pridá ostrý detail podľa polohy vo svete,
// bez ďalšej pamäte (jedna 512 px textúra). Piesok sa rozpozná podľa farby (r > g), inak tráva.
export function makeGroundDetail(THREE) {
const DN=(()=>{const n=512,cv=document.createElement("canvas");cv.width=cv.height=n;const x=cv.getContext("2d");let sd=12345;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  // R: steblá – tisíce krátkych svetlých/tmavých ťahov (pri pohľade zhora vyzerá tráva ako hustá spleť stebiel)
  const R=document.createElement("canvas");R.width=R.height=n;const rx=R.getContext("2d");rx.fillStyle="#808080";rx.fillRect(0,0,n,n);rx.lineCap="round";
  for(let i=0;i<9000;i++){const px=r()*n,py=r()*n,a=r()*Math.PI*2,l=5+r()*16,v=r();rx.strokeStyle=v<.5?`rgba(30,30,30,${.25+r()*.35})`:`rgba(235,235,235,${.2+r()*.35})`;rx.lineWidth=.8+r()*1.4;
    for(const ox of[0,-n,n])for(const oy of[0,-n,n]){if(px+ox<-20||px+ox>n+20||py+oy<-20||py+oy>n+20)continue;rx.beginPath();rx.moveTo(px+ox,py+oy);rx.quadraticCurveTo(px+ox+Math.cos(a)*l*.5+(r()-.5)*3,py+oy+Math.sin(a)*l*.5,px+ox+Math.cos(a)*l,py+oy+Math.sin(a)*l);rx.stroke()}}
  const rd=rx.getImageData(0,0,n,n).data;
  // G: hladký šum (trsy), B: piesok – jemné zrnká + pár väčších
  const L=16,lat=[];for(let i=0;i<L*L;i++)lat.push(r());const sm=t=>t*t*(3-2*t);
  const vn=(u,v)=>{const i=Math.floor(u),j=Math.floor(v),fu=sm(u-i),fv=sm(v-j),g=(a,b)=>lat[((b%L+L)%L)*L+((a%L+L)%L)];return (g(i,j)*(1-fu)+g(i+1,j)*fu)*(1-fv)+(g(i,j+1)*(1-fu)+g(i+1,j+1)*fu)*fv};
  const im=x.createImageData(n,n),o=im.data;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=(j*n+i)*4;o[k]=rd[k];
    o[k+1]=Math.round((vn(i/n*4,j/n*4)*.6+vn(i/n*L,j/n*L)*.4)*255);
    o[k+2]=Math.round(Math.min(1,Math.max(0,.5+(r()-.5)*.55+(vn(i/n*L*2%L,j/n*L*2%L)-.5)*.3))*255);o[k+3]=255}
  x.putImageData(im,0,0);
  for(let i=0;i<500;i++){const px=r()*n,py=r()*n,s=1+r()*2.2;x.fillStyle=r()<.5?"rgba(0,0,90,.5)":"rgba(255,255,170,.45)";x.beginPath();x.arc(px,py,s,0,7);x.fill()}   // väčšie kamienky (ovplyvní hlavne B)
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t})();

  function grassDetail(mat, amt) { const prev = mat.onBeforeCompile; mat.onBeforeCompile = sh => { sh.uniforms.dTex = { value: DN }; sh.uniforms.dA = { value: amt };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vWp;varying float vDd;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvec4 wp4=modelMatrix*vec4(transformed,1.);vWp=wp4.xz;vDd=distance(wp4.xyz,cameraPosition);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D dTex;uniform float dA;varying vec2 vWp;varying float vDd;")
      .replace("#include <map_fragment>", `#include <map_fragment>
{float n1=1.-smoothstep(4.,40.,vDd),n2=1.-smoothstep(15.,110.,vDd);
 float f1=texture2D(dTex,vWp*2.6).r,f2=texture2D(dTex,vWp*.9+.37).r,cl=texture2D(dTex,vWp*.05).g,cm=texture2D(dTex,vWp*.27).g;
 float gm=((f1-.5)*1.1*n1+(f2-.5)*.7*n2)*(.35+dA*3.)+((cl-.5)*.8+(cm-.5)*.45)*dA*1.6;
 float sm=smoothstep(.015,.07,diffuseColor.r-diffuseColor.g);
 float s1=texture2D(dTex,vWp*1.15).b,s2=texture2D(dTex,vWp*.33+.21).b,rk=sin(dot(vWp,vec2(.62,.78))*38.+sin(vWp.x*.9)*2.);
 float s3=texture2D(dTex,vWp*.19+.6).b,rk2=sin(dot(vWp,vec2(.62,.78))*21.+sin(vWp.x*.5+vWp.y*.3)*3.);
 float sd=(s1-.5)*.6*n1+(s2-.5)*.45*n2+(s3-.5)*.3+rk*.04*n1+rk2*.05*n2+(cm-.5)*.25;
 diffuseColor.rgb*=mix(vec3(1.+gm),(1.+vec3(sd)+vec3(.04,.01,-.05)*(cl-.5)*4.)*vec3(1.07,1.02,.93),sm);}`) }; mat.customProgramCacheKey = () => "gd" + amt; return mat }
  return { tex: DN, grassDetail }
}
