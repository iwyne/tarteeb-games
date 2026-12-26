// ===== خامة الرفقاء: فرو له اتجاه وطبقات، ريش بعروقه، حراشف، قرون، لهب، وعيون ببؤبؤ يناسب كل مخلوق =====
import * as T from '../vendor/three.module.min.js';
export const TIME = { value: 0 };
const VH = `attribute vec4 aM; attribute vec4 aS; attribute vec4 color; uniform float uT; uniform float uLen; uniform vec3 uWind; uniform float uGlow;
flat varying float vD; flat varying float vSl; varying vec4 vM; varying vec3 vB; varying vec2 vU; varying float vSd; varying vec4 vC; varying float vLv; varying vec3 vFl;
vec3 oct(vec2 e){ e=e*2.-1.; vec3 v=vec3(e.xy,1.-abs(e.x)-abs(e.y)); if(v.z<0.) v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.); return normalize(v); }\n`;
const FH = `flat varying float vD; flat varying float vSl; varying vec4 vM; varying vec3 vB; varying vec2 vU; varying float vSd; varying vec4 vC; varying float vLv; varying vec3 vFl;
uniform float uT; uniform vec2 uGz; uniform float uHi; uniform float uPu; uniform float uGlow; uniform vec3 uGc; uniform float uHit; uniform float uCv; uniform float uLenF;
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 h33(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 wor(vec3 x){vec3 b=floor(x-.5),f=x-b;float d1=9.,d2=9.,id=0.;for(int i=0;i<8;i++){vec3 g=vec3(float(i&1),float((i>>1)&1),float((i>>2)&1));vec3 o=h33(b+g)*.7+.15;vec3 r=g+o-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=h31(b+g+3.1);}else if(d<d2)d2=d;}return vec3(sqrt(d1),sqrt(d2),id);}
float fd(float w){return 1.-smoothstep(.35,1.1,w);}
vec3 bump(vec3 n,vec3 p,float h,float k){vec3 a=dFdx(p),b=dFdy(p);vec2 d=vec2(dFdx(h),dFdy(h))*k;vec3 r1=cross(b,n),r2=cross(n,a);float det=dot(a,r1);vec3 g=sign(det)*(d.x*r1+d.y*r2);return normalize(abs(det)*n-g);}\n`;
// k: 0 جسم، 1 طبقات فرو
export function petMat(shell, u0, N) {
  const m = new T.MeshStandardMaterial({ color: 0xffffff, side: shell ? T.FrontSide : T.DoubleSide, roughness: 1, metalness: 0 }), u = u0 || { uT: TIME, uGz: { value: new T.Vector2() }, uHi: { value: 1.55 }, uPu: { value: 1 }, uGlow: { value: 1 }, uGc: { value: new T.Vector3(1, .62, .22) }, uHit: { value: 0 }, uCv: { value: .12 }, uWind: { value: new T.Vector3() }, uLen: { value: 1 }, uLenF: { value: 0 } }; m.userData.u = u;
  if (shell) { m.defines = { SHELL: 1, SN: N.toFixed(1) }; m.alphaToCoverage = true; m.blending = T.CustomBlending; m.blendSrc = T.OneFactor; m.blendDst = T.ZeroFactor; m.blendSrcAlpha = T.OneFactor; m.blendDstAlpha = T.OneFactor; } m.customProgramCacheKey = () => 'pet7' + (shell ? 's' + N : '');
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = VH + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vD=aM.x; vSl=aS.z; vM=vec4(aM.y,aM.z,aM.w,0.)/255.; vB=position; vU=aS.xy/255.; vSd=aS.w; vC=vec4(pow(color.rgb,vec3(2.2)),color.a); vLv=0.; vFl=oct(aS.xy/255.);
      #ifdef SHELL
        vLv=(float(gl_InstanceID)+1.)/SN; float ln=vM.z*.034*uLen; vec3 fl=vFl; transformed+=objectNormal*ln*vLv*(1.-.35*vLv)+fl*ln*(.30*vLv+.75*vLv*vLv)+uWind*ln*vLv*vLv;
      #else
        if(aM.x>28.5&&aM.x<29.5){ float w=vU.y; transformed.x+=sin(uT*5.+position.y*26.)*.010*w*w; transformed.z+=cos(uT*4.1+position.y*22.)*.008*w*w; transformed.y+=sin(uT*7.)*.006*w; }
      #endif`);
    s.fragmentShader = FH + s.fragmentShader.replace('#include <color_fragment>', `
      vec3 alb=vC.rgb; float rg=vM.x, mt=vM.y, hB=0., hK=0., sheen=0., aF=0., trans=0.; vec3 emi=vec3(0.); int D=int(vD+.5); vec3 q=vB; float px=length(fwidth(q));
      if(D==10||D==34){ vec3 fl=normalize(vFl), r=q-fl*dot(q,fl)*(D==34?.0:.86)+vec3(1.37,2.71,.83); r+=(ns(q*48.)-.5)*(D==34?.010:.0035);
        #ifdef SHELL
          float F=D==34?300.:430.; float c1=ns(r*F), c2=ns(r*F*.33+7.), cl=vSl==5.?.5:ns(r*95.+3.); float t=c1*.62+c2*.38; float th=mix(.18,.74,pow(vLv,D==34?.7:.85))+(.5-cl)*.36*vLv; if(vM.z<.012) discard; float cv=(t-th)/max(fwidth(t-th),.02)+.5; if(cv<.12) discard; diffuseColor.a=clamp(cv,0.,1.); float sl=.35+.65*smoothstep(.10,.30,vM.z); alb*=(.60+.52*vLv)*mix(1.,(.84+.32*cl)*(.90+.2*c2),sl); alb+=vC.rgb*.10*vLv; aF=1.; rg=.92; sheen=.22;
        #else
          float a=ns(r*620.)*fd(px*300.)+.5*(1.-fd(px*300.)), b=ns(r*190.+5.), cl=vSl==5.?.5:ns(r*70.+3.); hB=a*.45+b*.55; hK=(D==34?.0030:.0016)*fd(px*220.); float sl=.12+.88*smoothstep(.06,.30,vM.z); alb*=mix(.96,(.70+.20*a+.26*b)*(.86+.24*cl),sl); hB=mix(a*.45,hB,sl); alb*=mix(1.,mix(1.06,.80,uLenF),smoothstep(.05,.5,vM.z)); aF=1.; rg=.94; sheen=.26;
        #endif
      }
      else if(D==27){ float x=vU.x-.5, y=vU.y, ax=abs(x); if(ax*2.>sqrt(max(0.,1.-pow(max(0.,(y-.50)/.495),2.5)))*.985) discard; float s=(y*1.0-ax*1.15)*vM.z*90.+vSl*.37; float fw=fwidth(s), k=fd(fw*1.4); float br=.5+.5*sin(s*6.2832); float ra=1.-smoothstep(.0,.085,ax); float cl=ns(vec3(s*.22,vSl*.73+x*3.,2.)); hB=br*.45*k+ra*.55*fd(fwidth(x)*9.)-ax*.5; hK=.00042; alb*=mix(1.,.86+.24*br,k)*(.86+.28*cl); alb=mix(alb,alb*1.25+vec3(.02),ra*.55*(1.-y*.6)); float ed=smoothstep(.36,.5,ax); alb*=(1.-.16*ed)*(.80+.24*smoothstep(.0,.55,y)); rg=.56; sheen=.46; if(y>.35&&k>.3){ float sp=ns(vec3(s*.36,vSl*1.31,x>0.?4.:9.)); if(sp>.80&&ax>.24) discard; } }
      else if(D==28){ vec3 w=wor(q*vec3(1.,1.,1.)*mix(240.,105.,vM.z)); float e=w.y-w.x, k=fd(px*150.); float c=smoothstep(.0,.42,e); hB=mix(.5,c*(1.-w.x*.7),k); hK=.0019; alb*=mix(.96,(.70+.36*c)*(.88+.24*w.z),k); rg=mix(rg,.30+.25*(1.-c),k); sheen=.20; float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.); alb=mix(alb,alb*vec3(.72,1.35,1.25)+vec3(.0,.02,.03),fr*.7); }
      else if(D==1){ float a=ns(q*900.)*fd(px*900.); hB=a*.5+ns(q*260.)*.5*fd(px*260.); hK=.0002; alb*=1.+(ns(q*60.)-.5)*.16; trans=.35; rg+=(ns(q*70.)-.5)*.1; }
      else if(D==2){ float f=1300.; vec2 w=vec2(q.x+q.z,q.y)*f; float k=fd(px*f*.8); hB=(sin(w.x)*sin(w.y))*k; hK=.0006; alb*=.90+.18*ns(q*vec3(60.,240.,60.)); sheen=.12; }
      else if(D==3){ float a=ns(q*430.)*.6*fd(px*400.)+ns(q*1050.)*.4*fd(px*1000.); hB=a; hK=.00075; rg+=(ns(q*34.)-.5)*.20; alb*=.84+.30*ns(q*22.); }
      else if(D==6){ hB=ns(q*vec3(60.,14.,60.)); hK=.0012; sheen=.4; alb*=.95+.08*ns(q*vec3(300.,40.,300.)); }
      else if(D==8){ vec2 g=vU*2.-1.; vec2 fg=g; g*=.70; g.x+=(vSd>.5?uCv:-uCv)-uGz.x; g.y-=uGz.y; float r=length(g), a=atan(g.y,g.x), w=fwidth(r)+.004; vec3 ic=vC.rgb; float fb=ns(vec3(a*8.,r*7.,2.))*.55+ns(vec3(a*21.,r*3.,5.))*.45; float R=.63;
        vec3 ir=ic*(.50+1.20*fb)*(1.+1.0*smoothstep(-.35,.5,-g.y)); ir=mix(ir,ic*1.7+vec3(.05,.035,.0),smoothstep(.44,.26,r)*.45); ir=mix(ir,ic*.07,smoothstep(R*.80,R,r));
        float pr; float pk=int(vSl+.5)==41?1.:int(vSl+.5)==42?2.:int(vSl+.5)==43?3.:0.; float P=uPu; if(pk==1.) pr=length(vec2(g.x/(.10*P*P),g.y/.40)); else if(pk==2.) pr=pow(pow(abs(g.x)/.34,3.)+pow(abs(g.y)/(.135*P),3.),.3333); else if(pk==3.) pr=length(vec2(g.x/(.25*P),g.y/.33)); else pr=r/(.29*P); float pw=fwidth(pr)+.02; ir=mix(ir,vec3(.004),1.-smoothstep(1.-pw,1.+pw,pr));
        vec3 sc=mix(vec3(.80,.77,.74),ic*.5+.25,.12)*(1.-.45*smoothstep(.55,1.,length(fg))); alb=mix(ir,sc,smoothstep(R-w,R+w*1.5,r)); alb*=mix(.30,1.,smoothstep(.95,.05,fg.y)); rg=.06; vec2 c1=g-vec2(.19,.22); emi+=vec3(.95)*(1.-smoothstep(.070,.095,length(c1*vec2(1.,.86))))+vec3(.30)*(1.-smoothstep(.03,.055,length(g+vec2(.20,.20))))+ir*.18; }
      else if(D==9){ rg+=(ns(q*vec3(160.,700.,160.))-.5)*.05+.03; alb*=.94+.12*ns(q*60.); mt*=.90; emi+=alb*.03; }
      else if(D==13){ emi+=alb*(.42+.10*sin(uT*2.1+q.y*9.))*uGlow; alb*=.5; }
      else if(D==29){ float ndv=abs(dot(normalize(vNormal),normalize(vViewPosition))); float n=ns(vec3(q.x*20.,q.y*16.-uT*1.5,q.z*20.))*.6+ns(vec3(q.x*46.,q.y*34.-uT*2.8,q.z*46.))*.4; float h=vU.y; vec3 c=mix(vec3(1.,.70,.26),vec3(1.,.34,.07),smoothstep(.25,.95,h+(n-.5)*.7)); c=mix(c,vec3(1.,.86,.50),smoothstep(.45,1.,ndv)*(1.-h)*.85); c=mix(c,uGc,.35); emi+=c*c*(.42+.62*n)*uGlow*mix(.95,.62,ndv); alb=c*.10; rg=.8; }
      else if(D==30){ vec3 V=normalize(vViewPosition); float nv=abs(dot(normalize(vNormal),V)); float f=pow(1.-nv,1.5); float n=ns(q*70.)*.6+ns(q*220.)*.4*fd(px*220.); hB=ns(q*240.)*fd(px*240.); hK=.00022; if(vM.z>.02){ vec2 g=q.xz*mix(30.,22.,vM.z); vec2 b=floor(g); float dm=9., rr=0.; for(int i=0;i<9;i++){ vec2 o=vec2(float(i%3)-1.,float(i/3)-1.); vec3 h=h33(vec3(b+o,5.)); vec2 c=o+.25+.5*h.xy-fract(g); float R0=(.10+.16*h.z*h.z)*(.55+.6*vM.z); float d=length(c)/R0; if(d<dm){dm=d; rr=h.z;} } float w=fwidth(dm)+.05; float s=1.-smoothstep(1.-w,1.+w,dm); float rg2=(1.-smoothstep(.12,.12+w,abs(dm-1.62)))*step(.55,rr); vec3 sc=vec3(.62,.95,1.); alb=mix(alb,sc,max(s,rg2*.75)*smoothstep(.02,.12,vM.z)); emi+=sc*(s*.34+rg2*.12)*smoothstep(.02,.2,vM.z)*uGlow; } vec3 ir=.5+.5*cos(6.2832*(f*1.1+q.z*1.4+ns(q*9.)*.5+vec3(0.,.33,.60))); alb=mix(alb,alb*.65+ir*.30*(.3+alb),.30+.55*f); rg=.20+.15*n; sheen=.45; trans=.25; }
      else if(D==32){ float s=ns(vec3(q*vec3(900.,120.,900.))); hB=s*.4*fd(px*700.)+ns(q*160.)*.6; hK=.0010; alb*=.76+.42*ns(q*vec3(240.,60.,240.)); rg+=(s-.5)*.12; }
      else if(D==33){ vec2 g=vec2((vU.x-.5)*2.2,(vU.y-.38)*4.1); vec2 c0=abs(fract(g+.5)-.5), c1=abs(fract(g)-.5); float s0=min(max(c0.x,c0.y),(c0.x+c0.y)*.7071), s1=min(max(c1.x,c1.y),(c1.x+c1.y)*.7071); float w=.022+fwidth(g.y)*.6; float e=smoothstep(w,w*1.9,abs(s0-.30))*smoothstep(w,w*1.9,abs(s1-.145))*smoothstep(w*.6,w*1.3,s0<.30?abs(s0-.13):1.); vec3 c=s0<.13?vec3(1.,.93,.72):s0<.30?vec3(1.,.62,.16):s1<.145?vec3(1.,.90,.62):alb; c*=.85+.3*h31(vec3(floor(g+.5),1.)); emi+=c*e*(.55+.45*vU.y)*(.75+.35*ns(vec3(vU*3.,uT*1.2)))*uGlow*1.25; alb=mix(vec3(.05,.035,.02),c*.4,e); rg=mix(.4,.08,e); hB=e; hK=.001; }
      else if(D==35){ float a=vU.x*vM.z*60., fw=fwidth(a); float r=pow(abs(sin(a*3.1416)),8.)*fd(fw*3.); hB=r; hK=.0010; alb*=.86+.30*r; trans=.75; rg=.34; sheen=.35; }
      emi+=alb*vC.a*1.6*uGlow; alb=mix(alb,alb*.8+vec3(.30,.10,.14),uHit*.25); diffuseColor.rgb=alb;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rg,.045,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mt;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if(hK>0.) normal=bump(normal,-vViewPosition,hB,hK);`).replace('#include <emissivemap_fragment>', `
      vec3 Vv=normalize(vViewPosition); float ndv=clamp(dot(normal,Vv),0.,1.), fre=pow(1.-ndv,3.); totalEmissiveRadiance+=emi;`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 amb=irradiance+vec3(.05); vec3 dl=vec3(0.),dd=vec3(0.,1.,0.);
      #if NUM_DIR_LIGHTS > 0
        dd=directionalLights[0].direction; dl=directionalLights[0].color;
      #endif
        if(aF>0.){ float w=dot(normal,dd); reflectedLight.directDiffuse+=alb*dl*.10*smoothstep(-.6,.2,w)*(1.-smoothstep(.2,.8,w))*aF; reflectedLight.directSpecular*=.35; vec3 tt=normalize((viewMatrix*vec4(vFl,0.)).xyz+normal*(hB-.3)*.5); vec3 H1=normalize(dd+Vv); float th=dot(tt,H1); reflectedLight.directSpecular+=dl*smoothstep(-.1,.5,w)*pow(max(0.,1.-th*th),14.)*(alb*.5+.015)*.16*aF; }
        if(trans>0.){ float b=max(0.,dot(-normal,dd)); reflectedLight.directDiffuse+=alb*vec3(1.,.62,.45)*dl*(b*.30+.05)*trans; reflectedLight.indirectDiffuse+=alb*amb*fre*trans*.5; }
        if(sheen>0.) reflectedLight.indirectDiffuse+=(alb*.7+.06)*amb*fre*sheen; if(D!=8) reflectedLight.indirectDiffuse+=alb*amb*pow(1.-ndv,5.)*.10; if(uHi>1.) reflectedLight.indirectDiffuse+=alb*(amb*.30+vec3(.018,.020,.028))*(.35+.65*ndv); reflectedLight.indirectDiffuse*=uHi; }`);
  };
  return m;
}
