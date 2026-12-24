/* Musica: video oficial de Myke Towers con el reproductor de YouTube */
(()=>{const S=localStorage,st={vol:+(S.getItem('mvol')??40),mute:S.getItem('mmute')==='1',want:S.getItem('mstop')!=='1'};let p,ok=false,drag=false,lastT=0,moving=false;
const say=t=>$('mst').textContent=t,playing=()=>{if(!ok)return false;const s=p.getPlayerState();return s===1||s===3||(s===-1&&moving)};
function show(){const on=playing();$('mico').setAttribute('d',on?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4l13 8-13 8z');$('mplay').setAttribute('aria-label',on?'Pausar':'Reproducir');$('mmute').setAttribute('aria-label',st.mute?'Activar sonido':'Silenciar');$('mwave').setAttribute('d',st.mute||!st.vol?'M16 9l5 6M21 9l-5 6':'M15.5 8.500a5 5 0 0 1 0 7M18 6a8.500 8.500 0 0 1 0 12');$('mvol').value=st.mute?0:st.vol}
function apply(){if(ok){p.setVolume(st.vol);st.mute?p.mute():p.unMute()}S.setItem('mvol',st.vol);S.setItem('mmute',st.mute?1:0);show()}
/* los navegadores no dejan sonar nada hasta el primer clic o tecla */
function first(e){if(!ok||!e.isTrusted||e.target.closest?.('.music'))return;off();if(st.want&&!playing())p.playVideo()}
const off=()=>{removeEventListener('click',first,true);removeEventListener('keydown',first,true)};addEventListener('click',first,true);addEventListener('keydown',first,true);
$('mplay').onclick=()=>{if(!ok)return;off();const on=playing();st.want=!on;S.setItem('mstop',on?1:0);on?p.pauseVideo():p.playVideo()};
$('mmute').onclick=()=>{st.mute=!st.mute;if(!st.mute&&!st.vol)st.vol=40;apply()};
$('mvol').oninput=e=>{st.vol=+e.target.value;st.mute=st.vol===0;apply()};
$('mpos').oninput=()=>{drag=true};$('mpos').onchange=e=>{drag=false;if(ok)p.seekTo(p.getDuration()*e.target.value/1000,true)};
setInterval(()=>{if(!ok)return;const d=p.getDuration()||0,t=p.getCurrentTime()||0;moving=t!==lastT;lastT=t;if(playing()&&moving)say('Myke Towers');show();if(drag)return;$('mnow').textContent=clock(t);$('mend').textContent=clock(d);$('mpos').value=d?t/d*1000:0},500);
window.onYouTubeIframeAPIReady=()=>{p=new YT.Player('yt',{host:'https://www.youtube-nocookie.com',videoId:'khTFWdcBiOs',playerVars:{playsinline:1,rel:0},events:{
 onReady(){ok=true;apply();if(st.want){p.playVideo();setTimeout(()=>{if(!playing()&&st.want)say('Haz clic para escuchar')},1800)}},
 onStateChange(e){if(e.data===0&&st.want)p.playVideo();if(e.data===1){off();say('Myke Towers')}show()},
 onError(){say('No se pudo cargar el video')}}})};
const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>say('No se pudo cargar YouTube');document.head.append(s);show()})();
