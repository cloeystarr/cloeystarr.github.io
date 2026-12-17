(() => {
 const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
 const local=false
 const feature=$('#film'), screen=$('.screen'), film=$('#star-thief-film'), watch=$('.film-link'), play=$('.start-film')
 const section=$('#listen'), podcast=$('.episode'), box=$('.podcast-player'), launch=$('.episode-launch')
 const archive=$('.archive-screen'), films=all('[data-film]'), sync=$('#sync')
 const pause=except=>all('video,audio').forEach(v=>{if(v!==except)v.pause()})
 const focusPlayer=el=>{el.scrollIntoView({block:'center'});el.focus({preventScroll:true})}
 const transcript=$('#transcript')
 $('.episode-byline a[href="#transcript"]').onclick=()=>{transcript.open=true}
 if(location.hash==='#transcript')transcript.open=true
 feature.hidden=watch.hidden=false
 if(!local){
   // Load no third-party iframe until the visitor selects a film or chapter.
   const poster=new Image()
   poster.src=film.poster;poster.alt='Star Thief · Angel by Mugler'
   film.replaceWith(poster)
   podcast.remove()
   launch.hidden=false
   $('.pairplay').hidden=true
   films.forEach(v=>v.remove())
   all('.archive-link').forEach(b=>b.hidden=false)
   all('.films span').forEach(v=>v.textContent=v.textContent.split('/')[0].trim()+' · In the podcast')
   let active
   function clear(){
     if(!active)return
     active.remove();active=null
     play.hidden=poster.hidden=false
     archive.hidden=true
     launch.hidden=false
   }
   function open(target,seconds=0){
     pause()
     if(target===screen && active?.parentElement===screen){focusPlayer(active);return}
     clear()
     const short=target===screen, id=(short?feature:section).dataset.youtubeId
     if(!/^[A-Za-z0-9_-]{11}$/.test(id))return
     if(short)poster.hidden=play.hidden=true
     else if(target===archive)archive.hidden=false
     else launch.hidden=true
     const player=document.createElement('iframe')
     player.title=short?'Star Thief | Chloe Starr':'Star Thief: Is This Blog Art? | Chloe Starr & Ancient Witch'
     if(short)player.id='star-thief-film'
     player.referrerPolicy='strict-origin-when-cross-origin'
     player.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
     player.allowFullscreen=true
     player.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0'+(seconds?'&start='+Math.floor(seconds):'')
     target.append(player);active=player;focusPlayer(player)
   }
   watch.onclick=play.onclick=()=>open(screen)
   launch.onclick=()=>open(box)
   for(const b of all('.chapters button'))b.onclick=()=>open(box,Number(b.dataset.time))
   for(const b of all('.archive-link'))b.onclick=()=>open(archive,Number(b.dataset.chapter))
   document.addEventListener('play',e=>{clear();pause(e.target)},true)
   return
 }
})()
