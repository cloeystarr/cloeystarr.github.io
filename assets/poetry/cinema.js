(() => {
  // Choosing a poster loads one paused player. Only YouTube's native controls start it.
  const viewer = document.getElementById('cinema');
  const slot = viewer?.querySelector('.screen');
  const individual = document.querySelector('iframe.poetry-youtube');
  const source = individual?.getAttribute('src');
  if (viewer && typeof viewer.showModal === 'function') {
    const heading = document.getElementById('film-title');
    const close = () => {
      slot.replaceChildren();
      if (viewer.open) viewer.close();
    };
    for (const link of document.querySelectorAll('a[data-film]')) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0 || document.hidden) return;
        const {film, essay, ratio, title} = link.dataset;
        if (!/^[\w-]{11}$/.test(film)) return;
        event.preventDefault();
        heading.textContent = title;
        viewer.querySelector('.read').href = link.getAttribute('href').split('#')[0];
        viewer.querySelector('.essay').href = essay;
        viewer.querySelector('.external').href = 'https://www.youtube.com/watch?v=' + film;
        const player = document.createElement('iframe');
        player.title = title + ' by Chloe Starr on YouTube';
        player.allowFullscreen = true;
        player.referrerPolicy = 'strict-origin-when-cross-origin';
        player.allow = 'encrypted-media; fullscreen';
        player.src = 'https://www.youtube-nocookie.com/embed/' + film + '?autoplay=0&playsinline=1&loop=0&rel=0';
        viewer.style.setProperty('--ratio',ratio);
        slot.replaceChildren(player);
        viewer.showModal();
        viewer.querySelector('button').focus({preventScroll:true});
      });
    }
    viewer.querySelector('button').addEventListener('click', close);
    viewer.addEventListener('click',e => {if (e.target === viewer) close()});
    viewer.addEventListener('cancel',event => { event.preventDefault(); close() });
    viewer.addEventListener('close',() => { if (!viewer.open) slot.replaceChildren() });
  }
  // Removing the browsing context stops audio immediately, including on history restore.
  function stop(){
    if (viewer?.open) viewer.close();
    slot?.replaceChildren();
    if (individual) individual.removeAttribute('src');
  }
  function restore(){
    if (individual && source && !document.hidden && !individual.hasAttribute('src')) individual.src=source;
  }
  document.addEventListener('visibilitychange',()=>document.hidden ? stop() : restore());
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',restore);
})();
