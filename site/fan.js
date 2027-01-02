// The 3D fan. 1 unit = 100 mm, the ceiling is at y = 0. The shapes come from fan-model.js.
// base64 to bytes with a plain loop: several times faster than Uint8Array.from with a callback on a large model
function unpack(b64) { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; }
function makeFan(canvas) {
  const T = THREE, V = (x, y) => new T.Vector2(x, y);
  const gl = new T.WebGLRenderer({ canvas, antialias: !canvas.plain, powerPreference: canvas.plain ? 'default' : 'high-performance' });
  gl.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.5, 200);

  // Studio softboxes that the glossy black reflects
  const studio = new T.Scene();
  studio.add(new T.Mesh(new T.SphereGeometry(40, 24, 16), new T.MeshBasicMaterial({ color: 0x0d0d0e, side: T.BackSide })));
  const box = (w, h, x, y, z, power, tint = 0xffffff) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(tint).multiplyScalar(power), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
  };
  box(9, 14, 16, 3, 20, 7); box(5, 20, -24, 4, 12, 3, 0xcfe0ff); box(15, 7, 15, -20, 12, 5); box(26, 5, -10, -24, 4, 1.1); box(30, 10, 0, 22, -10, 2.2); box(4, 16, 20, 0, -18, 5);
  const pm = new T.PMREMGenerator(gl);
  scene.environment = pm.fromScene(studio, 0.02).texture;

  const shell = new T.MeshPhysicalMaterial({ color: 0x0a0b0e, roughness: 0.38, metalness: 0.1, clearcoat: 0.35, clearcoatRoughness: 0.34 });
  const bladeMat = new T.MeshPhysicalMaterial({ color: 0x0b0c10, roughness: 0.36, metalness: 0.1, clearcoat: 0.45, clearcoatRoughness: 0.28 });
  const housing = new T.MeshPhysicalMaterial({ color: 0x08090b, roughness: 0.3, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.2 }); // the light ring's housing is black in every finish
  const lens = new T.MeshPhysicalMaterial({ color: 0x07080a, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05 });
  const dark = new T.MeshStandardMaterial({ color: 0x010101, roughness: 0.9 });
  const gold = new T.MeshStandardMaterial({ color: 0xd9a04a, roughness: 0.3, metalness: 1 });
  const mats = [shell, bladeMat, housing, gold, lens];
  const grain = { value: 0 }, axis = { value: new T.Vector2(1, 0) };
  // Walnut: fine lines that run along each blade
  bladeMat.onBeforeCompile = (sh) => {
    sh.uniforms.grain = grain; sh.uniforms.axis = axis;
    sh.vertexShader = 'varying vec3 wp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=position;');
    sh.fragmentShader = `varying vec3 wp;uniform float grain;uniform vec2 axis;
      float wh(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
      float wn(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
      ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if(grain>.01){float a=dot(wp.xz,axis),b=wp.x*axis.y-wp.z*axis.x+wp.y*.6;b+=.16*wn(vec2(a*.7,b*1.4));
      float g=.55*wn(vec2(a*.45,b*11.))+.3*wn(vec2(a*1.1,b*34.))+.15*wn(vec2(a*3.,b*80.));
      diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.30,.24,.20),vec3(1.55,1.5,1.42),smoothstep(.22,.74,g)),grain);}`);
  };

  // Light colours, shared by both lights' shaders
  const six = () => Array.from({ length: 6 }, () => new T.Color());
  const U = { ring: { value: six() }, top: { value: six() }, on: { value: 1 }, topOn: { value: 1 }, time: { value: 0 }, day: { value: 0 }, bg: { value: new T.Color() } };
  const vs = 'varying vec3 p;varying vec3 n;varying vec3 e;void main(){p=(modelMatrix*vec4(position,1.)).xyz;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}';
  const wheel = 'vec3 wheel(vec3 c[6],float a){a=fract(a)*6.;float f=smoothstep(0.,1.,fract(a));int i=int(a);vec3 x=c[0],y=c[1];for(int k=0;k<6;k++){if(k==i){x=c[k];}if(k==(i==5?0:i+1)){y=c[k];}}return mix(x,y,f);}';
  const glowMat = (name) => new T.ShaderMaterial({
    uniforms: { c: U[name], on: name === 'top' ? U.topOn : U.on, time: U.time, day: U.day }, vertexShader: vs, side: T.DoubleSide,
    fragmentShader: `uniform vec3 c[6];uniform float on,time,day;varying vec3 p,n,e;${wheel}
      void main(){vec3 k=wheel(c,atan(p.z,p.x)/6.2832+time*.03);float f=abs(dot(normalize(n),e));
      vec3 lit=k*(.72+.5*f)+vec3(.10)*f;gl_FragColor=vec4(mix(vec3(.012)+.05*day*f,lit,on),1.);
      #include <colorspace_fragment>
      }` });

  const fan = new T.Group(); scene.add(fan);
  const bytes = unpack(FAN_MODEL.data);
  const mesh = (name, mat) => {
    const m = FAN_MODEL.parts[name], g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(bytes, ...m.pos), (v) => v * m.scale / 32767), 3));
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(bytes, ...m.nor), 3, true));
    g.setIndex(new T.BufferAttribute(new Uint16Array(bytes, ...m.idx), 1));
    return new T.Mesh(g, mat);
  };
  // drop: how far each group travels down when the fan comes apart
  const part = (drop, ...kids) => { const g = new T.Group(); g.add(...kids); g.userData.drop = drop; fan.add(g); return g; };
  const trio = (name, mat) => { const g = new T.Group(), one = mesh(name, mat); for (let k = 0; k < 3; k++) { const b = new T.Mesh(one.geometry, mat); b.rotation.y = k * Math.PI * 2 / 3; g.add(b); } return g; };
  const spinner = new T.Group();
  spinner.add(mesh('Hub', bladeMat), trio('Blade_1', bladeMat), trio('Blade_1_honeycomb', gold));
  const ghosts = [1, 2, 3, 4, 5].map((k) => { const m = new T.MeshBasicMaterial({ color: 0x0b0d13, transparent: true, opacity: 0, depthWrite: false }); const g = trio('Blade_soft', m); g.userData = { k, m }; spinner.add(g); return g; });
  { const p = spinner.children[1].children[0].geometry; p.computeBoundingBox(); const c = p.boundingBox.getCenter(new T.Vector3()); axis.value.set(c.x, c.z).normalize(); }
  const ringPart = part(-2.4, mesh('Light_kit_frame', housing), mesh('Ring_light', glowMat('ring')), mesh('Down_plate', shell), mesh('Sensor_window', lens), mesh('Interior_cover', dark));
  const parts = [part(0, mesh('Ceiling_cup', shell), mesh('Downrod', shell), mesh('Uplight_ring', glowMat('top')), mesh('Canopy_body', shell)), part(-1.4, spinner), ringPart];

  // Ceiling, washed by the upper light
  const ceiling = new T.Mesh(new T.PlaneGeometry(140, 140).rotateX(Math.PI / 2), new T.ShaderMaterial({
    uniforms: { c: U.top, on: U.topOn, day: U.day, bg: U.bg }, vertexShader: vs, side: T.DoubleSide,
    fragmentShader: `uniform vec3 c[6];uniform float on,day;uniform vec3 bg;varying vec3 p,n,e;
      float h(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
      void main(){float r=length(p.xz);float x=clamp(p.x/9.+.5+p.z*.03,0.,1.);
      vec3 k=x<.5?mix(c[0],c[1],smoothstep(0.,1.,x*2.)):mix(c[1],c[2],smoothstep(0.,1.,x*2.-1.));
      float near=exp(-r*r/10.),far=exp(-r/6.2);
      vec3 lit=bg+k*(.34*near+.62*far)+vec3(1.)*.2*near;
      lit*=1.-.55*exp(-max(0.,r-.6)*3.5);
      vec3 night=mix(bg,lit,on);
      vec3 white=mix(bg,vec3(.80,.79,.77),.75)*(1.-.35*exp(-max(0.,r-.6)*2.4));
      vec3 o=mix(night,white,day);o=mix(o,bg,smoothstep(16.,46.,r));
      gl_FragColor=vec4(o,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(h(gl_FragCoord.xy)-.5)/160.;}` }));
  ceiling.position.y = 0.001; scene.add(ceiling);

  // Soft halo round the ring, and coloured spill on the body
  const hc = document.createElement('canvas'); hc.width = hc.height = 256;
  const h2 = hc.getContext('2d'), gr = h2.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (let i = 0; i <= 10; i++) gr.addColorStop(i / 10, `rgba(255,255,255,${Math.pow(1 - i / 10, 2.4)})`);
  h2.fillStyle = gr; h2.fillRect(0, 0, 256, 256);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(hc), blending: T.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true }));
  halo.scale.setScalar(5.2); halo.position.y = -4.04; ringPart.add(halo);
  const wash = [-3.4, 3.4].map((x) => { const l = new T.PointLight(0xffffff, 1, 0, 2); l.position.set(x, -0.8, 0.6); scene.add(l); return l; });
  const under = new T.PointLight(0xffffff, 1, 0, 2); under.position.y = -4.6; ringPart.add(under);
  const sun = new T.HemisphereLight(0xffffff, 0xd8d6d2, 0); scene.add(sun);

  // Moving air: streaks on a loop through the blades and back along the walls
  const P = innerWidth < 820 ? 420 : 800, air = new Float32Array(P * 6), tint = new Float32Array(P * 6), seeds = [];
  for (let i = 0; i < P; i++) seeds.push([Math.random() * 6.283, 1.2 + Math.random() * 4.3, Math.random(), 0.7 + Math.random() * 0.6]);
  const airGeo = new T.BufferGeometry();
  airGeo.setAttribute('position', new T.BufferAttribute(air, 3)); airGeo.setAttribute('color', new T.BufferAttribute(tint, 3));
  const airMat = new T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false });
  const streaks = new T.LineSegments(airGeo, airMat); streaks.frustumCulled = false; scene.add(streaks);
  let phase = 0;
  const flow = (i, a, rr, q) => { const t = q * 6.283, R = 6.4 - rr * Math.cos(t); air[i] = Math.cos(a) * R; air[i + 1] = -4.9 - 0.8 * rr * Math.sin(t); air[i + 2] = Math.sin(a) * R; };

  // 1200 mm dimension line
  const dimMat = new T.LineBasicMaterial({ color: 0x0c0c0d, transparent: true });
  const dim = new T.LineSegments(new T.BufferGeometry().setFromPoints([[-6, -5], [6, -5], [-6, -4.8], [-6, -5.2], [6, -4.8], [6, -5.2]].map(([x, y]) => new T.Vector3(x, y, 0))), dimMat);
  scene.add(dim);

  // Warm up every material before the first frame, not during a scroll. The shaders are built in the background
  // (the browser links them in parallel), so the page and the splash keep moving while the GPU works.
  for (const g of ghosts) g.visible = true; cam.position.set(0, -3, 30);
  const warm = () => { const v = gl.getViewport(new T.Vector4()); gl.setViewport(0, 0, 2, 2); gl.render(scene, cam); gl.setViewport(v); for (const g of ghosts) g.visible = false; }; // put the drawing area back: by now the page may have sized it
  const ready = (gl.compileAsync ? gl.compileAsync(scene, cam) : Promise.resolve()).catch(() => {}).then(warm);
  let W = 1, H = 1, angle = 0.62, first = true;
  const c1 = new T.Color(), v = new T.Vector3();
  const lum = (c, k) => { const m = Math.max(c.r, c.g, c.b) || 1; return c1.copy(c).multiplyScalar(k / m); };
  return {
    U, gl, ready, spinAngle: () => angle,
    size(w, h, dpr) { W = w; H = h; gl.setPixelRatio(dpr); gl.setSize(w, h, false); cam.aspect = w / h; },
    // s: the blended scene state worked out from the scroll position
    draw(s, dt) {
      U.time.value += dt; const ringOn = U.on.value = s.on * (s.ringOn ?? 1), topOn = U.topOn.value = s.on * (s.topOn ?? 1); U.day.value = s.day; U.bg.value.setRGB(...s.bg);
      gl.setClearColor(U.bg.value);
      gl.toneMappingExposure = 1 + 0.35 * s.day;
      for (const p of parts) p.position.y = p.userData.drop * s.explode;
      if (s.still > 0.01) { const step = Math.PI * 2 / 3, near = Math.round((angle - s.rest) / step) * step + s.rest; angle += (near - angle) * Math.min(1, dt * 4 * s.still); }
      angle += s.spin * (1 - s.still) * dt * Math.PI * 2; spinner.rotation.y = -angle;
      const fast = Math.min(1, Math.abs(s.spin) * (1 - s.still) / 1.1);
      for (const g of ghosts) { const { k, m } = g.userData; g.visible = fast > 0.03; m.opacity = 0.3 * fast * (1 - k / 6.5); m.color.copy(bladeMat.color).multiplyScalar(0.16 + 0.5 * s.day).addScalar(0.004 + 0.09 * s.day); g.rotation.y = Math.sign(s.spin) * k * 0.085 * fast; }
      for (const m of mats) m.envMapIntensity = s.env;
      const fk = first ? 1 : 1 - Math.exp(-dt * 6), fin = s.finish; first = false;
      for (const [m, [hex, metal, rough]] of [[shell, fin.body], [bladeMat, fin.blade]]) {
        m.color.lerp(c1.set(hex), fk); m.metalness += (metal - m.metalness) * fk; m.roughness += (rough - m.roughness) * fk; m.clearcoat += ((metal > 0.3 ? 0.15 : 0.3) - m.clearcoat) * fk;
      }
      grain.value += ((fin.grain ? 1 : 0) - grain.value) * fk;
      wash[0].color.copy(U.top.value[0]); wash[1].color.copy(U.top.value[2]);
      for (const l of wash) l.intensity = 26 * topOn * (1 - s.day);
      under.color.copy(U.ring.value[1]); under.intensity = 1.2 * ringOn;
      sun.intensity = 3.4 * s.day;
      c1.setRGB(0, 0, 0); for (const c of U.ring.value) c1.add(c); halo.material.color.copy(c1.multiplyScalar(1 / 6)); halo.material.opacity = 0.34 * ringOn * (1 - s.day) * Math.max(0.08, 1 - Math.abs(s.pitch) * 1.3);
      // air
      streaks.visible = s.air > 0.01;
      if (streaks.visible) {
        phase += dt * 0.13 * s.flow; const [r, g, b] = s.airColor, len = 0.022 * (Math.abs(s.flow) + 0.25);
        for (let i = 0; i < P; i++) {
          const [a, rr, o, sp] = seeds[i], q = o + phase * sp + 100; flow(i * 6, a, rr, q); flow(i * 6 + 3, a, rr, q + len);
          const t = (q % 1), f = s.air * (0.2 + 0.8 * Math.pow(Math.max(0, Math.cos((t - (s.flow < 0 ? 0 : 0.02)) * 6.283)), 0.6)) * (0.35 + 0.65 * ((i * 7) % 10) / 10), j = i * 6, head = s.flow >= 0 ? 3 : 0, tail = 3 - head;
          tint[j + head] = r * f; tint[j + head + 1] = g * f; tint[j + head + 2] = b * f; tint[j + tail] = tint[j + tail + 1] = tint[j + tail + 2] = 0;
        }
        airGeo.attributes.position.needsUpdate = airGeo.attributes.color.needsUpdate = true;
      }
      dimMat.opacity = s.dim; dim.rotation.y = s.yaw; dim.visible = s.dim > 0.01;
      // camera
      const tv = Math.tan(cam.fov * Math.PI / 360), dist = Math.max(s.w / 2 / (tv * cam.aspect), s.h / 2 / tv);
      cam.position.set(Math.sin(s.yaw) * Math.cos(s.pitch), Math.sin(s.pitch), Math.cos(s.yaw) * Math.cos(s.pitch)).multiplyScalar(dist); cam.position.y += s.y;
      cam.lookAt(0, s.y, 0);
      cam.setViewOffset(W, H, -s.ox * W, -s.oy * H, W, H);
      gl.render(scene, cam);
    },
    project(x, y, z) { v.set(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; },
    right() { return [cam.matrixWorld.elements[0], cam.matrixWorld.elements[2]]; }
  };
}
