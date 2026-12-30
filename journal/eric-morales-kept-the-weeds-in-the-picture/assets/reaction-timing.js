// Still-image timing exercise only; no voice, animation, film, external request or autoplay.
(()=>{const photo=document.getElementById('reaction-photo'),cut=document.getElementById('reaction-cut'),status=document.getElementById('reaction-status');let timer=null;
function restore(){clearTimeout(timer);timer=null;photo.hidden=false;cut.hidden=true;status.textContent='The photograph stays unchanged. This is a proposed edit.'}
function finish(){timer=null;photo.hidden=true;cut.hidden=false;status.textContent='Cut. Restore the photograph to try the other timing.'}
document.getElementById('reaction-run').addEventListener('click',()=>{if(document.hidden)return;restore();const delay=Number(document.querySelector('input[name="reaction"]:checked').value);if(delay){status.textContent='Holding the same photograph for two seconds.';timer=setTimeout(finish,delay)}else finish()});
document.getElementById('reaction-reset').addEventListener('click',restore);document.addEventListener('visibilitychange',()=>{if(document.hidden)restore()});window.addEventListener('pagehide',restore);window.addEventListener('pageshow',restore);
})();
