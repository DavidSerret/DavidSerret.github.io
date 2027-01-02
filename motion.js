// Movement of the page. Nothing here runs for visitors who prefer less motion.
// On wide screens the main projects follow the scroll; on phones, and for the
// rest of the page, each element moves once, when it enters the screen.
(function () {
  const html = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  html.classList.add('motion');

  const clamp = x => Math.min(1, Math.max(0, x));
  const all = s => [...document.querySelectorAll(s)];

  /* ── Once, when entering the screen ─────────── */

  const groups = ['.about > div:first-child > *', '.stack-icons i', 'section > h2', '.head', '.group > h2', '.feature', '.tile', '.cols > *', '.gallery figure', '.post'];
  const items = groups.flatMap(all);
  items.forEach(n => n.classList.add('enter'));

  const show = (n, delay) => {
    n.style.setProperty('--delay', delay + 'ms');
    n.classList.add('in');
  };
  const seen = new IntersectionObserver(entries => {
    // The ones that appear together follow each other.
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      seen.unobserve(e.target);
      show(e.target, Math.min(i * (e.target.matches('i') ? 35 : 80), 560));
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(n => {
    // What is on the screen when the page opens does not wait.
    if (n.getBoundingClientRect().top < innerHeight * 0.9) n.classList.add('in', 'still');
    else seen.observe(n);
  });

  /* ── With the scroll ────────────────────────── */

  const hero = document.querySelector('.hero');
  const hole = document.getElementById('bh');
  const inner = document.querySelector('.hero-inner');
  const wide = matchMedia('(min-width: 701px)');
  const features = all('.feature').map(box => ({ box, pic: box.querySelector('.pic'), text: box.children[1], now: null }));
  let frame = 0;

  function place() {
    frame = 0;
    let moving = false;

    if (hero) {
      const y = scrollY, h = hero.offsetHeight;
      if (y < h) {
        const p = clamp(y / h);
        hole.style.transform = `translateY(${y * 0.45}px) scale(${1 + p * 0.35})`;
        inner.style.transform = `translateY(${y * 0.22}px)`;
        inner.style.opacity = clamp(1.15 - p * 1.7);
      }
    }

    for (const f of features) {
      if (!wide.matches) {
        if (f.now !== null) { f.pic.style.transform = f.text.style.transform = f.text.style.opacity = ''; f.now = null; }
        continue;
      }
      const top = f.box.getBoundingClientRect().top;
      const goal = clamp((innerHeight - top) / (innerHeight * 0.75));
      // Follows the scroll with a little delay, so that wheel steps look smooth.
      f.now = f.now === null ? goal : f.now + (goal - f.now) * 0.16;
      if (Math.abs(goal - f.now) < 0.001) f.now = goal; else moving = true;
      const left = (1 - f.now) ** 1.4;
      const side = f.pic.offsetLeft > f.text.offsetLeft ? -1 : 1;
      f.pic.style.transform = left ? `perspective(1100px) translateY(${left * 70}px) rotateX(${left * 10}deg) rotateY(${left * side * 24}deg) scale(${1 - left * 0.08})` : '';
      f.text.style.transform = left ? `translateY(${left * 110}px)` : '';
      f.text.style.opacity = clamp(f.now * 1.5 - 0.3);
    }
    if (moving) ask();
  }
  function ask() { frame = frame || requestAnimationFrame(place); }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask, { passive: true });
  wide.addEventListener('change', ask);
  place();

  /* ── Between pages: the picture of a card becomes the one of its page ── */

  const slugOf = url => (/\/projects\/([\w-]+)\.html/.exec(url || '') || [])[1];
  const cardOf = url => {
    const slug = slugOf(url);
    const pic = slug && document.querySelector(`.pic[href$="projects/${slug}.html"]`);
    if (!pic) return null;
    const r = pic.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight ? pic : null;
  };
  addEventListener('pageswap', e => {
    const pic = e.viewTransition && e.activation && cardOf(e.activation.entry.url);
    if (!pic) return;
    pic.style.viewTransitionName = 'shot';
    e.viewTransition.finished.finally(() => { pic.style.viewTransitionName = ''; });
  });
  addEventListener('pagereveal', e => {
    const from = window.navigation && navigation.activation && navigation.activation.from;
    const pic = e.viewTransition && from && cardOf(from.url);
    if (!pic) return;
    pic.style.viewTransitionName = 'shot';
    e.viewTransition.finished.finally(() => { pic.style.viewTransitionName = ''; });
  });
})();
