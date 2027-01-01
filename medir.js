/* medición con Umami, sin cookies. Cada parada cuenta una vez por visita; además, el CV, el email, «Más info» y los enlaces a proyectos y redes */
/* nombres iguales en los dos idiomas; gana la primera que encaje */
(()=>{const t=document.querySelector('script[data-website-id]'),q=[],ya=new Set();
 const suelta=()=>{while(window.umami&&q.length)umami.track(q.shift())};
 window.umamiEvento=(n,una)=>{if(una){if(ya.has(n))return;ya.add(n)}q.push(n);suelta()};
 if(t)t.addEventListener('load',suelta);addEventListener('load',suelta);
 /* en captura: las fichas no dejan pasar sus clics */
 const FICHAS=['','Experiencia','Dulcimelis','Histoguessr','SmartBench','Investigación','Tiempo libre'],
  SALE=[['linkedin.com','LinkedIn: abrir'],['the-first-72-hours','Investigación: preprint'],['ux-benchmark-skill','SmartBench: GitHub'],['github.com/nestor-mb','GitHub: abrir'],['histoguessr.fun','Histoguessr: abrir'],['dulcimelis.com','Dulcimelis: abrir'],['postmortem','SmartBench: postmortem'],['anuncios-video-claude','Anuncios con IA: abrir'],['video-ads-claude','Anuncios con IA: abrir']];
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.mas[data-f]');if(b){umamiEvento('Más info: '+(FICHAS[+b.dataset.f.slice(1)]||b.dataset.f));return}
  const a=e.target.closest&&e.target.closest('a[href],[data-copy]');if(!a)return;const h=a.getAttribute('href')||'';
  if(a.matches('[data-copy]'))umamiEvento('Email: copiar');else if(h.startsWith('mailto:'))umamiEvento('Email: escribir');else if(h.includes('/cv-nestor-montilla'))umamiEvento('CV: abrir');else{const s=SALE.find(x=>h.includes(x[0]));if(s)umamiEvento(s[1])}},true)})();
