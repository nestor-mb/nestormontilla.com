/* La textura de la plastilina, con huellas de dedos. masa: relieve, en unidades de escena; ro: rugosidad; env: cuánto refleja el entorno; su y al: escala y altura del dibujo en el suelo */
const MASA={ro:.52,env:.2,su:.62,al:1.9};
const masaG='float masa(vec3 p){return amasa(p);}\n';
