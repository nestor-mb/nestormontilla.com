/* Base común: recorrido por pasos con imán, gestos y textos por paso. */
const TR=s=>window.IDI&&IDI[s]||s;
const $=i=>document.getElementById(i),clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,
 ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),TAU=Math.PI*2;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* el CV de la web es el resumido; dentro está el botón al PDF */const INGLES=document.documentElement.lang==='en',CV=INGLES?'summary.html':'resumen.html';
/* icono de «sale de la web», igual que en las páginas */const EXT=`<svg class="ext" viewBox="0 0 12 12" aria-hidden="true"><path d="M5 2H2v8h8V7M7.2 1.4h3.4v3.4M10.4 1.6 5.6 6.4"/></svg><span class="vo"> ${INGLES?'(opens in a new tab)':'(se abre en otra pestaña)'}</span>`;

const NM=(()=>{
 const TEST=/[?&]test/.test(location.search),RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const o={p:0,v:0,W:1,H:1,DPR:1,mob:false,px:0,py:0,cx:0,cy:0,has:false,pdown:false,touch:false,moved:0,gesto:'',TEST,RM,EMAIL:'nestormontib@gmail.com',dur:1.15};
 const st=$('st');let N=1,fn=null,caps=[],rs=[],t=0,last=0;

 /* ---------- tamaño ---------- */
 function size(){const w=st.clientWidth,h=st.clientHeight;if(!w||w===o.W&&h===o.H)return;o.W=w;o.H=h;o.mob=w<700||w/h<.8;o.DPR=Math.min(devicePixelRatio||1,2);document.documentElement.classList.toggle('mob',o.mob);rs.forEach(f=>f())}
 o.onsize=f=>{rs.push(f);f()};

 /* ---------- recorrido: un gesto, una parada. La inercia del trackpad no cuenta como otro gesto ---------- */
 let tgt=0,tw=null,x=0,vx=0,tira=0,riel=false;
 /* el viaje arranca con la velocidad que ya llevabas: nunca da un tirón ni tarda en responder */
 o.to=(k,d)=>{k=clamp(Math.round(k),0,N);tgt=k;tira=0;const D=k-o.p,dist=Math.abs(D);if(dist<1e-4){tw=null;x=k;return}const S=Math.sign(D);
  /* a más de una parada y media, un viaje largo: arranca y llega despacio, y la escena lo cruza de un solo salto */
  if(!d&&!RM&&dist>1.5){const T=1.7+dist*.17;tw={a:o.p,b:k,t:0,d:T,m:0,l:1};return}
  const T=d||o.dur*(RM?.02:Math.min(2.1,Math.pow(dist,.55)));tw={a:o.p,b:k,t:0,d:T,m:S*clamp(o.v*T*S,dist*1.25,dist*2.9)}};
 o.paso=s=>o.to(clamp((tw?tw.b:Math.round(o.p))+s,0,N));
 let raton=false,wl=0,wmin=0,wt=-9e9,ws=0,acc=0;
 addEventListener('wheel',e=>{if(document.documentElement.classList.contains('plana')||e.ctrlKey)return;e.preventDefault();const now=e.timeStamp||performance.now(),u=e.deltaMode===1?33:e.deltaMode===2?o.H:1,d=(Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX)*u,A=Math.abs(d),sg=Math.sign(d);if(!A)return;
  /* una rueda de ratón va a saltos grandes e iguales; un trackpad, a pasitos que se apagan */raton=e.deltaMode===1||A>=80&&Math.abs(A%1)<1e-6&&(now-wl>30||raton);
  const hueco=now-wl;wl=now;
   if(hueco>170){acc=0;wmin=0;if(!raton)ws=0}
   /* un gesto nuevo es: silencio, cambio de sentido o un empujón claro cuando la inercia ya se apagaba */
   const otra=ws!==sg&&A>5,sube=A>wmin*1.9+9&&now-wt>380;wmin=!wmin||A<wmin?A:wmin+(A-wmin)*.2;
   if(ws&&!otra&&!(raton?now-wt>Math.max(260,o.dur*400):sube))return;
   if(ws&&otra)acc=0;acc+=d;if(Math.abs(acc)>(raton?1:14)){o.paso(Math.sign(acc));ws=sg;wt=now;acc=0;wmin=A}},{passive:false});
 const teclas={ArrowDown:1,PageDown:1,ArrowRight:1,ArrowUp:-1,PageUp:-1,ArrowLeft:-1};
 addEventListener('keydown',e=>{if(e.target.closest('input,textarea')||e.ctrlKey||e.metaKey||e.altKey||document.documentElement.classList.contains('plana'))return;const k=e.key,b=e.target.closest('button,a'),s=teclas[k]||(k===' '&&!b?(e.shiftKey?-1:1):0);
  if(s){if(!e.repeat)o.paso(s)}else if(k==='Home')o.to(0);else if(k==='End')o.to(N);else if(/^[1-9]$/.test(k)&&+k<=N+1)o.to(+k-1);else return;e.preventDefault()});

 /* ---------- puntero ----------
    con el dedo: vertical recorre la web; horizontal, o mantener pulsado, juega con la pieza */
 const mv=e=>{o.px=e.clientX/o.W*2-1;o.py=1-e.clientY/o.H*2;o.cx=e.clientX;o.cy=e.clientY;o.has=true;o.touch=e.pointerType==='touch'};
 let g=null;
 addEventListener('pointerdown',e=>{mv(e);o.pdown=true;o.moved=0;if(!e.isPrimary||e.target.closest('.ind,.man,a,button'))return;
  if(!o.touch)return;raton=false;g={x:e.clientX,y:e.clientY,b:tw?tw.b:tgt,t:performance.now(),m:'',ly:e.clientY,lt:performance.now(),v:0};o.gesto=''},{passive:true});
 addEventListener('pointermove',e=>{const dx=e.clientX-o.cx,dy=e.clientY-o.cy;mv(e);if(o.pdown)o.moved+=Math.abs(dx)+Math.abs(dy);if(!g||!e.isPrimary)return;
  const X=e.clientX-g.x,Y=e.clientY-g.y,now=performance.now();
  if(!g.m){if(now-g.t>230&&Math.hypot(X,Y)<9)g.m='juega';else if(Math.hypot(X,Y)>9)g.m=Math.abs(Y)>Math.abs(X)*1.05?'baja':'juega';o.gesto=g.m;if(g.m==='baja'&&tw)g.b=tw.b}
  if(g.m==='baja'){g.v=lerp(g.v,(e.clientY-g.ly)/Math.max(1,now-g.lt),.5);g.ly=e.clientY;g.lt=now;const k=-Y/o.H;if(!tw){tira=clamp(k*.62,-.34,.34);if((g.b===0&&tira<0)||(g.b===N&&tira>0))tira*=.25}}},{passive:true});
 const fin=e=>{if(g&&!e.isPrimary)return;o.pdown=false;if(g&&g.m==='baja'){const Y=o.cy-g.y;tira=0;o.to(Math.abs(Y)>40||Math.abs(g.v)>.3?g.b-Math.sign(Y):g.b)}g=null;o.gesto='';if(e.type==='pointercancel'||o.touch)o.has=false};
 addEventListener('pointerup',fin,{passive:true});addEventListener('pointercancel',fin,{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>o.has=false);
 o.juega=()=>o.has&&(!o.touch||o.gesto!=='baja');

 const upd=(dt,snap)=>{const was=o.p;
  if(snap){o.p=x=tgt;vx=0}
  else if(tw){tw.t+=dt/tw.d;const s=tw.t;if(s>=1){o.p=x=tw.b;tw=null}else if(tw.l)o.p=x=lerp(tw.a,tw.b,s*s*s*(s*(s*6-15)+10));else{const D=tw.b-tw.a;o.p=x=tw.a+tw.m*(s*s*s-2*s*s+s)+D*(3*s*s-2*s*s*s)}vx=0}
  else{/* un muelle: sigue al dedo o al índice y vuelve a su sitio */const T=tgt+tira,w=g||riel?26:15,n=Math.ceil(dt/.008);for(let i=0;i<n;i++){const h=dt/n;vx+=(w*w*(T-x)-2*w*vx)*h;x+=vx*h}
   if(Math.abs(T-x)<2e-4&&Math.abs(vx)<2e-3){x=T;vx=0}o.p=clamp(x,0,N)}
  const L=o.lejos=tw&&tw.l&&!snap?{a:tw.a,b:tw.b,u:tw.t}:null;o.v=dt?(o.p-was)/dt:0;const k=Math.round(o.p);if(k!==o.k&&(!L||k===L.b)){o.k=k;document.querySelectorAll('[data-go]').forEach(e=>e.setAttribute('aria-current',+e.dataset.go===k));document.querySelectorAll('.man [data-s]').forEach(b=>b.disabled=+b.dataset.s<0?k===0:k===N);o.cambia&&o.cambia(k)}
  for(const c of caps){const on=o.p>=c.a&&o.p<=c.b&&(!L||L.a>=c.a&&L.a<=c.b||L.b>=c.a&&L.b<=c.b);if(on!==c.on){c.on=on;c.e.classList.toggle('on',on)}}};
 const fr=n=>{const re=(n-last)/1000||.016,dt=Math.min(.05,re);last=n;t+=dt;/* el recorrido va siempre a tiempo real, aunque el equipo dibuje despacio */upd(Math.min(.2,re));fn(dt,t,true);requestAnimationFrame(fr)};
 o.loop=f=>{fn=f;if(o.entra)tgt=x=clamp(o.entra,0,N);upd(0,true);o.ready=true;if(TEST){f(.016,0,true);return}requestAnimationFrame(n=>{last=n;fr(n)})};
 /* solo para pruebas: coloca el recorrido y avanza el reloj sin animar */
 o._go=(b,n=60,dt=.016)=>{tgt=b;tw=null;upd(0,true);for(let i=0;i<n;i++){t+=dt;upd(dt,true);fn(dt,t,i===n-1)}};
 o._av=(s,dt=.016)=>{for(let q=0;q<s;q+=dt){t+=dt;upd(dt);fn(dt,t,q+dt>=s)}};

 o.toast=(m,ms=2600)=>{let e=$('nmt');if(!e){e=document.createElement('div');e.id='nmt';e.className='nmt';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=m;requestAnimationFrame(()=>e.classList.add('on'));clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),ms)};
 const copia=(s,ok)=>{const ko=()=>o.toast(TR('No he podido copiarlo. Es: ')+s,7000);try{navigator.clipboard.writeText(s).then(()=>o.toast(ok),ko)}catch(_){ko()}};

 /* ---------- arranque ---------- */
 o.init=(id,b)=>{N=b;o.N=b;o.id=id;caps=[...document.querySelectorAll('.cap')].map(e=>({e,a:+e.dataset.in,b:+e.dataset.out}));
  const bar=document.createElement('header');bar.className='nmb';
  const en=INGLES;bar.innerHTML=`<div><a href="${en?'./':'es.html'}">Néstor Montilla</a></div><div><a class="m0" href="${CV}">CV</a><button id="nmh">${TR('Contacto')}</button><a id="nml" href="${en?'es.html':'./'}" lang="${en?'es':'en'}" aria-label="${en?'ES, leer en español':'EN, read in English'}">${en?'ES':'EN'}</a></div>`;
  document.body.prepend(bar);$('nmh').onclick=()=>o.to(N);/* al cambiar de idioma, sigue en la misma parada */if($('nml'))$('nml').onclick=()=>{try{sessionStorage.setItem('galope-p',Math.round(o.p))}catch(_){}};
  document.querySelectorAll('[data-links]').forEach(d=>{d.classList.add('lk');d.innerHTML=`<a class="prim" href="mailto:${o.EMAIL}">${o.EMAIL}</a><button data-copy aria-label="${TR('Copiar el email')}" title="${TR('Copiar el email')}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="8.5" width="12" height="12" rx="2.6"/><path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/></svg></button><i class="salto"></i><a href="https://www.linkedin.com/in/nestormontillabarriel/" target="_blank" rel="noopener">LinkedIn${EXT}</a><a href="https://github.com/nestor-mb" target="_blank" rel="noopener">GitHub${EXT}</a><a href="${CV}">CV</a>`});
  document.addEventListener('click',e=>{if(e.target.closest('[data-copy]'))copia(o.EMAIL,TR('Email copiado.'));const g=e.target.closest('[data-go]');if(g)o.to(+g.dataset.go)});
  size();addEventListener('resize',size)};

 /* ---------- enlace propio de cada parada: /#investigacion ---------- */
 const PARADAS=['Inicio','Experiencia','Dulcimelis','Histoguessr','SmartBench','Investigación','Tiempo libre','Contacto'];/* para la medición: iguales en los dos idiomas */
 const LEMAS=INGLES?['','experience','dulcimelis','histoguessr','smartbench','research','free-time','contact']:['','experiencia','dulcimelis','histoguessr','smartbench','investigacion','tiempo-libre','contacto'];
 /* las direcciones de antes, /#trabajo y /#work, siguen valiendo */const lema=()=>{const h=location.hash.slice(1);return h==='trabajo'||h==='work'?1:LEMAS.indexOf(h)};
 o.enlace=k=>{/* cuenta como vista si te quedas un segundo; pasar de largo no */if(k)setTimeout(()=>{if(o.k===k&&window.umamiEvento)umamiEvento(`Parada ${k}: ${PARADAS[k]}`,1)},1000);const h=LEMAS[k];try{history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}catch(_){}};
 o.desdeEnlace=()=>{const i=lema();if(i>0)o.entra=i};
 addEventListener('hashchange',()=>{const i=lema();if(i>=0&&i!==o.k)o.to(i)});

 /* en el móvil, flechas que invitan a deslizar; se van en cuanto se avanza */
 o.pista=()=>{const f=document.createElement('div');f.className='pista';f.setAttribute('aria-hidden','true');f.innerHTML='<svg viewBox="0 0 28 38"><path d="M4 14L14 4l10 10"/><path d="M4 25l10-10 10 10"/><path d="M4 36l10-10 10 10"/></svg>';document.body.append(f);return()=>f.classList.add('fuera')};

 /* ---------- botones de avance ---------- */
 o.mando=()=>{const m=document.createElement('div');m.className='man';m.innerHTML='<button data-s="-1" aria-label="'+TR('Parada anterior')+'"><svg viewBox="0 0 20 20"><path d="M4 13l6-6 6 6"/></svg></button><button data-s="1" aria-label="'+TR('Parada siguiente')+'"><svg viewBox="0 0 20 20"><path d="M4 7l6 6 6-6"/></svg></button>';document.body.append(m);m.onclick=e=>{const b=e.target.closest('[data-s]');if(b)o.paso(+b.dataset.s)}};

 /* índice de pasos: se pulsa, y también se arrastra como un mando */
 o.indice=ns=>{const n=document.createElement('nav');n.className='ind';ns=ns.map(TR);n.setAttribute('aria-label',TR('Secciones'));n.innerHTML=ns.map((s,i)=>`<button data-go="${i}" aria-label="${s}"><span>${s}</span><i></i></button>`).join('');document.body.append(n);
  let y0=0,mo=false;const a=e=>{const r=n.getBoundingClientRect(),h=r.height/ns.length;return clamp((e.clientY-r.top)/h-.5,0,N)};
  n.addEventListener('pointerdown',e=>{y0=e.clientY;mo=false;riel=true;n.setPointerCapture&&0});
  addEventListener('pointermove',e=>{if(!riel)return;if(!mo&&Math.abs(e.clientY-y0)>6){mo=true;tw=null;tira=0;x=tgt=o.p;vx=0;n.classList.add('ag')}if(mo)tgt=a(e)});
  addEventListener('pointerup',()=>{if(!riel)return;riel=false;n.classList.remove('ag');if(mo){o.to(Math.round(o.p),.6);n.addEventListener('click',e=>{e.stopPropagation();e.preventDefault()},{capture:true,once:true});setTimeout(()=>n.click(),60)}})};
 o.fonts=(...f)=>Promise.all(f.map(x=>document.fonts.load(x,'NÉSTORabcñ'))).catch(()=>0);
 o.canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 return o})();


