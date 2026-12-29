(()=>{
const EN=document.documentElement.lang==='en',tr=(j,e)=>EN?e:j;
const D=JSON.parse(document.getElementById('d').textContent),$=s=>document.querySelector(s),box=$('.view'),cv=$('canvas'),img=box.querySelector('img');
try{const s=sessionStorage.getItem(EN?'list_en':'list');if(s)for(const a of document.querySelectorAll('[data-back]'))a.href='../../?'+s}catch(e){}
const pre=$('.ai pre'),cp=$('#copy');
cp.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(pre.textContent)}catch(e){const r=document.createRange();$('.ai details').open=true;r.selectNodeContents(pre);const s=getSelection();s.removeAllRanges();s.addRange(r);ok=document.execCommand&&document.execCommand('copy')}cp.textContent=ok?tr('コピーしました','Copied'):tr('コピーできませんでした。下の文を選んでコピーしてください','Could not copy. Select the text below and copy it');setTimeout(()=>cp.textContent=tr('AIに渡す文をコピー','Copy text for AI'),2600)};
let cur=0;const sel=$('#var');
function files(){const f=D.f[cur];const a=document.querySelectorAll('.dl a');a[0].href=f.step;a[1].href=f.stl;if(f.c3){a[2].href=f.c3;a[2].querySelector('small').textContent=f.ck}a[0].querySelector('small').textContent=f.sk;a[1].querySelector('small').textContent=f.tk;pre.textContent=f.ai}
const metal=new Set(D.metal),clear=new Set(['#b9d2cf','#dfe8ee','#f0e7c0','#eef0e6']),resin={ws2812c2020:['#c9cbbf',.6]};
const gl=cv.getContext('webgl2',{antialias:true,alpha:false});
const fail=m=>{cv.style.visibility='hidden';img.style.display='';$('#msg').textContent=m;$('#t3').setAttribute('aria-pressed',false);$('#tp').setAttribute('aria-pressed',true)};
if(sel)sel.onchange=()=>{cur=+sel.value;files();load()};
if(!gl||!window.DecompressionStream){fail(tr('このブラウザーでは3D表示が使えません。写真を表示しています。','This browser cannot show the 3D view. Showing an image instead.'));$('#t3').disabled=true}
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
let P1,P2,vaoM,vaoG,M=null,yaw=-1.0,el=.55,dist=1,showD=true,tk=0;
if(gl){
P1=prog(`layout(location=0)in vec3 p;layout(location=1)in vec3 n;uniform mat4 m;uniform vec3 lo;uniform float s;out vec3 w,N;void main(){w=lo+p*s;N=n;gl_Position=m*vec4(w,1.);}`,
`in vec3 w,N;uniform vec3 eye,col,X,Y;uniform float met,al;out vec4 o;
float sky(vec3 r,vec3 v){float a=dot(r,X),b=r.z;return .30+.45*smoothstep(-.3,.9,b)+.85*smoothstep(.55,.8,dot(r,normalize(Y*-.5+X*-.55+vec3(0,0,.9))))+.35*smoothstep(.75,.9,a)-.22*smoothstep(.05,-.5,b);}
void main(){vec3 n=normalize(N),v=normalize(eye-w);if(dot(n,v)<0.)n=-n;
vec3 l1=normalize(X*-.55+v*.55+vec3(0,0,.75)),l2=normalize(X*.9+vec3(0,0,.25));float d=max(dot(n,l1),0.)*.78+max(dot(n,l2),0.)*.22,h=.34+.22*n.z;
float f=pow(1.-max(dot(n,v),0.),4.);vec3 r=reflect(-v,n);float e=sky(r,v);
vec3 c=(col*.965+.022)*(d+h);c+=vec3(1)*(pow(max(dot(n,normalize(l1+v)),0.),48.)*.22+f*.10*e);
vec3 k=col*(e*.92+d*.28+.10);c=mix(c,k,met);c=c/(1.+max(c-.75,0.)*.55);o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),al<1.?al+(1.-al)*.7*pow(1.-abs(dot(n,v)),2.):1.);}`);
P2=prog(`layout(location=0)in vec2 p;uniform mat4 m;uniform vec3 c;uniform float R;out vec2 w;void main(){w=c.xy+p*R;gl_Position=m*vec4(w,c.z,1.);}`,
`in vec2 w;uniform vec3 c;uniform vec4 bb;uniform float R;out vec4 o;float g(float k,float t){vec2 a=w/k,f=fwidth(a),q=abs(fract(a-.5)-.5)/f;return(1.-min(min(q.x,q.y)/t,1.))*(1.-smoothstep(.12,.4,max(f.x,f.y)));}
void main(){vec3 b=vec3(.830,.857,.884);float l=max(g(1.,1.)*.10,g(10.,1.5)*.42);vec2 q=max(max(bb.xy-w,w-bb.zw),0.);float sh=.20*exp(-dot(q,q)/(R*R*.0022));o=vec4(mix(b,vec3(.30,.38,.50),l)*(1.-sh),1.-smoothstep(.55,1.,length(w-c.xy)/R));}`);
vaoG=gl.createVertexArray();gl.bindVertexArray(vaoG);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null)}
async function load(){
  if(!gl||!window.DecompressionStream)return;const my=++tk;$('#msg').textContent=tr('3Dを読み込んでいます','Loading 3D model');
  try{const r=await fetch((D.r||'../../')+'catalog/mesh/'+D.f[cur].n+'.bin');if(!r.ok)throw 0;const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();if(my!==tk)return;
  const U=new Uint8Array(b),hl=new DataView(b).getUint32(2,true),H=JSON.parse(new TextDecoder().decode(U.subarray(6,6+hl)));let o=6+hl;const V=H.v,I=H.i,S=new Uint8Array(V*12),S16=new Uint16Array(S.buffer),S8=new Int8Array(S.buffer);
  for(let a=0;a<3;a++){let c=0;for(let i=0;i<V;i++){c=(c+U[o+i]+(U[o+V+i]<<8))&65535;S16[i*6+a]=c}o+=2*V}
  for(let a=0;a<3;a++){for(let i=0;i<V;i++)S8[i*12+8+a]=U[o+i];o+=V}
  const J=new Uint32Array(I);let c=0;for(let i=0;i<I;i++){const z=(U[o+i]|U[o+I+i]<<8|U[o+2*I+i]<<16|U[o+3*I+i]<<24)>>>0;c+=(z>>>1)^-(z&1);J[i]=c}
  if(M){gl.deleteBuffer(M.a);gl.deleteBuffer(M.b);gl.deleteVertexArray(vaoM)}
  vaoM=gl.createVertexArray();gl.bindVertexArray(vaoM);const A=gl.createBuffer(),B=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,A);gl.bufferData(gl.ARRAY_BUFFER,S,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.UNSIGNED_SHORT,true,12,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,12,8);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,B);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,J,gl.STATIC_DRAW);gl.bindVertexArray(null);
  const lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
  const rs=resin[D.f[cur].n];M={a:A,b:B,H,hi:D.f[cur].hi,dm:D.f[cur].dm,g:H.g.map(g=>({c:lin(rs&&clear.has(g[0])?rs[0]:g[0]),m:metal.has(g[0])?1:0,a:clear.has(g[0])?rs?rs[1]:.38:1,o:g[1],n:g[2]})).sort((a,b)=>b.a-a.a)};
  $('#msg').textContent='';mode(true);view()}catch(e){if(my===tk)fail(tr('3Dを読み込めませんでした。写真を表示しています。通信を確かめて、ページを開き直してください。','Could not load the 3D model. Showing an image instead. Check your connection and reload the page.'))}
}
const lab=[0,1,2].map(()=>{const e=document.createElement('div');e.className='d';e.hidden=true;box.append(e);return e});
const mul=(a,b)=>{const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];r[i*4+j]=s}return r};
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nz=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
function cam(asp){const lo=M.H.lo,hi=M.hi,c=lo.map((x,i)=>(x+hi[i])/2),d=[Math.cos(el)*Math.cos(yaw),Math.cos(el)*Math.sin(yaw),Math.sin(el)],X=nz(crs([0,0,1],d)),Y=crs(d,X),th=Math.tan(.24);let k=0;
  for(let i=0;i<8;i++){const p=sub([i&1?hi[0]:lo[0],i&2?hi[1]:lo[1],i&4?hi[2]:lo[2]],c),z=dot(p,d);k=Math.max(k,z+Math.abs(dot(p,X))/(th*asp),z+Math.abs(dot(p,Y))/th)}
  const L=k*1.28*dist,eye=c.map((x,i)=>x+d[i]*L),R=Math.hypot(...sub(hi,lo)),n=Math.max(L-R*8,L*.02),f=L+R*9;
  const vm=[X[0],Y[0],d[0],0,X[1],Y[1],d[1],0,X[2],Y[2],d[2],0,-dot(X,eye),-dot(Y,eye),-dot(d,eye),1],pm=[1/(th*asp),0,0,0,0,1/th,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0];return{m:mul(pm,vm),eye,X,Y,d,c,R}}
let raf=0;const view=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})};
function paint(){if(!M||cv.style.visibility==='hidden')return;const w=box.clientWidth,h=box.clientHeight,r=Math.min(devicePixelRatio||1,2);if(cv.width!==(w*r|0)||cv.height!==(h*r|0)){cv.width=w*r|0;cv.height=h*r|0}
  const C=cam(w/h),lo=M.H.lo,hi=M.hi;gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.830,.857,.884,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  if(el>0){gl.useProgram(P2.p);gl.bindVertexArray(vaoG);gl.uniformMatrix4fv(P2.u.m,false,C.m);gl.uniform3f(P2.u.c,C.c[0],C.c[1],lo[2]-C.R*.001);gl.uniform4f(P2.u.bb,lo[0],lo[1],hi[0],hi[1]);gl.uniform1f(P2.u.R,C.R*3.2);gl.depthMask(false);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthMask(true)}
  gl.useProgram(P1.p);gl.bindVertexArray(vaoM);const u=P1.u;gl.uniformMatrix4fv(u.m,false,C.m);gl.uniform3fv(u.lo,lo);gl.uniform1f(u.s,M.H.s);gl.uniform3fv(u.eye,C.eye);gl.uniform3fv(u.X,C.X);gl.uniform3fv(u.Y,C.Y);
  for(const g of M.g){gl.uniform3fv(u.col,g.c);gl.uniform1f(u.met,g.m);gl.uniform1f(u.al,g.a);const dr=()=>gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,g.o*4);if(g.a===1)dr();else{gl.depthMask(false);gl.enable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,2);gl.cullFace(gl.FRONT);dr();gl.cullFace(gl.BACK);dr();gl.disable(gl.CULL_FACE);gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true)}}
  const sx=C.d[0]>0,sy=C.d[1]>0,z=el>0?lo[2]:hi[2],fx=sx?hi[0]:lo[0],fy=sy?hi[1]:lo[1],bx=C.X[0]>0?hi[0]:lo[0],by=C.X[1]>0?hi[1]:lo[1];
  const Q=[[[C.c[0],fy,z],hi[0]-lo[0],tr('横','X')],[[fx,C.c[1],z],hi[1]-lo[1],tr('奥行','Y')],[[bx,by,C.c[2]],hi[2]-lo[2],tr('高さ','Z')]];const pos=[];
  Q.forEach(([p,v,t],i)=>{if(M.dm)v=M.dm[i];const e=lab[i];if(!showD){e.hidden=true;return}const a=[0,1,3].map(k=>C.m[k]*p[0]+C.m[4+k]*p[1]+C.m[8+k]*p[2]+C.m[12+k]);let x=(a[0]/a[2]*.5+.5)*w,y=(.5-a[1]/a[2]*.5)*h;e.hidden=false;e.textContent=t+' '+(v>=100?v.toFixed(0):v.toFixed(1));const W=e.offsetWidth,Hh=e.offsetHeight;
    if(i===2)x+=W/2+8;else y+=Hh/2+8;x=Math.min(w-W/2-4,Math.max(W/2+4,x));y=Math.min(h-Hh/2-4,Math.max(Hh/2+4,y));for(const o of pos)if(Math.abs(o.x-x)<(o.W+W)/2+3&&Math.abs(o.y-y)<Hh+3)y=o.y+(y<o.y||o.y+Hh*2>h?-1:1)*(Hh+4);pos.push({x,y,W});e.style.transform=`translate(${x-W/2}px,${y-Hh/2}px)`})}
function mode(d){cv.style.visibility=d?'':'hidden';img.style.display=d?'none':'';$('#t3').setAttribute('aria-pressed',d);$('#tp').setAttribute('aria-pressed',!d);if(!d)lab.forEach(e=>e.hidden=true);view()}
$('#t3').onclick=()=>M?mode(true):load();$('#tp').onclick=()=>mode(false);$('#td').onclick=e=>{showD=!showD;e.target.setAttribute('aria-pressed',showD);view()};
const zoom=k=>{dist=Math.min(3,Math.max(.18,dist*k));view()};$('#zi').onclick=()=>zoom(.8);$('#zo').onclick=()=>zoom(1.25);$('#rs').onclick=()=>{yaw=-1;el=.55;dist=1;view()};
const pt=new Map;let pd=0;cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);pd=0};cv.onpointerup=cv.onpointercancel=e=>{pt.delete(e.pointerId);pd=0};
const turn=(x,y)=>{yaw-=x;el=Math.min(1.55,Math.max(-1.55,el+y));view()};
cv.onpointermove=e=>{const o=pt.get(e.pointerId);if(!o)return;pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1)turn((e.clientX-o[0])*.009,(e.clientY-o[1])*.009);else{const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom(pd/d);pd=d}};
cv.addEventListener('wheel',e=>{if(document.activeElement!==cv&&!e.ctrlKey)return;e.preventDefault();zoom(Math.exp(e.deltaY*.0012))},{passive:false});
cv.onkeydown=e=>{const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(k){e.preventDefault();turn(...k)}else if(e.key==='+'||e.key===';')zoom(.85);else if(e.key==='-')zoom(1.18)};
new ResizeObserver(view).observe(box);window.__v=(a,b,c)=>{yaw=a;el=b;dist=c||1;paint()};files();load();
})();
