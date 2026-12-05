(() => {
  const root = document.documentElement;
  const index = document.querySelector('.index');
  const photo = document.querySelector('.photo');
  const quote = photo.querySelector('.quotation');
  const note = photo.querySelector('.item-note');
  const links = [...index.querySelectorAll('a[data-k]')];
  const previews = [...photo.querySelectorAll('.pv[data-k]')];
  const split = matchMedia('(min-width:1200px) and (min-height:600px)');
  let routeRequested = false;
  root.dataset.item = '';

  function show(active) {
    const key = active ? active.dataset.k : '';
    if (root.dataset.item === key) return;
    root.dataset.item = key;
    links.forEach(link => link.toggleAttribute('data-on', link === active));
    previews.forEach(preview => {
      const selected = preview.dataset.k === key;
      if (selected && preview.dataset.src && !preview.hasAttribute('src')) {
        if (preview.dataset.srcset) preview.srcset = preview.dataset.srcset;
        preview.src = preview.dataset.src;
      }
      preview.classList.toggle('live', selected);
    });
    note.hidden = !active;
    quote.hidden = Boolean(active);
    note.setAttribute('aria-hidden', String(!active));
    quote.setAttribute('aria-hidden', String(Boolean(active)));
    if (active) {
      note.querySelector('.folio').textContent = active.querySelector('.n').textContent;
      note.querySelector('.synopsis').textContent = active.dataset.description;
    }
    document.dispatchEvent(new CustomEvent('home-preview', {
      detail: {key, position: active ? links.indexOf(active) + 1 : 0}
    }));
  }

  function enableRoutes() {
    if (!split.matches || routeRequested) return;
    routeRequested = true;
    const script = document.createElement('script');
    script.src = 'home-transmission/route.js';
    document.head.append(script);
  }
  function showPointerTarget(event, target) {
    if (!split.matches || event.pointerType === 'touch') return;
    const link = target?.closest?.('a[data-k]');
    show(link && index.contains(link) ? link : null);
  }
  const clear = () => show(null);
  index.addEventListener('pointerover', event => showPointerTarget(event,event.target));
  index.addEventListener('pointerout', event => showPointerTarget(event,event.relatedTarget));
  index.addEventListener('pointercancel', clear);
  index.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') clear(); });
  index.addEventListener('focusin', event => {
    if (split.matches && event.target.matches(':focus-visible')) show(event.target.closest('a[data-k]'));
  });
  index.addEventListener('focusout', event => {
    if (!index.contains(event.relatedTarget)) clear();
  });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') clear();
  });
  window.addEventListener('blur', clear);
  window.addEventListener('pagehide', clear);
  split.addEventListener('change', () => { clear(); enableRoutes(); });
  enableRoutes();
})();
