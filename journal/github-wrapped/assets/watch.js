let active;
function unload(){
 if(!active)return;
 active.querySelector('iframe')?.remove();
 active.querySelector('button').hidden=false;active=null;
}
const offscreen=new IntersectionObserver(entries=>{for(const e of entries)if(e.target===active&&!e.isIntersecting)unload()});
for(const el of document.querySelectorAll('.watch')){
 const cover=el.querySelector('button');
 offscreen.observe(el);
 const load=(delta=0)=>{
  stop();active=el;
  const f=document.createElement('iframe');
  f.title=cover.getAttribute('aria-label');
  f.allowFullscreen=true;f.allow='encrypted-media; fullscreen';
  const v=cover.dataset;
  f.src='https://www.youtube-nocookie.com/embed/'+v.yt+'?autoplay=0&rel=0&playsinline=1&start='+(+v.start+Math.floor(delta))+'&end='+v.end;
  cover.hidden=true;el.insertBefore(f,el.lastElementChild)
 };
 cover.onclick=()=>load();
 for(const btn of el.closest('.sample')?.querySelectorAll('[data-time]')||[]){
  btn.onclick=()=>load(+btn.dataset.time);
 }
}
const all=[...document.querySelectorAll('audio, video')];
function stop(except){unload();all.forEach(m=>{if(m!==except&&!m.paused)m.pause()})}
addEventListener('pagehide',()=>stop());
addEventListener('pageshow',()=>stop());
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
const observer=new IntersectionObserver(entries=>{for(const e of entries)if(!e.isIntersecting)e.target.pause()});
for(const m of all){
 observer.observe(m);
 m.addEventListener('play',()=>{if(document.hidden||m.closest('[hidden]')||!m.getClientRects().length){m.pause();return}stop(m)});
 if(m.dataset.cut==='coffee-note')m.addEventListener('timeupdate',()=>{
  for(let w of m.parentElement.querySelectorAll('.pitch span'))w.classList.toggle('note',m.currentTime>=+w.dataset.start&&m.currentTime<+w.dataset.end)
 });
}
const units=[...document.querySelectorAll('.unit')],dock=document.querySelector('.dock'),wide=matchMedia('(min-width:810px)');
const panels=units.map(u=>u.querySelector('.screen'));
let selected=0;
function show(i,relocate=false){
 stop();selected=i;
 units.forEach((unit,n)=>{
  const panel=panels[n],open=n===i;
  panel.hidden=!open;
  const el=unit.querySelector('.row');
  el.setAttribute('aria-expanded',String(open));
  if(relocate)(wide.matches?dock:unit).append(panel);
 });
 if(i>=0&&!relocate){
  const focus=wide.matches?dock:units[i],rect=focus.getBoundingClientRect();
  if(rect.top<0||rect.bottom>innerHeight)focus.scrollIntoView({block:'start',behavior:'instant'});
 }
}
units.forEach((unit,i)=>{
 const button=unit.querySelector('.row'),panel=panels[i];
 button.onclick=()=>show(i===selected?-1:i);
 panel.querySelector('.fold').onclick=()=>{show(-1);button.focus()};
 const variants=panel.querySelectorAll('.sample');
 panel.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{
  stop();panel.querySelectorAll('[data-index]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));
  variants.forEach((v,j)=>v.hidden=j!==+b.dataset.index)
 });
 panel.querySelectorAll('.links a').forEach(a=>a.onclick=()=>{stop();document.querySelector('.roll').open=true});
});
wide.addEventListener('change',()=>show(selected,true));
show(wide.matches?0:-1,true);
