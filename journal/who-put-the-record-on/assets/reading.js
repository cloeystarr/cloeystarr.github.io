const buttons=document.querySelectorAll('.script button');
const readings=document.querySelectorAll('.reading');
function read(i){
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 readings.forEach((e,j)=>e.hidden=i!==j);
}
if(buttons.length){
 buttons.forEach((b,j)=>b.addEventListener('click',()=>read(j)));
 document.querySelector('.script header').hidden=false;
 read(0);
}

const box=document.querySelector('.episode'),cover=box.firstElementChild;
cover.onclick=()=>{const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/i5BBouL-Ez0?autoplay=0&rel=0&cc_load_policy=1&cc_lang_pref=en';f.title='Who reads the first word?';f.allow='encrypted-media; picture-in-picture';f.allowFullscreen=true;box.replaceChildren(f)};
function unloadEpisode(){if(!cover.isConnected)box.replaceChildren(cover)}
window.addEventListener('pagehide',unloadEpisode);
document.addEventListener('visibilitychange',()=>{if(document.hidden)unloadEpisode()});
