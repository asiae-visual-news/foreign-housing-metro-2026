(() => {
  const page = document.querySelector('.page');
  if (window.parent === window || !page) return;

  const messageType = 'foreign-housing-metro:height';
  function sendHeight() {
    window.parent.postMessage({
      type: messageType,
      height: Math.ceil(page.getBoundingClientRect().height),
    }, '*');
  }

  window.addEventListener('message', event => {
    if (event.source === window.parent && event.data === 'foreign-housing-metro:measure') {
      sendHeight();
    }
  });
  window.addEventListener('load', sendHeight, { once: true });
  if ('ResizeObserver' in window) new ResizeObserver(sendHeight).observe(page);
  sendHeight();
})();
