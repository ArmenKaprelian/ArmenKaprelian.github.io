(() => {
  const root = document.documentElement;
  const index = document.querySelector('.index');
  const photo = document.querySelector('.photo');
  const picture = photo.querySelector('picture');
  const quote = photo.querySelector('.quotation');
  const note = photo.querySelector('.item-note');
  const links = [...index.querySelectorAll('a[data-k]')];
  const previews = new Map([...photo.querySelectorAll('.pv[data-k]')].map(p => [p.dataset.k, p]));
  const images = links.filter(link => previews.get(link.dataset.k).matches('img'));
  const decoded = new WeakMap();
  const split = matchMedia('(min-width:1200px) and (min-height:600px)');
  const strategy = root.dataset.prepare || 'b';
  let generation = 0;
  let routeRequested = false;
  root.dataset.item = '';

  // Only a direct switch between ready previews retains the outgoing layer.
  function display(next) {
    const current = photo.querySelector('.pv.live');
    if (current === next) return;
    photo.querySelector('.pv.previous')?.classList.remove('previous');
    if (current) {
      current.classList.remove('live');
      if (next) current.classList.add('previous');
    }
    next?.classList.add('live');
    picture.setAttribute('aria-hidden', String(Boolean(next)));
  }

  function prepare(image) {
    if (image.hasAttribute('src')) return;
    if (image.dataset.srcset) image.srcset = image.dataset.srcset;
    image.src = image.dataset.src;
  }

  // A responsive image can change source after a resize. Share the decode
  // across visits to a row, but validate every attempt to show its result.
  function decode(image) {
    const source = image.currentSrc;
    if (!source || !image.complete || !image.naturalWidth) return;
    let job = decoded.get(image);
    if (job?.source !== source) {
      job = {source, ready: false};
      decoded.set(image, job);
      job.promise = image.decode().then(() => { job.ready = true; }, () => {
        if (decoded.get(image) === job) decoded.delete(image);
      });
    }
    if (root.dataset.item !== image.dataset.k) return;
    if (job.ready) return display(image);
    const request = generation;
    job.promise.then(() => {
      if (request === generation && root.dataset.item === image.dataset.k &&
          job.ready && decoded.get(image) === job && image.currentSrc === source) display(image);
    });
  }
  for (const link of images) {
    const image = previews.get(link.dataset.k);
    image.addEventListener('load', () => decode(image));
    image.addEventListener('error', () => {
      decoded.delete(image);
      if (root.dataset.item === image.dataset.k) display(null);
    });
  }

  function show(active, event) {
    const key = active ? active.dataset.k : '';
    if (root.dataset.item === key) return;
    generation++;
    root.dataset.item = key;
    links.forEach(link => link.toggleAttribute('data-on', link === active));
    const preview = previews.get(key);
    if (preview?.dataset.src) {
      prepare(preview);
      decode(preview);
      if (!preview.classList.contains('live')) display(null);
    } else {
      display(preview || null);
    }
    note.hidden = !active;
    quote.hidden = Boolean(active);
    note.setAttribute('aria-hidden', String(!active));
    quote.setAttribute('aria-hidden', String(Boolean(active)));
    if (active) {
      note.querySelector('.folio').textContent = active.querySelector('.n').textContent;
      note.querySelector('.synopsis').textContent = active.dataset.description;
    }
    document.dispatchEvent(new CustomEvent('home-preview', {detail: {timeStamp: event.timeStamp}}));
  }

  // A mouse entering the index, or approaching from at most one row away,
  // can start work early. Keyboard, touch and pen never trigger speculation.
  let previousPoint;
  function anticipate(event) {
    if (!split.matches || event.pointerType !== 'mouse' || event.buttons) return;
    const {clientX: x, clientY: y} = event;
    const before = previousPoint;
    previousPoint = {x, y};
    // A direct jump gives the selected image a head start. A subsequent
    // movement can prepare its neighbor once the current picture is ready.
    const selected = previews.get(root.dataset.item);
    if (strategy === 'b' && selected?.dataset.src && !selected.classList.contains('live')) return;
    const box = index.getBoundingClientRect();
    const distance = (x, y) => Math.hypot(Math.max(0, box.left - x, x - box.right),
                                         Math.max(0, box.top - y, y - box.bottom));
    const gap = distance(x, y);
    if (gap && (!before || gap > links[0].getBoundingClientRect().height ||
                gap >= distance(before.x, before.y))) return;
    let targets = images;
    if (strategy === 'b') {
      const direction = before && y > before.y ? 1 : -1;
      const ranked = images.map(link => {
        const row = link.getBoundingClientRect();
        return {link, offset: row.top + row.height / 2 - y};
      });
      ranked.sort((a, b) => Math.abs(a.offset) - Math.abs(b.offset) || direction * (b.offset - a.offset));
      targets = ranked.slice(0, 2).map(row => row.link);
    }
    targets.forEach(link => prepare(previews.get(link.dataset.k)));
    if (images.every(link => previews.get(link.dataset.k).hasAttribute('src'))) {
      window.removeEventListener('pointermove', anticipate);
    }
  }
  if (strategy !== 'a') window.addEventListener('pointermove', anticipate, {passive: true});

  function enableRoutes() {
    if (!split.matches || routeRequested) return;
    routeRequested = true;
    const script = document.createElement('script');
    script.src = 'home-accounts/route.js';
    document.head.append(script);
  }
  function showPointerTarget(event, target) {
    if (!split.matches || event.pointerType === 'touch') return;
    const link = target?.closest?.('a[data-k]');
    show(link && index.contains(link) ? link : null, event);
  }
  const clear = event => show(null, event);
  index.addEventListener('pointerover', event => showPointerTarget(event,event.target));
  index.addEventListener('pointerout', event => showPointerTarget(event,event.relatedTarget));
  index.addEventListener('pointercancel', clear);
  index.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') clear(event); });
  index.addEventListener('focusin', event => {
    if (split.matches && event.target.matches(':focus-visible')) show(event.target.closest('a[data-k]'), event);
  });
  index.addEventListener('focusout', event => {
    if (!index.contains(event.relatedTarget)) clear(event);
  });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') clear(event);
  });
  window.addEventListener('blur', clear);
  window.addEventListener('pagehide', clear);
  split.addEventListener('change', event => { previousPoint = null; clear(event); enableRoutes(); });
  enableRoutes();
})();
