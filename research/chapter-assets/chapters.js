(() => {
  'use strict';
  const shell = document.querySelector('.shell');
  function scaleType() {
    const maximum = document.documentElement.hasAttribute('data-research-legibility') ? 1.5 : 1.125;
    shell.style.zoom = String(Math.min(maximum, Math.max(1, innerWidth / 1600)));
  }
  scaleType();
  addEventListener('resize', scaleType);
  const host = document.getElementById('nothing-to-declare');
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
      window.CH3 ? null : script('../../accounts/data/c.js'),
      window.NothingToDeclare ? null : script('../chapter-assets/nothing-to-declare.js')
    ]).then(() => {
      window.__nothingToDeclare = NothingToDeclare.mount(host, window.CH3);
      host.insertAdjacentHTML('afterend', NothingToDeclare.numbers(window.CH3));
      host.querySelector('figure[data-fig]').dataset.ready = '1';
      host.dataset.ready = '1';
    }).catch(() => {
      loading = null;
      host.replaceChildren();
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'btn';
      retry.textContent = 'Reload Nothing to Declare';
      retry.addEventListener('click', open, {once:true});
      host.append(retry);
    });
    return loading;
  }
  // The figure audit requests every chart, including the separately loaded exhibit.
  host.mountFigure = open;
  if (location.hash === '#nothing-to-declare' || !('IntersectionObserver' in window)) {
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
