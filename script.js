(function () {
  const track = document.getElementById('track');
  const dotsEl = document.getElementById('dots');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const carousel = document.getElementById('carousel');

  if (!track || !dotsEl || !prevBtn || !nextBtn || !carousel) return;

  const slideCount = track.children.length;
  let index = 0;
  let autoTimer = null;
  const AUTO_MS = 4000;

  // Build one dot per slide automatically
  for (let i = 0; i < slideCount; i++) {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
    dot.addEventListener('click', () => goTo(i));
    dotsEl.appendChild(dot);
  }

  function update() {
    track.style.transform = `translateX(-${index * 100}%)`;
    [...dotsEl.children].forEach((d, i) => d.classList.toggle('active', i === index));
  }

  function goTo(i) {
    index = (i + slideCount) % slideCount;
    update();
    restartAuto();
  }

  function next() { goTo(index + 1); }
  function prev() { goTo(index - 1); }

  function startAuto() { autoTimer = setInterval(next, AUTO_MS); }
  function restartAuto() { clearInterval(autoTimer); startAuto(); }

  nextBtn.addEventListener('click', next);
  prevBtn.addEventListener('click', prev);

  carousel.addEventListener('mouseenter', () => clearInterval(autoTimer));
  carousel.addEventListener('mouseleave', startAuto);

  let touchStartX = 0;
  carousel.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; });
  carousel.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 40) { diff < 0 ? next() : prev(); }
  });

  update();
  startAuto();
})();

/* =====================================================================
   LOGIN DROPDOWN
   ===================================================================== */
(function () {
  const trigger = document.getElementById('loginTrigger');
  const menu = document.getElementById('loginMenu');
  if (!trigger || !menu) return;

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.classList.toggle('open');
  });

  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) && e.target !== trigger) {
      menu.classList.remove('open');
    }
  });
})();

/* =====================================================================
   CART / WISHLIST DRAWERS
   ===================================================================== */
(function () {
  function wireDrawer(triggerId, drawerId, overlayId, closeId, startBtnId) {
    const trigger = document.getElementById(triggerId);
    const drawer = document.getElementById(drawerId);
    const overlay = document.getElementById(overlayId);
    const closeBtn = document.getElementById(closeId);
    const startBtn = document.getElementById(startBtnId);
    if (!trigger || !drawer || !overlay) return;

    function open() {
      drawer.classList.add('open');
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      drawer.classList.remove('open');
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }

    trigger.addEventListener('click', (e) => { e.preventDefault(); open(); });
    overlay.addEventListener('click', close);
    if (closeBtn) closeBtn.addEventListener('click', close);
    if (startBtn) startBtn.addEventListener('click', close);
  }

  wireDrawer('cartTrigger', 'cartDrawer', 'cartOverlay', 'closeCart', 'startShoppingBtnCart');
  wireDrawer('wishlistTrigger', 'wishlistDrawer', 'wishlistOverlay', 'closeWishlist', 'startShoppingBtnWishlist');
})();

/* =====================================================================
   CATEGORY NAVIGATION
   Clicking any category pill, product card, mini product or campaign
   card takes you to category.html with the item's title + image so a
   matching listing page can be rendered.
   ===================================================================== */
(function () {
  function go(title, img) {
    const params = new URLSearchParams({ title: title || 'Products', img: img || '' });
    window.location.href = 'category.html?' + params.toString();
  }

  document.querySelectorAll('.cat-pill').forEach((el) => {
    el.addEventListener('click', () => {
      const title = el.querySelector('.cat-label')?.firstChild?.textContent?.trim()
        || el.querySelector('.cat-img')?.alt || 'Products';
      const img = el.querySelector('.cat-img')?.src;
      go(title, img);
    });
  });

  document.querySelectorAll('.product-card').forEach((el) => {
    el.addEventListener('click', () => {
      const title = el.querySelector('.product-title')?.textContent?.trim() || 'Products';
      const img = el.querySelector('.product-img')?.src;
      go(title, img);
    });
  });

  document.querySelectorAll('.mini-product').forEach((el) => {
    el.addEventListener('click', () => {
      const title = el.querySelector('h4')?.textContent?.trim() || 'Products';
      const img = el.querySelector('img')?.src;
      go(title, img);
    });
  });

  document.querySelectorAll('.campaign-card').forEach((el) => {
    el.addEventListener('click', () => {
      const title = el.querySelector('h3')?.textContent?.trim() || 'Products';
      const img = el.querySelector('img')?.src;
      go(title, img);
    });
  });
})();
