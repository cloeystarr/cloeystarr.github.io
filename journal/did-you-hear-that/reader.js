const $=s=>document.querySelector(s)
const player=$('video'), start=$('#open'), toggle=$('#toggle'), cap=$('#cc'), essay=$('#essay')
const track=player.textTracks[0]
track.mode='hidden'
function cue(){cap.textContent=Array.from(track.activeCues||[], c=>c.text).join('\n')}
track.addEventListener('cuechange',cue)
function captions(){const on=toggle.getAttribute('aria-pressed')==='true';cap.hidden=!on||player.hidden;toggle.textContent='English captions '+(on?'on':'off');cue()}
toggle.onclick=()=>{toggle.setAttribute('aria-pressed',String(toggle.getAttribute('aria-pressed')!=='true'));captions()}
function stop(){player.pause()}
start.onclick=async()=>{
 if(document.hidden)return
 start.hidden=true;player.hidden=false;captions()
 try{await player.play()}catch{player.focus()}
}
player.onplay=()=>{if(document.hidden)stop()}
player.onended=()=>{stop();player.hidden=true;start.hidden=false;captions();essay.open=true}
essay.ontoggle=()=>{if(essay.open)stop()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
window.addEventListener('pagehide',stop)
window.addEventListener('pageshow',stop)
const poses=[...document.querySelectorAll('#poses img')],buttons=[...document.querySelectorAll('[data-pose]')]
function show(n){poses.forEach((p,i)=>p.hidden=i!==n);buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))}
buttons.forEach((b,i)=>b.onclick=()=>show(i));show(0)
if(['#poem','#poster'].includes(location.hash))essay.open=true

for(const link of document.querySelectorAll('a[href="#poem"],a[href="#poster"]')) link.addEventListener('click',()=>{essay.open=true})
