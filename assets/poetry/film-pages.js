// Published source posts, loaded when the reader reaches the studio material.
const posts = document.querySelectorAll('.studio-post');
let requested = false;
function loadPosts() {
  if (requested) return;
  requested = true;
  const script = document.createElement('script');
  script.src = 'https://platform.twitter.com/widgets.js';
  script.async = true;
  script.charset = 'utf-8';
  document.body.appendChild(script);
}
if (posts.length) {
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        loadPosts();
        observer.disconnect();
      }
    }, { rootMargin: '250px' });
    posts.forEach(post => observer.observe(post));
  } else loadPosts();
}
