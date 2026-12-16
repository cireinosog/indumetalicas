/* Indumetálicas v2 — scroll como video.
   Dependencias por CDN: GSAP + ScrollTrigger, Lenis. Si no cargan, la página funciona sin animación. */
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Menú móvil ---------- */
  const toggle = $('#navToggle');
  const menu = $('#menu');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('is-open')); }
    else { menu.classList.remove('is-open'); setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 700); }
    document.body.style.overflow = open ? 'hidden' : '';
    if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

  /* ---------- Índice del catálogo ---------- */
  const cards = $$('.card');
  const idx = $('#cardIndex');
  if (idx) cards.forEach((c, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<span>${String(i + 1).padStart(2, '0')}</span><span>${$('.card__name', c).textContent}</span>`;
    b.dataset.i = i;
    li.appendChild(b); idx.appendChild(li);
  });
  if ($('#cardTotal')) $('#cardTotal').textContent = String(cards.length).padStart(2, '0');

  /* ---------- Aviso del formulario (?enviado=1 / ?error=1) ---------- */
  const q = new URLSearchParams(location.search);
  if (q.has('enviado') || q.has('error')) {
    const note = $('.form__notice');
    if (note) {
      note.hidden = false;
      note.textContent = q.has('enviado') ? 'Gracias. Recibimos tu solicitud y te contactaremos pronto.' : 'No pudimos enviar el formulario. Escríbenos por WhatsApp o inténtalo de nuevo.';
      if (q.has('error')) note.classList.add('is-error');
    }
  }

  /* ---------- Galería de la ficha de producto ---------- */
  const pdMain = $('#pdMain');
  $$('.pd__thumb').forEach(t => t.addEventListener('click', () => {
    if (t.classList.contains('is-active')) return;
    $$('.pd__thumb').forEach(o => o.classList.toggle('is-active', o === t));
    const swap = () => { pdMain.src = t.dataset.src; pdMain.width = +t.dataset.w; pdMain.height = +t.dataset.h; };
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.timeline()
        .to(pdMain, { opacity: 0, y: -14, scale: .97, duration: .22, ease: 'power2.in', onComplete: swap })
        .fromTo(pdMain, { y: 18, scale: .97 }, { opacity: 1, y: 0, scale: 1, duration: .55, ease: 'expo.out' });
    } else swap();
  }));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasLibs = window.gsap && window.ScrollTrigger;
  if (reduce || !hasLibs) {
    // Sin animación: anclas nativas, nada más.
    $$('.catalog__index button').forEach(b => b.addEventListener('click', () => cards[b.dataset.i].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' })));
    return;
  }

  root.classList.add('anim');
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  const isTouch = matchMedia('(pointer: coarse)').matches;

  /* ---------- Desplazamiento suave ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false, wheelMultiplier: 0.95 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else (typeof target === 'number' ? window.scrollTo({ top: target, behavior: 'smooth' }) : $(target)?.scrollIntoView({ behavior: 'smooth' }));
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2 || !$(id)) return;
    e.preventDefault();
    if (!menu.hidden) setMenu(false);
    scrollTo(id === '#inicio' || id === '#top' ? 0 : id);
  }));
  // En móvil la barra de direcciones cambia el alto: no recalcular por eso.
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------- Utilidades de división de texto (por palabra: nunca se corta una palabra) ---------- */
  const splitWords = (el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(w => `<span class="w" aria-hidden="true"><span class="wi">${w}</span></span>`).join(' ');
    return $$('.wi', el);
  };
  const splitChars = (el) => {
    const text = el.textContent.trim();
    el.innerHTML = `<span class="word-nb" aria-hidden="true">${[...text].map(c => `<span class="ch">${c}</span>`).join('')}</span>`;
    return $$('.ch', el);
  };

  if ($('.hero__title')) {
  /* ================= 1. PORTADA ================= */
  const heroChars = splitChars($('.hero__title'));
  const heroMedia = $('.hero__media');
  const heroImg = $('img', heroMedia);
  const caption = $('.hero__caption');

  // Estado inicial: foto pequeña al centro, título encima.
  // El recorte se anima con variables CSS (más fiable que interpolar inset()).
  const initialClip = () => {
    const w = innerWidth, h = innerHeight;
    const bw = Math.min(w * (w < 700 ? 0.62 : 0.26), 520);
    const bh = Math.min(bw * (w < 700 ? 1.25 : 0.78), h * 0.5);
    const x = (w - bw) / 2, y = (h - bh) / 2 + h * 0.02;
    return { '--ct': y / h * 100, '--cr': x / w * 100, '--cb': (h - y - bh) / h * 100, '--cl': x / w * 100 };
  };
  const clipKeys = ['--ct', '--cr', '--cb', '--cl'];

  const heroTl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: () => '+=' + innerHeight * 1.9,
      pin: '.hero__stage',
      scrub: 0.6,
      invalidateOnRefresh: true,
      anticipatePin: 1,
    },
  });

  clipKeys.forEach(k => gsap.set(heroMedia, { [k]: () => initialClip()[k] }));
  gsap.set(heroImg, { scale: 1.35 });
  gsap.set('.hero__shade', { opacity: 0 });
  gsap.set(caption, { autoAlpha: 0, y: 30 });

  const mid = (heroChars.length - 1) / 2;
  // Cada letra sale en su propia dirección: las de los extremos más lejos.
  heroChars.forEach((ch, i) => {
    const d = i - mid;
    const seed = Math.sin(i * 12.9898) * 43758.5453; const r = seed - Math.floor(seed);
    heroTl.to(ch, {
      x: () => ch.offsetWidth * (d * 0.55 + (r - .5) * 0.4),
      y: () => ch.offsetHeight * (i % 2 ? -1 : 1) * (1.2 + r * 2.6),
      rotation: (r - .5) * 70,
      rotationX: (r - .5) * 90,
      opacity: 0,
      ease: 'power2.in',
      duration: 0.55 + r * 0.25,
    }, 0.04 + Math.abs(d) * 0.012);
  });
  heroTl
    .fromTo(heroMedia, { '--ct': () => initialClip()['--ct'], '--cr': () => initialClip()['--cr'], '--cb': () => initialClip()['--cb'], '--cl': () => initialClip()['--cl'] }, { '--ct': 0, '--cr': 0, '--cb': 0, '--cl': 0, duration: 1, ease: 'power2.inOut' }, 0)
    .to(heroImg, { scale: 1, duration: 1.2, ease: 'power1.out' }, 0)
    .to('.hero__meta', { color: '#ebe8e1', borderColor: 'rgba(235,232,225,.16)', duration: .3 }, 0.55)
    .to('.hero__shade', { opacity: 1, duration: .5 }, 0.6)
    .to(caption, { autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out' }, 0.95)
    .to({}, { duration: .35 }); // pausa con la foto llena antes de soltar

  // Entrada al cargar
  gsap.from('.hero__title', { opacity: 0, duration: 0.6, delay: 0.1 });
  gsap.from(heroChars, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.035, delay: 0.1 });
  gsap.from(heroMedia, { opacity: 0, duration: 1.2, ease: 'power2.out', delay: 0.35 });
  gsap.from('.hero__meta--top', { opacity: 0, y: -10, duration: .8, delay: .6 });

  }

  if (cards.length) {
  /* ================= 2. CATÁLOGO: tarjetas apiladas en 3D ================= */
  const n = cards.length;
  const now = $('#cardNow');
  const items = $$('#cardIndex li');
  cards.forEach(c => { const s = document.createElement('div'); s.className = 'card__shade'; c.appendChild(s); });

  mm.add({ desk: '(min-width: 961px)', mob: '(max-width: 960px)' }, (ctx) => {
    const { mob } = ctx.conditions;
    const gap = mob ? 12 : 18;          // separación vertical entre tarjetas apiladas
    const shrink = mob ? 0.045 : 0.05;  // reducción por nivel

    cards.forEach((c, i) => {
      gsap.set(c, {
        zIndex: n - i,
        y: Math.min(i, 4) * gap,
        scale: 1 - Math.min(i, 4) * shrink,
        rotation: i === 0 ? 0 : (i % 2 ? -1.2 : 1.2),
        transformOrigin: '50% 100%',
      });
      gsap.set($('.card__shade', c), { opacity: Math.min(i, 4) * 0.12 });
      gsap.set($('.card__plate img', c), { yPercent: i === 0 ? 0 : -8 });
    });

    let active = 0;
    const setActive = (k) => {
      if (k === active) return; active = k;
      now.textContent = String(k + 1).padStart(2, '0');
      items.forEach((li, j) => li.classList.toggle('is-active', j === k));
    };
    items[0]?.classList.add('is-active');

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.catalog',
        start: 'top top',
        end: () => '+=' + innerHeight * (n - 1) * (mob ? 0.6 : 0.75),
        pin: '.catalog__stage',
        scrub: 0.7,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: (self) => setActive(Math.max(0, Math.min(n - 1, Math.round(self.progress * tl.duration() - 0.35)))),
      },
    });

    for (let i = 0; i < n - 1; i++) {
      const c = cards[i];
      const dir = i % 2 ? -1 : 1;
      const img = $('.card__plate img', c);
      // 1) se inclina hacia atrás en 3D, 2) sale volando hacia arriba y al lado
      tl.to(c, { rotationX: 22, rotationY: dir * -14, y: -24, duration: 0.3, ease: 'power1.inOut' }, i)
        .to(c, { yPercent: -135, xPercent: dir * (mob ? 18 : 32), rotation: dir * -9, rotationY: dir * -34, duration: 0.7, ease: 'power2.in' }, i + 0.3)
        .to(c, { opacity: 0, duration: 0.25, ease: 'power1.in' }, i + 0.75)
        // la foto va más lenta que la tarjeta: se queda atrás → profundidad
        .to(img, { yPercent: 26, duration: 1, ease: 'none' }, i);

      // las de abajo suben un nivel
      const rest = cards.slice(i + 1);
      tl.to(rest, {
        y: (k) => Math.min(k, 4) * gap,
        scale: (k) => 1 - Math.min(k, 4) * shrink,
        rotation: (k) => (k === 0 ? 0 : ((i + 1 + k) % 2 ? -1.2 : 1.2)),
        duration: 0.8, ease: 'power2.out',
      }, i + 0.25)
        .to(rest.map(r => $('.card__shade', r)), { opacity: (k) => Math.min(k, 4) * 0.12, duration: 0.8 }, i + 0.25)
        .to($('.card__plate img', cards[i + 1]), { yPercent: 0, duration: 0.9, ease: 'power1.out' }, i + 0.2);
    }
    tl.to({}, { duration: 0.4 });

    // El índice lateral lleva a cada tarjeta
    const st = tl.scrollTrigger;
    const onIdx = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const k = +b.dataset.i;
      // la tarjeta k queda al frente cuando termina de salir la k-1 (tiempo k)
      scrollTo(st.start + (st.end - st.start) * (k / tl.duration()) + 2);
    };
    idx.addEventListener('click', onIdx);

    // Entrada de la columna lateral
    gsap.from('.catalog__side > *', {
      y: 40, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08,
      scrollTrigger: { trigger: '.catalog', start: 'top 70%' },
    });
    gsap.from('#stack', {
      yPercent: 18, opacity: 0, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: '.catalog', start: 'top 60%' },
    });

    return () => idx.removeEventListener('click', onIdx);
  });

  }

  /* ================= 3. Entradas de sección ================= */
  $$('[data-split-words]').forEach(el => {
    if (el.closest('.catalog')) { splitWords(el); return; }
    const words = splitWords(el);
    gsap.from(words, {
      yPercent: 110, rotation: 4, duration: 1.1, ease: 'expo.out', stagger: 0.06,
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });
  // Columna lateral del catálogo: palabras ya divididas, animadas arriba
  $$('[data-reveal]').forEach(el => {
    gsap.from(el, {
      y: 36, opacity: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });
  $$('[data-reveal-img]').forEach(el => {
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut',
      scrollTrigger: { trigger: el, start: 'top 80%' },
    });
  });

  // Manifiesto: las palabras se encienden mientras bajas
  $$('[data-scrub-words]').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(w => `<span class="sw" aria-hidden="true">${w}</span>`).join(' ');
    gsap.fromTo($$('.sw', el), { opacity: 0.14 }, {
      opacity: 1, stagger: 0.05, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
    });
  });


  /* ================= 4. Parallax: fotos más lentas que el texto ================= */
  $$('[data-speed]').forEach(img => {
    const s = parseFloat(img.dataset.speed) || 0.15;
    gsap.fromTo(img, { yPercent: -s * 100 / 2 }, {
      yPercent: s * 100 / 2, ease: 'none',
      scrollTrigger: { trigger: img.closest('section, figure, .frame') || img, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });


  /* ================= Páginas internas ================= */
  // Título que se arma letra por letra (palabras completas, nunca cortadas)
  const splitTitle = (el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(w => `<span class="ch-word" aria-hidden="true">${[...w].map(c => `<span class="ch">${c}</span>`).join('')}</span>`).join(' ');
    return $$('.ch', el);
  };
  $$('[data-split-title]').forEach(el => {
    const chars = splitTitle(el);
    gsap.from(chars, { yPercent: 120, opacity: 0, rotation: () => gsap.utils.random(-12, 12), duration: 1.1, ease: 'expo.out', stagger: 0.022, delay: 0.15 });
    // Al bajar, las letras se separan con velocidades distintas
    const head = el.closest('.phead');
    if (head) {
      // solo x/y: la entrada usa yPercent/rotation/opacity, así no se pisan
      gsap.to(chars, {
        y: (i) => -(20 + ((i * 37) % 11) * 9),
        x: (i) => ((i * 53) % 7 - 3) * 4,
        ease: 'none',
        scrollTrigger: { trigger: head, start: 'top top', end: 'bottom 40%', scrub: 0.6 },
      });
      gsap.to(el, { opacity: 0.2, ease: 'none', scrollTrigger: { trigger: head, start: 'top top', end: 'bottom 40%', scrub: true } });
    }
  });
  gsap.from('.phead .crumbs, .phead .label, .phead__lead, .pd__info .crumbs, .pd__info .label', { y: 20, opacity: 0, duration: .9, ease: 'power3.out', stagger: .08, delay: .25 });

  // Foto de cabecera que crece hasta el borde
  $$('[data-grow]').forEach(fig => {
    gsap.fromTo(fig, { '--gi': innerWidth > 960 ? '6%' : '0%' }, {
      '--gi': '0%', ease: 'none',
      scrollTrigger: { trigger: fig, start: 'top 85%', end: 'top 15%', scrub: 0.5 },
    });
    gsap.from($('img', fig), { scale: 1.25, duration: 1.8, ease: 'expo.out', delay: .2 });
  });

  // Tarjetas de producto: entran inclinadas en 3D, una tras otra
  ScrollTrigger.batch('.pcard', {
    start: 'top 92%',
    once: true,
    onEnter: (els) => gsap.fromTo(els, { y: 80, rotationX: -28, rotationY: (i) => (i % 2 ? 8 : -8), opacity: 0, transformOrigin: '50% 100%' },
      { y: 0, rotationX: 0, rotationY: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.09, overwrite: true }),
  });
  // y siguen el cursor con una leve inclinación
  if (!isTouch) $$('[data-tilt]').forEach(card => {
    const rx = gsap.quickTo(card, 'rotationX', { duration: .6, ease: 'power3' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: .6, ease: 'power3' });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - .5) * 10);
      rx(-((e.clientY - r.top) / r.height - .5) * 8);
    });
    card.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });

  // Galerías: cada foto con un parallax suave dentro de su marco
  $$('.gal__frame img').forEach(img => {
    gsap.fromTo(img, { yPercent: -4, scale: 1.1 }, {
      yPercent: 4, ease: 'none',
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Ficha: la foto principal se mueve más lento que el texto
  if (pdMain && innerWidth > 960) {
    gsap.to('.pd__main', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.pd', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ================= 5. WhatsApp magnético ================= */
  const wa = $('#wa');
  if (!isTouch && wa) {
    const inner = $('.wa__inner', wa);
    const xTo = gsap.quickTo(wa, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(wa, 'y', { duration: 0.6, ease: 'power3' });
    const ixTo = gsap.quickTo(inner, 'x', { duration: 0.4, ease: 'power3' });
    const iyTo = gsap.quickTo(inner, 'y', { duration: 0.4, ease: 'power3' });
    const R = 140; // radio de atracción en px
    let raf = 0, mx = 0, my = 0;
    const tick = () => {
      raf = 0;
      const r = inner.getBoundingClientRect();
      const cx = r.left + r.width / 2 - gsap.getProperty(inner, 'x') - gsap.getProperty(wa, 'x');
      const cy = r.top + r.height / 2 - gsap.getProperty(inner, 'y') - gsap.getProperty(wa, 'y');
      const dx = mx - cx, dy = my - cy;
      const d = Math.hypot(dx, dy);
      if (d < R) {
        const f = 1 - d / R;
        xTo(dx * 0.35 * (0.4 + f)); yTo(dy * 0.35 * (0.4 + f));
        ixTo(dx * 0.12 * f); iyTo(dy * 0.12 * f);
      } else { xTo(0); yTo(0); ixTo(0); iyTo(0); }
    };
    addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
    wa.addEventListener('pointerleave', () => { xTo(0); yTo(0); ixTo(0); iyTo(0); });
  }
  gsap.from('#wa', { scale: 0, opacity: 0, duration: 0.8, ease: 'back.out(2)', delay: 1 });

  /* ---------- Fuentes y fotos cargadas → recalcular ---------- */
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
