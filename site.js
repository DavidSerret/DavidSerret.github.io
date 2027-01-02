// Builds the project lists, the project pages and the writing list
// from projects.js and posts.js.
(function () {
  const slug = document.body.dataset.project;
  const root = slug ? '../' : '';

  function el(tag, props, ...children) {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...children.filter(Boolean));
    return n;
  }

  function link(text, url, cls) {
    const a = el('a', { href: url, className: cls || '' }, text);
    if (url.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  }

  const page = p => `${root}projects/${p.slug}.html`;
  const image = (s, lazy) => el('img', { src: root + s.src, alt: s.alt, loading: lazy ? 'lazy' : 'eager' });
  const stack = p => el('ul', { className: 'stack chips' }, ...p.stack.map(t => el('li', {}, t)));

  const logo = p => p.logo && el('img', { className: 'logo', src: root + p.logo, alt: p.partner });

  function picture(p) {
    const a = el('a', { className: 'pic', href: page(p), tabIndex: -1 }, image(p.shots[0], true));
    a.setAttribute('aria-hidden', 'true');
    return a;
  }

  function feature(p) {
    const [label, url] = Object.entries(p.links)[0];
    return el('article', { className: 'feature' },
      picture(p),
      el('div', {},
        el('h3', {}, link(p.name, page(p))),
        el('p', {}, p.summary),
        stack(p),
        el('div', { className: 'btns' }, link('See the project', page(p), 'btn main'), link(label + ' ↗', url, 'btn'))));
  }

  function tile(p) {
    return el('article', { className: 'tile' },
      picture(p),
      logo(p),
      el('h3', {}, link(p.name, page(p)), el('span', {}, p.year)),
      el('p', {}, p.summary));
  }

  function figure(s) {
    const b = el('button', { className: 'shot', type: 'button', onclick: () => zoom(s, b) }, image(s));
    b.setAttribute('aria-label', 'Enlarge: ' + s.alt);
    return el('figure', {}, b, el('figcaption', {}, s.caption));
  }

  // Makes the change, and turns one picture into the other where the browser can.
  function grow(from, to, change) {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change();
    const main = document.querySelector('.project > figure .shot');
    if (main) main.style.viewTransitionName = 'none';
    from.style.viewTransitionName = 'zoom';
    const t = document.startViewTransition(() => {
      from.style.viewTransitionName = '';
      change();
      to.style.viewTransitionName = 'zoom';
    });
    t.finished.finally(() => {
      to.style.viewTransitionName = '';
      if (main) main.style.viewTransitionName = '';
    });
  }

  function zoom(s, back) {
    const close = () => {
      document.removeEventListener('keydown', key);
      grow(box.querySelector('img'), small, () => { box.remove(); back.focus({ preventScroll: true }); });
    };
    const key = e => { if (e.key === 'Escape') close(); };
    const x = el('button', { id: 'lightbox-close', type: 'button', onclick: close }, '✕');
    x.setAttribute('aria-label', 'Close');
    const box = el('div', { id: 'lightbox', className: 'open', onclick: e => { if (e.target === box) close(); } }, x, image(s));
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    const small = back.querySelector('img');
    grow(small, box.querySelector('img'), () => document.body.append(box));
    document.addEventListener('keydown', key);
    requestAnimationFrame(() => x.focus());
  }

  // Returns to the previous page, at the same scroll position, when it is one of this site.
  function backLink() {
    const a = link('← Back', root + 'projects.html', 'back');
    a.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (history.length > 1 && document.referrer.startsWith(new URL(root || './', location.href).href)) {
        e.preventDefault();
        history.back();
      }
    };
    return a;
  }

  function fillProject(p) {
    const art = document.getElementById('project');
    const links = Object.entries(p.links).map(([t, u], i) => link(t + ' ↗', u, i ? 'btn' : 'btn main'));
    const i = PROJECTS.indexOf(p);
    const next = PROJECTS[(i + 1) % PROJECTS.length];
    art.prepend(backLink());
    if (p.logo) art.append(el('p', { className: 'with' }, 'In collaboration with', logo(p)));
    art.append(
      el('div', { className: 'btns' }, ...links),
      figure(p.shots[0]),
      el('div', { className: 'cols' },
        el('div', {},
          ...p.text.map(t => el('p', {}, t)),
          p.part && el('h2', {}, 'My part'),
          p.part && el('p', {}, p.part)),
        el('div', {},
          el('h2', {}, 'What it has'),
          el('ul', {}, ...p.features.map(f => el('li', {}, f))),
          el('h2', {}, 'Built with'),
          stack(p))),
      el('div', { className: 'gallery' }, ...p.shots.slice(1).map(figure)),
      el('nav', { className: 'pager' }, link('All projects', root + 'projects.html'), link(next.name + ' →', page(next))));
  }

  function put(id, items, make) {
    const box = document.getElementById(id);
    if (box) box.append(...items.map(make));
  }

  if (typeof PROJECTS !== 'undefined') {
    put('featured', PROJECTS.filter(p => p.featured), feature);
    put('university', PROJECTS.filter(p => p.university), tile);
    put('more', PROJECTS.filter(p => !p.featured && !p.university).slice(0, 6), tile);
    put('personal', PROJECTS.filter(p => p.kind === 'Personal'), tile);
    put('team', PROJECTS.filter(p => p.kind === 'Team'), tile);
    if (slug) fillProject(PROJECTS.find(p => p.slug === slug));
  }

  if (typeof POSTS !== 'undefined') {
    const box = document.getElementById('posts');
    if (!POSTS.length) box.append(el('p', { className: 'empty' }, 'Nothing published yet.'));
    for (const t of POSTS) {
      box.append(el('a', { className: 'post', href: t.url }, el('b', {}, t.title), el('p', { className: 'stack' }, t.date), el('p', {}, t.summary)));
    }
  }
})();
