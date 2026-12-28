/* Base común: recorrido por pasos con imán, gestos, textos por paso y panel de variaciones. */
const TR=s=>window.IDI&&IDI[s]||s;
const $=i=>document.getElementById(i),clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,
 ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),TAU=Math.PI*2,
 suave=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-dt*k));
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hex3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const CV='https://drive.google.com/file/d/1dO7YcsdXtyZ3pSWDPKbExpQCjaUG7JkZ/view';

const NM=(()=>{
 const TEST=/[?&]test/.test(location.search),RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const o={p:0,v:0,W:1,H:1,DPR:1,mob:false,px:0,py:0,cx:0,cy:0,has:false,pdown:false,touch:false,moved:0,gesto:'',TEST,RM,EMAIL:'nestormontib@gmail.com',dur:1.15,set:{}};
 const st=$('st');let N=1,fn=null,caps=[],rs=[],t=0,last=0;

 /* ---------- tamaño ---------- */
 function size(){const w=st.clientWidth,h=st.clientHeight;if(!w||w===o.W&&h===o.H)return;o.W=w;o.H=h;o.mob=w<700||w/h<.8;o.DPR=Math.min(devicePixelRatio||1,2);document.documentElement.classList.toggle('mob',o.mob);rs.forEach(f=>f())}
 o.onsize=f=>{rs.push(f);f()};

 /* ---------- recorrido: distintas maneras de avanzar ----------
    firme: un gesto, una parada. La inercia del trackpad no cuenta como otro gesto.
    zonas: scroll directo; cada parada ocupa un tramo ancho en el que no se mueve nada.
    para: scroll libre; cuando de verdad paras, se asienta en la sección más cercana.
    valle: como la anterior, pero frena al llegar.   muelle: hay que tirar.   suave: un toque y te lleva.
    solo: avanza sin tocar nada.   tiene: mientras mantienes pulsado, avanza; al soltar, frena en la siguiente.   libre: sin imán. */
 let tgt=0,tw=null,idle=9,dirS=0,x=0,vx=0,asienta=false,tira=0,sal=9,hold=0,vh=0,quieto=0,riel=false;
 const iman=()=>o.set.iman||'para',FZ={floja:[.62,.34],media:[1,.18],fuerte:[1.7,.09]},fz=()=>FZ[o.set.fuerza]||FZ.media,
  pasos=()=>/firme|muelle|solo|tiene/.test(iman()),LAR={corto:1.7,normal:1,largo:.58},lar=()=>LAR[o.set.largo]||1,VIA={rapido:.55,normal:1,lento:1.6},viaj=()=>VIA[o.set.viaja]||1;
 const valle=x=>{const b=Math.floor(x),f=x-b;return b+lerp(f,ss(.1,.9,f)*.5+ss(.2,.8,f)*.5,.92)};
 const zona=x=>{const b=Math.floor(x),f=clamp((x-b-.23)/.54);return b+lerp(f,f*f*(3-2*f),.75)},azona=p=>{let a=Math.floor(p),b=a+1;if(p-a<1e-4)return a;for(let i=0;i<22;i++){const m=(a+b)/2;zona(m)<p?a=m:b=m}return(a+b)/2};
 const mapa=()=>iman()==='valle'?valle:iman()==='zonas'?zona:null;
 /* el viaje arranca con la velocidad que ya llevabas: nunca da un tirón ni tarda en responder */
 o.to=(k,d)=>{k=clamp(Math.round(k),0,N);tgt=k;tira=0;hold=0;asienta=true;quieto=0;const D=k-o.p,dist=Math.abs(D);if(dist<1e-4){tw=null;x=k;return}const T=d||o.dur*viaj()*(RM?.02:Math.min(2.1,Math.pow(dist,.55)));tw={a:o.p,b:k,t:0,d:T,m:Math.sign(D)*clamp(o.v*T*Math.sign(D),dist*1.25,dist*2.9)}};
 o.paso=s=>o.to(clamp((tw?tw.b:Math.round(o.p))+s,0,N));
 const bota=s=>{const k=clamp(Math.round(tgt)+s,0,N);tira=0;tw=null;tgt=k;sal=0};
 const toma=()=>{/* el visitante coge el mando en mitad de un viaje */tw=null;hold=0;asienta=false;x=iman()==='zonas'?azona(o.p):o.p;tgt=x;vx=0};
 let raton=false,wl=0,wmin=0,wt=-9e9,ws=0,acc=0;
 addEventListener('wheel',e=>{if(document.documentElement.classList.contains('plana')||e.target.closest('.pn-c,.rueda')||e.ctrlKey)return;e.preventDefault();const now=e.timeStamp||performance.now(),u=e.deltaMode===1?33:e.deltaMode===2?o.H:1,d=(Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX)*u,A=Math.abs(d),im=iman(),sg=Math.sign(d);if(!A)return;
  /* una rueda de ratón va a saltos grandes e iguales; un trackpad, a pasitos que se apagan */raton=e.deltaMode===1||A>=80&&Math.abs(A%1)<1e-6&&(now-wl>30||raton);
  const hueco=now-wl;wl=now;quieto=0;
  if(pasos()){
   if(hueco>170){acc=0;wmin=0;if(!raton)ws=0}
   /* un gesto nuevo es: silencio, cambio de sentido o un empujón claro cuando la inercia ya se apagaba */
   const otra=ws!==sg&&A>5,sube=A>wmin*1.9+9&&now-wt>380;wmin=!wmin||A<wmin?A:wmin+(A-wmin)*.2;
   if(im==='muelle'){if(tw)toma();if(ws&&!otra&&!sube&&now-wt<(raton?420:9e9)&&ws!==9)return;if(ws)acc=0,ws=0;idle=0;acc+=d;const lim=clamp(o.H*.3,150,260)*Math.sqrt(fz()[0])/lar();tira=Math.sign(acc)*(1-Math.exp(-Math.abs(acc)/lim*1.3))*.3;if(Math.abs(acc)>lim){bota(Math.sign(acc));acc=0;ws=sg;wt=now;wmin=A}return}
   if(ws&&!otra&&!(raton?now-wt>Math.max(260,o.dur*viaj()*400):sube))return;
   if(ws&&otra)acc=0;acc+=d;if(Math.abs(acc)>(raton?1:14)){o.paso(Math.sign(acc));ws=sg;wt=now;acc=0;wmin=A}}
  else{if(tw||asienta)toma();tgt=clamp(tgt+clamp(d,-240,240)*(raton?1.35:1)*(im==='zonas'?1.25:1)*lar()/(o.H*1.12),0,N);idle=0;dirS=sg}},{passive:false});
 const teclas={ArrowDown:1,PageDown:1,ArrowRight:1,ArrowUp:-1,PageUp:-1,ArrowLeft:-1};
 addEventListener('keydown',e=>{if(e.target.closest('.pn,input,textarea')||e.ctrlKey||e.metaKey||e.altKey||document.documentElement.classList.contains('plana'))return;const k=e.key,b=e.target.closest('button,a'),s=teclas[k]||(k===' '&&!b?(e.shiftKey?-1:1):0);quieto=0;
  if(s){if(iman()==='tiene'){if(!hold){tw=null;hold=s}}else if(!e.repeat)o.paso(s)}else if(k==='Home')o.to(0);else if(k==='End')o.to(N);else if(/^[1-9]$/.test(k)&&+k<=N+1)o.to(+k-1);else return;e.preventDefault()});
 const suelta=()=>{if(!hold)return;const s=hold,q=o.p+s*Math.abs(vh)*.1;hold=0;o.v=vh;o.to(s>0?Math.ceil(q-.04):Math.floor(q+.04))};
 addEventListener('keyup',e=>{if(teclas[e.key]||e.key===' ')suelta()});addEventListener('blur',suelta);

 /* ---------- puntero ----------
    con el dedo: vertical recorre la web; horizontal, o mantener pulsado, juega con la pieza */
 const mv=e=>{o.px=e.clientX/o.W*2-1;o.py=1-e.clientY/o.H*2;o.cx=e.clientX;o.cy=e.clientY;o.has=true;o.touch=e.pointerType==='touch'};
 let g=null,hp=0;
 addEventListener('pointerdown',e=>{mv(e);o.pdown=true;o.moved=0;quieto=0;if(!e.isPrimary||e.target.closest('.pn,.ind,.man,a,button'))return;
  if(iman()==='tiene'&&e.button===0){const s=e.clientX<o.W*.3?-1:1;clearTimeout(hp);hp=setTimeout(()=>{if(o.pdown&&o.moved<14){tw=null;hold=s;g=null;o.gesto='baja';o.moved=99}},190)}
  if(!o.touch)return;raton=false;g={x:e.clientX,y:e.clientY,b:pasos()?(tw?tw.b:tgt):x,p:o.p,t:performance.now(),m:'',ly:e.clientY,lt:performance.now(),v:0};o.gesto=''},{passive:true});
 addEventListener('pointermove',e=>{const dx=e.clientX-o.cx,dy=e.clientY-o.cy;mv(e);if(o.pdown)o.moved+=Math.abs(dx)+Math.abs(dy);if(!g||!e.isPrimary)return;
  const X=e.clientX-g.x,Y=e.clientY-g.y,now=performance.now();
  if(!g.m){if(now-g.t>230&&Math.hypot(X,Y)<9)g.m='juega';else if(Math.hypot(X,Y)>9)g.m=Math.abs(Y)>Math.abs(X)*1.05?'baja':'juega';o.gesto=g.m;if(g.m==='baja'){clearTimeout(hp);if(!pasos()){toma();g.b=x}else if(tw){g.b=tw.b}}}
  if(g.m==='baja'){g.v=lerp(g.v,(e.clientY-g.ly)/Math.max(1,now-g.lt),.5);g.ly=e.clientY;g.lt=now;const k=-Y/o.H;if(pasos()){if(!tw){tira=clamp(k*.62,-.34,.34);if((g.b===0&&tira<0)||(g.b===N&&tira>0))tira*=.25}idle=0}else{tgt=clamp(g.b+k*1.15*lar()*(iman()==='zonas'?1.25:1),0,N);idle=0}dirS=-Math.sign(Y)}},{passive:true});
 const fin=e=>{if(g&&!e.isPrimary)return;clearTimeout(hp);o.pdown=false;if(hold)suelta();if(g&&g.m==='baja'){const Y=o.cy-g.y;if(pasos()){const mu=iman()==='muelle',ok=mu?Math.abs(Y)>o.H*.16||Math.abs(g.v)>.6:Math.abs(Y)>40||Math.abs(g.v)>.3;tira=0;if(mu){if(ok)bota(-Math.sign(Y))}else o.to(ok?g.b-Math.sign(Y):g.b)}else{tgt=clamp(tgt-clamp(g.v,-2.4,2.4)*.42*lar(),0,N);idle=-.12}}g=null;o.gesto='';if(e.type==='pointercancel'||o.touch)o.has=false};
 addEventListener('pointerup',fin,{passive:true});addEventListener('pointercancel',fin,{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>o.has=false);
 o.juega=()=>o.has&&(!o.touch||o.gesto!=='baja');

 const upd=(dt,snap)=>{const was=o.p,im=iman(),M=mapa();sal+=dt;let fijo=false;
  if(snap){o.p=x=tgt;vx=0}
  else if(hold){vh=suave(vh,hold*(.85/(o.dur*viaj())),4,dt);o.p=clamp(o.p+vh*dt,0,N);x=tgt=o.p;fijo=true;if(o.p<=0&&hold<0||o.p>=N&&hold>0)suelta()}
  else if(tw){tw.t+=dt/tw.d;const s=tw.t;if(s>=1){o.p=tw.b;tw=null}else{const D=tw.b-tw.a;o.p=tw.a+tw.m*(s*s*s-2*s*s+s)+D*(3*s*s-2*s*s*s)}x=tgt=tw?tw.b:o.p;if(tw)x=o.p;vx=0;fijo=true}
  else{idle+=dt;const [F,esp]=fz();let w=g||riel?26:15,z=1,T=tgt;
   if(im==='firme'||im==='solo'||im==='tiene')T=tgt+tira;
   else if(im==='muelle'){if(!g&&idle>.16)tira=0;T=tgt+tira;w=tira?20:sal<2?8.5*Math.sqrt(F):15;z=tira?1:.5}
   else if(im!=='libre'&&!g&&!riel&&!asienta&&idle>(im==='zonas'?Math.max(.5,esp*3):esp)){
    /* a dónde: si has avanzado un poco en un sentido, ese sentido manda; si no, vuelve */
    const b=Math.floor(tgt),f=tgt-b,m=im==='zonas'?.5:im==='suave'?.07:Math.min(.3,raton?.13*lar():.3);
    if(im==='zonas'&&(f<.24||f>.76)){asienta=true}else{const k=clamp(f<1e-3?b:dirS>=0?(f>m?b+1:b):(f<1-m?b:b+1),0,N),q=viaj();o.to(k,Math.max(.45,(.42+.75*Math.abs(k-o.p))*q/Math.sqrt(F)));fijo=true}}
   if(!fijo){const n=Math.ceil(dt/.008);for(let i=0;i<n;i++){const h=dt/n;vx+=(w*w*(T-x)-2*z*w*vx)*h;x+=vx*h}
   if(Math.abs(T-x)<2e-4&&Math.abs(vx)<2e-3){x=T;vx=0}
   o.p=clamp(M?M(x):x,0,N)}}
  if(im==='solo'&&!g&&!tw&&!o.pdown){quieto+=dt;if(quieto>(o.pausa||4.2)*viaj()&&document.visibilityState==='visible'&&$('pnc')&&$('pnc').hidden)o.to(o.p>N-.01?0:Math.round(o.p)+1)}
  o.v=dt?(o.p-was)/dt:0;if(!hold)vh=o.v;const k=Math.round(o.p);if(k!==o.k){o.k=k;document.querySelectorAll('[data-go]').forEach(e=>e.setAttribute('aria-current',+e.dataset.go===k));document.querySelectorAll('.man [data-s]').forEach(b=>b.disabled=+b.dataset.s<0?k===0:k===N);o.cambia&&o.cambia(k)}
  if(o._riel)o._riel(o.p);
  for(const c of caps){const on=o.p>=c.a&&o.p<=c.b;if(on!==c.on){c.on=on;c.e.classList.toggle('on',on)}}};
 const fr=n=>{const re=(n-last)/1000||.016,dt=Math.min(.05,re);last=n;t+=dt;/* el recorrido va siempre a tiempo real, aunque el equipo dibuje despacio */upd(Math.min(.2,re));fn(dt,t,true);requestAnimationFrame(fr)};
 o.loop=f=>{fn=f;if(o.entra)tgt=x=clamp(o.entra,0,N);upd(0,true);o.ready=true;if(TEST){f(.016,0,true);return}requestAnimationFrame(n=>{last=n;fr(n)})};
 /* solo para pruebas: coloca el recorrido y avanza el reloj sin animar */
 o._go=(b,n=60,dt=.016)=>{tgt=b;tw=null;upd(0,true);for(let i=0;i<n;i++){t+=dt;upd(dt,true);fn(dt,t,i===n-1)}};

 o.toast=(m,ms=2600)=>{let e=$('nmt');if(!e){e=document.createElement('div');e.id='nmt';e.className='nmt';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=m;requestAnimationFrame(()=>e.classList.add('on'));clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),ms)};
 const copia=(s,ok)=>{const ko=()=>o.toast(TR('No he podido copiarlo. Es: ')+s,7000);try{navigator.clipboard.writeText(s).then(()=>o.toast(ok),ko)}catch(_){ko()}};

 /* ---------- arranque ---------- */
 o.init=(id,b)=>{N=b;o.N=b;o.id=id;caps=[...document.querySelectorAll('.cap')].map(e=>({e,a:+e.dataset.in,b:+e.dataset.out}));
  const bar=document.createElement('header');bar.className='nmb';
  const en=document.documentElement.lang==='en';bar.innerHTML=`<div><a href="${en?'en':'index'}.html">Néstor Montilla</a></div><div><a class="min" href="${en?'summary':'resumen'}.html">${en?'In a minute':'En un minuto'}</a><a class="m0" href="${CV}" target="_blank" rel="noopener">CV</a><button id="nmh">${TR('Contacto')}</button><a id="nml" href="${en?'index':'en'}.html" lang="${en?'es':'en'}" aria-label="${en?'ES, leer en español':'EN, read in English'}">${en?'ES':'EN'}</a></div>`;
  document.body.prepend(bar);$('nmh').onclick=()=>o.to(N);/* al cambiar de idioma, sigue en la misma parada */if($('nml'))$('nml').onclick=()=>{try{sessionStorage.setItem('galope-p',Math.round(o.p))}catch(_){}};
  document.querySelectorAll('[data-links]').forEach(d=>{d.classList.add('lk');d.innerHTML=`<a href="mailto:${o.EMAIL}">${o.EMAIL}</a><button data-copy>${TR('Copiar')}</button><a href="https://www.linkedin.com/in/nestormontillabarriel/" target="_blank" rel="noopener">LinkedIn</a><a href="https://github.com/nestor-mb" target="_blank" rel="noopener">GitHub</a><a href="${CV}" target="_blank" rel="noopener">CV</a>`});
  document.addEventListener('click',e=>{if(e.target.closest('[data-copy]'))copia(o.EMAIL,TR('Email copiado. Ya no tienes excusa.'));const g=e.target.closest('[data-go]');if(g)o.to(+g.dataset.go)});
  size();addEventListener('resize',size)};

 /* ---------- variaciones ----------
    filas: [clave, título, [[valor, nombre],...]]   pre: [[nombre, {clave:valor}],...]   cb(clave) al cambiar algo */
 const IM=[['iman','Cómo se avanza',[['firme','Un gesto, una parada'],['zonas','Directo, con pausa en cada parada'],['para','Libre, y encaja al parar'],['valle','Libre, frena al llegar'],['tiene','Mantén pulsado para avanzar'],['solo','Avanza solo'],['suave','Un toque y te lleva'],['muelle','Con resistencia y rebote'],['libre','Sin imán']]],
  ['viaja','Velocidad entre paradas',[['rapido','Rápida'],['normal','Normal'],['lento','Tranquila']]],
  ['largo','Cuánto hay que deslizar',[['corto','Poco'],['normal','Normal'],['largo','Mucho']]],
  ['fuerza','Fuerza del imán',[['floja','Suave'],['media','Media'],['fuerte','Fuerte']]],
  ['mando','Botones de avance',[['si','Visibles'],['no','Ocultos']]]],COM=IM.map(f=>f[0]);
 o.panel=(filas,pre,cb)=>{filas=[...IM,...filas];const S=o.set,key=(o.id==='frase'?'pieza5-':o.id==='galope'?'pieza6-':'pieza4-')+o.id;Object.assign(S,{iman:o.avance||'para',fuerza:'media',largo:'normal',viaja:'normal',mando:o.mob?'no':'si'},pre[0][1]);
  if(!TEST)try{const g=JSON.parse(localStorage.getItem(key)||'{}');filas.forEach(([k,,v])=>{if(v.some(x=>x[0]===g[k]))S[k]=g[k]});}catch(_){}
  filas.sort((a,b)=>COM.includes(a[0])-COM.includes(b[0]));if(o.id==='galope'){filas.sort((a,b)=>COM.includes(b[0])-COM.includes(a[0]));filas.sort((a,b)=>(b[0]==='tipo')-(a[0]==='tipo'))}const e=document.createElement('section');e.className='pn';e.setAttribute('aria-label','Variaciones');
  e.innerHTML=`<div class="pn-c" id="pnc" hidden>${filas.map(([k,n,v])=>`<div class="pn-f" role="group" aria-label="${n}"><b>${n}</b><div>${v.map(x=>`<button data-k="${k}" data-v="${x[0]}">${x[1]}</button>`).join('')}</div></div>`).join('')}<div class="pn-p"><button id="pna">Combinar al azar</button></div></div><div class="pn-b"><button id="pn0" aria-label="Variación anterior">‹</button><span id="pnn" aria-live="polite"></span><button id="pn1" aria-label="Variación siguiente">›</button><button id="pnt" aria-expanded="false" aria-controls="pnc">Ajustar</button></div>`;
  document.body.append(e);let cur=0;
  const m=document.createElement('div');m.className='man';m.innerHTML='<button data-s="-1" aria-label="'+TR('Parada anterior')+'"><svg viewBox="0 0 20 20"><path d="M4 13l6-6 6 6"/></svg></button><button data-s="1" aria-label="'+TR('Parada siguiente')+'"><svg viewBox="0 0 20 20"><path d="M4 7l6 6 6-6"/></svg></button>';document.body.append(m);m.onclick=e=>{const b=e.target.closest('[data-s]');if(b)o.paso(+b.dataset.s)};
  const pinta=()=>{e.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',S[b.dataset.k]===b.dataset.v));document.documentElement.classList.toggle('sinm',S.mando==='no');const i=pre.findIndex(p=>Object.keys(p[1]).every(k=>S[k]===p[1][k]));if(i>=0)cur=i;$('pnn').textContent=i>=0?pre[i][0]:'A tu gusto';try{localStorage.setItem(key,JSON.stringify(S));}catch(_){}};
  o.pon=(q)=>{const c=Object.keys(q).filter(k=>S[k]!==q[k]);Object.assign(S,q);pinta();c.forEach(k=>k==='iman'?o.cambioIman():COM.includes(k)?0:cb&&cb(k,S[k]))};
  const PISTA={firme:'Un gesto de scroll, una flecha o un toque: una parada.',zonas:'Desliza a tu ritmo. En cada parada hay un tramo en el que nada se mueve.',para:'Muévete libre. Al parar, encaja en la sección más cercana.',valle:'Muévete libre. Frena al acercarse a cada sección.',tiene:'Mantén pulsado para avanzar y suelta para frenar. En el lado izquierdo, vuelves.',solo:'Avanza solo. Si tocas algo, espera.',suave:'Un toque basta para ir a la siguiente.',muelle:'Tira con ganas: si no llegas, vuelve.',libre:'Sin ayuda. Donde sueltas, se queda.'};
  o.cambioIman=()=>{toma();o.to(Math.round(o.p));quieto=0;o.toast(PISTA[S.iman],4200)};
  const va=d=>{cur=(cur+d+pre.length)%pre.length;o.pon({...pre[cur][1]})};$('pn0').onclick=()=>va(-1);$('pn1').onclick=()=>va(1);
  const abre=v=>{$('pnc').hidden=!v;$('pnt').setAttribute('aria-expanded',v);$('pnt').textContent=v?'Cerrar':'Ajustar';e.classList.toggle('ab',v);document.documentElement.classList.toggle('abp',v)};$('pnt').onclick=x=>{const v=$('pnc').hidden;abre(v);/* con teclado, el foco entra en los controles */if(v&&x.detail===0)$('pnc').querySelector('button').focus()};addEventListener('keydown',x=>{if(x.key==='Escape'&&!$('pnc').hidden){abre(false);$('pnt').focus()}});
  e.addEventListener('click',x=>{const b=x.target.closest('[data-k]');if(b)o.pon({[b.dataset.k]:b.dataset.v})});
  $('pna').onclick=()=>{const q={};filas.forEach(([k,,v])=>{if(!COM.includes(k))q[k]=v[Math.random()*v.length|0][0]});o.pon(q)};
  if(TEST){const q=new URLSearchParams(location.search);const v=q.get('v');if(v)Object.assign(S,pre[+v][1]);filas.forEach(([k])=>{if(q.get(k))S[k]=q.get(k)});if(q.get('ab'))abre(true)}
  pinta()};

 /* índice de pasos: se pulsa, y también se arrastra como un mando */
 o.indice=ns=>{const n=document.createElement('nav');n.className='ind';ns=ns.map(TR);n.setAttribute('aria-label',TR('Secciones'));n.innerHTML=ns.map((s,i)=>`<button data-go="${i}" aria-label="${s}"><span>${s}</span><i></i></button>`).join('');document.body.append(n);
  let y0=0,mo=false;const a=e=>{const r=n.getBoundingClientRect(),h=r.height/ns.length;return clamp((e.clientY-r.top)/h-.5,0,N)};
  n.addEventListener('pointerdown',e=>{y0=e.clientY;mo=false;riel=true;n.setPointerCapture&&0});
  addEventListener('pointermove',e=>{if(!riel)return;if(!mo&&Math.abs(e.clientY-y0)>6){mo=true;toma();n.classList.add('ag')}if(mo){tgt=a(e);if(iman()==='zonas')tgt=azona(tgt);idle=0}});
  addEventListener('pointerup',()=>{if(!riel)return;riel=false;n.classList.remove('ag');if(mo){o.to(Math.round(o.p),.6);n.addEventListener('click',e=>{e.stopPropagation();e.preventDefault()},{capture:true,once:true});setTimeout(()=>n.click(),60)}})};
 o.fonts=(...f)=>Promise.all(f.map(x=>document.fonts.load(x,'NÉSTORabcñ'))).catch(()=>0);
 o.canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 return o})();

const foto=u=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=u});
