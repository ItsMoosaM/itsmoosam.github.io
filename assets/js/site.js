// Light/dark switch
document.getElementById('theme').addEventListener('click', () => {
  const root = document.documentElement;
  const next = root.dataset.mode === 'dark' ? 'light' : 'dark';
  root.dataset.mode = next;
  window.name = 'theme=' + next;
  try { localStorage.setItem('theme', next); } catch (e) {}
});

// Project filters. The choice is kept in the address, e.g. /projects/?type=gamedev
const filters = document.querySelector('.filters');
if (filters) {
  const params = new URLSearchParams(location.search);
  const state = { type: params.get('type') || '', status: params.get('status') || '', difficulty: params.get('difficulty') || '' };
  const apply = () => {
    let shown = 0;
    document.querySelectorAll('#all .card').forEach(card => {
      const ok = (!state.type || card.dataset.types.split(' ').includes(state.type)) &&
                 (!state.status || card.dataset.status === state.status) &&
                 (!state.difficulty || card.dataset.difficulty === state.difficulty);
      card.hidden = !ok;
      if (ok) shown++;
    });
    filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', state[b.dataset.key] === b.dataset.value));
    document.getElementById('count').textContent = shown + (shown === 1 ? ' project' : ' projects');
    document.getElementById('empty').hidden = shown > 0;
  };
  filters.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    state[b.dataset.key] = b.dataset.value;
    const q = new URLSearchParams(Object.entries(state).filter(([, v]) => v)).toString();
    history.replaceState(null, '', q ? '?' + q : location.pathname);
    apply();
  });
  filters.hidden = false;
  apply();
}

// YouTube won't play inside a page opened straight from your computer, so link to it there instead.
if (location.protocol === 'file:') document.querySelectorAll('iframe.yt').forEach(frame => {
  const link = document.createElement('a');
  link.className = 'play';
  link.href = 'https://www.youtube.com/watch?v=' + frame.dataset.id;
  link.innerHTML = '<span>▶ Watch on YouTube</span>';
  frame.replaceWith(link);
});

// Click a gallery picture to enlarge it
const zoom = document.getElementById('zoom');
if (zoom) {
  document.querySelectorAll('.gallery img').forEach(img => {
    img.tabIndex = 0;
    const open = () => { const big = zoom.querySelector('img'); big.src = img.src; big.alt = img.alt; zoom.showModal(); };
    img.addEventListener('click', open);
    img.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
  });
  zoom.addEventListener('click', e => { if (e.target === zoom) zoom.close(); });
}

// Full web addresses open in a new tab; links within this site stay in the same tab.
document.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });

// Gently fade sections and cards in as they scroll into view
if ('IntersectionObserver' in window && document.documentElement.dataset.motion !== 'off') {
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    seen.unobserve(el);
    el.classList.add('in');
    setTimeout(() => el.classList.remove('reveal', 'in'), 700); // hand hover effects back
  }), { threshold: 0.05 });
  document.querySelectorAll('section:not(.hero) h2, section .prose, .card, .skills, form, .writeup, .gallery figure')
    .forEach(el => { el.classList.add('reveal'); seen.observe(el); });
}

// Animation on/off. Starts from the computer's "reduce motion" setting; the choice is remembered.
const motionButton = document.getElementById('motion');
const motionOn = () => document.documentElement.dataset.motion !== 'off';
const showMotion = () => {
  motionButton.setAttribute('aria-pressed', motionOn());
  motionButton.title = motionOn() ? 'Turn animations off' : 'Turn animations on';
  // the animated sample pictures have still versions
  document.querySelectorAll('img[src*="-anim"]').forEach(img => {
    const src = img.getAttribute('src').replace('-anim-still.jpg', '-anim.gif');
    img.setAttribute('src', motionOn() ? src : src.replace('-anim.gif', '-anim-still.jpg'));
  });
  document.querySelectorAll('img[src*="samples/"]').forEach(img => {
    const src = img.getAttribute('src').replace('-still.svg', '.svg');
    img.setAttribute('src', motionOn() ? src : src.replace('.svg', '-still.svg'));
  });
};
motionButton.addEventListener('click', () => {
  document.documentElement.dataset.motion = motionOn() ? 'off' : 'on';
  try { localStorage.setItem('motion', document.documentElement.dataset.motion); } catch (e) {}
  showMotion();
});
showMotion();
