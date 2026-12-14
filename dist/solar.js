'use strict';

(() => {
  const main = document.querySelector('main');
  const { planet, orbitTitle, orbitTarget, orbitAction } = document.body.dataset;
  if (planet) {
    const cover = document.createElement('section');
    cover.className = 'hero world-hero';
    cover.setAttribute('aria-labelledby', 'world-title');
    const stage = document.createElement('div');
    stage.className = 'globe-stage';
    const canvas = document.createElement('canvas');
    canvas.className = 'planet-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const title = document.createElement('h1');
    title.id = 'world-title';
    title.textContent = orbitTitle;
    const action = document.createElement('a');
    action.className = 'world-action';
    action.href = '#' + orbitTarget;
    action.textContent = orbitAction;
    stage.append(canvas, title);
    cover.append(stage, action);
    main.prepend(cover);
    paintPlanet(canvas, planet);
  }

  const globe = document.querySelector('.globe-stage');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (globe) {
    const aircraftSrc = 'assets/airbus-a321neo-sapo.png';
    function aircraftImage(className) {
      const image = document.createElement('img');
      image.className = className;
      image.src = aircraftSrc;
      image.alt = '';
      image.draggable = false;
      return image;
    }

    const aircraft = aircraftImage('world-aircraft');
    globe.append(aircraft);
    globe.classList.add('has-world-aircraft');
    const tilt = (Math.random() - .5) * 1.5;
    const minorAxis = .29 + Math.random() * .22;
    const start = .48 + Math.random() * .8;
    const speed = .34 + Math.random() * .10;
    const cosTilt = Math.cos(tilt);
    const sinTilt = Math.sin(tilt);
    let angle = start;
    let frame = 0;
    let previousTime;
    let inView = false;
    let extent = globe.clientWidth;

    function paintAircraft() {
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      const radius = extent * .55;
      const across = radius * cosine;
      const vertical = radius * minorAxis * sine;
      const x = across * cosTilt - vertical * sinTilt;
      const y = across * sinTilt + vertical * cosTilt;
      const dx = -sine * cosTilt - minorAxis * cosine * sinTilt;
      const dy = -sine * sinTilt + minorAxis * cosine * cosTilt;
      const depth = (1 + sine) * .5;
      const heading = Math.atan2(dy, dx) - (dx < 0 ? Math.PI : 0);
      const size = .66 + .50 * depth;
      const side = dx < 0 ? 1 : -1;
      const foreshortening = .54 + .46 * Math.abs(dx);
      aircraft.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${heading}rad) scale(${side * size * foreshortening}, ${size})`;
      aircraft.style.opacity = String(.63 + .37 * depth);
      aircraft.style.zIndex = sine < 0 ? '0' : '2';
    }

    function animateAircraft(now) {
      frame = 0;
      if (previousTime !== undefined) angle += Math.min(now - previousTime, 50) * speed / 1000;
      previousTime = now;
      paintAircraft();
      updateFlight();
    }

    function updateFlight() {
      if (!inView || document.hidden || motion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = undefined;
        return;
      }
      if (!frame) frame = requestAnimationFrame(animateAircraft);
    }

    new ResizeObserver(() => {
      extent = globe.clientWidth;
      paintAircraft();
    }).observe(globe);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateFlight();
    }).observe(globe);
    document.addEventListener('visibilitychange', updateFlight);
    motion.addEventListener('change', updateFlight);
    paintAircraft();

    addEventListener('pagereveal', event => {
      if (!event.viewTransition || motion.matches) return;
      const flyby = aircraftImage('world-aircraft-flyby');
      document.body.append(flyby);
      event.viewTransition.finished.catch(() => {}).finally(() => flyby.remove());
    });
  }

  // Keep a planet in the outgoing frame if the visitor has scrolled beyond its cover.
  addEventListener('pageswap', event => {
    if (!event.viewTransition) return;
    const stage = document.querySelector('.globe-stage');
    if (!stage || stage.getBoundingClientRect().bottom > innerHeight * .25) return;
    stage.classList.add('world-in-transit');
    event.viewTransition.finished.catch(() => {}).finally(() => stage.classList.remove('world-in-transit'));
  });

  const destination = document.getElementById(orbitTarget || 'introduction');
  const navigation = performance.getEntriesByType('navigation')[0];
  if (!destination || location.hash || navigation?.type === 'back_forward') return;

  let timer;
  let cancelled = false;
  const events = new AbortController();
  function stopAutomaticScroll() {
    cancelled = true;
    clearTimeout(timer);
    events.abort();
  }
  for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    addEventListener(event, stopAutomaticScroll, { once: true, passive: true, signal: events.signal });
  }

  function plan(delay) {
    clearTimeout(timer);
    if (cancelled) return;
    timer = setTimeout(() => {
      if (document.hidden) return;
      if (scrollY < 32 && !location.hash) {
        destination.scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth', block: 'start' });
      }
      stopAutomaticScroll();
    }, delay);
  }

  const hold = motion.matches ? 300 : planet ? 1570 : 2460;
  plan(hold);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) plan(hold);
  }, { signal: events.signal });
  addEventListener('pagereveal', event => {
    if (!event.viewTransition) return;
    clearTimeout(timer);
    event.viewTransition.finished.catch(() => {}).then(() => plan(motion.matches ? 80 : 330));
  }, { once: true, signal: events.signal });
})();
