{
// One point per place the camera stood, in metres (x right, y away, z up). "to" = floor markers: [room, x, y].
const P={
 living:{n:'סלון',at:[4.95,2.75],yaw:-12,to:[['kitchen',3.7,1.55],['balcony',4.35,5.3],['hall',6.9,.8]]},
 kitchen:{n:'מטבח',at:[3.35,1.25],yaw:-62,to:[['living',4.75,1.75],['hall',6.9,.72]]},
 balcony:{n:'מרפסת',at:[3.9,6.2],yaw:-18,to:[['living',4.45,5.3]]},
 hall:{n:'מסדרון',at:[7.95,1.05],yaw:12,to:[['living',7.06,.8],['bedroom',8.15,2.15],['bath',9.1,1]]},
 bedroom:{n:'חדר שינה',at:[8.6,3.35],yaw:60,to:[['hall',8.02,2.3]]},
 bath:{n:'מקלחת',at:[9.95,1.25],yaw:75,to:[['hall',9.2,1.02]]}};
const MAP={x0:-.3,x1:11.6,y0:-.3,y1:7.2},EYE=1.5,D=Math.PI/180,$=i=>document.getElementById(i);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,cv=$('view'),opt={antialias:false,powerPreference:'low-power'};
let gl=null;try{gl=cv.getContext('webgl',opt)||cv.getContext('experimental-webgl',opt)}catch{}
let cur=null,yaw=0,pitch=-12,zoom=1,vy=0,vp=0,walk=null,touched=false,dirty=true,W,H,fov;
// ---- drawing: one full-screen triangle, each pixel looks up its direction in the panorama
// if WebGL is missing or fails, flat() shows the same panoramas as plain pictures that slide sideways
let L={};const flat=()=>{gl=null;cv.style.opacity=0;document.body.classList.add('flat');dirty=true};
const setup=()=>{const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 q;void main(){q=p;gl_Position=vec4(p,0,1);}'));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 q;uniform sampler2D A,B;uniform vec3 R,U,F,oa,ob;uniform float m;
vec4 look(sampler2D s,vec3 d){d=normalize(d);return texture2D(s,vec2(fract(.5+atan(d.x,d.y)/6.2831853),.5-asin(clamp(d.z,-1.,1.))/3.1415927));}
void main(){vec3 d=normalize(F+q.x*R+q.y*U);vec4 c=look(A,d+oa);gl_FragColor=m>0.?mix(c,look(B,d+ob),m):c;}`));
gl.linkProgram(pr);gl.useProgram(pr);const u=n=>gl.getUniformLocation(pr,n);for(const n of['A','B','R','U','F','oa','ob','m'])L[n]=u(n);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);gl.uniform1i(L.B,1);};
if(gl)try{setup()}catch{flat()}else flat();
// fetched as data first, so the picture may be used by WebGL inside a sandboxed frame too
const img=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>Promise.race([i.decode?i.decode().catch(()=>{}):0,new Promise(r=>setTimeout(r,1500))]).then(()=>ok(i));i.onerror=no;i.src=src});
const pic=async src=>{let url;try{const r=await fetch(src);if(!r.ok)throw 0;url=URL.createObjectURL(await r.blob());return await img(url)}catch{return img(src)}finally{if(url)setTimeout(()=>URL.revokeObjectURL(url),20000)}};
const put=(r,i)=>{if(!gl){r.tex=true;dirty=true;return}r.tex=r.tex||gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,r.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);dirty=true};
const small=k=>P[k].s||(P[k].s=pic(`img/${k}-s.jpg`).then(i=>{if(!P[k].big)put(P[k],i)}));
const big=k=>P[k].b||(P[k].b=pic(`img/${k}.jpg`).then(i=>{if(gl&&gl.getParameter(gl.MAX_TEXTURE_SIZE)<i.width)return;if(gl&&k!==cur){P[k].b=null;return}P[k].big=true;put(P[k],i)}).catch(()=>{P[k].b=null}));
const size=()=>{const r=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*r;cv.height=H*r;if(gl)gl.viewport(0,0,cv.width,cv.height);dirty=true};
const basis=()=>{const a=yaw*D,b=pitch*D,c=Math.cos(b);return{F:[Math.sin(a)*c,Math.cos(a)*c,Math.sin(b)],R:[Math.cos(a),-Math.sin(a),0],U:[-Math.sin(a)*Math.sin(b),-Math.cos(a)*Math.sin(b),c]}};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],ease=t=>t<.5?2*t*t:1-2*(1-t)**2,near=a=>((a+540)%360+360)%360-180;
// after the first frame, make sure a picture was really drawn: a blank canvas falls back to flat()
let proved=false;const prove=()=>{proved=true;const c=new Uint8Array(4),seen=new Set;for(let i=1;i<8;i++)for(let j=1;j<8;j++){gl.readPixels(cv.width*i>>3,cv.height*j>>3,1,1,gl.RGBA,gl.UNSIGNED_BYTE,c);seen.add(c.join())}if(seen.size<4||gl.getError())flat()};
function draw(){
 fov=(W<H?86:66)/zoom;const t=Math.tan(fov/2*D),{F,R,U}=basis(),tx=t*W/H;
 if(gl){gl.uniform3fv(L.F,F);gl.uniform3fv(L.R,R.map(v=>v*tx));gl.uniform3fv(L.U,U.map(v=>v*t));
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,P[walk?walk.from:cur].tex);
 let m=0,oa=[0,0,0],ob=oa;if(walk){const e=walk.e;m=Math.min(1,Math.max(0,(e-.25)/.5));oa=walk.d.map(v=>v*e);ob=walk.d.map(v=>v*(e-1));gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,P[cur].tex)}
 gl.uniform1f(L.m,m);gl.uniform3fv(L.oa,oa);gl.uniform3fv(L.ob,ob);gl.drawArrays(gl.TRIANGLES,0,3);if(!proved)prove()}
 else{const h=H*180/fov/1.25,w=h*2,x=((yaw+180)%360+360)%360/360*w-W/2,y=(90-pitch)/180*h-H/2,z=document.body.style;z.backgroundImage=`url(img/${cur}.jpg),url(img/${cur}-s.jpg)`;z.backgroundSize=`${w}px ${h}px`;z.backgroundPosition=`${-x}px ${-Math.max(0,Math.min(h-H,y))}px`}
 for(const s of spots){const d=[s.x-P[cur].at[0],s.y-P[cur].at[1],-EYE],z=dot(d,F),x=(dot(d,R)/z/tx*.5+.5)*W,y=(.5-dot(d,U)/z/t*.5)*H,on=!walk&&z>.1&&x>-40&&x<W+40&&y>60&&y<H*1.7;s.el.style.visibility=on?'visible':'hidden';if(on)s.el.style.transform=`translate(${x}px,${Math.min(y,H-(W>760?120:185))}px)`}
 $('cone').style.rotate=yaw+'deg'}
// ---- moving between rooms
let spots=[];
const mark=()=>{$('room').textContent=P[cur].n;for(const b of document.querySelectorAll('[data-k]'))b.dataset.k===cur?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current');
 const c=$('rooms').querySelector('[aria-current]');$('rooms').scrollTo({left:c.offsetLeft-$('rooms').clientWidth/2+c.offsetWidth/2,behavior:still?'auto':'smooth'});
 const[a,b]=place(P[cur].at);$('cone').style.left=a;$('cone').style.top=b;
 $('spots').textContent='';spots=P[cur].to.map(([k,x,y])=>{const e=document.createElement('button'),i=document.createElement('i'),t=document.createElement('b');t.textContent=P[k].n;e.append(i,t);e.setAttribute('aria-label','מעבר אל '+P[k].n);e.style.visibility='hidden';e.onclick=()=>go(k,true);$('spots').append(e);return{x,y,el:e}})};
const place=([x,y])=>[(x-MAP.x0)/(MAP.x1-MAP.x0)*100+'%',(MAP.y1-y)/(MAP.y1-MAP.y0)*100+'%'];
let ticket=0;
async function go(k,step){
 if(k===cur||walk)return;const my=++ticket,wait=setTimeout(()=>$('load').hidden=false,350);touch();
 try{await(P[k].big?0:small(k))}catch{$('load').textContent='התמונה לא נטענה. בדקו את החיבור ונסו שוב.';clearTimeout(wait);$('load').hidden=false;setTimeout(()=>{$('load').hidden=true;$('load').textContent='טוען את הסיור'},3000);P[k].s=null;return}
 clearTimeout(wait);$('load').hidden=true;if(my!==ticket)return;
 const from=cur;cur=k;vy=vp=0;
 if(from&&!still){const a=P[from].at,b=P[k].at,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),s=step?.62:0,head=Math.atan2(dx,dy)/D;
  walk={from,d:[dx/l*s,dy/l*s,0],e:0,t0:performance.now(),ms:step?1150:600,y0:yaw,y1:yaw+(step?near(head-yaw):near(P[k].yaw-yaw)),p0:pitch}}
 else yaw=P[k].yaw;
 mark();dirty=true;big(k).then(()=>P[k].to.forEach(([n])=>small(n).catch(()=>{P[n].s=null})))}
const touch=()=>{if(!touched){touched=true;$('hint').classList.add('off')}};
// ---- looking around
const ptr=new Map;let gap=0,last=0;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);vy=vp=0;gap=0;touch();close()};
cv.onpointermove=e=>{const p=ptr.get(e.pointerId);if(!p||walk)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);
 if(ptr.size===2){const[a,b]=[...ptr.values()],g=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)zoom=Math.min(2.2,Math.max(.85,zoom*g/gap));gap=g}
 else{const k=fov/H;vy=-dx*k;vp=dy*k;yaw+=vy;pitch+=vp;last=performance.now()}dirty=true};
cv.onpointerup=cv.onpointercancel=e=>{ptr.delete(e.pointerId);gap=0;if(performance.now()-last>60)vy=vp=0};
cv.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.min(2.2,Math.max(.85,zoom*Math.exp(-e.deltaY*.0012)));dirty=true;touch()},{passive:false});
cv.onkeydown=e=>{const k={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[e.key];if(k){yaw+=k[0];pitch+=k[1];dirty=true;touch();e.preventDefault()}};
function tick(now){
 if(walk){const t=Math.min(1,(now-walk.t0)/walk.ms);walk.e=ease(t);yaw=walk.y0+(walk.y1-walk.y0)*ease(Math.min(1,t*1.5));pitch=walk.p0+(-12-walk.p0)*walk.e;if(t===1){const o=P[walk.from];walk=null;if(o.big&&gl){gl.deleteTexture(o.tex);o.tex=null;o.big=false;o.b=o.s=null}}dirty=true}
 else if(!ptr.size&&(Math.abs(vy)>.01||Math.abs(vp)>.01)){yaw+=vy;pitch+=vp;vy*=.93;vp*=.93;dirty=true}
 else if(!touched&&!still&&now<25000){yaw+=.035;dirty=true}
 pitch=Math.max(-75,Math.min(75,pitch));if(dirty&&cur&&P[cur].tex){dirty=false;try{draw()}catch(e){if(!gl)throw e;flat()}}requestAnimationFrame(tick)}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();walk=null;for(const k in P)P[k].tex=P[k].tex&&true;flat()});
// ---- controls
const btn=(k,cls)=>{const b=document.createElement('button');b.dataset.k=k;b.onclick=()=>go(k,false);if(cls){const[x,y]=place(P[k].at);b.style.left=x;b.style.top=y;b.setAttribute('aria-label',P[k].n)}else b.textContent=P[k].n;return b};
for(const k in P){$('rooms').append(btn(k));$('dots').append(btn(k,1))}
const close=()=>{$('plan').classList.remove('on');$('mapb').setAttribute('aria-expanded','false');$('note').hidden=true};
$('mapb').onclick=()=>{const on=!$('plan').classList.contains('on');close();touch();$('plan').classList.toggle('on',on);$('mapb').setAttribute('aria-expanded',on)};
$('ask').onclick=()=>{const h=$('note').hidden;close();touch();if(h){$('note').textContent='בסיור של נכס אמיתי הכפתור הזה פותח וואטסאפ למתווך, עם הודעה מוכנה ושם הנכס.';$('note').hidden=false}};
addEventListener('keydown',e=>e.key==='Escape'&&close());addEventListener('resize',size);
size();yaw=P.living.yaw;$('load').hidden=false;
small('living').then(()=>{$('load').hidden=true;cur='living';mark();dirty=true;big('living').then(()=>P.living.to.forEach(([n])=>small(n)))}).catch(()=>$('load').textContent='הסיור לא נטען. רעננו את העמוד.');
requestAnimationFrame(tick);
window.tour={go,set:(y,p)=>{yaw=y;pitch=p;touch();dirty=true},get walking(){return !!walk}};
}
