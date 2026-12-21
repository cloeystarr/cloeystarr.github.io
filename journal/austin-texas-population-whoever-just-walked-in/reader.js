const players = document.querySelectorAll('button[data-youtube]')
function stopAll(){
  for (const button of players) {
    button.parentElement.querySelector('iframe')?.remove()
    button.hidden = false
  }
}
for (const button of players) button.addEventListener('click', () => {
  if (document.hidden) return
  stopAll()
  const frame = document.createElement('iframe')
  frame.title = button.getAttribute('aria-label')
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
  frame.allowFullscreen = true
  frame.referrerPolicy = 'strict-origin-when-cross-origin'
  frame.src = 'https://www.youtube-nocookie.com/embed/' + button.dataset.youtube + '?autoplay=1&rel=0&cc_lang_pref=en&cc_load_policy=1&loop=0'
  button.hidden = true
  button.after(frame)
  frame.focus()
})
document.addEventListener('visibilitychange', () => { if(document.hidden) stopAll() })
window.addEventListener('pagehide',stopAll)
window.addEventListener('pageshow',stopAll)
