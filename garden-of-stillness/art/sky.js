// Evening over the island: a jewel-dark height with the real stars, gold low down, and clouds marched through once and kept.
import { T, TAU, SH, SUN, NOISE3 } from './engine.js';
import { starAttributes, celestialDirection } from '../celestial.js';
const K = globalThis.__bake || 1, U = Math.round(3072 * K), V = Math.round(1024 * K);
export const sky = { uSky: { value: null }, uAng: { value: 0 } };
export const SKY = `
uniform sampler2D uSky;uniform float uAng;
vec3 skyBase(vec3 d,vec3 L){float y=max(d.y,0.),side=dot(normalize(d.xz+1e-4),normalize(L.xz))*.5+.5;
 vec3 lo=mix(vec3(.40,.17,.42),vec3(1.10,.46,.16),side*side),mi=mix(vec3(.15,.11,.46),vec3(.52,.20,.38),side*side),hi=mix(vec3(.022,.042,.27),vec3(.05,.06,.31),side),top=vec3(.006,.010,.085);
 vec3 c=mix(lo,mi,smoothstep(.0,.20,y));c=mix(c,hi,smoothstep(.12,.48,y));c=mix(c,top,smoothstep(.40,.95,y));
 float s=max(dot(d,L),0.);c+=vec3(1.,.50,.18)*pow(s,7.)*.42+vec3(1.,.72,.36)*pow(s,60.)*.9;return c;}
vec4 cloudAt(vec3 d){float e=asin(clamp(d.y,0.,1.))/1.5707963;vec3 k=texture2D(uSky,vec2(atan(d.z,d.x)/6.2831853+uAng,sqrt(max(e,0.)))).rgb;return vec4(k.rg,0.,k.b);}
vec3 cloudCol(vec4 t,vec3 d,vec3 L){float s=max(dot(d,L),0.);vec3 sh=mix(vec3(.085,.060,.27),vec3(.26,.10,.29),s),lt=mix(vec3(.98,.47,.42),vec3(1.75,.86,.34),s*s);sh=mix(sh,sh*1.7,smoothstep(.35,.0,d.y));vec3 c=mix(sh,lt,t.r);return c+vec3(1.9,1.05,.42)*t.g*(.25+pow(s,4.)*1.7);}
`;
// The marched clouds are kept as one picture, so a phone never has to march them itself; without the picture they are drawn afresh.
const kept = globalThis.__bake ? null : await new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = new URL('./clouds.webp', import.meta.url).href; });
export function bakeClouds(R) {
  if (kept) { const t = new T.Texture(kept); t.wrapS = T.RepeatWrapping; t.colorSpace = T.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; sky.uSky.value = t; return t; }
  const rt = new T.WebGLRenderTarget(U, V, { depthBuffer: false, wrapS: T.RepeatWrapping, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  const m = new T.ShaderMaterial({ uniforms: { uN: SH.uN, L: { value: SUN } }, depthTest: false, toneMapped: false, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 q;uniform highp sampler3D uN;uniform vec3 L;
   float dens(vec3 p,bool fine){float h=(p.y-1.)/.62;if(h<0.||h>1.)return 0.;vec3 k=p*vec3(1.,1.25,1.);float cov=texture(uN,vec3(k.xz*.030,.37)).g*.75+texture(uN,vec3(k.xz*.071,.81)).r*.42;float r=length(p.xz);cov-=.158+.10*(1.-smoothstep(1.2,3.6,r));float n=texture(uN,k*.21).r*.52+texture(uN,k*.47).r*.27+texture(uN,k*1.01).r*.14;if(fine)n+=texture(uN,k*2.1).r*.08+texture(uN,k*4.4).r*.05;else n+=.065;float base=smoothstep(.0,.10,h)*(1.-smoothstep(.25,1.,h)*.85);return clamp((n*.98+cov*.70-.84-(1.-base)*.36)*11.,0.,1.);}
   void main(){float e=q.y*q.y*1.5707963,a=q.x*6.2831853;vec3 d=vec3(cos(a)*cos(e),max(sin(e),.012),sin(a)*cos(e));float t0=1./d.y,t1=min(1.62/d.y,t0+9.);const int N=56;float dt=(t1-t0)/float(N),T0=1.,li=0.,rim=0.;float j=.35+.3*fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5);
    for(int i=0;i<N;i++){vec3 p=d*(t0+(float(i)+j)*dt);float k=dens(p,false);if(k>.0)k=dens(p,true);if(k>.01){float s=0.;for(int m=1;m<=4;m++)s+=dens(p+L*float(m)*.10,false);float lit=exp(-s*.95);float al=1.-exp(-k*dt*13.);li+=T0*al*lit;rim+=T0*al*lit*(1.-k)*T0;T0*=1.-al;if(T0<.02)break;}}
    float A=1.-T0,far=smoothstep(26.,9.,t0);A*=mix(.25,1.,far);gl_FragColor=vec4(A>.004?li/max(1.-T0,.001):.7,clamp(rim*1.4,0.,1.),A,1.);}` });
  const s = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2), m), c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; s.add(q); rt.scissorTest = true; const n = 24, gl = R.getContext(), old = R.autoClear; R.autoClear = false; for (let i = 0; i < n; i++) { rt.scissor.set(Math.floor(U * i / n), 0, Math.ceil(U / n), V); R.setRenderTarget(rt); R.render(s, c); gl.flush(); } R.setRenderTarget(null); R.autoClear = old; m.dispose(); sky.uSky.value = rt.texture; return rt.texture;
}
export const skyUniforms = () => ({ uSky: sky.uSky, uAng: sky.uAng, uSunD: SH.uSunD, t: SH.uT, uN: SH.uN });
export function buildSky(scene, R) {
  bakeClouds(R); const pole = new T.Vector3(...celestialDirection(192.85948, 27.12825)), mid = new T.Vector3(...celestialDirection(266.4051, -28.936175));
  const frag = `varying vec3 v;uniform vec3 uSunD,pole,mid;uniform float t,env;uniform highp sampler3D uN;${SKY}
   void main(){vec3 d=normalize(v),L=uSunD;float s=max(dot(d,L),0.);vec3 c=skyBase(d,L);
    float up=smoothstep(.30,.75,d.y);float b=dot(d,pole);float n1=texture(uN,d*1.1).g,n2=texture(uN,d*3.7).r,n3=texture(uN,d*9.).b;float band=exp(-b*b*(26.+20.*n1)),lane=smoothstep(.55,.25,abs(b+.035*(n1-.5)*3.)*7.+n2*.55);c+=up*band*mix(vec3(.10,.13,.34),vec3(.36,.22,.30),smoothstep(.4,.8,n1)*max(dot(d,mid)+.6,0.))*(.35+1.1*n2*n3+.35*n3)*(1.-.75*lane);
    if(d.y<0.){vec3 u=d*(1./max(-d.y,.03));float k=texture(uN,vec3(u.xz*.05+t*.0008,.2)).g*.6+texture(uN,vec3(u.xz*.13,.6)).r*.3+texture(uN,vec3(u.xz*.31,.1)).r*.15;float f=smoothstep(-.0,-.30,d.y);vec3 deep=mix(vec3(.075,.045,.24),mix(vec3(.55,.24,.38),vec3(1.15,.55,.28),pow(max(dot(normalize(d.xz+1e-4),normalize(L.xz)),0.),2.)),smoothstep(.40,.68,k));c=mix(c,deep,f);}
    float disc=smoothstep(.99955,.99975,s);c+=vec3(9.,5.6,2.6)*disc*(1.-env);
    if(d.y>-.01){vec4 k=cloudAt(d);float A=k.a;if(env<.5){float f1=texture(uN,d*17.).b,f2=texture(uN,d*37.).b;A=smoothstep(.22,.56,A+(f1-.5)*.30+(f2-.5)*.20);}A*=smoothstep(-.01,.05,d.y);c=mix(c,cloudCol(k,d,L),A);}
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`, vs = 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}';
  const mk = env => new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { ...skyUniforms(), pole: { value: pole }, mid: { value: mid }, env: { value: env } }, vertexShader: vs, fragmentShader: frag });
  const dome = new T.Mesh(new T.SphereGeometry(440, 48, 32), mk(0)); dome.name = 'Evening sky'; dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);
  // the bright star catalogue, every star where it belongs
  const { positions, colors, magnitudes } = starAttributes(), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(positions, 3)); g.setAttribute('starTone', new T.BufferAttribute(colors, 3)); g.setAttribute('vmag', new T.BufferAttribute(magnitudes, 1));
  const pr = { value: 1 }, stars = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...skyUniforms(), pr }, vertexShader: `attribute vec3 starTone;attribute float vmag;varying vec3 tone;varying float k,sz;uniform float t,pr;${SKY}
   void main(){vec3 d=normalize(position);float b=clamp((6.4-vmag)/7.,0.,1.);tone=starTone;float cl=cloudAt(d).a;k=(.22+1.5*pow(b,1.25))*smoothstep(.26,.62,d.y)*(1.-smoothstep(.1,.5,cl));k*=.86+.14*sin(t*(1.6+fract(vmag*7.)*2.)+vmag*40.);sz=(1.7+7.5*pow(b,2.2))*pr;gl_PointSize=sz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99998;}`, fragmentShader: `varying vec3 tone;varying float k,sz;void main(){if(k<.01)discard;vec2 u=gl_PointCoord*2.-1.;float r=length(u);float core=smoothstep(1.,.0,r*max(1.,sz*.30));float ray=sz>5.?max(0.,1.-abs(u.x)*7.)*max(0.,1.-abs(u.y))+max(0.,1.-abs(u.y)*7.)*max(0.,1.-abs(u.x)):0.;float a=core+ray*ray*.35;if(r>1.)discard;gl_FragColor=vec4(tone*a*k,1.);}` })); stars.frustumCulled = false; stars.renderOrder = -9;
  const heavens = new T.Group(); heavens.name = 'Observed celestial panorama'; heavens.add(stars); scene.add(heavens);
  const es = new T.Scene(), e = new T.Mesh(new T.SphereGeometry(40, 32, 20), mk(1)); es.add(e); const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(es, .012).texture; pm.dispose(); scene.environmentIntensity = 1.15;
  return { dome, heavens, update(cam, dpr) { dome.position.copy(cam.position); heavens.position.copy(cam.position); pr.value = dpr; sky.uAng.value = Math.sin(SH.uT.value * .0011) * .03; } };
}
