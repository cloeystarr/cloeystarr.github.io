(() => {
  const root = document.querySelector('[data-film-lookup]');
  if (!root) return;
  const input = root.querySelector('input');
  const results = root.querySelector('[data-result]');
  const status = root.querySelector('[role="status"]');
  const cues = root.dataset.cues.split('|');
  const normalize = value => value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  function update() {
    const query = normalize(input.value);
    const matches = !query || query.split(' ').every(word => cues.some(cue => normalize(cue).includes(word)));
    results.hidden = !matches;
    status.textContent = matches ? '1 film · 3 routes' : 'No match in this one-film example. Try waffles, Chris or October 3.';
  }
  root.querySelectorAll('[data-cue]').forEach(button => {
    button.disabled = false;
    button.addEventListener('click', () => { input.value = button.dataset.cue; update(); });
  });
  input.disabled = false;
  input.addEventListener('input', update);
  root.querySelector('form').addEventListener('submit', event => { event.preventDefault(); update(); });
  update();
})();
