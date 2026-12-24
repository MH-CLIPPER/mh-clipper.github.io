/* Musica instrumental original de DP */
(()=>{const E=i=>document.getElementById(i),S=localStorage,a=new Audio('/musica.mp3'),clk=s=>(s/60|0)+':'+String(s%60|0).padStart(2,'0');
let vol=+(S.getItem('mvol')??40),mute=S.getItem('mmute')==='1',want=S.getItem('mstop')!=='1',drag=false;a.loop=true;a.preload='auto';
const say=t=>E('mst').textContent=t;
function show(){const on=!a.paused;E('mico').setAttribute('d',on?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4l13 8-13 8z');E('mplay').setAttribute('aria-label',on?'Pausar':'Reproducir');E('mmute').setAttribute('aria-label',mute?'Activar sonido':'Silenciar');E('mwave').setAttribute('d',mute||!vol?'M16 9l5 6M21 9l-5 6':'M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12');E('mvol').value=mute?0:vol}
function apply(){a.volume=Math.pow(vol/100,1.6);a.muted=mute;S.setItem('mvol',vol);S.setItem('mmute',mute?1:0);show()}
const play=()=>a.play().then(()=>{off();say('Instrumental de DP')}).catch(e=>say(e.name==='NotAllowedError'?'Haz clic para escuchar':'No se pudo cargar'));
/* los navegadores no dejan sonar nada hasta el primer clic o tecla */
function first(e){if(e.target.closest?.('.music'))return;if(want&&a.paused)play()}
const off=()=>{removeEventListener('click',first,true);removeEventListener('keydown',first,true)};addEventListener('click',first,true);addEventListener('keydown',first,true);
E('mplay').onclick=()=>{off();want=a.paused;S.setItem('mstop',want?0:1);want?play():a.pause()};
E('mmute').onclick=()=>{mute=!mute;if(!mute&&!vol)vol=40;apply()};E('mvol').oninput=e=>{vol=+e.target.value;mute=vol===0;apply()};
E('mpos').oninput=()=>{drag=true};E('mpos').onchange=e=>{drag=false;if(a.duration)a.currentTime=a.duration*e.target.value/1000};
a.onplay=a.onpause=show;a.onloadedmetadata=()=>E('mend').textContent=clk(a.duration);a.ontimeupdate=()=>{if(!drag){E('mnow').textContent=clk(a.currentTime);E('mpos').value=a.currentTime/a.duration*1000}};
apply();if(want)play()})();
