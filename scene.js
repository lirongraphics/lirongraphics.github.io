/* The street is a set of path-traced photographs of one place, each lit by a single light.
   They are added together here in linear light, so the hour, the lamps and the shutter can change while you scroll. */
import { street as INFO, turn as TURN } from './info.js';
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hex = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)), lerp = (a, b, t) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t;

/* light gains per hour: sky, sun, morning, inside, sign, street lamps; then the sky's colours from top to horizon */
const LOOK = {
  dusk: { sky: [.95, 1.0, 1.12], sun: [.86, .84, .84], morn: [0, 0, 0], ins: .5, sign: .12, lamp: 0, a: hex('#4f7f9f'), b: hex('#c4ab98'), c: hex('#ffb27a'), cloud: .5 },
  close: { sky: [.30, .40, .62], sun: [.05, .04, .03], morn: [0, 0, 0], ins: .85, sign: .8, lamp: .35, a: hex('#1c3a5c'), b: hex('#54617f'), c: hex('#c98a78'), cloud: .4 },
  night: { sky: [.055, .105, .20], sun: [0, 0, 0], morn: [0, 0, 0], ins: 1, sign: 1, lamp: 1.35, a: hex('#050d1d'), b: hex('#0e2038'), c: hex('#2c3346'), cloud: .25 },
  dawn: { sky: [0, 0, 0], sun: [0, 0, 0], morn: [1, 1, 1.03], ins: .35, sign: 0, lamp: 0, a: hex('#6ba5d2'), b: hex('#bcd2dc'), c: hex('#f4e4cc'), cloud: .8 },
  flat: { sky: [1.5, 1.45, 1.4], sun: [.12, .12, .13], morn: [0, 0, 0], ins: .35, sign: 0, lamp: 0, a: hex('#aeb9bd'), b: hex('#bcc1c0'), c: hex('#c8c6bf'), cloud: .1 }
};
LOOK.day = { sky: [1.0, 1.12, 1.3], sun: [1.0, .98, .95], morn: [0, 0, 0], ins: .4, sign: 0, lamp: 0, a: hex('#3f86bd'), b: hex('#a5c8da'), c: hex('#dce4e0'), cloud: .7 };
export const mix = (a, b, t) => { const A = LOOK[a], B = LOOK[b], o = { shut: 0 }; for (const k in A) o[k] = lerp(A[k], B[k], t); return o; };

const CAM = { wide: { p: [2.35, -13.2, 1.62], yaw: .0454233, f: 31, sw: 36, sh: 20.25, sy: .0573482 * 36, w: 1920, h: 1080 }, tall: { p: [.8, -17.6, 1.62], yaw: Math.atan2(.82, 17.6), f: 36, sw: 36 * 1080 / 2340, sh: 36, sy: 2.58 / Math.hypot(.82, 17.6) * 36, w: 1080, h: 2340 } };

const shot = (p, at, f, w, h) => { const dx = at[0] - p[0], dy = -p[1], d = Math.hypot(dx, dy), wide = w > h; return { p, yaw: Math.atan2(-dx, dy), f, sw: wide ? 36 : 36 * w / h, sh: wide ? 36 * h / w : 36, sy: (at[1] - p[2]) / d * f, w, h }; };
Object.assign(CAM, {
  'white-wide': shot([2.1, -9.6, 1.6], [1.9, 2.25], 27, 1920, 1080), 'white-tall': shot([.5, -15.2, 1.6], [.05, 4.1], 36, 1080, 2340)
});

const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;varying vec2 v;
uniform sampler2D tSky,tSun,tIn,tSign,tLamp,tMorn,tA,tShut,tWin,tText;
uniform float sSky,sSun,sIn,sSign,sLamp,sMorn,gIn,gSign,gLamp,shut,hasWin,cloud,time,flatten,exposure,pale;
uniform vec3 gSky,gSun,gMorn,skA,skB,skC,cam;uniform vec4 crop,rShut,rWin,lens;uniform float yaw,roll,aspect;uniform vec2 px;
vec3 un(vec3 c,float s){return pow(c,vec3(2.2))*s;}
vec2 plane(vec2 u,float y){vec3 d=vec3((u.x-.5)*lens.x/lens.z,1.,((u.y-.5)*lens.y+lens.w)/lens.z);vec2 w=vec2(d.x*cos(yaw)-sin(yaw),d.x*sin(yaw)+cos(yaw));float t=(y-cam.y)/w.y;return vec2(cam.x+t*w.x,cam.z+t*d.z);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 txt(vec2 w){vec2 t=vec2((w.x+4.2)/8.4,(w.y-2.5)/2.1);return texture2D(tText,vec2(t.x,t.y)).rgb*step(0.,t.x)*step(t.x,1.)*step(0.,t.y)*step(t.y,1.);}
vec3 row(sampler2D t,vec2 q,float i,float n,float s){return un(texture2D(t,vec2(q.x,(n-1.-i+clamp(q.y,.004,.996))/n)).rgb,s);}
void main(){
 vec2 c=v-.5;c.x*=aspect;float cr=cos(roll),sr=sin(roll);c=vec2(c.x*cr-c.y*sr,c.x*sr+c.y*cr);c.x/=aspect;vec2 u=crop.xy+(c+.5)*crop.zw;
 vec3 sky=un(texture2D(tSky,u).rgb,sSky),sun=un(texture2D(tSun,u).rgb,sSun),ins=un(texture2D(tIn,u).rgb,sIn),sg=un(texture2D(tSign,u).rgb,sSign),lm=un(texture2D(tLamp,u).rgb,sLamp),mo=un(texture2D(tMorn,u).rgb,sMorn);float a=texture2D(tA,u).r;
 vec2 qw=(u-rWin.xy)/rWin.zw;if(hasWin>.5&&qw.x>0.&&qw.x<1.&&qw.y>0.&&qw.y<1.){sky=row(tWin,qw,0.,5.,sSky);sun=row(tWin,qw,1.,5.,sSun);ins=row(tWin,qw,2.,5.,sIn);lm=row(tWin,qw,3.,5.,sLamp);mo=row(tWin,qw,4.,5.,sMorn);}
 vec2 o=plane(u,.0);float inside=step(-3.19,o.x)*step(o.x,3.19)*step(.06,o.y)*step(o.y,2.79);
 vec2 f=plane(u,-.17);vec2 l=plane(u,-.235);float onF=step(-3.45,f.x)*step(f.x,3.45)*step(3.085,f.y)*step(f.y,4.015);
 vec3 T=txt(l);float m=smoothstep(.12,.88,T.r);
 if(onF>.5){sun*=1.-.8*txt(f+vec2(.066,.03)).b;mo*=1.-.7*txt(f+vec2(-.06,.034)).b;sky*=1.-.35*txt(f+vec2(0.,.03)).b;sg*=.22+2.1*txt(f).g;}
 float below=2.79-shut*2.75;vec3 col=sky*gSky+sun*gSun+mo*gMorn+sg*gSign+lm*gLamp+ins*gIn*mix(1.-.93*shut,1.,inside);
 vec2 qs=(u-rShut.xy)/rShut.zw;
 if(inside>.5&&o.y>below&&shut>.001){vec3 k=row(tShut,qs,0.,4.,sSky)*(gSky+gSun*.7)+row(tShut,qs,1.,4.,sMorn)*gMorn+row(tShut,qs,2.,4.,sSign)*gSign+row(tShut,qs,3.,4.,sLamp)*gLamp;float e=o.y-below;k*=mix(.25,1.,smoothstep(.0,.012,e))*mix(1.25,1.,step(.085,e));col=k;}
 else if(inside>.5&&shut>.001)col*=mix(1.,.55,smoothstep(.35,.0,below-o.y));
 /* letters: painted metal by day, lit from inside at night; the light on them is the light on the board behind */
 vec3 cool=sky*gSky,hot=sun*gSun+lm*gLamp,am=mo*gMorn;vec3 lit=(cool.g+cool.b)*7.5*vec3(.96,1.,1.03)+(hot.g+hot.b)*6.5*vec3(1.22,1.,.74)+(am.g+am.b)*8.*vec3(1.06,1.,.92);lit=min(lit,vec3(1.25,1.15,1.05));lit=max(lit,vec3(1.,.97,.91)*pale*(1.-clamp(gSign,0.,1.)));
 vec2 dd=vec2(cam.x-l.x,cam.z-l.y)*.0052;float side=max(max(txt(l-dd*.4).r,txt(l-dd*.7).r),txt(l-dd).r);side=smoothstep(.12,.88,side)*(1.-m);
 col=mix(col,lit*.22+vec3(.5,.26,.1)*gSign*.35,side);
 float edge=clamp((T.b-.55)*2.2,0.,1.);col=mix(col,lit*mix(.8,.95,edge)+vec3(1.,.80,.56)*gSign*mix(1.0,1.9,edge),m);
 col+=vec3(1.,.62,.32)*gSign*T.g*.10*(1.-m);
 vec2 rf=vec2(f.x,-.28-f.y);float n=vn(vec2(u.x*90.,u.y*340.));vec3 R=txt(rf+vec2((n-.5)*.08,(n-.5)*.22));col+=vec3(1.,.66,.36)*gSign*R.g*.16*step(f.y,-.5);
 if(a<.998&&plane(u,.16).y>.1){float hz=clamp((u.y-.36)/.64,0.,1.);vec3 s=mix(mix(skC,skB,smoothstep(0.,.45,hz)),skA,smoothstep(.3,1.,hz));float w=fb(vec2(u.x*3.*lens.x/lens.y+time*.01,u.y*9.));s=mix(s,mix(skC,vec3(dot(skC,vec3(.33)))*1.15,.5),smoothstep(.5,.8,w)*cloud*.55);col+=s*(1.-a);}
 vec2 q=v-.5;col*=1.-.28*dot(q,q)*2.;col*=exposure;
 col=clamp((col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),0.,1.);col=pow(col,vec3(1./2.2));
 col=mix(col,(vec3(dot(col,vec3(.3,.59,.11)))*.42+col*.58)*.74+.2,flatten);
 col+=(h2(v*px+fract(time)*17.)-.5)*mix(.022,.05,flatten);gl_FragColor=vec4(col,1.);}`;

export async function build({ name, type, small }) {
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('no WebGL');
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P); gl.useProgram(P); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = {}, U = n => at[n] ??= gl.getUniformLocation(P, n), f1 = (n, v) => gl.uniform1f(U(n), v), f3 = (n, v) => gl.uniform3f(U(n), ...v), f4 = (n, v) => gl.uniform4f(U(n), ...v);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const tex = src => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); put(src); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); return t; };
  const put = src => src ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3));
  const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => { }) : Promise.resolve()).then(() => ok(i)); i.onerror = () => no(new Error('missing ' + src)); i.src = src; });
  const info = INFO, sets = {}, KEYS = ['Sky', 'Sun', 'In', 'Sign', 'Lamp', 'Morn', 'A', 'Shut'], FILE = { Sky: 'sky', Sun: 'sun', In: 'in', Sign: 'sign', Lamp: 'lamp', Morn: 'morn', A: 'a', Shut: 'shut' };
  let onload = () => { }; const load = view => sets[view] ??= { ready: Promise.all(KEYS.map(k => img(`img/s/${view}-${FILE[k]}.webp`))).then(a => { sets[view].tex = Object.fromEntries(a.map((i, n) => [KEYS[n], tex(i)])); onload(); }), win: {} };
  const windows = (view, t) => { const S = sets[view]; if (!S || view.includes('-') || S.win[t] !== undefined) return; S.win[t] = null; img(`img/s/${view}-w-${t}.webp`).then(i => { S.win[t] = tex(i); onload(); }).catch(() => { }); };

  /* sign text: sharp, slightly soft (for shadows and the bevel) and very soft (for the glow), one per channel */
  const W = 2048, H = 512, mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }, [tc, tg] = mk(W, H), blurOf = (c, k) => { let [w, h] = [c.width, c.height], s = c; while (k > 1) { w = Math.max(8, w >> 1); h = Math.max(8, h >> 1); const [n, g] = mk(w, h); g.drawImage(s, 0, 0, w, h); s = n; k /= 2; } let b = s; for (const m of [2, 4]) { const [n, g] = mk(Math.min(W, w * m), Math.min(H, h * m)); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, n.width, n.height); b = n; } return b; };
  let tText = null, words = '';
  const setSign = s => {
    if (s === words && tText) return; words = s; tg.globalCompositeOperation = 'source-over'; tg.fillStyle = '#000'; tg.fillRect(0, 0, W, H);
    const [mc, mg] = mk(W, H); let px = H * .31; mg.font = `800 ${px}px Heebo`; const max = W * .75, w = mg.measureText(s).width; if (w > max) px *= max / w; mg.font = `800 ${px}px Heebo`; mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.direction = /[֐-׿]/.test(s) ? 'rtl' : 'ltr'; mg.fillStyle = '#fff'; mg.fillText(s, W / 2, H * .51);
    tg.globalCompositeOperation = 'lighter'; const add = (c, col) => { const [n, g] = mk(W, H); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, W, H); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, W, H); tg.drawImage(n, 0, 0); };
    add(mc, '#f00'); add(blurOf(mc, 32), '#0f0'); add(blurOf(mc, 4), '#00f');
    gl.activeTexture(gl.TEXTURE9); if (!tText) tText = tex(tc); else { gl.bindTexture(gl.TEXTURE_2D, tText); put(tc); } gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  };
  let kind = type; const T0 = performance.now();
  /* crop: middle of the picture (0..1, y up) and how much of its width is seen */
  const street = (g, w, h, look, s) => {
    const V = s.view, S = sets[V]; if (!S?.tex) { load(V); return false; } const C = CAM[V], J = info[V]; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h);
    let cw = s.w, ch = cw * (h / w) * (C.w / C.h); if (ch > 1) { cw /= ch; ch = 1; } if (cw > 1) { ch /= cw; cw = 1; } const x = clamp(s.x - cw / 2, 0, 1 - cw), y = clamp(s.y - ch / 2, 0, 1 - ch); f4('crop', [x, y, cw, ch]); S.crop = [x, y, cw, ch];
    KEYS.forEach((k, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, S.tex[k]); gl.uniform1i(U('t' + k), i); if (i < 6) f1('s' + k, J[FILE[k]]); });
    windows(V, kind); const win = S.win[kind]; gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, win || S.tex.A); gl.uniform1i(U('tWin'), 8); f1('hasWin', win ? 1 : 0); f4('rWin', J.win || [0, 0, 1, 1]); f4('rShut', J.shut);
    gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, tText); gl.uniform1i(U('tText'), 9);
    f3('gSky', look.sky); f3('gSun', look.sun); f3('gMorn', look.morn); f1('gIn', look.ins); f1('gSign', look.sign); f1('gLamp', look.lamp); f3('skA', look.a); f3('skB', look.b); f3('skC', look.c); f1('cloud', look.cloud); f1('shut', look.shut || 0);
    f3('cam', C.p); f1('yaw', C.yaw); f4('lens', [C.sw, C.sh, C.f, C.sy]); f1('roll', s.roll || 0); f1('aspect', w / h); f1('flatten', s.flat || 0); f1('exposure', s.exp || .82); f1('pale', V.startsWith('white') ? .92 : 0); f1('time', s.t ?? (performance.now() - T0) / 1000); gl.uniform2f(U('px'), w, h);
    gl.drawArrays(gl.TRIANGLES, 0, 3); g.drawImage(cv, 0, 0, w, h, 0, 0, w, h); return true;
  };
  /* how high the top of the sign is in the picture (0..1, y up), at its nearer end */
  const signTop = view => { const C = CAM[view]; return Math.max(...[-3.45, 3.45].map(x => { const dx = x - C.p[0], dy = -.17 - C.p[1], F = -dx * Math.sin(C.yaw) + dy * Math.cos(C.yaw); return ((4.05 - C.p[2]) / F * C.f - C.sy) / C.sh + .5; })); };
  /* where a point of the street lands on screen */
  const project = (view, x, y, z, w, h) => { const C = CAM[view], c = sets[view]?.crop || [0, 0, 1, 1], dx = x - C.p[0], dy = y - C.p[1], X = dx * Math.cos(C.yaw) + dy * Math.sin(C.yaw), F = -dx * Math.sin(C.yaw) + dy * Math.cos(C.yaw), u = X / F * C.f / C.sw + .5, v = ((z - C.p[2]) / F * C.f - C.sy) / C.sh + .5; return [(u - c[0]) / c[2] * w, (1 - (v - c[1]) / c[3]) * h]; };

  setSign(name); await load(small ? 'white-tall' : 'white-wide').ready;
  return { canvas: cv, street, project, signTop, load, setSign, setType: t => { kind = t; }, set onload(f) { onload = f; } };
}

/* ---------- products: turntable photographs, with the business name laid on the label ---------- */
const N = 60, REST = 56, EYE = [0, -4.6, 1.35], AIM = .47, FL = 100 / 36, pitch = Math.atan2(EYE[2] - AIM, 4.6), cp = Math.cos(pitch), sp = Math.sin(pitch);
const cupR = z => .262 + (z - .02) / .84 * .09 + .0095;
const LABEL = {
  clinic: { at: (u, v) => { const a = -Math.PI / 2 + (u - .5) * 2.3; return [.3026 * Math.cos(a), .3026 * Math.sin(a), .12 + v * .36]; }, ar: 2.3 * .3026 / .36, sub: 'SERUM  30 ml', ink: '#2b2622', size: .34 },
  cafe: { at: (u, v) => { const a = -Math.PI / 2 + (u - .5) * 2.1, z = .26 + v * .35, r = cupR(z); return [r * Math.cos(a), r * Math.sin(a), z]; }, ar: 2.1 * .312 / .35, ink: '#2a150a', size: .42 },
  garage: { at: (u, v) => [-.28 + u * .56, -.2325, .017 + v * .12], ar: .56 / .12, ink: '#17191b', size: .72 },
  realty: { at: (u, v) => [-.6 + u * 1.2, -.501, .008 + v * .114], ar: 1.2 / .114, ink: '#2b1608', size: .74 },
  other: { at: (u, v) => [-.4 + u * .8, -.3212, .04 + v * .26], ar: .8 / .26, ink: '#2c1809', size: .62 }
};
const eye = (p, a, S) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] * c - p[1] * s, y = p[0] * s + p[1] * c, dy = y - EYE[1], dz = p[2] - EYE[2], F = dy * cp - dz * sp, V = dy * sp + dz * cp; return [(x / F * FL + .5) * S, (.5 - V / F * FL) * S]; };
export const restAngle = (REST - N) / N * 2 * Math.PI;
export const product = onload => {
  const sets = {}, labels = {};
  /* 60 angles in five sheets of twelve; cells are cut to the part of the picture that holds something */
  const crops = TURN;
  const need = k => {
    if (sets[k]) return sets[k]; const o = sets[k] = { full: Array(N), wire: Array(N) };
    const pic = (src, f) => { const im = new Image(); im.onload = () => { f(im); onload(k); }; im.src = src; };
    {
      const [x, y, w, h, one] = crops[k], cell = (im, sx, sy, d) => ({ im, sx, sy, sw: w * d, sh: h * d, x, y, w, h });
      for (const m of ['full']) {
        /* the angle it rests at has a picture twice as sharp; a round cup needs only that one, and the name goes round it */
        pic(`img/p/${k}-${m}-hi.webp`, im => { const c = cell(im, 0, 0, 2); if (one) o[m].fill(c, 0, N); else o[m].rest = c; });
        if (!one) for (const s of [4, 0, 3, 1, 2]) pic(`img/p/${k}-${m}-${s}.webp`, im => { for (let i = 0; i < 12; i++) o[m][s * 12 + i] = cell(im, i % 4 * w, (i / 4 | 0) * h, 1); });
      }
    }
    const kept = Object.keys(sets); if (kept.length > 2) delete sets[kept.find(q => q !== k)]; return o;
  };
  const nearest = (a, i) => { for (let d = 0; d <= N / 2; d++) for (const j of [i + d, i - d]) { const n = (j % N + N) % N; if (a[n]) return [a[n], n]; } return [null, i]; };
  const label = (k, words) => { const id = k + words; if (labels[id]) return labels[id]; const L = LABEL[k], c = document.createElement('canvas'), H = 256; c.height = H; c.width = Math.round(H * L.ar); const g = c.getContext('2d'); let s = H * L.size; g.font = `800 ${s}px Heebo`; const w = g.measureText(words).width, max = c.width * .86; if (w > max) s *= max / w; g.font = `800 ${s}px Heebo`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = /[֐-׿]/.test(words) ? 'rtl' : 'ltr'; g.fillStyle = L.ink; g.fillText(words, c.width / 2, H * (L.sub ? .43 : .53)); if (L.sub) { g.direction = 'ltr'; g.font = `500 ${H * .1}px Heebo`; g.fillText(L.sub, c.width / 2, H * .74); } if (Object.keys(labels).length > 40) for (const q in labels) delete labels[q]; return labels[id] = c; };
  const draw = (g, k, S, ox, oy, angle, words, mode, x0, x1) => {
    const o = need(k), i = Math.round(angle / (2 * Math.PI) * N), [im, at] = nearest(o[mode], (i % N + N) % N), n = crops?.[k]?.[4] === 1 ? ((angle / (2 * Math.PI) * N) % N + N) % N : at; const pic = (n === REST && o[mode].rest) || im; if (!im || x1 <= x0) return !!im; g.save(); g.beginPath(); g.rect(x0, -1e4, x1 - x0, 3e4); g.clip(); g.translate(ox, oy); g.imageSmoothingQuality = 'high'; const z = S / 560; g.drawImage(pic.im, pic.sx, pic.sy, pic.sw, pic.sh, pic.x * z, pic.y * z, pic.w * z, pic.h * z);
    if (mode === 'full') { const L = LABEL[k], c = label(k, words), a = n / N * 2 * Math.PI, cuts = 44; g.globalCompositeOperation = 'multiply'; g.globalAlpha = .93; for (let j = 0; j < cuts; j++) { const p = eye(L.at(j / cuts, 1), a, S), q = eye(L.at((j + 1) / cuts, 1), a, S), r = eye(L.at(j / cuts, 0), a, S), w = q[0] - p[0]; if (w <= .02) continue; g.globalAlpha = .93 * Math.min(1, w / (S * .0035)); const sw = c.width / cuts; g.save(); g.transform(w / sw, (q[1] - p[1]) / sw, (r[0] - p[0]) / c.height, (r[1] - p[1]) / c.height, p[0], p[1]); g.drawImage(c, j * sw, 0, Math.min(sw + .8, c.width - j * sw), c.height, 0, 0, Math.min(sw + .8, c.width - j * sw), c.height); g.restore(); } }
    g.restore(); return true;
  };
  return { need, draw, ready: k => sets[k]?.full.filter(Boolean).length || 0 };
};
