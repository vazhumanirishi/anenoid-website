// The dog in the breeze: a 3D character with a skeleton and layered fur, lit by the colours of the fan above it.
function makeDog(canvas, opt = {}) {
  const T = THREE, M = DOG_MODEL, raw = unpack(M.data), lite = opt.lite ?? innerWidth <= 820;
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }); gl.setClearColor(0, 0);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 4 / 3, 1, 60), A = (n, C, s, norm) => new T.BufferAttribute(new C(raw, ...M.parts[n]), s, norm);
  const N = M.bones.length, B = Array.from({ length: N * 3 }, () => new T.Vector4()), id = Object.fromEntries(M.bones.map((b, i) => [b[0], i]));
  const U = { B: { value: B }, t: { value: 0 }, wind: { value: 0 }, L: { value: [0, 1, 2].map(() => new T.Color(1, 1, 1)) }, lid: { value: 0 }, open: { value: 0 } };
  const skin = `uniform vec4 B[${N * 3}];attribute vec4 bi,bw;mat4 bone(float k){int i=int(k+.5)*3;vec4 a=B[i],b=B[i+1],c=B[i+2];return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
    mat4 pose(){return bone(bi.x)*bw.x+bone(bi.y)*bw.y+bone(bi.z)*bw.z+bone(bi.w)*bw.w;}`;
  // the mouth: the lower jaw swings open along this line
  const jaw = 'uniform float open;float lip(float z){return 2.425+.105*smoothstep(2.23,2.07,z);}vec3 drop(vec3 p,float k){k*=smoothstep(2.02,2.10,p.z)*open*.46;float c=cos(k),s=sin(k);vec2 d=p.yz-vec2(2.44,2.0);return vec3(p.x,2.44+d.x*c-d.y*s,2.0+d.x*s+d.y*c);}';
  const light = `uniform vec3 L[3];varying vec3 n,w;
    vec3 lamp(vec3 N,vec3 V,float wrap){ // three soft coloured lights from the fan, a warm fill and a glowing edge
      vec3 o=vec3(0.);vec3 P[3];P[0]=vec3(3.,7.,5.);P[1]=vec3(1.,8.5,1.5);P[2]=vec3(-1.,6.5,-5.);
      for(int i=0;i<3;i++){float d=dot(N,normalize(P[i]-w));o+=mix(vec3(1.),L[i],.8)*max(0.,(d+wrap)/(1.+wrap))*(i==1?.62:.5);}
      o+=vec3(1.,.90,.78)*(.10+.26*max(0.,dot(N,normalize(vec3(.75,.25,.65)))));
      float rim=pow(1.-max(0.,dot(N,V)),2.6);o+=(L[2]*.9*max(0.,-N.z+.35)+L[0]*.8*max(0.,N.z+.25)+L[1]*.8*max(0.,N.y))*rim*1.5;
      return o*mix(.22,1.12,smoothstep(.1,2.9,w.y));}
    vec3 film(vec3 x){x*=.92;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}`;
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(raw, ...M.parts.p), (v) => v / 8000), 3));
  g.setAttribute('normal', A('n', Int8Array, 3, true)); g.setAttribute('bi', A('b', Uint8Array, 4)); g.setAttribute('bw', A('w', Uint8Array, 4, true)); g.setAttribute('c', A('c', Uint8Array, 3, true)); g.setAttribute('len', A('l', Uint8Array, 1, true));
  g.setIndex(A('f', Uint16Array, 1));
  const coats = [], S = opt.shells ?? (lite ? 11 : 18), D = .12;
  for (let k = 0; k <= S; k++) {
    const h = k / S, m = new T.ShaderMaterial({ uniforms: { ...U, h: { value: h } }, alphaToCoverage: true,
      vertexShader: `${skin}${jaw}attribute vec3 c;attribute float len;uniform float h,t,wind;varying vec3 n,w,q,col;varying float ln;
        void main(){q=position;col=c;ln=len*1.6;mat4 m=pose();vec3 b=position;if(b.z>2.02)b=drop(b,smoothstep(lip(b.z)+.016,lip(b.z)-.016,b.y));vec4 p=m*vec4(b,1.);n=normalize(mat3(m)*normal);
        float g=sin(p.z*3.1+p.y*2.3+t*6.5)*.5+sin(p.z*7.+p.x*5.-t*9.+p.y*4.)*.3;
        vec3 comb=vec3(0.,-.55,-.35)+wind*vec3(.10*g,.18+.26*g,-.60-.38*g);comb-=n*min(0.,dot(comb,n))*.9;
        p.xyz+=(n+comb*h*(.75+.5*wind))*ln*h*${D};w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `uniform float h;varying vec3 q,col;varying float ln;float lip(float z){return 2.425+.105*smoothstep(2.23,2.07,z);}uniform float open;${light}
        float r(vec3 p){p=fract(p*.3183+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        float s(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(r(i),r(i+vec3(1,0,0)),f.x),mix(r(i+vec3(0,1,0)),r(i+vec3(1,1,0)),f.x),f.y),mix(mix(r(i+vec3(0,0,1)),r(i+vec3(1,0,1)),f.x),mix(r(i+vec3(0,1,1)),r(i+vec3(1,1,1)),f.x),f.y),f.z);}
        void main(){float tuft=s(q*11.),hair=s(q*78.)*.7+s(q*37.)*.3;float a=1.,mouth=q.z>2.055?1.-smoothstep(.010+.006*open,.016+.008*open,abs(q.y-lip(q.z))):0.;if(h>0.&&mouth>.4)discard;
        if(h>0.){if(ln<.02)discard;a=smoothstep(-.03,.05,hair-mix(.22,.80,h)+(tuft-.5)*.16);if(a<.04)discard;}
        vec3 N=normalize(n),V=normalize(cameraPosition-w);vec3 base=col*col*(.80+.40*tuft)*(.82+.36*hair);
        base=mix(base,mix(vec3(.05,.025,.02),vec3(.16,.018,.022),open),mouth);float ao=ln<.02?1.:mix(.58,1.08,h);vec3 o=base*lamp(N,V,.35)*ao;
        if(ln<.02){vec3 H=normalize(V+normalize(vec3(2.,6.,4.)));o+=vec3(.55)*pow(max(0.,dot(N,H)),38.);}
        gl_FragColor=vec4(film(o*.95),a);
        #include <colorspace_fragment>
        }` });
    const x = new T.Mesh(g, m); x.frustumCulled = false; x.renderOrder = S - k; scene.add(x); coats.push(x);
  }
  // the face: eyes that close into a happy curve, nose and tongue
  const part = (geo, col, kind, x, y, z) => {
    const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: { ...U, col: { value: new T.Color(...col) }, at: { value: new T.Vector3(x, y, z) } },
      vertexShader: `uniform vec4 B[${N * 3}];uniform vec3 at;uniform float lid,t;varying vec3 n,w;${jaw}void main(){vec3 d=position,k=normal;
        ${['', 'd.y*=max(.02,1.-lid);d*=1.-smoothstep(.7,1.,lid);', 'd*=smoothstep(.45,.9,lid);', 'd*=smoothstep(.1,.6,open);d.y-=open*(.10+.05*sin(t*9.))*smoothstep(.02,.12,d.z)*2.*d.z;'][kind]}
        vec3 p=at+d;${kind === 3 ? 'p=drop(p,1.);' : ''}int i=${id.Head * 3};vec4 q=vec4(p,1.);w=vec3(dot(B[i],q),dot(B[i+1],q),dot(B[i+2],q));n=vec3(dot(B[i].xyz,k),dot(B[i+1].xyz,k),dot(B[i+2].xyz,k));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `uniform vec3 col;${light}void main(){vec3 V=normalize(cameraPosition-w),N=normalize(n),R=reflect(-V,N);vec3 c=col*lamp(N,V,.3);
        c+=vec3(${[.25, 2.2, 0, .22][kind].toFixed(2)})*(smoothstep(.90,.95,dot(R,normalize(vec3(2.6,4.6,5.))))+.35*smoothstep(.95,.98,dot(R,normalize(vec3(4.,-.5,3.)))));
        gl_FragColor=vec4(film(c*.95),1.);
        #include <colorspace_fragment>
        }` })); m.frustumCulled = false; scene.add(m); };
  const ball = (x, y, z, turn = 0) => new T.SphereGeometry(1, 28, 20).scale(x, y, z).rotateY(turn);
  for (const s of [1, -1]) {
    part(ball(.072, .080, .054, s * .75), [.020, .011, .007], 1, s * .219, 2.712, 2.074);
    const c = new T.CatmullRomCurve3([-1, -.6, 0, .6, 1].map((a) => new T.Vector3(a * .072, .030 - .052 * a * a, .046 - .026 * a * a)));
    part(new T.TubeGeometry(c, 24, .0135, 8).rotateY(s * .75), [.03, .012, .008], 2, s * .222, 2.700, 2.080);
  }
  part(ball(.078, .058, .055), [.018, .014, .016], 0, 0, 2.585, 2.352);
  part(ball(.082, .022, .150), [.80, .20, .22], 3, 0, 2.424, 2.262);
  // skeleton: each bone gets its own tilt, positions follow from the parent
  const rest = M.bones.map((b) => new T.Vector3(...b[2])), P = rest.map((v) => v.clone()), Q = rest.map(() => new T.Quaternion()), E = rest.map(() => new T.Quaternion()), q = new T.Quaternion(), X = new T.Vector3(1, 0, 0), v = new T.Vector3(), m4 = new T.Matrix4(), eul = new T.Euler(), X2 = new T.Vector3(), X3 = new T.Vector3(), rad = Math.PI / 180;
  const SIT = { Back: 52, Torso: 50, Torso2: 44, Torso3: 38, Neck1: 24, Neck2: 14, Neck3: 6, Head: 4, BackLeg: 62, BackUpperLeg: 92, BackLowerLeg: 33, Tail1: 20, Tail2: 10, Tail3: 0, ...opt.sit };
  function pose(tilt, extra, drop) {
    M.bones.forEach(([name, parent], i) => {
      const base = name.replace(/[LR]$/, ''), th = tilt[base];
      if (parent < 0) P[i].copy(rest[i]); else P[i].copy(rest[i]).sub(rest[parent]).applyQuaternion(Q[parent]).add(P[parent]);
      E[i].copy(parent < 0 ? q.identity() : E[parent]); const x = extra[name]; if (x) E[i].multiply(q.setFromEuler(eul.set(x[0], x[1], x[2])));
      Q[i].copy(E[i]).multiply(q.setFromAxisAngle(X, -(th ?? 0) * rad));
    });
    const y = drop(P), head = id.Head, big = 1.2;
    M.bones.forEach((_, i) => { v.copy(rest[i]).negate().applyQuaternion(Q[i]).add(P[i]); const k = /^(Head|Ear)/.test(M.bones[i][0]) ? big : 1; if (k > 1) v.copy(rest[i]).multiplyScalar(-k).applyQuaternion(Q[i]).add(X2.copy(P[i]).sub(P[head]).multiplyScalar(k).add(P[head])); m4.compose(v, Q[i], X3.setScalar(k)); const e = m4.elements; for (let r = 0; r < 3; r++) B[i * 3 + r].set(e[r], e[4 + r], e[8 + r], e[12 + r] - (r === 1 ? y : 0)); });
  }
  const look = opt.cam ?? { d: 9.2, az: 40, el: 2, y: 1.86, z: .42 };
  const az = look.az * rad, el = look.el * rad; cam.position.set(Math.sin(az) * Math.cos(el) * look.d, look.y + Math.sin(el) * look.d, look.z + Math.cos(az) * Math.cos(el) * look.d); cam.lookAt(0, look.y, look.z);
  let was = 0, joy = 0, scale = lite ? Math.min(devicePixelRatio || 1, 1.6) : Math.max(1.5, Math.min(devicePixelRatio || 1, 1.75));
  const draw = (t, wind, top) => {
    const w = Math.max(2, Math.min(1300, Math.round(canvas.clientWidth * scale))), h = Math.round(w * canvas.clientHeight / canvas.clientWidth) || 2;
    if (w !== was) { was = w; gl.setPixelRatio(1); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    joy = wind; const s = Math.sin, br = s(t * 2.1), blink = Math.max(0, 1 - Math.abs((t % 4.1) - 2) * 8) * (1 - wind), bliss = joy * Math.min(1, .72 + .5 * (.5 + .5 * s(t * .5 - 1)));
    const f1 = s(t * 7.3 + s(t * 1.7)), f2 = s(t * 8.9 + 1), wag = s(t * 8.2) * (.12 + .5 * joy), sway = s(t * .9), up = joy * (15 + 3 * s(t * .7));
    pose({ ...SIT, Torso2: SIT.Torso2 + br * .9, Torso3: SIT.Torso3 + br * 1.2, Neck1: SIT.Neck1 + up * .3, Neck2: SIT.Neck2 + up * .55, Neck3: SIT.Neck3 + up * .8, Head: SIT.Head + up * 1.15 + sway * 2 },
      { Neck2: [0, .05 * sway, 0], Head: [0, .10 * s(t * .6) + .16, .09 * s(t * .9 + .6) * (.4 + joy)],
        Ear1L: [joy * (-.30 + .06 * f1), 0, joy * .12], Ear2L: [joy * (-.26 + .16 * f1), 0, joy * .10 * f2], Ear3L: [joy * (-.18 + .24 * f1), 0, 0], Ear4L: [joy * .3 * f1, 0, 0],
        Ear1R: [joy * (-.30 + .06 * f2), 0, -joy * .12], Ear2R: [joy * (-.26 + .16 * f2), 0, joy * .10 * f1], Ear3R: [joy * (-.18 + .24 * f2), 0, 0], Ear4R: [joy * .3 * f2, 0, 0],
        Tail1: [0, wag, 0], Tail2: [0, wag * .8, 0], Tail3: [0, wag * .7, 0] }, (P) => P[id.FFL].y - rest[id.FFL].y);
    U.t.value = t; U.wind.value = joy; U.open.value = joy * (.56 + .24 * s(t * 9)) ; U.lid.value = Math.max(bliss, blink); top.slice(0, 3).forEach((c, i) => U.L.value[i].copy(c));
    gl.render(scene, cam); return true;
  };
  // for a device that can't keep up: fewer layers of fur, fewer pixels
  draw.lighter = () => { scale = Math.min(scale, 1.35); coats.forEach((m, i) => { m.visible = i === 0 || i % 2 === 1; }); };
  // its shaders are built in the background, like the fan's, so the first draw does not stall the page
  draw.ready = (gl.compileAsync ? gl.compileAsync(scene, cam) : Promise.resolve()).catch(() => {});
  return draw;
}
