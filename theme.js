(() => {
  const root = document.documentElement;
  const btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  const EASING = 'cubic-bezier(0.76, 0, 0.24, 1)';
  const DURATION = 720;
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const current = () => (root.dataset.theme === 'light' ? 'light' : 'dark');
  const sync = () => {
    const isLight = current() === 'light';
    const label = isLight ? 'Switch to dark theme' : 'Switch to light theme';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    btn.setAttribute('aria-pressed', String(isLight));
  };
  const apply = (next) => {
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    sync();
  };

  let seq = 0;
  btn.addEventListener('click', () => {
    const next = current() === 'light' ? 'dark' : 'light';
    if (reducedMotion()) {
      apply(next);
      return;
    }

    const r = Math.hypot(window.innerWidth, window.innerHeight);

    if (typeof document.startViewTransition === 'function') {
      const id = ++seq;
      root.classList.add('theme-transitioning');
      const vt = document.startViewTransition(() => apply(next));
      vt.ready.then(() => {
        document.documentElement.animate(
          { clipPath: ['circle(0px at 0px 0px)', `circle(${r}px at 0px 0px)`] },
          { duration: DURATION, easing: EASING, pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
      vt.finished.finally(() => {
        if (id === seq) root.classList.remove('theme-transitioning');
      });
      return;
    }

    // Fallback for browsers without View Transitions API
    const prevBg = getComputedStyle(document.body).backgroundColor;
    apply(next);
    const wipe = document.createElement('div');
    wipe.className = 'theme-wipe';
    wipe.style.background = prevBg;
    document.body.appendChild(wipe);
    const anim = wipe.animate(
      { clipPath: [`circle(${r}px at 100% 100%)`, 'circle(0px at 100% 100%)'] },
      { duration: DURATION, easing: EASING, fill: 'forwards' }
    );
    anim.finished.finally(() => wipe.remove());
  });
  sync();
})();
