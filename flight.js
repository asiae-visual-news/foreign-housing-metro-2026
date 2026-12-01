(() => {
  const map = document.querySelector('.pacific-map');
  const replay = document.querySelector('.flight-replay');
  if (!map || !replay) return;

  const flights = Array.from(map.querySelectorAll('[data-route]'), plane => {
    const path = document.getElementById(plane.dataset.route);
    return {
      plane,
      path,
      length: path.getTotalLength(),
      duration: Number(plane.dataset.duration),
      delay: Number(plane.dataset.delay),
    };
  });

  function placeFlight({ plane, path, length }, progress) {
    const distance = progress * length;
    const point = path.getPointAtLength(distance);
    const before = path.getPointAtLength(Math.max(0, distance - 1));
    const after = path.getPointAtLength(Math.min(length, distance + 1));
    const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
    plane.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle})`);
    plane.setAttribute('opacity', String(Math.min(1, (1 - progress) / .08)));
  }

  let frame = 0;
  let observer;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function play() {
    observer?.disconnect();
    cancelAnimationFrame(frame);
    let elapsed = 0;
    let previous;
    flights.forEach(flight => placeFlight(flight, 0));

    function tick(now) {
      if (previous !== undefined) elapsed += Math.min(now - previous, 48);
      previous = now;
      let unfinished = false;
      for (const flight of flights) {
        const progress = Math.max(0, Math.min(1, (elapsed - flight.delay) / flight.duration));
        placeFlight(flight, progress);
        if (progress < 1) unfinished = true;
      }
      frame = unfinished ? requestAnimationFrame(tick) : 0;
    }

    frame = requestAnimationFrame(tick);
  }

  flights.forEach(flight => placeFlight(flight, 0));
  replay.hidden = false;
  replay.addEventListener('click', () => {
    const bounds = map.getBoundingClientRect();
    if (bounds.top < 48 || bounds.bottom > window.innerHeight) {
      map.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    play();
  });

  if (reducedMotion.matches) return;
  if (!('IntersectionObserver' in window)) {
    play();
    return;
  }
  observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.intersectionRatio >= .35)) play();
  }, { threshold: .35 });
  observer.observe(map);
})();
