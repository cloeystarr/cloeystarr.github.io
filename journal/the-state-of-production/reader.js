for (const lab of document.querySelectorAll('#cut,#framing')) {
 const buttons=[...lab.querySelectorAll('button')],output=lab.querySelector('output');
 for (const btn of buttons) btn.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  if(btn.dataset.cut){
   const a=Number(btn.dataset.cut);
   lab.classList.toggle('moved',a===22);
   lab.querySelectorAll('b').forEach((b,i)=>b.textContent=i?'Shot B · '+(48-a):'Shot A · '+a);
   output.textContent=a===22?'22 + 26 = 48 frames. The reaction starts 1/12 second sooner.':'24 + 24 = 48 frames. One second on each shot.';
  }else{
   const r=btn.dataset.r,h=133/Number(r);
   const box=lab.querySelector('.mask');box.style.height=h+'%';box.textContent=Math.round(h)+'%';
   output.textContent=({'1.33':'Camera frame','1.37':'Suggested projection','1.66':'Wider crop'})[r]+' · '+Math.round(h)+'% of the height';
  }
 }
}

const all=(s,el=document)=>Array.from(el.querySelectorAll(s));
function select(s,fn){
 let group=all(s);
 for(let b of group)b.onclick=()=>{group.forEach(v=>v.setAttribute('aria-pressed',String(v===b)));fn(b,b.closest('section'))}
}
select('[data-take]',(b,g)=>{
 document.querySelector('#screen').replaceChildren();
 const second=b.dataset.take==='1';
 g.querySelector('#actor').textContent=second?'Paisley · standing':'Cally · seated';
 let link=g.querySelector('#movie');
 link.href='https://www.youtube.com/watch?v='+(second?'kzfz2G92PRw&t=12s':'x0-WiGQv6Nk&t=120s');
 link.textContent=second?'Paisley · 0:12 ↗':'Delusions · 2:00 ↗';
 g.querySelector('output').textContent=second?'The look still lands on Adam, although Mike Mazzella filmed it for a different story.':'Cally watches her ex. Both shots belong to Leandra Ryan’s film.';
})
select('[data-version]',(b,g)=>g.querySelector('output').textContent=b.dataset.version==='1'?'26 bytes · Too small to contain the trailer.':'23,402,153 bytes · The 46.805-second trailer.')
const mb=document.querySelector('#mb');
if(mb)mb.oninput=()=>{
 const r=+mb.value, m=Math.round(3840*2160*3*24*8/(r*1e6));
 document.querySelector('#rate').textContent=r+' Mbps';
 document.querySelector('#sm').textContent=Number((300/r).toFixed(2))+' s';
 document.querySelector('#lg').textContent=(m>=60?Math.floor(m/60)+' h ':'')+m%60+' min';
};
for(const g of all('figure[data-multi]')){
 const p=all('.panel',g),b=all('button',g);
 function set(n){p.forEach((v,j)=>v.hidden=j!==n);b.forEach((v,j)=>v.setAttribute('aria-pressed',String(j===n)));g.querySelector('.position').textContent=(n+1)+' / '+b.length}
 function step(d){return (p.findIndex(v=>!v.hidden)+d+b.length)%b.length}
 b.forEach((v,j)=>v.onclick=()=>set(j));set(0)
 g.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();let n=step(e.key==='ArrowRight'?1:-1);set(n);b[n].focus()}
 let x,y;
 g.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 g.addEventListener('touchend',e=>{let d=e.changedTouches[0].clientX-x;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(e.changedTouches[0].clientY-y))set(step(d<0?1:-1))},{passive:true});
}

const screenBox=document.querySelector('#screen');
if(screenBox){
 const loadShot=n=>{
  const link=new URL(document.querySelectorAll('#splice .edits a')[n].href);
  const frame=document.createElement('iframe');
  frame.src='https://www.youtube-nocookie.com/embed/'+link.searchParams.get('v')+'?start='+parseInt(link.searchParams.get('t'))+'&autoplay=0&playsinline=1&rel=0';
  frame.className='shotplayer';frame.title=n?'The reaction shot':'The couple in the booth';frame.allowFullscreen=true;
  const close=document.createElement('button');close.textContent='Close player';close.onclick=()=>screenBox.replaceChildren();
  screenBox.replaceChildren(frame,close);
 };
 document.querySelector('#aShot').onclick=()=>loadShot(0);
 document.querySelector('#bShot').onclick=()=>loadShot(1);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)screenBox.replaceChildren()});
 window.addEventListener('pagehide',()=>screenBox.replaceChildren());
}
