(function () {
  const params = new URLSearchParams(window.location.search);
  const rawTitle = params.get('title') || 'Products';
  const img = params.get('img') || '';
  const key = rawTitle.toLowerCase();

  document.title = rawTitle + ' — EW Shopping';
  document.getElementById('crumbTitle').textContent = rawTitle;
  document.getElementById('heroTitle').textContent = rawTitle;

  /* ---------------------------------------------------------------
     Hand-authored catalogues for the categories we have real
     reference data for (saree / t-shirt / wall art). Everything else
     falls back to a generic-but-plausible catalogue generator below.
  --------------------------------------------------------------- */
  const CATALOGUES = [
    {
      match: /saree/,
      brandLabel: 'Brand',
      brands: ['GenericBrand', 'Parshvanath industries', 'Simonart and printingg', "Mitra's online"],
      secondLabel: 'Blouse Style',
      second: ['Running Blouse', 'Running Blouse Piece', 'Sleeveless Blouse', 'Regular Blouse'],
      priceMax: 10200,
      items: [
        ['Bottle Green Cotton Saree With Zari Border', 1548.5, 1630],
        ['Cream Cotton Saree With Pink Print', 1548, 1630],
        ['Traditional Ilkal Handloom Cotton Saree', 5206, 5480],
        ['Maroon Sambalpuri Cotton Saree', 1710, 1800],
        ['Lavender Purple Sambalpuri Saree', 1710, 1800],
        ['Ivory Handloom Cotton Saree With Blue Border', 1548, 1630],
        ['Beige Cotton Saree With Grey Border', 1548, 1630],
        ['Cream Cotton Saree With Silver Zari', 1548, 1630],
        ['Off-White Cotton Saree With Woven Border', 1548, 1630],
        ['Ecru Cotton Saree With Contrast Pallu', 1548, 1630],
      ],
    },
    {
      match: /t-?shirt/,
      brandLabel: 'Brand',
      brands: ['Akriti beti', 'Hellknit', 'K M', 'Blood Moon'],
      secondLabel: 'Category Tag',
      second: ['New branded t-shirts', 'Full Sleeve T Shirts', 'T shirts', 'Polo T Shirts'],
      priceMax: 1429,
      items: [
        ['Blood Moon Bantai Graphic Printed T-Shirt', 299, 999],
        ['Blood Moon Mustard Yellow Graphic Tee', 299, 999],
        ['Unisex Graphic Printed T Shirt Mecha Edition', 599, 999],
        ['White Cotton Round-Necked, Half Sleeve Tee', 599, 999],
        ['Unisex Graphic Printed T Shirt Warrior Edition', 599, 999],
        ['Stay Humble Hustle Hard Graphic Tee - Black', 599, 999],
        ['Stay Humble Hustle Hard Graphic Tee - White', 599, 999],
        ['Unisex Mecha Print Round Neck Tee - White', 599, 999],
        ['Stay Humble Hustle Hard Graphic Tee - Black Classic', 599, 999],
        ['Unisex Graphic Printed T Shirt Mecha Edition - White', 599, 999],
      ],
    },
    {
      match: /wall\s*art/,
      brandLabel: 'Brand',
      brands: ['Abhi Creations', 'tera mera gift', 'Chl Enterprises Moradabad', 'Anukrati Graphics'],
      secondLabel: 'Art Type',
      second: ['Motivational Quote Wall Art', 'Decorative Wall Art', 'Canvas Paintings', 'Metal Wall Art'],
      priceMax: 1429,
      items: [
        ['Modern Cute Floating Wall Shelf Set', 128, 384],
        ['Hausla Hindi Motivational Quote Framed Art', 149, 999],
        ['Vani Aur Vichar Hindi Motivational Framed Art', 149, 999],
        ['Golden Temple Framed Wall Art', 149, 999],
        ['Happy Birthday Framed Wall Art', 149, 999],
        ['Niyat Hi Niyati Tay Karti Hai — Framed Quote Art', 149, 999],
        ['Parhez Bhagwan Se Bhi Zyada — Framed Quote Art', 149, 999],
        ['Golden Temple Diya Framed Wall Art', 149, 999],
        ['Maa Durga Framed Wall Art', 149, 999],
        ['Devotional Tiger Goddess Framed Wall Art', 149, 999],
      ],
    },
  ];

  const GENERIC_ADJECTIVES = ['Premium', 'Classic', 'Everyday', 'Trendy', 'Elegant', 'Modern', 'Deluxe', 'Festive Edition', 'Best Seller', 'Limited Edition'];
  const GENERIC_BRANDS = ['EW Essentials', 'Urban Craft', 'Prime Living', 'DailyMart Basics', 'TrendLine', 'House Of Style'];
  const GENERIC_SECOND = ['New Arrivals', 'Best Sellers', 'Top Rated', 'Budget Picks'];

  function hashSeed(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return h;
  }

  function buildGenericCatalogue(title) {
    const seed = hashSeed(title);
    const discounts = [5, 20, 30, 40, 50, 60, 70, 85];
    const items = [];
    for (let i = 0; i < 10; i++) {
      const adj = GENERIC_ADJECTIVES[(seed + i) % GENERIC_ADJECTIVES.length];
      const name = `${adj} ${title}`;
      const disc = discounts[(seed + i * 3) % discounts.length];
      const base = 99 + ((seed >> (i % 6)) % 1800);
      const price = Math.round(base * (1 - disc / 100));
      const mrp = base;
      items.push([name, price, mrp]);
    }
    return {
      brandLabel: 'Brand',
      brands: GENERIC_BRANDS,
      secondLabel: 'Category',
      second: GENERIC_SECOND,
      priceMax: Math.max(...items.map(i => i[2])) + 200,
      items,
    };
  }

  let config = CATALOGUES.find(c => c.match.test(key));
  if (!config) config = buildGenericCatalogue(rawTitle);

  // Attach brand + tag to each product deterministically for filtering.
  const products = config.items.map(([name, price, mrp], i) => ({
    name,
    price,
    mrp,
    discount: Math.round((1 - price / mrp) * 100),
    brand: config.brands[i % config.brands.length],
    tag: config.second[i % config.second.length],
    img: img,
  }));

  /* ---------------------------------------------------------------
     Render: filters
  --------------------------------------------------------------- */
  document.getElementById('brandLabel').textContent = config.brandLabel.toUpperCase();
  document.getElementById('secondLabel').textContent = config.secondLabel.toUpperCase();

  const brandList = document.getElementById('brandList');
  const secondList = document.getElementById('secondList');
  const activeBrands = new Set();
  const activeTags = new Set();

  config.brands.forEach((b) => {
    const row = document.createElement('label');
    row.className = 'check-row';
    row.innerHTML = `<input type="checkbox" data-brand="${b}"> ${b}`;
    brandList.appendChild(row);
  });
  config.second.forEach((t) => {
    const row = document.createElement('label');
    row.className = 'check-row';
    row.innerHTML = `<input type="checkbox" data-tag="${t}"> ${t}`;
    secondList.appendChild(row);
  });

  brandList.addEventListener('change', (e) => {
    const val = e.target.getAttribute('data-brand');
    if (!val) return;
    e.target.checked ? activeBrands.add(val) : activeBrands.delete(val);
    render();
  });
  secondList.addEventListener('change', (e) => {
    const val = e.target.getAttribute('data-tag');
    if (!val) return;
    e.target.checked ? activeTags.add(val) : activeTags.delete(val);
    render();
  });

  const priceRange = document.getElementById('priceRange');
  const priceMinEl = document.getElementById('priceMin');
  const priceMaxEl = document.getElementById('priceMax');
  const lowestPrice = Math.min(...products.map(p => p.price));
  priceRange.min = lowestPrice;
  priceRange.max = config.priceMax;
  priceRange.value = config.priceMax;
  priceMinEl.textContent = '₹' + lowestPrice;
  priceMaxEl.textContent = '₹' + config.priceMax;
  priceRange.addEventListener('input', () => {
    priceMaxEl.textContent = '₹' + priceRange.value;
    render();
  });

  /* ---------------------------------------------------------------
     Render: sort pills
  --------------------------------------------------------------- */
  let sortMode = 'relevance';
  document.querySelectorAll('.sort-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sort-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      sortMode = btn.getAttribute('data-sort');
      render();
    });
  });

  /* ---------------------------------------------------------------
     Render: grid
  --------------------------------------------------------------- */
  const grid = document.getElementById('catGrid');
  const resultsCount = document.getElementById('resultsCount');

  function render() {
    let list = products.filter(p => {
      if (activeBrands.size && !activeBrands.has(p.brand)) return false;
      if (activeTags.size && !activeTags.has(p.tag)) return false;
      if (p.price > Number(priceRange.value)) return false;
      return true;
    });

    if (sortMode === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (sortMode === 'high') list = [...list].sort((a, b) => b.price - a.price);
    if (sortMode === 'new') list = [...list].slice().reverse();

    resultsCount.textContent = `Showing ${list.length} of ${products.length} products`;
    grid.innerHTML = '';

    if (!list.length) {
      grid.innerHTML = '<div class="no-results">No products match these filters. Try clearing a filter.</div>';
      return;
    }

    list.forEach((p) => {
      const card = document.createElement('div');
      card.className = 'cat-card';
      card.innerHTML = `
        <div class="cat-card-thumb">
          ${p.img ? `<img src="${p.img}" alt="${p.name}">` : ''}
          <span class="off-badge">${p.discount}% OFF</span>
          <span class="best-offer-strip">✨ Best Offer</span>
        </div>
        <div class="cat-card-info">
          <p class="cc-title">${p.name}</p>
          <div class="cc-price">₹${p.price}<span class="strike">₹${p.mrp}</span></div>
        </div>`;
      grid.appendChild(card);
    });
  }

  render();
})();
