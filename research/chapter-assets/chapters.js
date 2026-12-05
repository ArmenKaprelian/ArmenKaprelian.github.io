(() => {
  'use strict';
  const shell = document.querySelector('.shell');
  function scaleType() {
    const maximum = document.documentElement.hasAttribute('data-research-legibility') ? 1.5 : 1.125;
    shell.style.zoom = String(Math.min(maximum, Math.max(1, innerWidth / 1600)));
  }
  scaleType();
  addEventListener('resize', scaleType);
  const host = document.getElementById('truba');
  if (!host) return;
  const chapter = new URL('.', location.href);
  const script = path => new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    tag.src = new URL(path, chapter).href;
    tag.onload = resolve;
    tag.onerror = () => { tag.remove(); reject(new Error('Unable to load ' + path)); };
    document.head.append(tag);
  });
  let loading;
  async function open() {
    if (loading) return loading;
    loading = Promise.all([
      window.CH3 ? null : script('../../transmission/data/c.js'),
      window.Truba ? null : script('../chapter-assets/truba.js')
    ]).then(() => {
      window.__truba = Truba.mount(host, window.CH3);
      host.insertAdjacentHTML('afterend', Truba.numbers(window.CH3));
      host.dataset.ready = '1';
    }).catch(() => {
      loading = null;
      host.replaceChildren();
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'btn';
      retry.textContent = 'Reload Truba?';
      retry.addEventListener('click', open, {once:true});
      host.append(retry);
    });
    return loading;
  }
  if (location.hash === '#truba' || !('IntersectionObserver' in window)) {
    open();
  } else {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        open();
      }
    }, {rootMargin: '320px'});
    observer.observe(host);
  }
})();
