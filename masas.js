/* Texturas de la plastilina. Cada una define: masa (relieve, en unidades de escena), tinte (color) y, si hace falta, brilla (normal y rugosidad) y orla (luz en el borde).
   ro: rugosidad; env: cuánto refleja el entorno; su: escala del dibujo en el suelo. Se compila solo la que se usa. */
const CELDA=`vec3 cid;vec3 celda(vec3 q,float j){vec3 b=floor(q-.5);float a=9.,c=9.,id=0.;for(int i=0;i<8;i++){float k=float(i);vec3 g=b+vec3(mod(k,2.),mod(floor(k/2.),2.),floor(k/4.));vec3 r=g+.5+j*(vec3(h3(g+3.),h3(g+11.),h3(g+23.))-.5)-q;float d=dot(r,r);if(d<a){c=a;a=d;id=h3(g+41.);cid=g;}else if(d<c)c=d;}return vec3(sqrt(a),sqrt(c),id);}
`,LEJOS='float fw=fwidth(p.x)+fwidth(p.y)+fwidth(p.z);';
const MASAS={
 dedos:{ro:.52,env:.2,su:.62,al:1.9,g:'float masa(vec3 p){return amasa(p);}vec3 tinte(vec3 c,vec3 p){return c;}'},
 lisa:{ro:.22,env:.62,g:'float masa(vec3 p){return f3(p*1.9)*.045;}vec3 tinte(vec3 c,vec3 p){return c*1.03;}'},
 jaspeada:{ro:.46,env:.24,su:.55,g:`float veta(vec3 p){vec3 w=p*1.15+1.5*vec3(n3(p*1.2),n3(p*1.2+7.),n3(p*1.2+13.));return sin(w.x*6.+w.y*9.+w.z*4.+f3(p*2.3)*5.);}
float masa(vec3 p){return f3(p*3.)*.042+veta(p)*.0035;}vec3 tinte(vec3 c,vec3 p){float s=veta(p),t=veta(p.zxy*1.3+5.);vec3 cl=mix(c*1.25,vec3(.98,.84,.66),.30*claro(c)),os=c*vec3(.62,.52,.60);c=mix(c,cl,smoothstep(.58,.80,s));c=mix(c,os,smoothstep(.74,.92,-s));return mix(c,mix(c*1.12,vec3(1.,.90,.74),.42*claro(c)),smoothstep(.90,.985,t));}`},
 peinada:{ro:.56,env:.18,g:`float pua(vec3 p,out float g){float f=dot(p,vec3(19.,33.,15.))+f3(p*1.3)*17.;g=1.-smoothstep(.7,2.2,fwidth(f));return abs(sin(f));}
float masa(vec3 p){float g,s=pua(p,g);return s*.020*g+f3(p*2.4)*.030;}vec3 tinte(vec3 c,vec3 p){float g,s=pua(p,g);return c*mix(.92,.66+.40*s,g);}`},
 tiras:{ro:.5,env:.22,g:`float rollo(vec3 p,out float g,out float id){float f=EJE*8.5+(f3(p*1.4)-.5)*1.1;g=1.-smoothstep(.35,.9,fwidth(f));id=h3(vec3(floor(f),3.,7.));float x=fract(f)*2.-1.;return sqrt(max(0.,1.-x*x));}
float masa(vec3 p){float g,i,s=rollo(p,g,i);return s*.050*g+f3(p*3.4)*.022;}vec3 tinte(vec3 c,vec3 p){float g,i,s=rollo(p,g,i);return c*mix(.92,(.42+.62*smoothstep(0.,.62,s))*(.86+.26*i),g);}`},
 bolitas:{ro:.42,env:.26,c:1,g:`float masa(vec3 p){${LEJOS}vec3 k=celda(p*7.5,.52);return sqrt(max(0.,.42-k.x*k.x))/7.5*1.05*(1.-smoothstep(.03,.11,fw));}
vec3 tinte(vec3 c,vec3 p){vec3 k=celda(p*7.5,.52);c=mix(c,vec3(.98,.92,.82),step(.93,k.z)*.30*claro(c));${LEJOS}return c*mix(.86,(.88+.24*k.z)*(1.-.52*smoothstep(.36,.66,k.x)),1.-.75*smoothstep(.03,.12,fw));}`},
 purpurina:{ro:.5,env:.55,c:1,g:`float chis(vec3 p,out vec3 k){k=celda(p*30.,.7);${LEJOS}return step(.60,k.z)*(1.-smoothstep(.30,.40,k.x))*(1.-smoothstep(.02,.07,fw));}
float masa(vec3 p){return f3(p*2.6)*.045;}vec3 tinte(vec3 c,vec3 p){vec3 k;float m=chis(p,k);vec3 o=k.z>.87?vec3(1.,.80,.34):k.z>.74?vec3(.93,.95,1.):mix(c*1.9,vec3(1.),.35);return mix(c*.94,o,m*.9);}
vec3 brilla(vec3 N,vec3 p,inout float ro){vec3 k;float m=chis(p,k);ro=mix(ro,.12,m);return normalize(N+(vec3(h3(cid+1.),h3(cid+2.),h3(cid+5.))-.5)*1.5*m);}`},
 fieltro:{ro:1,env:.03,g:`float fib(vec3 p){vec3 w=p+.05*vec3(n3(p*9.),n3(p*9.+5.),n3(p*9.+9.));return n3(w*vec3(70.,17.,42.))*.5+n3(w.yzx*vec3(76.,15.,38.)+3.)*.5;}
float masa(vec3 p){${LEJOS}return f3(p*3.)*.050+(fib(p)*.020+n3(p*24.)*.012)*(1.-smoothstep(.02,.09,fw));}vec3 tinte(vec3 c,vec3 p){float f=fib(p);c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.10);return c*(.62+.72*f)+.030*smoothstep(.62,.8,f);}`,orla:'pow(1.-saturate(dot(normalize(vViewPosition),normal)),2.2)*.75'},
 gres:{ro:.34,env:.40,c:1,su:.7,g:`float masa(vec3 p){return f3(p*2.2)*.032+n3(p*19.)*.0022;}vec3 tinte(vec3 c,vec3 p){float l=dot(c,vec3(.3,.59,.11));c=mix(c,l*vec3(1.10,.98,.82),.34)*(.86+.26*f3(p*1.6+4.));vec3 k=celda(p*12.,.9),q=celda(p*27.+9.,.9);c=mix(c,vec3(.085,.05,.035),(1.-smoothstep(.0,.07,k.x-.05-.22*k.z*k.z))*.88*step(.35,k.z));return mix(c,vec3(.16,.09,.05),(1.-smoothstep(.10,.24,q.x))*.55*step(.55,q.z));}`},
 seca:{ro:.96,env:.05,c:1,su:.6,g:`float grie(vec3 p){vec3 w=p*3.1+.55*vec3(n3(p*5.),n3(p*5.+5.),n3(p*5.+9.));vec3 k=celda(w,.62);return (1.-smoothstep(.008,.055,k.y-k.x))*smoothstep(.30,.55,n3(p*1.7+3.));}
float masa(vec3 p){${LEJOS}return f3(p*3.)*.040-grie(p)*.030+n3(p*34.)*.006*(1.-smoothstep(.02,.07,fw));}vec3 tinte(vec3 c,vec3 p){float g=grie(p);c=mix(c,vec3(.80,.74,.66),(.10+.24*f3(p*2.+8.))*claro(c));return c*mix(.88+.20*n3(p*26.),.42,g);}`}};
const MASA={v:'dedos',get d(){return MASAS[MASA.v]||MASAS.dedos}};
/* trozos de sombreador para la textura elegida; eje: hacia dónde se apilan las tiras */
const masaG=eje=>`#define EJE ${eje}\nfloat claro(vec3 c){return .16+.84*smoothstep(.02,.24,dot(c,vec3(.3,.59,.11)));}\n`+(MASA.d.c?CELDA:'')+MASA.d.g+'\n';
const masaF=(f,p)=>{const d=MASA.d;if(/brilla\(/.test(d.g))f=f.replace('#include <lights_physical_fragment>',`normal=brilla(normal,${p},roughnessFactor);\n#include <lights_physical_fragment>`);if(d.orla)f=f.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*'+d.orla+'*OR;');return f};
