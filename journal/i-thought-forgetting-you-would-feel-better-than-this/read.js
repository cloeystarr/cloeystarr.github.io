const flip=document.querySelector('.seam button')
const closedShot=document.querySelector('#compare>img')
const openShot=document.querySelector('#compare>div')
flip.addEventListener('click',()=>{
 const open=openShot.hidden
 openShot.hidden=!open
 closedShot.style.display=open?'none':'block'
 document.querySelector('#frame').textContent=open?'Frame 357 · 00:14.88':'Frame 348 · 00:14.50'
 flip.textContent=open?'← Back 9 frames':'Next 9 frames →'
})
document.querySelector('#paper details>a').onclick=()=>{document.querySelector('#paper details').open=false}

let activeButton
let embed
function resetFilm(){if(embed){embed.replaceWith(activeButton);embed=null}}
document.querySelectorAll('.film .play').forEach(play=>play.addEventListener('click',()=>{
 if(document.hidden)return
 resetFilm()
 activeButton=play
 const video=new URL(play.closest('figure').querySelector('figcaption a').href).searchParams.get('v')
 if(!/^[\w-]{11}$/.test(video))return
 embed=document.createElement('iframe')
 embed.title=play.getAttribute('aria-label').replace(/^Play /,'')
 embed.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
 embed.allowFullscreen=true
 embed.referrerPolicy='strict-origin-when-cross-origin'
 embed.src='https://www.youtube-nocookie.com/embed/'+video+'?autoplay=1&cc_load_policy=1&cc_lang_pref=en&rel=0'
 play.replaceWith(embed)
}))
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetFilm()})
window.addEventListener('pagehide',resetFilm)
if(location.hash==='#paper')document.querySelector('#paper details').open=true
