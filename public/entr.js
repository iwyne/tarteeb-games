// الدخلات: تشتغل بكامل الشاشة لما لاعب لابس دخلة يدخل الغرفة (three.js من vendor، تنحمل وقت الحاجة)
(() => {
  const KEYS = ['meteor', 'portal', 'goldstorm', 'void', 'ice', 'neon', 'king', 'dragon'];
  const NAMES = { meteor: 'النيزك', portal: 'بوابة البرق', goldstorm: 'عاصفة الذهب', void: 'الثقب الأسود', ice: 'عاصفة الجليد', neon: 'النيون', king: 'دخلة الملك', dragon: 'التنين الذهبي' };
  window.ENNM = NAMES;
  // ===== دخلات الفيديو: حط المقطع بمجلد public/vid/ وأضف سطر هنا =====
  // المفتاح = نص الـ id بعد en: (وبدون bx-). لازم المقطع mp4 بترميز H.264. صورة المعاينة نفس الاسم .webp (اختيارية).
  // sub = الكلام تحت الاسم، hold = كم ثانية يبقى الاسم بعد المقطع
  const VID = {
    'tm-trtb': { src: 'vid/trtb.mp4', name: 'تيم ترتيب', sub: 'من تيم ترتيب' },
    'tm-swat': { src: 'vid/swat.mp4', name: 'القوات الخاصة', sub: 'من تيم ترتيب' },
    'clip1': { src: 'vid/bolt.mp4', name: 'صاعقة الغروب' },
    'sakura': { src: 'vid/sakura.mp4', name: 'ساموراي الساكورا' },
    'palace': { src: 'vid/palace.mp4', name: 'قصر السحاب' },
    'heist': { src: 'vid/heist.mp4', name: 'سرقة المتحف' }
  };
  Object.keys(VID).forEach(k => { KEYS.push(k); NAMES[k] = VID[k].name; });
  // للمعرض (me.js): صورة كبيرة لو فيديو
  window.enInfo = id => { const k = String(id).replace(/^en:(bx-)?/, ''); return { k, n: NAMES[k] || '', img: VID[k] ? '/' + VID[k].src.replace('.mp4', '-l.webp') : '', team: /^tm-/.test(k) }; };
  function playVid(k, name, o) {
    const V = VID[k];
    return new Promise(res => {
      o.hidden = false; requestAnimationFrame(() => o.classList.add('on'));
      document.getElementById('enTag').textContent = 'دخلة ' + NAMES[k];
      const c = document.getElementById('enC'); c.style.display = 'none';
      const v = document.createElement('video'); v.className = 'envid'; v.preload = 'auto'; v.playsInline = true; v.setAttribute('playsinline', ''); v.src = V.src;
      const nm = document.createElement('div'); nm.className = 'envn'; nm.innerHTML = '<b></b><small></small>'; nm.firstChild.textContent = name; nm.lastChild.textContent = V.sub || '';
      o.append(v, nm);
      let fin = false, named = false, tm = 0, last = -1;
      const muted = () => { try { return localStorage.getItem('tarteeb-enmute') === '1'; } catch { return false; } };
      const mu = document.getElementById('enMute'), setMu = () => { mu.textContent = muted() ? 'الصوت: مطفي' : 'الصوت: شغّال'; v.muted = muted(); };
      setMu(); mu.onclick = () => { try { localStorage.setItem('tarteeb-enmute', muted() ? '0' : '1'); } catch {} setMu(); };
      const end = () => { if (fin) return; fin = true; clearTimeout(tm); clearInterval(wd); v.pause(); v.removeAttribute('src'); v.load(); v.remove(); nm.remove(); c.style.display = ''; res(); };
      // نهاية المقطع (أو لو ما اشتغل): سواد، بعدين الاسم
      const showNm = () => { if (fin || named) return; named = true; clearInterval(wd); v.style.opacity = 0; nm.classList.add('on'); tm = setTimeout(end, (V.hold || 1.6) * 1000); };
      // لو النت علّق 8 ثواني بدون تقدم، نطلع الاسم ونكمل
      let idle = 0; const wd = setInterval(() => { if (v.currentTime !== last) { last = v.currentTime; idle = 0; } else if (++idle >= 8) showNm(); }, 1000);
      document.getElementById('enSkip').onclick = end;
      v.onended = showNm; v.onerror = showNm;
      v.play().catch(() => { if (fin || named) return; v.muted = true; mu.textContent = 'شغّل الصوت'; mu.onclick = () => { try { localStorage.setItem('tarteeb-enmute', '0'); } catch {} setMu(); mu.onclick = () => { try { localStorage.setItem('tarteeb-enmute', muted() ? '0' : '1'); } catch {} setMu(); }; }; v.play().catch(showNm); });
    });
  }
  const off = () => { try { return localStorage.getItem('tarteeb-enoff') === '1'; } catch { return false; } };
  let ENG = null, busy = false; const Q = [];
  function overlay() {
    let o = document.getElementById('enOv'); if (o) return o;
    o = document.createElement('div'); o.id = 'enOv'; o.hidden = true;
    o.innerHTML = '<canvas id="enC"></canvas><div id="enFlash"></div><div id="enNm"><b></b><small></small></div><div class="enbar"><span id="enTag"></span><button type="button" id="enMute"></button><button type="button" id="enSkip">تخطي</button></div>';
    document.body.appendChild(o); return o;
  }
  async function engine() {
    if (ENG) return ENG;
    const T = await import('./vendor/three.module.min.js');
    overlay();
    const NM = { n: '' };
const cv=document.getElementById('enC'),R=new T.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.ACESFilmicToneMapping;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.1,200);
const fit=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',fit);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
// ===== صوت =====
let SND=true;try{SND=localStorage.getItem('tarteeb-enmute')!=='1'}catch{};
const pk=(f,gain,o)=>{if(SND)try{sfx.play(f,Object.assign({gain},o))}catch{}};
// كل حركة بالدخلات تطلب صوت بطوله واتجاهه، ونختار له أقرب مؤثر من المكتبة
function tone(f,d,type='sine',v=.2,at=0,f2){const g=Math.min(1,.25+v*2);
if(f2&&f2>f*1.3)return d>3?pk('k/riser-4s-soft',g*.6,{at,max:d+.4}):d>1.4?pk('k/riser-2s-soft',g*.6,{at,max:d+.4}):d>.6?pk('k/riser-1s-soft',g*.6,{at,max:d+.4}):pk('k/zip-in-soft',g*.6,{at});
if(f<=160)return d>2?pk('k/bass-rumble-long',g*.7,{at,max:d+.5}):d>.7?pk('k/bass-sub-drop-short',g*.9,{at}):pk('k/impact-deep-soft',g*.9,{at});
if(f2&&f2<f*.7)return d>.5?pk('k/faller-1s-soft',g*.6,{at}):d<.12?pk('k/digital-glitch-subtle',g*.6,{at}):pk('k/zip-out-medium',g*.6,{at});
if(d<=.06)return pk('k/data-tick',g*.7,{at,rate:.8+Math.min(1,f/1500)});
if(f>=2000)return pk('k/shimmer-short-soft',g*.4,{at});
if(SND)try{sfx.note(f<500?f*2:f,{gain:g*.45,at,max:d+.6})}catch{}}
function noise(d,v=.3,at=0,f1=800,f2=200){const g=Math.min(1,.3+v),up=f2>f1;
if(!up&&f1<=500)return d>1.2?pk('k/bass-rumble-short',g*.8,{at}):pk('k/impact-deep-firm',g*.8,{at});
if(d>1.8)return up?pk('k/riser-2s-soft',g*.6,{at,max:d+.3}):pk('k/faller-2s-soft',g*.6,{at,max:d+.3});
d>1?pk('k/whoosh-slow-medium',g*.7,{at}):d>.45?pk('k/whoosh-medium-medium',g*.7,{at}):pk('k/whoosh-fast-medium',g*.7,{at})}
const boom=(at=0)=>pk('k/boom-hit-strong',.95,{at});
// ===== أدوات =====
const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'#fffa');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
function parts(n,size){const g=new T.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*3);g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));const m=new T.PointsMaterial({size,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending});const o=new T.Points(g,m);o.frustumCulled=false;o.v=new Float32Array(n*3);o.life=new Float32Array(n);o.n=n;return o}
const col=new T.Color();
function setP(o,i,x,y,z,vx,vy,vz,life,hex){const p=o.geometry.attributes.position.array,c=o.geometry.attributes.color.array;p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z;o.v[i*3]=vx;o.v[i*3+1]=vy;o.v[i*3+2]=vz;o.life[i]=life;col.set(hex);c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b}
function stepP(o,dt,grav=0,fade=1,drag=0){const p=o.geometry.attributes.position.array,c=o.geometry.attributes.color.array;for(let i=0;i<o.n;i++){if(o.life[i]<=0)continue;o.life[i]-=dt;o.v[i*3+1]-=grav*dt;if(drag){o.v[i*3]*=1-drag*dt;o.v[i*3+1]*=1-drag*dt;o.v[i*3+2]*=1-drag*dt}p[i*3]+=o.v[i*3]*dt;p[i*3+1]+=o.v[i*3+1]*dt;p[i*3+2]+=o.v[i*3+2]*dt;if(o.life[i]<fade){const k=Math.max(0,o.life[i]/fade);c[i*3]*=.96+.04*k;c[i*3+1]*=.94+.06*k;c[i*3+2]*=.94+.06*k}if(o.life[i]<=0){p[i*3+1]=-999}}o.geometry.attributes.position.needsUpdate=true;o.geometry.attributes.color.needsUpdate=true}
let free=0;const spawn=(o,...a)=>{setP(o,free%o.n,...a);free++};
const flash=(v=1,ms=300)=>{const f=document.getElementById('enFlash');f.style.transition='none';f.style.opacity=v;requestAnimationFrame(()=>{f.style.transition=`opacity ${ms}ms`;f.style.opacity=0})};
const nm=document.getElementById('enNm'),nb=nm.querySelector('b'),ns=nm.querySelector('small');
function showName(cls,name,sub){nm.className=cls;nb.textContent=name;ns.textContent=sub;nb.style.animation='none';ns.className='';void nb.offsetWidth;nb.style.animation='';ns.className='on'}
const hideName=()=>{nm.className='';nb.style.opacity=0;ns.className=''};
let shake=0;const ease=t=>t<.5?2*t*t:1-(-2*t+2)**2/2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ground=(hex,r=40)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,hex);g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,256,256);const m=new T.Mesh(new T.CircleGeometry(r,64),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}));m.rotation.x=-Math.PI/2;return m};
// ===== الدخلات =====
const FX=[
{ // 0 النيزك
 name:'النيزك',dur:5.2,info:'نيزك ينزل من السما ويضرب اللوبي، الأرض تهتز، واسمك يطلع من النار',
 init(S){scene.background=new T.Color('#0a0507');scene.fog=new T.Fog('#0a0507',12,40);scene.add(ground('#3a1a10'));
  const sky=parts(400,.12);for(let i=0;i<400;i++)setP(sky,i,(Math.random()-.5)*60,6+Math.random()*20,-10-Math.random()*20,0,0,0,99,'#ffffff');scene.add(sky);
  S.m=new T.Mesh(new T.SphereGeometry(.55,24,16),new T.MeshBasicMaterial({color:'#fff1c0'}));scene.add(S.m);
  S.glow=new T.Sprite(new T.SpriteMaterial({map:dot,color:'#ff7a1f',blending:T.AdditiveBlending,transparent:true,depthWrite:false}));S.glow.scale.set(5,5,1);scene.add(S.glow);
  S.tr=parts(1400,.55);scene.add(S.tr);S.db=parts(900,.32);scene.add(S.db);
  S.ring=new T.Mesh(new T.RingGeometry(.8,1,64),new T.MeshBasicMaterial({color:'#ffb300',transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}));S.ring.rotation.x=-Math.PI/2;S.ring.position.y=.05;S.ring.visible=false;scene.add(S.ring);
  S.cr=new T.Mesh(new T.CircleGeometry(2.2,48),new T.MeshBasicMaterial({color:'#ff5a00',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));S.cr.rotation.x=-Math.PI/2;S.cr.position.y=.03;scene.add(S.cr);
  S.light=new T.PointLight('#ff7a1f',0,30);scene.add(S.light);
  cam.position.set(0,3.2,10);cam.lookAt(0,1,0);noise(1.3,.35,0,300,2400,.6);tone(220,1.2,'sawtooth',.05,0,900)},
 step(S,t,dt){const k=clamp(t/1.15),e=k*k*k,p=new T.Vector3(9-9*e,14-13.7*e,-7+7*e);
  if(t<1.15){S.m.position.copy(p);S.glow.position.copy(p);for(let i=0;i<14;i++)spawn(S.tr,p.x+(Math.random()-.5)*.5,p.y+(Math.random()-.5)*.5,p.z+(Math.random()-.5)*.5,(Math.random()-.5)*.6,(Math.random()-.5)*.6,(Math.random()-.5)*.6,.5+Math.random()*.5,['#ffd75a','#ff7a1f','#ff3d00','#ffffff'][i%4]);}
  else if(!S.hit){S.hit=1;S.m.visible=false;S.glow.visible=false;flash(1,600);shake=1;boom();S.ring.visible=true;S.light.intensity=60;S.light.position.set(0,1,0);
   for(let i=0;i<900;i++){const a=Math.random()*Math.PI*2,s=3+Math.random()*9;spawn(S.db,0,.2,0,Math.cos(a)*s,4+Math.random()*9,Math.sin(a)*s,1.2+Math.random()*1.6,['#ffd75a','#ff7a1f','#ff3d00','#8a2a00','#ffffff'][i%5])}
   setTimeout(()=>showName('en-fire',NM.n,'نزل من السما'),250);tone(140,.8,'square',.08,.25,70)}
  if(S.hit){const u=t-1.15;S.ring.scale.setScalar(1+u*14);S.ring.material.opacity=Math.max(0,1-u/1.1);S.cr.material.opacity=Math.max(0,.9-u*.25)*(.8+.2*Math.sin(t*20));S.light.intensity=Math.max(4,60-u*40)}
  stepP(S.tr,dt,0,.6,1.5);stepP(S.db,dt,9,1,.4);cam.position.x=Math.sin(t*.3)*1.2;cam.lookAt(0,1,0)}
},
{ // 1 بوابة البرق
 name:'بوابة البرق',dur:5.2,info:'بوابة تفتح بنص اللوبي، البرق يضرب حولها، وتطلع منها',
 init(S){scene.background=new T.Color('#030712');scene.fog=new T.Fog('#030712',10,40);scene.add(ground('#0a2a4a'));
  S.g=new T.Group();S.g.position.y=2.4;scene.add(S.g);
  S.tor=new T.Mesh(new T.TorusGeometry(2.3,.14,16,96),new T.MeshBasicMaterial({color:'#7fe9ff'}));S.g.add(S.tor);
  S.tor2=new T.Mesh(new T.TorusGeometry(2.55,.05,8,96),new T.MeshBasicMaterial({color:'#2a8fff',transparent:true,opacity:.8}));S.g.add(S.tor2);
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');for(let i=0;i<8;i++){x.strokeStyle=`rgba(${80+i*20},${200+i*6},255,.5)`;x.lineWidth=10;x.beginPath();for(let a=0;a<14;a+=.1){const r=a*9;x.lineTo(128+Math.cos(a+i*.8)*r,128+Math.sin(a+i*.8)*r)}x.stroke()}
  S.disc=new T.Mesh(new T.CircleGeometry(2.25,64),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));S.g.add(S.disc);
  S.sw=parts(900,.16);scene.add(S.sw);S.bolts=[];S.light=new T.PointLight('#36d6ff',20,30);S.light.position.set(0,2.4,1);scene.add(S.light);
  cam.position.set(0,2.6,9);cam.lookAt(0,2.4,0);tone(55,3,'sawtooth',.06,0,110)},
 bolt(S,a,b){const pts=[];const n=10;for(let i=0;i<=n;i++){const p=a.clone().lerp(b,i/n);if(i&&i<n)p.add(new T.Vector3((Math.random()-.5)*.8,(Math.random()-.5)*.8,(Math.random()-.5)*.5));pts.push(p)}const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:'#e8fbff',transparent:true,blending:T.AdditiveBlending}));l.life=.14;scene.add(l);S.bolts.push(l)},
 step(S,t,dt){const k=clamp(t/2.2),sc=.2+ease(k)*.8;S.g.scale.setScalar(t<2.2?sc:1+Math.sin((t-2.2)*30)*.02*Math.max(0,1-(t-2.2)));S.tor.rotation.z+=dt*3;S.tor2.rotation.z-=dt*5;S.disc.rotation.z-=dt*2.5;S.disc.material.opacity=Math.min(.9,k*1.2);
  for(let i=0;i<10;i++){const a=Math.random()*Math.PI*2,r=4+Math.random()*4;const x=Math.cos(a)*r,y=2.4+Math.sin(a)*r;spawn(S.sw,x,y,(Math.random()-.5)*2,-x*1.1+(-Math.sin(a))*3,-(y-2.4)*1.1+Math.cos(a)*3,0,.9,['#7fe9ff','#2a8fff','#ffffff'][i%3])}
  if(Math.random()<(t<2.2?.35:.18)){const a=Math.random()*Math.PI*2,b=a+(Math.random()-.5)*2;this.bolt(S,new T.Vector3(Math.cos(a)*2.3,2.4+Math.sin(a)*2.3,0),new T.Vector3(Math.cos(b)*(3+Math.random()*3),2.4+Math.sin(b)*(3+Math.random()*3),(Math.random()-.5)));if(Math.random()<.5)tone(1200+Math.random()*800,.07,'square',.04,0,300);S.light.intensity=40}
  else S.light.intensity=Math.max(15,S.light.intensity-dt*80);
  if(t>2.2&&!S.hit){S.hit=1;flash(.9,500);shake=.5;tone(80,1,'sawtooth',.25,0,40);noise(.6,.35,0,3000,400,.8);for(let i=0;i<4;i++)this.bolt(S,new T.Vector3(0,12,0),new T.Vector3((Math.random()-.5)*3,0,0));setTimeout(()=>showName('en-zap',NM.n,'من البوابة'),150)}
  S.bolts=S.bolts.filter(l=>{l.life-=dt;l.material.opacity=Math.max(0,l.life/.14);if(l.life<=0){scene.remove(l);l.geometry.dispose();return false}return true});
  stepP(S.sw,dt,0,.4);cam.position.x=Math.sin(t*.4)*1.5;cam.lookAt(0,2.4,0)}
},
{ // 2 عاصفة الذهب
 name:'عاصفة الذهب',dur:5.6,info:'عاصفة رمل ذهبي تلف حول المكان، وتتجمع وتكتب اسمك',
 init(S){scene.background=new T.Color('#140b02');scene.fog=new T.Fog('#140b02',10,36);scene.add(ground('#5a3a10'));
  const N=3000;S.p=parts(N,.13);S.a=new Float32Array(N);S.r=new Float32Array(N);S.h=new Float32Array(N);S.tg=new Float32Array(N*3);
  for(let i=0;i<N;i++){S.a[i]=Math.random()*Math.PI*2;S.r[i]=1.5+Math.random()*4.5;S.h[i]=Math.random()*7;setP(S.p,i,0,0,0,0,0,0,99,['#ffd75a','#ffc928','#e8a33a','#fff3c4','#b3772a'][i%5]);
   const u=Math.random(),v=Math.random();S.tg[i*3]=(u-.5)*7.4;S.tg[i*3+1]=2.3+(v-.5)*2.2;S.tg[i*3+2]=.2+(Math.random()-.5)*.3;if(Math.random()<.3){S.tg[i*3]=(Math.random()<.5?-1:1)*3.7+(Math.random()-.5)*.15}}
  scene.add(S.p);S.plate=new T.Mesh(new T.PlaneGeometry(7.4,2.2),new T.MeshBasicMaterial({color:'#3a2306',transparent:true,opacity:0}));S.plate.position.set(0,2.3,0);scene.add(S.plate);
  cam.position.set(0,3,10);cam.lookAt(0,2.2,0);noise(4.5,.3,0,300,900,.4);tone(330,.3,'triangle',.05,0)},
 step(S,t,dt){const N=S.p.n,P=S.p.geometry.attributes.position.array,form=clamp((t-2.2)/1.2),f=ease(form);
  for(let i=0;i<N;i++){S.a[i]+=dt*(2.2+3/S.r[i]);S.h[i]+=dt*1.2;if(S.h[i]>7)S.h[i]=0;const x=Math.cos(S.a[i])*S.r[i],z=Math.sin(S.a[i])*S.r[i],y=S.h[i];
   P[i*3]=x+(S.tg[i*3]-x)*f;P[i*3+1]=y+(S.tg[i*3+1]-y)*f;P[i*3+2]=z+(S.tg[i*3+2]-z)*f}
  S.p.geometry.attributes.position.needsUpdate=true;S.p.material.size=.13-.05*f;S.plate.material.opacity=f*.85;
  if(t>3.3&&!S.hit){S.hit=1;flash(.6,500);[523,659,784,1047].forEach((n,i)=>tone(n,.6,'triangle',.12,i*.08));showName('en-gold',NM.n,'مع العاصفة')}
  const cr=10-f*2;cam.position.set(Math.sin(t*.5)*cr*.35,3-f*.6,cr);cam.lookAt(0,2.3,0)}
},
{ // الثقب الأسود
 name:'الثقب الأسود',dur:5.8,info:'ثقب أسود يفتح بنص الغرفة ويسحب النجوم كلها، وينفجر وتطلع منه',
 init(S){scene.background=new T.Color('#020006');
  const N=4200;S.p=parts(N,.16);S.a=new Float32Array(N);S.r=new Float32Array(N);S.y=new Float32Array(N);S.s=new Float32Array(N);
  const cs=['#ffffff','#ffd6a0','#ff8a3d','#c77dff','#7a5cff','#4cc9f0'];
  for(let i=0;i<N;i++){S.a[i]=Math.random()*6.283;S.r[i]=1.3+Math.random()*10;S.y[i]=(Math.random()-.5)*.5;S.s[i]=.6+Math.random();const c=cs[Math.min(5,Math.floor(S.r[i]/2))];setP(S.p,i,0,0,0,0,0,0,99,c)}
  scene.add(S.p);
  S.bh=new T.Mesh(new T.SphereGeometry(1,40,24),new T.MeshBasicMaterial({color:'#000000'}));S.bh.position.y=2;S.bh.scale.setScalar(.01);scene.add(S.bh);
  S.ring=new T.Mesh(new T.TorusGeometry(1.12,.06,12,96),new T.MeshBasicMaterial({color:'#ffd6a0',transparent:true,blending:T.AdditiveBlending}));S.ring.position.y=2;S.ring.scale.setScalar(.01);scene.add(S.ring);
  S.halo=new T.Sprite(new T.SpriteMaterial({map:dot,color:'#9b5cff',blending:T.AdditiveBlending,transparent:true,depthWrite:false}));S.halo.position.y=2;S.halo.scale.set(.1,.1,1);scene.add(S.halo);
  S.ex=parts(1500,.3);scene.add(S.ex);
  cam.position.set(0,4.2,11);cam.lookAt(0,2,0);
  tone(40,4.2,'sawtooth',.12,0,160);tone(60,4.2,'sine',.25,0,30);noise(3.4,.2,0,200,1600,.7)},
 step(S,t,dt){const k=clamp(t/3.2),P=S.p.geometry.attributes.position.array,N=S.p.n;
  const g=ease(clamp(t/1.2));S.bh.scale.setScalar(t<3.4?g*1.05:Math.max(.01,1.05-(t-3.4)*6));S.ring.scale.setScalar(t<3.4?g*(1+Math.sin(t*30)*.02):Math.max(.01,1-(t-3.4)*5));S.ring.lookAt(cam.position);
  S.halo.scale.setScalar(t<3.4?.1+g*5+k*3:Math.max(.1,(8-(t-3.4)*12)));
  for(let i=0;i<N;i++){let r=S.r[i];
   if(t<3.2){r-=dt*(.15+k*k*3.2)*S.s[i];if(r<1.05){r=8+Math.random()*3}S.a[i]+=dt*(2.8/Math.max(.6,r))*(1+k*2)}
   else if(t<3.4){r=Math.max(.2,r-dt*30)}
   else{if(!S.blown){}r+=dt*(14*S.s[i])*Math.max(.1,1-(t-3.4)*.35);S.a[i]+=dt*.4}
   S.r[i]=r;const tilt=.32;const x=Math.cos(S.a[i])*r,z=Math.sin(S.a[i])*r;
   P[i*3]=x;P[i*3+1]=2+z*Math.sin(tilt)*.6+S.y[i]*(t<3.4?r*.15:1);P[i*3+2]=z*Math.cos(tilt)}
  S.p.geometry.attributes.position.needsUpdate=true;
  if(t>3.4&&!S.hit){S.hit=1;flash(1,800);shake=.9;boom();boom(.15);tone(1600,.6,'sine',.08,0,200);
   for(let i=0;i<1500;i++){const u=Math.random()*2-1,a=Math.random()*6.283,s=6+Math.random()*10,r=Math.sqrt(1-u*u);spawn(S.ex,0,2,0,Math.cos(a)*r*s,u*s*.6,Math.sin(a)*r*s,1.5+Math.random(),['#ffffff','#c77dff','#4cc9f0','#ff8a3d'][i%4])}
   setTimeout(()=>showName('en-void',NM.n,'من الثقب الأسود'),120)}
  stepP(S.ex,dt,0,1,1.2);
  const ck=ease(k);cam.position.set(Math.sin(t*.35)*2,4.2-ck*1.2,11-ck*3.5);cam.lookAt(0,2,0);if(t<3.3)shake=Math.max(shake,k*.12)}
},
{ // الجليد
 name:'عاصفة الجليد',dur:5.6,info:'الجليد يزحف على الأرض ويطلع كريستال ضخم، وتكسره وتطلع منه',
 init(S){scene.background=new T.Color('#020c16');scene.fog=new T.Fog('#020c16',10,38);scene.add(ground('#0d3a52',50));
  scene.add(new T.AmbientLight('#9fe8ff',.5));const dl=new T.DirectionalLight('#ffffff',2.4);dl.position.set(4,10,6);scene.add(dl);S.light=new T.PointLight('#7fe9ff',0,30);S.light.position.set(0,3,2);scene.add(S.light);
  const mat=new T.MeshStandardMaterial({color:'#bff3ff',emissive:'#1a6a8a',emissiveIntensity:.6,metalness:.1,roughness:.08,transparent:true,opacity:.88,flatShading:true});S.mat=mat;
  S.sp=[];for(let i=0;i<70;i++){const a=Math.random()*6.283,r=2.6+Math.random()*9,h=.8+Math.random()*2.6*(1-r/14);const m=new T.Mesh(new T.ConeGeometry(.18+Math.random()*.3,h,5),mat);m.geometry.translate(0,h/2,0);m.position.set(Math.cos(a)*r,0,Math.sin(a)*r);m.rotation.set((Math.random()-.5)*.6,Math.random()*6,(Math.random()-.5)*.6);m.scale.y=.001;m.d=(14-r)/14;m.d=1.4*(1-m.d);scene.add(m);S.sp.push(m)}
  S.big=new T.Group();for(let i=0;i<5;i++){const h=i?2.4+Math.random():4.6;const m=new T.Mesh(new T.OctahedronGeometry(1,0),mat);m.scale.set(i?.45:.9,h/2,i?.45:.9);m.position.set(i?Math.cos(i*1.6)*.7:0,h/2*.9,i?Math.sin(i*1.6)*.7:0);m.rotation.set(i?(Math.random()-.5)*.5:0,Math.random(),i?(Math.random()-.5)*.5:0);S.big.add(m)}
  S.big.scale.set(1,.001,1);scene.add(S.big);
  S.snow=parts(900,.12);for(let i=0;i<900;i++)spawn(S.snow,(Math.random()-.5)*30,Math.random()*14,(Math.random()-.5)*20,(Math.random()-.5)*.3,-.4-Math.random()*.5,0,99,'#e8fbff');scene.add(S.snow);
  S.sh=[];S.ex=parts(1200,.18);scene.add(S.ex);
  cam.position.set(0,2.4,12);cam.lookAt(0,1.8,0);noise(2.4,.15,0,6000,1500,2)},
 step(S,t,dt){S.sp.forEach(m=>{const k=clamp((t-m.d)/.25);if(k>0&&!m.on){m.on=1;if(Math.random()<.3)tone(2400+Math.random()*2400,.25,'sine',.025)}m.scale.y=Math.max(.001,1-(1-k)**3*1)});
  const gk=clamp((t-1.6)/1);S.big.scale.y=Math.max(.001,1-(1-gk)**3);S.big.rotation.y+=dt*.3;if(gk>0&&gk<1&&Math.random()<.2)tone(3000+Math.random()*2000,.2,'sine',.03);
  S.mat.emissiveIntensity=.6+clamp((t-2.6)/.8)*1.6;S.light.intensity=clamp((t-1.6)/1.8)*40;if(t>2.7&&t<3.4)shake=Math.max(shake,.06);
  if(t>3.4&&!S.hit){S.hit=1;flash(.95,600);shake=.7;noise(.8,.5,0,7000,800,1.5);boom();S.big.visible=false;
   const sg=new T.TetrahedronGeometry(.35,0);for(let i=0;i<70;i++){const m=new T.Mesh(sg,S.mat);m.position.set((Math.random()-.5)*1.4,.5+Math.random()*4,(Math.random()-.5)*1.4);const a=Math.random()*6.283,s=3+Math.random()*7;m.v=new T.Vector3(Math.cos(a)*s,3+Math.random()*7,Math.sin(a)*s);m.w=new T.Vector3(Math.random()*9,Math.random()*9,0);m.scale.setScalar(.5+Math.random()*1.2);scene.add(m);S.sh.push(m)}
   for(let i=0;i<1200;i++){const u=Math.random()*2-1,a=Math.random()*6.283,s=3+Math.random()*9,r=Math.sqrt(1-u*u);spawn(S.ex,0,2.4,0,Math.cos(a)*r*s,u*s,Math.sin(a)*r*s,1+Math.random()*1.4,['#ffffff','#bff3ff','#7fe9ff'][i%3])}
   S.sp.forEach(m=>m.d2=Math.random()*.4);setTimeout(()=>showName('en-ice',NM.n,'من قلب الجليد'),120)}
  S.sh.forEach(m=>{m.v.y-=14*dt;m.position.addScaledVector(m.v,dt);if(m.position.y<.1){m.position.y=.1;m.v.y*=-.3;m.v.x*=.7;m.v.z*=.7}m.rotation.x+=m.w.x*dt;m.rotation.y+=m.w.y*dt});
  stepP(S.ex,dt,6,.8,1);stepP(S.snow,dt,0,0);
  const ck=ease(clamp(t/3.4));cam.position.set(Math.sin(t*.3)*2.5,2.4+ck*1.4,12-ck*3);cam.lookAt(0,1.9,0)}
},
{ // النيون
 name:'النيون',dur:5.6,info:'عالم نيون: ليزر يطبع عمود هولوقرام بنص الغرفة، ويتفكك وتطلع منه',
 init(S){scene.background=new T.Color('#06010f');scene.fog=new T.Fog('#06010f',8,46);
  S.grid=new T.GridHelper(80,80,'#ff2bd6','#5a1aff');S.grid.material.transparent=true;S.grid.material.opacity=.7;scene.add(S.grid);
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#ffe14a');g.addColorStop(.5,'#ff5ab0');g.addColorStop(1,'#7a1aff');x.fillStyle=g;x.beginPath();x.arc(128,128,126,0,7);x.fill();x.globalCompositeOperation='destination-out';for(let i=0;i<8;i++){x.fillRect(0,140+i*15,256,3+i*1.3)}
  S.sun=new T.Mesh(new T.CircleGeometry(9,64),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,fog:false}));S.sun.position.set(0,5,-36);scene.add(S.sun);
  S.col=new T.Group();const cyl=new T.Mesh(new T.CylinderGeometry(1.2,1.2,5,24,10,true),new T.MeshBasicMaterial({color:'#2bf0ff',wireframe:true,transparent:true,opacity:.75,blending:T.AdditiveBlending}));cyl.position.y=2.5;S.col.add(cyl);
  const core=new T.Mesh(new T.CylinderGeometry(.9,.9,5,24,1,true),new T.MeshBasicMaterial({color:'#ff2bd6',transparent:true,opacity:.18,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false}));core.position.y=2.5;S.col.add(core);S.cyl=cyl;S.core=core;
  S.col.scale.y=.001;scene.add(S.col);
  S.scan=new T.Mesh(new T.TorusGeometry(1.45,.05,8,64),new T.MeshBasicMaterial({color:'#ffffff'}));S.scan.rotation.x=Math.PI/2;scene.add(S.scan);
  S.src=[[-6,7,-3],[6,7,-3],[-5,6,5],[5,6,5]].map(p=>new T.Vector3(...p));S.las=S.src.map(()=>{const l=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:'#ff2bd6',transparent:true,blending:T.AdditiveBlending}));scene.add(l);return l});
  S.px=parts(2600,.14);scene.add(S.px);
  cam.position.set(0,3,12);cam.lookAt(0,2.4,0);
  [0,.18,.36,.54,.72,.9,1.08,1.26,1.44,1.62,1.8,1.98,2.16,2.34,2.52].forEach((a,i)=>tone([220,277,330,440,554,660][i%6]*(i>8?2:1),.16,'square',.04,a));tone(55,2.8,'sawtooth',.1,0,110)},
 step(S,t,dt){S.grid.position.z=(t*6)%1;S.sun.material.opacity=.95;
  const k=clamp((t-.3)/2.4),e=ease(k);S.col.scale.y=Math.max(.001,e);S.scan.position.y=.05+5*e;S.scan.visible=t<2.8;S.cyl.rotation.y+=dt*1.5;
  S.las.forEach((l,i)=>{const p=l.geometry.attributes.position.array,a=t*4+i*1.57,q=new T.Vector3(Math.cos(a)*1.45,S.scan.position.y,Math.sin(a)*1.45);p.set([S.src[i].x,S.src[i].y,S.src[i].z,q.x,q.y,q.z]);l.geometry.attributes.position.needsUpdate=true;l.visible=t<2.8});
  if(t>2.9&&t<3.3){S.col.position.x=(Math.random()-.5)*.4;S.cyl.material.color.set(Math.random()<.5?'#2bf0ff':'#ff2bd6');if(Math.random()<.4)tone(100+Math.random()*900,.05,'square',.05)}
  if(t>3.3&&!S.hit){S.hit=1;S.col.visible=false;flash(.7,400);shake=.5;tone(880,.5,'square',.06,0,1760);tone(110,.9,'sawtooth',.2,0,40);noise(.4,.3,0,4000,300,.8);
   for(let i=0;i<2600;i++){const a=Math.random()*6.283,y=Math.random()*5,s=2+Math.random()*6;spawn(S.px,Math.cos(a)*1.2,y,Math.sin(a)*1.2,Math.cos(a)*s,(Math.random()-.3)*4,Math.sin(a)*s,1.2+Math.random(),['#2bf0ff','#ff2bd6','#ffe14a','#ffffff'][i%4])}
   setTimeout(()=>showName('en-neon',NM.n,'بالنيون'),100)}
  stepP(S.px,dt,0,.8,1.4);
  const ck=ease(clamp(t/3.3));cam.position.set(Math.sin(t*.5)*3*(1-ck*.5),3-ck*.6,12-ck*3.5);cam.lookAt(0,2.4,0)}
},
{ // 3 دخلة الملك (لعلي بس)
 name:'دخلة الملك',dur:7,info:'خرافية من صناديق الحظ. السجادة الحمرا تنفرش، الأعمدة الذهبية تطلع، الألعاب النارية، والتاج ينزل على الاسم',
 init(S){scene.background=new T.Color('#0b0306');scene.fog=new T.Fog('#0b0306',14,44);scene.add(ground('#2a0a12',60));
  scene.add(new T.AmbientLight('#ffffff',.5));const sp=new T.SpotLight('#ffe7a0',300,40,.5,.5);sp.position.set(0,12,6);sp.target.position.set(0,0,-4);scene.add(sp,sp.target);const pl=new T.PointLight('#ffc928',40,30);pl.position.set(0,5,2);scene.add(pl);
  S.car=new T.Mesh(new T.BoxGeometry(2.6,.06,30),new T.MeshStandardMaterial({color:'#b3001b',roughness:.7}));S.car.position.set(0,.03,-12);S.car.scale.z=.001;scene.add(S.car);
  const trim=new T.MeshStandardMaterial({color:'#ffc928',metalness:.7,roughness:.25,emissive:'#5a3a00'});S.trim=[];for(const s of [-1,1]){const b=new T.Mesh(new T.BoxGeometry(.12,.08,30),trim);b.position.set(s*1.36,.05,-12);b.scale.z=.001;scene.add(b);S.trim.push(b)}
  S.pil=[];const pg=new T.CylinderGeometry(.32,.38,5,20),cap=new T.BoxGeometry(.95,.3,.95),gm=new T.MeshStandardMaterial({color:'#ffc928',metalness:.75,roughness:.28,emissive:'#4a2f00'});
  for(let i=0;i<6;i++)for(const s of [-1,1]){const g=new T.Group();const c=new T.Mesh(pg,gm);c.position.y=2.5;const t=new T.Mesh(cap,gm);t.position.y=5.1;const fl=new T.Sprite(new T.SpriteMaterial({map:dot,color:'#ff9a1f',blending:T.AdditiveBlending,transparent:true,depthWrite:false}));fl.scale.set(1.4,1.8,1);fl.position.y=5.7;g.add(c,t,fl);g.position.set(s*3.2,-6,2-i*4.5);g.d=i*.28;scene.add(g);S.pil.push(g)}
  S.cr=new T.Group();const band=new T.Mesh(new T.CylinderGeometry(.9,.8,.6,32,1,true),new T.MeshStandardMaterial({color:'#ffc928',metalness:.8,roughness:.2,emissive:'#6b4500',side:T.DoubleSide}));S.cr.add(band);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2,sp=new T.Mesh(new T.ConeGeometry(.2,.75,12),band.material);sp.position.set(Math.cos(a)*.85,.6,Math.sin(a)*.85);S.cr.add(sp);const gem=new T.Mesh(new T.SphereGeometry(.11,12,8),new T.MeshStandardMaterial({color:['#e8362d','#2a5bd7','#1fa35c','#e8362d','#8f4ae0'][i],emissive:['#e8362d','#2a5bd7','#1fa35c','#e8362d','#8f4ae0'][i],emissiveIntensity:.8}));gem.position.set(Math.cos(a)*.92,0,Math.sin(a)*.92);S.cr.add(gem);const tip=new T.Mesh(new T.SphereGeometry(.09,10,8),new T.MeshBasicMaterial({color:'#fff6d0'}));tip.position.set(Math.cos(a)*.85,1,Math.sin(a)*.85);S.cr.add(tip)}
  S.cr.position.set(0,14,0);S.cr.scale.setScalar(1.3);scene.add(S.cr);
  S.fw=parts(2600,.22);scene.add(S.fw);S.conf=parts(800,.2);scene.add(S.conf);S.bursts=[2.3,2.7,3.1,3.6,4.2,4.8,5.4];
  cam.position.set(0,2.2,14);cam.lookAt(0,2,-6);
  [[0,'C'],[.45,'E'],[.9,'G']].forEach(([a])=>{});tone(98,2.2,'sawtooth',.06,0,98);noise(2,.12,0,200,2000,.5)},
 fan(){const n=[[392,523,659],[440,554,659],[523,659,784,1047]];n.forEach((ch,i)=>ch.forEach(f=>{tone(f,i===2?1.4:.35,'sawtooth',.05,i*.38);tone(f*2,i===2?1.4:.35,'triangle',.03,i*.38)}))},
 step(S,t,dt){const roll=ease(clamp(t/1.8));S.car.scale.z=Math.max(.001,roll);S.car.position.z=2.5-15*roll;S.trim.forEach(b=>{b.scale.z=Math.max(.001,roll);b.position.z=2.5-15*roll});
  S.pil.forEach(g=>{const k=ease(clamp((t-.3-g.d)/.7));g.position.y=-6+6*k;g.children[2].material.opacity=k*(.75+.25*Math.sin(t*14+g.d*20))});
  if(t>1.9&&!S.f1){S.f1=1;this.fan();}
  while(S.bursts.length&&t>S.bursts[0]){S.bursts.shift();const cx=(Math.random()-.5)*12,cy=6+Math.random()*4,cz=-4-Math.random()*8,c=['#ffc928','#ff4f6a','#ffffff','#7fe9ff','#ffd75a'][Math.floor(Math.random()*5)];for(let i=0;i<300;i++){const u=Math.random()*2-1,a=Math.random()*Math.PI*2,s=4+Math.random()*1.5,r=Math.sqrt(1-u*u);spawn(S.fw,cx,cy,cz,Math.cos(a)*r*s,u*s,Math.sin(a)*r*s,1.4+Math.random()*.6,i%7?c:'#ffffff')}boom();tone(1800,.4,'sine',.04,.05,600)}
  const dn=clamp((t-2.9)/1.3),e=1-(1-dn)**3;S.cr.position.y=14-(14-4.6)*e;S.cr.rotation.y+=dt*(dn<1?6:1.2);
  if(dn>=1&&!S.hit){S.hit=1;flash(.8,700);shake=.6;boom();for(let i=0;i<800;i++)spawn(S.conf,(Math.random()-.5)*14,9+Math.random()*4,(Math.random()-.5)*8-1,(Math.random()-.5)*1.5,-1-Math.random()*2,(Math.random()-.5)*1.5,5,['#ffc928','#e8362d','#ffffff','#ffd75a'][i%4]);showName('en-king',NM.n,'دخلة ملكية')}
  stepP(S.fw,dt,2.2,.9,.8);stepP(S.conf,dt,.3,1.5);
  const ck=ease(clamp(t/4.2));cam.position.set(Math.sin(t*.25)*1.2,2.2+ck*1.2,14-ck*6);cam.lookAt(0,2.8,-4*(1-ck))}
},{ // التنين الذهبي - لعلي بس
 name:'التنين الذهبي',dur:10,info:'دخلتك الأسطورية. السما تظلم، عيون تنفتح بالظلام، تنين ذهبي يلف الغرفة وينفخ نار، ينزل عمود نور من السما ويلتف التنين حول اسمك',
 init(S){scene.background=new T.Color('#030104');scene.fog=new T.Fog('#030104',16,60);
  const gr=ground('#1c0a02',70);scene.add(gr);scene.add(new T.AmbientLight('#ffe7c0',.25));
  S.key=new T.DirectionalLight('#ffd27a',0);S.key.position.set(6,14,10);scene.add(S.key);S.fl=new T.PointLight('#ff8a1f',0,40);scene.add(S.fl);S.top=new T.PointLight('#ffe9a0',0,40);S.top.position.set(0,9,0);scene.add(S.top);
  // clouds
  S.cl=parts(700,2.4);for(let i=0;i<700;i++){const a=Math.random()*6.283,r=10+Math.random()*30;spawn(S.cl,Math.cos(a)*r,14+Math.random()*8,Math.sin(a)*r-6,0,0,0,99,'#1a1020')}S.cl.material.blending=T.NormalBlending;S.cl.material.opacity=.5;scene.add(S.cl);
  // eyes
  S.eyes=new T.Group();for(const s of [-1,1]){const e=new T.Sprite(new T.SpriteMaterial({map:dot,color:'#ff3d00',blending:T.AdditiveBlending,transparent:true,depthWrite:false}));e.position.x=s*.9;e.scale.set(1.6,.05,1);S.eyes.add(e);const c=new T.Sprite(new T.SpriteMaterial({map:dot,color:'#fff2a0',blending:T.AdditiveBlending,transparent:true,depthWrite:false}));c.position.x=s*.9;c.scale.set(.5,.05,1);S.eyes.add(c)}S.eyes.position.set(0,4,-8);scene.add(S.eyes);
  // dragon
  const gold=new T.MeshStandardMaterial({color:'#ffc928',metalness:.85,roughness:.22,emissive:'#5a3200',emissiveIntensity:.6});const dark=new T.MeshStandardMaterial({color:'#b35a00',metalness:.7,roughness:.35,emissive:'#3a1400'});
  const red=new T.MeshStandardMaterial({color:'#e8362d',metalness:.4,roughness:.4,emissive:'#7a0a00'});
  S.seg=[];const NS=120,sg=new T.SphereGeometry(1,18,12),cg=new T.ConeGeometry(.22,.8,6);
  for(let i=0;i<NS;i++){const g=new T.Group();const s=i<3?1:Math.max(.12,1-(i/NS)**1.4);const b=new T.Mesh(sg,i%2?gold:dark);b.scale.set(.62*s,.62*s,1.15*s);g.add(b);
   if(i>2&&i%3===0&&i<NS-6){const sp=new T.Mesh(cg,red);sp.position.y=.62*s;sp.rotation.x=-.5;sp.scale.setScalar(s*1.1);g.add(sp)}
   if(i===20||i===66){for(const sd of [-1,1]){const leg=new T.Mesh(new T.ConeGeometry(.16,1,6),gold);leg.position.set(sd*.6*s,-.5*s,0);leg.rotation.z=sd*.9;g.add(leg)}}
   scene.add(g);S.seg.push(g)}
  const H=S.seg[0];H.clear();H.scale.setScalar(1.35);
  const skull=new T.Mesh(sg,gold);skull.scale.set(.7,.55,.8);H.add(skull);const snout=new T.Mesh(new T.BoxGeometry(.8,.42,1.3),gold);snout.position.set(0,-.08,.9);H.add(snout);
  const jaw=new T.Mesh(new T.BoxGeometry(.7,.18,1.1),dark);jaw.position.set(0,-.4,.75);jaw.rotation.x=.25;H.add(jaw);S.jaw=jaw;
  for(const sd of [-1,1]){const hr=new T.Mesh(new T.ConeGeometry(.12,1.6,8),new T.MeshStandardMaterial({color:'#fff2c8',metalness:.6,roughness:.3}));hr.position.set(sd*.35,.55,-.4);hr.rotation.set(-1.1,0,sd*.35);H.add(hr);
   const ey=new T.Mesh(new T.SphereGeometry(.12,10,8),new T.MeshBasicMaterial({color:'#ff2200'}));ey.position.set(sd*.33,.18,.45);H.add(ey);
   const eg=new T.Sprite(new T.SpriteMaterial({map:dot,color:'#ff5a00',blending:T.AdditiveBlending,transparent:true,depthWrite:false}));eg.scale.set(.7,.7,1);eg.position.copy(ey.position);H.add(eg);
   const wh=new T.Mesh(new T.CylinderGeometry(.025,.01,1.8,5),gold);wh.position.set(sd*.4,-.1,1.4);wh.rotation.set(1.2,0,sd*.9);H.add(wh)}
  S.trail=parts(2500,.22);scene.add(S.trail);S.fire=parts(2400,.6);scene.add(S.fire);S.ring=parts(2000,.5);scene.add(S.ring);S.coin=parts(1500,.22);scene.add(S.coin);S.fw=parts(2400,.22);scene.add(S.fw);
  S.pil=new T.Mesh(new T.CylinderGeometry(1.4,1.4,60,40,1,true),new T.MeshBasicMaterial({color:'#ffe9a0',transparent:true,opacity:0,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,fog:false}));S.pil.position.y=30;scene.add(S.pil);
  S.pil2=new T.Mesh(new T.CylinderGeometry(.5,.5,60,24,1,true),S.pil.material.clone());S.pil2.position.y=30;scene.add(S.pil2);
  S.bursts=[7.2,7.6,8,8.5,9];S.hist=[];
  cam.position.set(0,4,2);cam.lookAt(0,4,-8);
  noise(2.2,.35,0,120,60,.5);tone(36,2.6,'sawtooth',.12,0,30)},
 path(u){const E=(a,b,k)=>a.clone().lerp(b,ease(clamp(k)));
  if(u<1.6)return new T.Vector3(8,2,-(1.6-u)*26);
  if(u<5.2){const a=(u-1.6)*2.1,r=8-(u-1.6)*.9,y=2+(u-1.6)*1.3+Math.sin(a*1.6)*.9;return new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r)}
  const a5=3.6*2.1,r5=8-3.6*.9,P5=new T.Vector3(Math.cos(a5)*r5,2+3.6*1.3+Math.sin(a5*1.6)*.9,Math.sin(a5)*r5),A=new T.Vector3(0,13,-3),B=new T.Vector3(0,2.2,2.8);
  if(u<5.9)return E(P5,A,(u-5.2)/.7);
  if(u<6.5)return A.clone().lerp(B,((u-5.9)/.6)**2);
  const h=(u-6.5)*2.6;return new T.Vector3(Math.sin(h)*2.8,Math.min(2.2+(u-6.5)*1.5,6.6),Math.cos(h)*2.8)},
 step(S,t,dt){
  // eyes open
  const eo=clamp((t-.5)/.35)*(1-clamp((t-1.7)/.4));S.eyes.children.forEach((e,i)=>{e.scale.y=(i%2?.5:1.6)*.05+eo*(i%2?.25:.7);e.material.opacity=eo});
  if(t>.5&&!S.g1){S.g1=1;tone(55,1.6,'sawtooth',.3,0,110);noise(1.4,.4,0,300,90,.6);tone(110,1.2,'square',.05,.1,70)}
  if(t<1.6&&Math.random()<.04){flash(.35,200);noise(.8,.25,0,500,80,.5)}
  if(t>1.6&&!S.g2){S.g2=1;noise(2.5,.25,0,90,400,.8);tone(70,1.4,'sawtooth',.25,0,140)}
  S.key.intensity=clamp((t-1.4)/1)*3;
  // dragon body
  const lag=.032;let prev=null;S.seg.forEach((g,i)=>{const u=t-i*lag;const p=this.path(u);g.position.copy(p);const q=this.path(u+.02);if(i===0){g.lookAt(q)}else g.lookAt(prev);if(i>0)g.rotateY(Math.PI);prev=p;g.visible=u>-.5&&t>1.4});
  S.seg.forEach((g,i)=>{if(i>0){g.lookAt(S.seg[i-1].position)}});
  const H=S.seg[0];if(Math.random()<.9&&t>1.6){for(let j=0;j<4;j++){const s=S.seg[Math.floor(Math.random()*S.seg.length)];spawn(S.trail,s.position.x,s.position.y,s.position.z,(Math.random()-.5),(Math.random()-.5),(Math.random()-.5),1.2,['#ffd75a','#ffffff','#ff9a1f'][j%3])}}
  S.jaw.rotation.x=.25+(t>5.6&&t<6.6?.55:Math.max(0,Math.sin(t*3))*.15);
  // roar on rise
  if(t>5.3&&!S.g3){S.g3=1;noise(1.4,.55,0,200,900,.6);tone(90,1.4,'sawtooth',.3,0,45);tone(140,1.2,'square',.08,0,60)}
  // fire breath
  if(t>5.7&&t<6.6){const d=new T.Vector3(0,0,1).applyQuaternion(H.quaternion);for(let j=0;j<40;j++){const v=d.clone().multiplyScalar(14+Math.random()*8).add(new T.Vector3((Math.random()-.5)*4,(Math.random()-.5)*4,(Math.random()-.5)*4));spawn(S.fire,H.position.x+d.x*1.6,H.position.y+d.y*1.6,H.position.z+d.z*1.6,v.x,v.y,v.z,.5+Math.random()*.4,['#fff2a0','#ffb300','#ff5a00','#ff2200'][j%4])}S.fl.position.copy(H.position);S.fl.intensity=60;if(!S.g4){S.g4=1;noise(1,.5,0,1200,300,.5)}}else S.fl.intensity=Math.max(0,S.fl.intensity-dt*60);
  // impact + pillar
  if(t>6.5&&!S.hit){S.hit=1;flash(1,900);shake=1;boom();boom(.2);for(let i=0;i<2000;i++){const a=Math.random()*6.283,s=6+Math.random()*7;spawn(S.ring,Math.cos(a)*.5,.3,Math.sin(a)*.5,Math.cos(a)*s,1+Math.random()*3,Math.sin(a)*s,1+Math.random()*1.2,['#ff5a00','#ffb300','#fff2a0','#ff2200'][i%4])}
   [[262,330,392,523],[294,370,440,587],[330,415,494,659,988]].forEach((ch,i)=>ch.forEach(f=>{tone(f,i===2?2.4:.5,'sawtooth',.045,.3+i*.45);tone(f/2,i===2?2.4:.5,'triangle',.05,.3+i*.45)}));
   setTimeout(()=>showName('en-legend',NM.n,'الأسطورة وصل'),700)}
  if(S.hit){const u=t-6.5;S.pil.material.opacity=Math.min(.32,u*1.2)*(.85+.15*Math.sin(t*20));S.pil2.material.opacity=Math.min(.6,u*1.6);S.top.intensity=Math.min(60,u*80);S.pil.scale.x=S.pil.scale.z=1+Math.sin(t*8)*.04;
   if(u>.6)for(let j=0;j<8;j++)spawn(S.coin,(Math.random()-.5)*20,16,(Math.random()-.5)*14,0,-6-Math.random()*4,0,3,j%3?'#ffc928':'#fff2a0');
   for(let j=0;j<6;j++){const a=Math.random()*6.283;spawn(S.ring,Math.cos(a)*1.5,0,Math.sin(a)*1.5,0,6+Math.random()*8,0,1.4,'#fff2a0')}}
  while(S.bursts.length&&t>S.bursts[0]){S.bursts.shift();const cx=(Math.random()-.5)*16,cy=8+Math.random()*5,cz=-6-Math.random()*8,c=['#ffc928','#ff2200','#ffffff','#ffd75a'][Math.floor(Math.random()*4)];for(let i=0;i<400;i++){const u=Math.random()*2-1,a=Math.random()*6.283,s=5+Math.random()*1.5,r=Math.sqrt(1-u*u);spawn(S.fw,cx,cy,cz,Math.cos(a)*r*s,u*s,Math.sin(a)*r*s,1.5+Math.random()*.6,i%6?c:'#ffffff')}boom();tone(2000,.4,'sine',.04,.05,700)}
  stepP(S.trail,dt,-.5,1);stepP(S.fire,dt,-2,.5,.6);stepP(S.ring,dt,2,.8,1.2);stepP(S.coin,dt,0,.5);stepP(S.fw,dt,2.2,.9,.8);
  // camera
  if(t<1.6){cam.position.set(0,4,2-t*.6);cam.lookAt(0,4,-8)}
  else if(t<5.2){const k=ease(clamp((t-1.6)/1.4)),a=t*.25;cam.position.set(Math.sin(a)*16*k,4+k*3,2+(16-2)*k*Math.cos(a));cam.lookAt(H.position.clone().multiplyScalar(.4).add(new T.Vector3(0,2,0)))}
  else if(t<6.6){const a=t*.25;cam.position.lerp(new T.Vector3(Math.sin(a)*15,5,Math.cos(a)*15),.05);cam.lookAt(H.position.clone().multiplyScalar(.6).add(new T.Vector3(0,1,0)))}
  else{const a=t*.18+1;cam.position.lerp(new T.Vector3(Math.sin(a)*13,4.6,Math.cos(a)*13),.04);cam.lookAt(0,4.2,0)}}
}
];

    let cur = -1, S = null, t0 = 0, last = 0, raf = 0, done = null;
    function clearScene() { while (scene.children.length) { const o = scene.children.pop(); o.traverse && o.traverse(x => { x.geometry && x.geometry.dispose(); x.material && x.material.dispose && x.material.dispose(); }); } scene.fog = null; scene.background = null; }
    function stop() { cancelAnimationFrame(raf); cur = -1; clearScene(); hideName(); const d = done; done = null; d && d(); }
    function loop(now) { raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (cur < 0) return; const t = (now - t0) / 1000, F = FX[cur]; try { F.step(S, RM ? Math.max(t, F.dur - 1.2) : t, dt); } catch (e) { console.error('entr', e); return stop(); }
      if (shake > 0) { cam.position.x += (Math.random() - .5) * shake * .5; cam.position.y += (Math.random() - .5) * shake * .5; shake = Math.max(0, shake - dt * 1.6); }
      R.render(scene, cam); if (t > F.dur + .6) stop(); }
    ENG = { play(i, name) { return new Promise(res => { fit(); NM.n = name; cur = i; S = {}; clearScene(); hideName(); shake = 0; free = 0; FX[i].init(S); t0 = performance.now(); last = t0; done = res; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }); }, stop, snd(v) { SND = v; } };
    return ENG;
  }
  async function next() {
    if (busy || !Q.length) return; busy = true;
    const { k, name } = Q.shift(), i = KEYS.indexOf(k), o = overlay();
    try {
      if (VID[k]) { await playVid(k, name, o); } else {
      const E = await engine(); o.hidden = false; requestAnimationFrame(() => o.classList.add('on'));
      document.getElementById('enTag').textContent = 'دخلة ' + NAMES[k];
      const mu = document.getElementById('enMute'), setMu = () => { let m = false; try { m = localStorage.getItem('tarteeb-enmute') === '1'; } catch {} mu.textContent = m ? 'الصوت: مطفي' : 'الصوت: شغّال'; E.snd(!m); };
      setMu(); mu.onclick = () => { try { localStorage.setItem('tarteeb-enmute', localStorage.getItem('tarteeb-enmute') === '1' ? '0' : '1'); } catch {} setMu(); };
      document.getElementById('enSkip').onclick = () => E.stop();
      await E.play(i, name);
      }
    } catch (e) { console.error('entr', e); }
    o.classList.remove('on'); setTimeout(() => { o.hidden = true; busy = false; next(); }, 400);
  }
  // en = مفتاح الدخلة، name = اسم اللاعب. force للمعاينة (حتى لو مخفية)
  window.enPlay = (en, name, force) => { if (!KEYS.includes(en) || (!force && off())) return; if (Q.length > 3) return; Q.push({ k: en, name: String(name || '').slice(0, 20) }); next(); };
  // من اللوبي: دخول لاعب جديد (أو أنا أول ما أدخل). مرة وحدة لكل لاعب بالغرفة كل 10 دقايق
  const seen = {}; let lastCode = '', ids = null;
  window.enLobby = S => { // من app.js بكل رسم للوبي
    if (!S) { ids = null; lastCode = ''; return; }
    const now = S.players.map(p => p.id);
    if (S.code !== lastCode || !ids) { lastCode = S.code; ids = now; const me = S.players.find(p => p.id === S.me); if (me) window.enJoin(S.code, me); return; }
    S.players.filter(p => !ids.includes(p.id) && !p.bot).forEach(p => window.enJoin(S.code, p)); ids = now;
  };
  window.enPv = (id, nm) => { const k = String(id).replace(/^en:(bx-)?/, ''); return `<span class="enpv e-${k}${VID[k] ? ' vid' : ''}"${VID[k] ? ` style="background-image:linear-gradient(#0000,#000c),url(/${VID[k].src.replace('.mp4', '.webp')})"` : ''}><b>${NAMES[k] || ''}</b></span>${KEYS.includes(k) ? `<button type="button" class="enplay" data-enp="${k}" data-enn="${String(nm || '').replace(/[<>"&']/g, '')}">شوف</button>` : ''}`; };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-enp]'); if (!b) return; e.stopPropagation(); e.preventDefault(); window.enPlay(b.dataset.enp, b.dataset.enn || 'اسمك', true); }, true);
  window.enJoin = (code, p) => { const en = p && p.cs && p.cs.en; if (!en) return; const key = code + ':' + (p.cs.pid || p.id), now = Date.now(); if (seen[key] && now - seen[key] < 6e5) return; seen[key] = now; window.enPlay(en, p.name); };
})();
