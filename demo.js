const $=i=>document.getElementById(i),root=document.documentElement.style,hero=$('hero'),panel=$('panel');
const nice=s=>s<60?s+' s':(s/60|0)+' min'+(s%60?' '+s%60+' s':''),clock=s=>(s/60|0)+':'+String(s%60|0).padStart(2,'0');
/* ---- minijuego: lo unico que graba esta pagina ---- */
const cv=$('game'),g=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let dots=[],bits=[],score=0,last=0,spawn=0;
function add(){dots.push({x:120+Math.random()*1040,y:150+Math.random()*450,t:0})}
function draw(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 const acc=getComputedStyle(document.documentElement).getPropertyValue('--acc');
 g.fillStyle='#14151c';g.fillRect(0,0,1280,720);g.strokeStyle='#20222c';g.lineWidth=2;const o=calm?0:now/50%80;g.beginPath();for(let x=-o;x<1280;x+=80){g.moveTo(x,0);g.lineTo(x,720)}for(let y=0;y<720;y+=80){g.moveTo(0,y);g.lineTo(1280,y)}g.stroke();
 if((spawn-=dt)<0&&dots.length<5){add();spawn=.7}
 for(const d of dots){d.t+=dt;const r=Math.max(0,58*Math.sin(Math.min(1,d.t/3.2)*Math.PI));d.r=r;g.fillStyle=acc;g.beginPath();g.arc(d.x,d.y,r,0,7);g.fill();g.fillStyle='#f2f2f5';g.beginPath();g.arc(d.x,d.y,r*.45,0,7);g.fill()}
 dots=dots.filter(d=>d.t<3.2);for(const b of bits){b.t+=dt;b.x+=b.a*dt;b.y+=b.b*dt;g.globalAlpha=Math.max(0,1-b.t*2);g.fillStyle=acc;g.fillRect(b.x,b.y,12,12)}g.globalAlpha=1;bits=bits.filter(b=>b.t<.5);
 g.fillStyle='#f2f2f5';g.font='700 64px "Segoe UI",system-ui,sans-serif';g.fillText(score,40,88);requestAnimationFrame(draw)}
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*1280/r.width,y=(e.clientY-r.top)*720/r.height;
 const i=dots.findIndex(d=>Math.hypot(d.x-x,d.y-y)<d.r+14);if(i<0)return;const d=dots.splice(i,1)[0];score++;for(let k=0;k<14;k++)bits.push({x:d.x,y:d.y,a:Math.random()*700-350,b:Math.random()*700-350,t:0})});
requestAnimationFrame(draw);
/* ---- grabacion real del canvas ---- */
const can=!!(window.MediaRecorder&&cv.captureStream),MAX=30;let stream,main=null,ring=[],t0=0,clips=[],toastT;
const mime=can?['video/mp4;codecs=avc1','video/webm;codecs=vp9','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))||'':'';
function tape(){stream=stream||cv.captureStream(30);const c=[],r=new MediaRecorder(stream,{...(mime&&{mimeType:mime}),videoBitsPerSecond:4e6}),o={r,at:performance.now()};r.ondataavailable=e=>e.data.size&&c.push(e.data);o.end=()=>new Promise(k=>{r.onstop=()=>k(new Blob(c,{type:r.mimeType||'video/webm'}));r.state==='inactive'?k(null):r.stop()});r.start();return o}
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)}
/* dos cintas solapadas: siempre hay una con al menos 15 s de historia */
function roll(){if(!can||document.hidden||!$('replay').checked)return;const n=performance.now();if(!ring.length||n-ring[ring.length-1].at>MAX*500)ring.push(tape());while(ring.length>2)ring.shift().end()}
const have=()=>ring.length?Math.min(MAX,(performance.now()-ring[0].at)/1000):0;
function keep(kind,blob,s){if(!blob||!blob.size)return;clips.unshift({kind,url:URL.createObjectURL(blob),s,mb:blob.size/1048576,at:new Date()});while(clips.length>8)URL.revokeObjectURL(clips.pop().url);list()}
async function save(){if(!can)return toast('Tu navegador no permite grabar aquí');if(!$('replay').checked)return toast('Clip instantáneo apagado');const s=have();if(s<1)return toast('Espera un segundo');const o=ring.shift();const b=await o.end();keep('Clip',b,s);toast('Clip guardado, '+Math.round(s)+' s');roll()}
async function rec(){if(!can)return toast('Tu navegador no permite grabar aquí');if(main){const o=main,s=(performance.now()-t0)/1000;main=null;ui();const b=await o.end();keep('Grabación',b,s);toast('Grabación guardada')}else{main=tape();t0=performance.now();toast('Grabando');ui()}}
function list(){const l=$('list');l.replaceChildren();$('empty').hidden=clips.length>0;for(const c of clips){const d=document.createElement('div');d.className='item';const v=document.createElement('video');v.src=c.url;v.muted=v.playsInline=true;v.preload='auto';v.tabIndex=0;v.setAttribute('aria-label','Reproducir '+c.kind);
 const go=()=>{if(d.classList.toggle('play')){v.controls=true;v.currentTime=0;v.play().catch(()=>{})}else{v.controls=false;v.pause()}};v.onclick=e=>{if(!d.classList.contains('play')){e.preventDefault();go()}};v.onkeydown=e=>{if(e.key==='Enter')go()};
 const s=document.createElement('div');s.innerHTML='<b></b><em></em>';s.firstChild.textContent=c.kind;s.lastChild.textContent=clock(c.s)+', '+c.mb.toFixed(1)+' MB';const x=document.createElement('button');x.className='btn';x.textContent='Borrar';x.onclick=()=>{URL.revokeObjectURL(c.url);clips=clips.filter(q=>q!==c);list()};d.append(v,s,x);l.append(d)}}
/* ---- panel ---- */
function toggle(){const off=hero.classList.toggle('off');$('otxt').textContent=off?'Abrir el panel':'Ocultar el panel'}
$('open').onclick=$('close').onclick=toggle;$('rec').onclick=rec;$('clip').onclick=save;
addEventListener('keydown',e=>{if(!e.altKey||e.repeat)return;const f={KeyZ:toggle,F9:rec,F10:save}[e.code];if(f){e.preventDefault();f()}});
$('nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;for(const x of $('nav').querySelectorAll('button'))x.classList.toggle('on',x===b);for(let i=0;i<5;i++)$('p'+i).hidden=i!=b.dataset.p};
const seg=(id,vals,f)=>{const e=$(id),bs=[...e.children],set=i=>{e.dataset.v=vals[i];bs.forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-pressed',k===i)});f&&f()};bs.forEach((b,i)=>b.onclick=()=>set(i));e.set=set;set(Math.max(0,vals.findIndex(v=>v==e.dataset.v)))};
function ui(){const r=!!main,s=+$('dur').value,n=nice(s);panel.classList.toggle('live',r);$('rtxt').textContent=r?'Detener  '+clock((performance.now()-t0)/1000):'Grabar';$('rdot').setAttribute('rx',r?1.5:4);$('len').textContent=n;$('ctxt').textContent='Guardar últimos '+n;$('clipbox').hidden=!$('replay').checked;
 $('stat').textContent=r?'Grabando':$('replay').checked?'Listo para clips':'En espera';$('buf').textContent=can?'Aquí, hasta 30 s: '+clock(have()):'';$('pill').hidden=!r||!$('ind').checked;$('pt').textContent=clock((performance.now()-t0)/1000);
 $('micS').textContent=$('mic').checked?'Encendido (ejemplo)':'Apagado';$('camS').textContent=$('cam').checked?'Encendida (ejemplo)':'Apagada';$('face').hidden=!$('cam').checked;$('mv').textContent=$('micv').value+' %';$('pv').textContent=$('pcv').value+' %';$('ptS').textContent=$('ptt').checked?'Mantén la rueda del ratón':'El micrófono queda siempre abierto';
 const h=+$('res').dataset.v||1440,w=Math.round(h*16/9),fps=+$('fps').dataset.v,b=Math.min(120e6,Math.max(3e6,w*h*Math.pow(fps/60,.75)*60*[.055,.09,.14,.22][+$('q').dataset.v]*($('fmt').dataset.v==1?.65:1)));$('qual').textContent=`En una pantalla de 1440p: ${w}×${h}, unos ${Math.round(b/8e6*60)} MB por minuto`}
seg('fps',[30,60,120],()=>$('fmt').dataset.v&&ui());seg('q',[0,1,2,3],ui);seg('res',[0,1080,720],ui);seg('fmt',[0,1],ui);seg('side',[0,1],()=>hero.classList.toggle('right',$('side').dataset.v==1));
panel.addEventListener('input',ui);$('replay').addEventListener('change',()=>{if(!$('replay').checked){ring.forEach(o=>o.end());ring=[]}else roll();ui()});
/* estilo */
const themes=[['Carbón','15,15,18','#0a0a0c','#1c1c21','#2a2a31','#26262c'],['Negro','0,0,0','#000','#141414','#242424','#1f1f1f'],['Noche','12,17,28','#080c15','#172033','#223049','#1c2639'],['Bosque','11,20,17','#070e0c','#15231e','#20352d','#1a2a24'],['Vino','23,12,18','#10070c','#26151e','#38202d','#2c1923']];
function accent(c){root.setProperty('--acc',c);const n=parseInt(c.slice(1),16),l=(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255;root.setProperty('--on',l>.6?'#101013':'#fff');$('hex').value=c;for(const b of $('sws').children)b.classList.toggle('on',b.dataset.c===c)}
function theme(i){const t=themes[i];['--pb','--rail','--up','--hov','--pl'].forEach((k,j)=>root.setProperty(k,t[j+1]));[...$('ths').children].forEach((b,k)=>b.classList.toggle('on',k===i))}
for(const c of['#ff2e4d','#ff7a1a','#ffc928','#5bd65b','#19c8b9','#3d8bff','#8b6cff','#f25cc1','#f2f2f5']){const b=document.createElement('button');b.dataset.c=c;b.style.background=c;b.setAttribute('aria-label','Color '+c);b.onclick=()=>accent(c);$('sws').append(b)}
themes.forEach((t,i)=>{const b=document.createElement('button'),k=document.createElement('i');k.style.background=`rgb(${t[1]})`;b.append(k,t[0]);b.onclick=()=>theme(i);$('ths').append(b)});
function shape(){root.setProperty('--op',$('op').value/100);root.setProperty('--w',$('wd').value+'px');root.setProperty('--r',$('rd').value+'px');$('ov').textContent=$('op').value+' %';$('wv').textContent=$('wd').value+' px';$('cv').textContent=$('rd').value+' px'}
$('hex').oninput=e=>accent(e.target.value);for(const i of['op','wd','rd'])$(i).addEventListener('input',shape);$('reset').onclick=()=>{$('op').value=100;$('wd').value=410;$('rd').value=18;accent('#ff2e4d');theme(0);$('side').set(0);shape()};
/* optimizer de ejemplo */
const tw=[['Modo de juego','Windows da prioridad al juego activo',1],['Quitar la grabación de Xbox','Evita que dos programas graben a la vez',0],['Máximo rendimiento','Plan de energía alto',0],['Sin transparencias','Menos trabajo para la GPU',0],['Sin animaciones de Windows','Las ventanas abren al instante',0]];
for(const[a,b,on]of tw){const l=document.createElement('label');l.className='row';l.innerHTML='<span><em></em></span><input type="checkbox" class="sw">';l.firstChild.prepend(a);l.querySelector('em').textContent=b;const c=l.lastChild;c.checked=c.defaultChecked=!!on;c.onchange=chg;$('tw').append(l)}
const sws=()=>[...$('tw').querySelectorAll('input')];function chg(){$('undo').disabled=sws().every(c=>c.checked===c.defaultChecked)}
$('opt').onclick=()=>{const l=sws().filter(c=>!c.checked);l.forEach((c,i)=>setTimeout(()=>{c.checked=true;chg()},i*140));$('optS').textContent=l.length?`Así se vería: ${l.length} ajustes aplicados. En tu PC no cambió nada.`:'Ya estaba todo optimizado.'};
$('undo').onclick=()=>{sws().forEach(c=>c.checked=c.defaultChecked);chg();$('optS').textContent='Todo quedó como estaba.'};$('clean').onclick=()=>{$('tmp').textContent='4.2 GB liberados (ejemplo)';$('clean').disabled=true};
const base=[24,41,58],hist=base.map(v=>Array(40).fill(v)),cs=[...document.querySelectorAll('.stats canvas')];
function stats(){const k=sws().filter(c=>c.checked).length;hist.forEach((h,i)=>{const v=Math.max(3,Math.min(97,base[i]-k*2.2+(Math.random()*[14,12,2][i]-[7,6,1][i])));h.push(v);h.shift();$('s'+i).textContent=Math.round(v)+'%';const c=cs[i].getContext('2d');c.clearRect(0,0,160,50);c.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--acc');c.lineWidth=2.5;c.beginPath();h.forEach((y,x)=>c.lineTo(x*160/39,48-y*.44));c.stroke()})}
accent('#ff2e4d');theme(0);shape();ui();stats();roll();setInterval(()=>{roll();ui()},250);setInterval(()=>{if(!$('p2').hidden)stats()},800);
/* al ocultar la pestana el juego se pausa: se reinicia el buffer para no guardar huecos */
document.addEventListener('visibilitychange',()=>{if(document.hidden){ring.forEach(o=>o.end());ring=[]}else roll()});
