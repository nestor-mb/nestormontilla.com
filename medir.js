/* medición con Umami, sin cookies. Cada parada cuenta una vez por visita; además, el CV y el email */
(()=>{const t=document.querySelector('script[data-website-id]'),q=[],ya=new Set();
 const suelta=()=>{while(window.umami&&q.length)umami.track(q.shift())};
 window.umamiEvento=(n,una)=>{if(una){if(ya.has(n))return;ya.add(n)}q.push(n);suelta()};
 if(t)t.addEventListener('load',suelta);addEventListener('load',suelta);
 /* en captura: las fichas no dejan pasar sus clics */
 document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href],[data-copy]');if(!a)return;const h=a.getAttribute('href')||'';
  if(a.matches('[data-copy]'))umamiEvento('Email: copiar');else if(h.startsWith('mailto:'))umamiEvento('Email: escribir');else if(h.startsWith('https://drive.google.com/'))umamiEvento('CV: abrir')},true)})();
