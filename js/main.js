(function () {
  "use strict";

  const data = CAFE_DATA;
  const CART_KEY = "warkop-labidi-cart";
  const $ = (sel) => document.querySelector(sel);

  const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
  const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    } [c]));

  /* ---------- Profile / static sections ---------- */
  function renderProfile() {
    const p = data.profile;
    $("#aboutText").textContent = `${p.description} Melayani pelanggan sejak ${p.since}.`;
    $("#footerText").textContent = `© ${new Date().getFullYear()} ${p.name} · ${p.address}`;

    $("#highlights").innerHTML = data.highlights
      .map((h) => `
        <div class="highlight">
          <div class="icon">${h.icon}</div>
          <h3>${escapeHtml(h.title)}</h3>
          <p>${escapeHtml(h.text)}</p>
        </div>`)
      .join("");

    $("#testimonialList").innerHTML = data.testimonials
      .map((t) => `
        <div class="testimonial testimonial-reveal">
          <div class="stars">${"★".repeat(t.rating)}${"☆".repeat(5 - t.rating)}</div>
          <p>“${escapeHtml(t.text)}”</p>
          <strong>— ${escapeHtml(t.name)}</strong>
        </div>`)
      .join("");

    const testimonialList = $("#testimonialList");
    $("#testimonialPrev").addEventListener("click", () => {
      testimonialList.scrollBy({ left: -testimonialList.clientWidth, behavior: "smooth" });
    });
    $("#testimonialNext").addEventListener("click", () => {
      testimonialList.scrollBy({ left: testimonialList.clientWidth, behavior: "smooth" });
    });

    const testimonialCards = document.querySelectorAll(".testimonial-reveal");
    if ("IntersectionObserver" in window) {
      const testimonialObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.2 });
      testimonialCards.forEach((card) => testimonialObserver.observe(card));
    } else {
      testimonialCards.forEach((card) => card.classList.add("is-visible"));
    }

    const contacts = [{
        icon: "📍",
        title: "Alamat",
        text: p.address,
        href: p.mapsUrl
      },
      {
        icon: "📞",
        title: "Telepon",
        text: p.phone,
        href: `tel:${p.phone.replace(/[^\d+]/g, "")}`
      },
      {
        icon: "💬",
        title: "WhatsApp",
        text: "Chat kami",
        href: `https://wa.me/${p.whatsapp}`
      },
      {
        icon: "📸",
        title: "Instagram",
        text: "@" + p.instagram,
        href: `https://instagram.com/${p.instagram}`
      },
    ];
    $("#contactGrid").innerHTML = contacts
      .map((c) => `
        <a class="contact-card" href="${c.href}" target="_blank" rel="noopener">
          <div class="icon">${c.icon}</div>
          <h4>${c.title}</h4>
          <p>${escapeHtml(c.text)}</p>
        </a>`)
      .join("");
  }

  /* ---------- Opening hours ---------- */
  const toMinutes = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  };

  function renderHours() {
    // JS getDay(): 0 = Sunday; data starts on Monday
    const todayIdx = (new Date().getDay() + 6) % 7;
    $("#hoursTable").innerHTML = data.hours
      .map((h, i) => `
        <tr class="${i === todayIdx ? "today" : ""}">
          <td>${h.day}${i === todayIdx ? " (hari ini)" : ""}</td>
          <td>24 Jam</td>
        </tr>`)
      .join("");

    const now = new Date();
    const today = data.hours[todayIdx];
    const mins = now.getHours() * 60 + now.getMinutes();
    const isOpen = mins >= toMinutes(today.open) && mins < toMinutes(today.close);
    const badge = $("#openBadge");
    badge.className = "hero-badge " + (isOpen ? "open" : "closed");
    badge.textContent = isOpen ? "Buka 24 Jam" : `Sedang tutup · buka pukul ${today.open}`;
  }

  /* ---------- Menu ---------- */
  let activeCategory = "all";
  let searchTerm = "";

  function renderFilters() {
    const cats = [{
      id: "all",
      name: "Semua"
    }, ...data.categories];
    $("#filters").innerHTML = cats
      .map((c) => `<button class="filter ${c.id === activeCategory ? "active" : ""}" data-cat="${c.id}">${c.name}</button>`)
      .join("");
  }

  function renderMenu() {
    const term = searchTerm.trim().toLowerCase();
    const items = data.menu.filter(
      (m) =>
      (activeCategory === "all" || m.category === activeCategory) &&
      (!term || m.name.toLowerCase().includes(term) || m.description.toLowerCase().includes(term))
    );

    $("#menuGrid").innerHTML = items
      .map((m) => `
        <article class="menu-card">
          <div class="menu-thumb">
            ${m.best ? '<span class="best-tag">Favorit</span>' : ""}
            <a class="menu-image-link" href="${m.image}" data-image="${m.image}" data-name="${escapeHtml(m.name)}" aria-label="Perbesar foto ${escapeHtml(m.name)}">
              <img src="${m.image}" alt="${escapeHtml(m.name)}" loading="lazy">
            </a>
          </div>
          <div class="menu-body">
            <h3>${escapeHtml(m.name)}</h3>
            <p>${escapeHtml(m.description)}</p>
            <div class="menu-foot">
              <span class="price">${rupiah(m.price)}</span>
              <button class="add-btn" data-id="${m.id}" aria-label="Tambah ${escapeHtml(m.name)}">+</button>
            </div>
          </div>
        </article>`)
      .join("");
    $("#menuEmpty").hidden = items.length > 0;
  }

  $("#filters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter");
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    renderFilters();
    renderMenu();
  });

  $("#search").addEventListener("input", (e) => {
    searchTerm = e.target.value;
    renderMenu();
  });

  $("#menuGrid").addEventListener("click", (e) => {
    const imageLink = e.target.closest(".menu-image-link");
    if (imageLink) {
      e.preventDefault();
      $("#imagePreview").classList.add("show");
      $("#imagePreviewImg").src = imageLink.dataset.image;
      $("#imagePreviewImg").alt = imageLink.dataset.name;
      $("#imagePreview").setAttribute("aria-label", imageLink.dataset.name);
      return;
    }
    const btn = e.target.closest(".add-btn");
    if (!btn) return;
    addToCart(Number(btn.dataset.id));
  });

  const closeImagePreview = () => $("#imagePreview").classList.remove("show");
  $("#imagePreview").addEventListener("click", (e) => {
    if (e.target === e.currentTarget || e.target.closest(".image-preview-close")) closeImagePreview();
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeImagePreview());

  /* ---------- Cart (persisted in localStorage) ---------- */
  let cart = loadCart();

  function loadCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY)) || {};
      // drop items no longer on the menu
      return Object.fromEntries(Object.entries(saved).filter(([id]) => findItem(Number(id))));
    } catch {
      return {};
    }
  }
  const saveCart = () => localStorage.setItem(CART_KEY, JSON.stringify(cart));

  function findItem(id) {
    return data.menu.find((m) => m.id === id);
  }

  function addToCart(id) {
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
    renderCart();
    const count = $("#cartCount");
    count.classList.remove("bump");
    void count.offsetWidth; // restart animation
    count.classList.add("bump");
    toast(`${findItem(id).name} ditambahkan ke keranjang`);
  }

  function changeQty(id, delta) {
    cart[id] = (cart[id] || 0) + delta;
    if (cart[id] <= 0) delete cart[id];
    saveCart();
    renderCart();
  }

  function cartEntries() {
    return Object.entries(cart).map(([id, qty]) => ({
      item: findItem(Number(id)),
      qty
    }));
  }

  function renderCart() {
    const entries = cartEntries();
    const totalQty = entries.reduce((s, e) => s + e.qty, 0);
    const total = entries.reduce((s, e) => s + e.qty * e.item.price, 0);

    $("#cartCount").textContent = totalQty;
    $("#cartTotal").textContent = rupiah(total);
    $("#orderBtn").disabled = entries.length === 0;
    $("#clearBtn").hidden = entries.length === 0;

    $("#cartItems").innerHTML = entries.length ?
      entries
      .map(({
        item,
        qty
      }) => `
            <div class="cart-item">
              <img class="ci-img" src="${item.image}" alt="${escapeHtml(item.name)}">
              <div class="ci-info">
                <div class="ci-name">${escapeHtml(item.name)}</div>
                <div class="ci-price">${rupiah(item.price)} × ${qty} = ${rupiah(item.price * qty)}</div>
              </div>
              <div class="qty">
                <button data-id="${item.id}" data-delta="-1" aria-label="Kurangi">−</button>
                <span>${qty}</span>
                <button data-id="${item.id}" data-delta="1" aria-label="Tambah">+</button>
              </div>
            </div>`)
      .join("") :
      '<p class="cart-empty">Keranjang masih kosong.<br>Yuk pilih menu dulu ☕</p>';
  }

  $("#cartItems").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-delta]");
    if (!btn) return;
    changeQty(Number(btn.dataset.id), Number(btn.dataset.delta));
  });

  $("#clearBtn").addEventListener("click", () => {
    cart = {};
    saveCart();
    renderCart();
  });

  $("#orderBtn").addEventListener("click", () => {
    const entries = cartEntries();
    if (!entries.length) return;
    const lines = entries.map(({
      item,
      qty
    }) => `- ${item.name} x${qty} = ${rupiah(item.price * qty)}`);
    const total = entries.reduce((s, e) => s + e.qty * e.item.price, 0);
    const msg = `Halo ${data.profile.name}, saya mau pesan:\n${lines.join("\n")}\n\nTotal: ${rupiah(total)}`;
    window.open(`https://wa.me/${data.profile.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });

  const openCart = () => {
    $("#cart").classList.add("open");
    $("#overlay").classList.add("show");
  };
  const closeCart = () => {
    $("#cart").classList.remove("open");
    $("#overlay").classList.remove("show");
  };
  $("#cartBtn").addEventListener("click", openCart);
  $("#cartClose").addEventListener("click", closeCart);
  $("#overlay").addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeCart());

  /* ---------- Hero slider ---------- */
  const slides = data.heroSlides;
  const SLIDE_MS = 6000;
  let slideIndex = 0;
  let slideTimer;

  function showSlide(i) {
    slideIndex = (i + slides.length) % slides.length;
    const s = slides[slideIndex];
    const item = s.menuId && findItem(s.menuId);
    const box = $("#heroSlide");

    box.classList.remove("slide-in");
    void box.offsetWidth; // restart animation
    box.classList.add("slide-in");

    $("#heroTitle").textContent = s.title;
    $("#heroTagline").textContent = s.text;
    $("#heroImage").src = s.image;
    $("#heroImage").alt = s.title;
    $("#heroCta").innerHTML = item ?
      `<span class="hero-price">${rupiah(item.price)}</span>
       <button class="btn btn-primary" data-add="${item.id}">+ Keranjang</button>
       <a href="#menu" class="hero-link">Lihat Menu</a>` :
      `<a href="#menu" class="btn btn-primary">Lihat Menu</a>
       <a href="#contact" class="hero-link">Lokasi Kami</a>`;

  }

  function startSlider() {
    clearInterval(slideTimer);
    slideTimer = setInterval(() => showSlide(slideIndex + 1), SLIDE_MS);
  }

  function initHero() {
    const badge = $("#openBadge");
    badge.className = "hero-badge open";
    badge.textContent = "Buka 24 Jam";
    showSlide(0);
    if (slides.length > 1) startSlider();
  }

  $("#heroCta").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (btn) addToCart(+btn.dataset.add);
  });
  const hero = $("#home");
  hero.addEventListener("mouseenter", () => clearInterval(slideTimer));
  hero.addEventListener("mouseleave", () => slides.length > 1 && startSlider());

  /* ---------- Toast ---------- */
  let toastTimer;

  function toast(text) {
    const el = $("#toast");
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 1800);
  }

  /* ---------- Navbar ---------- */
  const navbar = $("#navbar");
  const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll);
  onScroll();

  $("#hamburger").addEventListener("click", () => $("#navLinks").classList.toggle("open"));
  $("#navLinks").addEventListener("click", (e) => {
    if (e.target.tagName === "A") $("#navLinks").classList.remove("open");
  });

  /* ---------- Init ---------- */
  renderProfile();
  initHero();
  // renderHours(); // Section Jam Buka sedang dinonaktifkan di index.html.
  renderFilters();
  renderMenu();
  renderCart();
})();
