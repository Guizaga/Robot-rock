// ícone: atleta em prancha alta (flexão), em traço cheio, sobre o tapete laranja
const C=require('@napi-rs/canvas'),fs=require('fs');
function desenha(T,fundo){ const c=C.createCanvas(T,T),x=c.getContext('2d'),k=T/108; if(fundo){ x.fillStyle='#1f49d6'; x.fillRect(0,0,T,T); } x.scale(k,k); x.lineCap='round'; x.lineJoin='round';
  // área segura do ícone adaptável: círculo de 66 no centro de 108
  const l=(p,w,cor)=>{ x.strokeStyle=cor; x.lineWidth=w; x.beginPath(); p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b)); x.stroke(); };
  l([[27,72.5],[81,72.5]],4.6,'#ff5a36');
  const B='#ffffff';
  l([[66,47.5],[67.4,57.4],[66.4,66.6]],6.2,B);            // braço
  l([[65,46.4],[48.5,54.2]],9.6,B);                        // tronco
  l([[48.5,54.2],[31,66.2]],7.2,B);                        // pernas
  l([[31,66.2],[28.4,63.4]],4.4,B);                        // pé
  x.fillStyle=B; x.beginPath(); x.arc(75.4,39.6,6.4,0,7); x.fill();
  return c; }
const R=__dirname+'/res/'; fs.writeFileSync(R+'mipmap-xxxhdpi/icone_fr.png',desenha(432,0).toBuffer('image/png'));
const s=C.createCanvas(192,192),y=s.getContext('2d'); y.beginPath(); y.arc(96,96,92,0,7); y.clip(); y.drawImage(desenha(288,1),-48,-48); fs.writeFileSync(R+'mipmap-xxxhdpi/icone.png',s.toBuffer('image/png'));
