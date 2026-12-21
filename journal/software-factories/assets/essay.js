'use strict';
const field=document.getElementById('clue');
if (field){
 const label=document.getElementById('status');
 const entries=Array.from(document.querySelectorAll('.entry'));
 const options=Array.from(document.querySelectorAll('.suggest button'));
 const yellow=document.getElementById('yellow');
 const search=()=>{
  const term=field.value.toLowerCase().trim();
  if(term!=='yellow')back.hidden=true;
  const ignore=new Set('what s was is that who the one name his guy with a we i met meet at in on for where did went to he she me my our and of from an partygoer which please show find remember do software factory'.split(' '));
  const words=term.split(/[^a-z0-9]+/).filter(w=>w&&!ignore.has(w));
  const hits=entries.filter(card=>{
   card.hidden=!words.every(word=>card.dataset.clues.split(' ').some(token=>token.startsWith(word)));
   return !card.hidden;
  });
  for(const button of options)button.setAttribute('aria-pressed',String((button===options[3]?'':button.textContent.toLowerCase())===term));
  label.textContent=hits.length?hits.length+(hits.length===1?' match':' matches')+' · '+hits.map(e=>e.querySelector('small').textContent).join(', '):'No match in these three notes. Try a name, place or company.';
 };
 for(const b of options)b.addEventListener('click',()=>{field.value=b===options[3]?'':b.textContent;search()});
 field.addEventListener('input',search);
 const back=document.createElement('a');back.href='#yellow';back.textContent='Back to the end ↓';back.hidden=true;back.className='back';label.after(back);
 yellow.addEventListener('click',()=>{field.value='yellow';search();back.hidden=false;back.focus({preventScroll:true});document.getElementById('finder').scrollIntoView({block:'start'})});
 document.querySelector('.tools').hidden=false;
 yellow.hidden=false;
 search();
}

const box=document.querySelector('.episode'),cover=box.firstElementChild;
cover.onclick=()=>{const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/ZV-gnR3PI-o?autoplay=0&rel=0&cc_load_policy=1&cc_lang_pref=en';f.title='Who’s in the footage?';f.allow='encrypted-media; picture-in-picture';f.allowFullscreen=true;box.replaceChildren(f)};
function unloadEpisode(){if(!cover.isConnected)box.replaceChildren(cover)}
window.addEventListener('pagehide',unloadEpisode);
document.addEventListener('visibilitychange',()=>{if(document.hidden)unloadEpisode()});
(() => {
 const controls = document.querySelector('.pace');
 if (!controls) return;
 const cells = Array.from(document.querySelectorAll('.timing td'));
 const buttons = Array.from(controls.querySelectorAll('button'));
 for (const button of buttons) {
   button.addEventListener('click', () => {
     const pace = Number(button.dataset.pace);
     for (const b of buttons) b.setAttribute('aria-pressed',String(b === button));
     for (const cell of cells) {
       const range = [cell.dataset.low,cell.dataset.high].map(h => Math.ceil(Number(h)/(pace || 1)));
       cell.textContent = [...new Set(range)].join('–') + (pace ? (range[1] === 1 ? ' day' : ' days') : ' h');
     }
   });
 }
 controls.hidden = false;
})();
