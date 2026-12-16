// Keyboard — landing page thuần: xem sản phẩm, liên hệ Zalo. Dữ liệu từ Supabase
// (xem supabase.js + supabase/setup.sql); lỗi mạng/chưa setup thì dùng catalog dự phòng.
import CMS_CATALOG from './cms-catalog.js';
import { rest } from './supabase.js';

export const CONTACT_HOTLINE = '0337 114 122';
export const CONTACT_ZALO = 'https://zalo.me/0337114122';
export const CONTACT_TIKTOK = 'https://www.tiktok.com/@_strongxxx';
export const CONTACT_INSTAGRAM = '';
export const CONTACT_ADDRESS = 'Lê Cao Lãng, Thạnh Phú HCM';
export const STORE_NAME = 'Keyboard';

const R = (v, c) => `assets/objects/product-render/specs/stills/keyboard-75-${v}-${c}.webp`;
const P = (n) => `img/${n}.webp`;

export const BRANDS = ['Tất cả', 'Aula', 'Leobog', 'Madlions', 'MonsGeek', 'Akko', 'Xinmeng', 'Weikav', 'Titan Elite', 'Lingbao', 'GravaStar'];

export const CAT_TABS = [
  { id: 'all', name: 'Tất cả' },
  { id: 'ban-phim-co', name: 'Bàn Phím Cơ' },
  { id: 'switch', name: 'Switch' },
  { id: 'keycap', name: 'Keycap' },
  { id: 'phu-kien', name: 'Phụ Kiện' },
  { id: 'hang-order', name: 'Hàng Order' },
  { id: 'custom-build', name: 'Custom Build ⭐' },
];

export const SUB_FILTERS = {
  all: [],
  'ban-phim-co': [
    { id: 'all', name: 'Tất cả layout' },
    { id: 'layout-40', name: 'Layout 40%' },
    { id: 'layout-65', name: 'Layout 65%' },
    { id: 'layout-75', name: 'Layout 75%' },
    { id: 'layout-tkl', name: 'Layout TKL – FRL' },
    { id: 'layout-96', name: 'Layout 96%' },
    { id: 'layout-fullsize', name: 'Layout Fullsize' },
    { id: 'numpad', name: 'Numpad' },
    { id: 'phim-he', name: 'Phím HE – Chuyên Game' },
  ],
  switch: [
    { id: 'all', name: 'Tất cả switch' },
    { id: 'switch-linear', name: 'Switch Linear' },
    { id: 'switch-tactile', name: 'Switch Tactile' },
    { id: 'switch-silent', name: 'Switch Silent' },
    { id: 'switch-clicky', name: 'Switch Clicky' },
  ],
  keycap: [
    { id: 'all', name: 'Tất cả profile' },
    { id: 'profile-cherry', name: 'Profile Cherry' },
    { id: 'profile-moa', name: 'Profile MOA' },
    { id: 'profile-xoa', name: 'Profile XOA' },
    { id: 'profile-moc-moe', name: 'Profile MOC – MOE' },
    { id: 'keycap-xuyen-led', name: 'Keycap Xuyên LED' },
    { id: 'keycap-artisan', name: 'Keycap Artisan' },
    { id: 'profile-asa', name: 'Profile ASA' },
    { id: 'keycap-akko', name: 'Keycap Akko' },
    { id: 'profile-oem', name: 'Profile OEM' },
    { id: 'profile-xda', name: 'Profile XDA' },
    { id: 'profile-mao', name: 'Profile MAO' },
    { id: 'profile-mda', name: 'Profile MDA' },
    { id: 'profile-khac', name: 'Profile Khác' },
    { id: 'keycap-piifox', name: 'Keycap Piifox' },
    { id: 'keycap-fbb', name: 'Keycap FBB' },
  ],
  'phu-kien': [
    { id: 'all', name: 'Tất cả phụ kiện' },
    { id: 'deskmat', name: 'Deskmat' },
    { id: 'day-cap-custom', name: 'Dây Cáp Custom' },
    { id: 'chuot-wireless', name: 'Chuột Wireless' },
    { id: 'dau-lube', name: 'Dầu Lube' },
    { id: 'dung-cu-mod-phim', name: 'Dụng Cụ Mod Phím' },
    { id: 'stab', name: 'Stab' },
    { id: 'plate', name: 'Plate' },
    { id: 'switches', name: 'SWITCHES' },
    { id: 'phu-kien-khac', name: 'Phụ Kiện Khác' },
  ],
  'hang-order': [
    { id: 'all', name: 'Tất cả hàng order' },
    { id: 'phim-chuot', name: 'Phím – Chuột' },
    { id: 'keycap-order', name: 'Keycap Order' },
    { id: 'mo-hinh', name: 'Mô Hình' },
  ],
  'custom-build': [
    { id: 'all', name: 'Tất cả tác phẩm build' },
    { id: 'nhom-cnc', name: 'Kit Nhôm Nguyên Khối' },
    { id: 'he-gaming', name: 'Phím HE Rapid Trigger' },
    { id: 'am-thock', name: 'Build Âm Thock Trầm' },
    { id: 'am-clack', name: 'Build Âm Clack Đanh' },
  ],
};


export const slugify = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const subList = (cat) => (SUB_FILTERS[cat] ||= [{ id: 'all', name: 'Tất cả' }]);
// Phân loại con admin tự nhập: chỉ thêm vào bộ lọc trong phiên này; phía khách,
// loadCatalog() tự suy ra từ subcategory của sản phẩm đã publish.
export function addCustomSub(cat, name) {
  const label = String(name || '').trim();
  const id = slugify(label);
  if (!id) return '';
  const hit = subList(cat).find((s) => s.id === id || s.name.toLowerCase() === label.toLowerCase());
  if (hit) return hit.id;
  subList(cat).push({ id, name: label });
  return id;
}
function mergeCatalogSubs(list) {
  list.forEach((p) => {
    if (!p.category || !p.subCategory) return;
    if (!subList(p.category).some((s) => s.id === p.subCategory)) {
      subList(p.category).push({ id: p.subCategory, name: p.subCategory.replace(/-/g, ' ') });
    }
  });
}

export const colorTotal = (colors) => (colors || []).reduce((s, c) => s + (Number(c.stock) || 0), 0);

// Chuẩn hóa 1 sản phẩm (từ Supabase hoặc catalog dự phòng) về shape các trang đang dùng.
// Màu là tag: tên + mã màu + giá riêng + tồn kho riêng; ảnh dùng chung ở imgs.
function normalizeProduct(p) {
  const colors = Array.isArray(p.colors) && p.colors.length
    ? p.colors.map((c) => ({
        id: c.id, name: c.name, hex: c.hex || '#cccccc',
        price: Number(c.price ?? p.price) || 0, stock: Number(c.stock) || 0,
      }))
    : undefined;
  const stock = colors ? colorTotal(colors) : Number(p.stock ?? (p.inStock === false ? 0 : 1)) || 0;
  return {
    ...p,
    id: p.slug || p.id,
    brand: p.brand || '',
    subCategory: p.subCategory ?? p.subcategory ?? '',
    price: Number(p.price) || 0,
    stock,
    badge: p.badge || '',
    line: p.line || '',
    description: p.description || '',
    specs: Array.isArray(p.specs) ? p.specs : [],
    imgs: Array.isArray(p.imgs) ? p.imgs : Array.isArray(p.images) ? p.images : [],
    colors,
    inStock: p.category === 'hang-order' ? true : stock > 0,
    isCustomBuild: p.category === 'custom-build',
    type: p.type || (p.category === 'ban-phim-co' ? 'keyboard' : p.category),
  };
}

const FALLBACK_CATALOG = (Array.isArray(CMS_CATALOG) ? CMS_CATALOG : []).map(normalizeProduct);

// Lấy sản phẩm đã publish từ Supabase; timeout/lỗi/chưa chạy setup.sql thì trả catalog dự phòng.
export async function loadCatalog() {
  if (typeof location !== 'undefined' && location.pathname.endsWith('/admin.html')) return FALLBACK_CATALOG;
  try {
    const rows = await rest('products',
      'select=*,product_colors(id,name,hex,price,stock,sort_order)&is_published=eq.true&order=sort_order.asc,created_at.asc&product_colors.order=sort_order.asc',
      { timeout: 4000 });
    if (!Array.isArray(rows)) return FALLBACK_CATALOG;
    const list = rows.map((r) => normalizeProduct({ ...r, colors: r.product_colors }));
    mergeCatalogSubs(list);
    return list;
  } catch {
    return FALLBACK_CATALOG;
  }
}

// Top-level await: module của từng trang chỉ chạy sau khi CATALOG đã có dữ liệu,
// nên code render hiện tại không phải đổi sang async.
export const CATALOG = await loadCatalog();
mergeCatalogSubs(CATALOG);

export const stockBadge = (p) => (p.category === 'hang-order' ? 'HÀNG ORDER' : p.inStock === false ? 'TẠM HẾT HÀNG' : 'SẴN HÀNG');
export const isPhoto = (src) => !!src && (src.startsWith('img/') || src.startsWith('data:image') || src.startsWith('http'));
export const firstImg = (p) => p.imgs?.[0] || 'img/red-translucent.webp';
export const vnd = (n) => (Number(n) || 0).toLocaleString('vi-VN') + 'đ';
// Giá trên thẻ sản phẩm: màu khác giá nhau thì hiện "Từ <giá thấp nhất>".
export function priceLabel(p) {
  const prices = (p.colors || []).map((c) => c.price).filter((n) => n > 0);
  if (!prices.length) return Number(p.price) > 0 ? vnd(p.price) : 'Liên hệ';
  const min = Math.min(...prices);
  return Math.max(...prices) > min ? `Từ ${vnd(min)}` : vnd(min);
}
export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const $ = (s, el = document) => el.querySelector(s);

export const FOOTAGE_ITEMS = [
  {
    id: 'f-1',
    title: 'Custom Aula Hero 68 HE',
    desc: 'Build Aula Hero 68 HE bản anime: lube switch, mod âm, hoàn thiện tại shop.',
    tag: 'Custom Build',
    duration: '1:30',
    img: 'img/reel-aula-hero68.webp',
    stats: '27.6k lượt xem',
    url: 'https://www.tiktok.com/@_strongxxx/video/7706501923783855378',
    channel: 'TikTok @_strongxxx'
  },
  {
    id: 'f-2',
    title: 'Custom FURYCUBE F75',
    desc: 'Bộ ảnh FURYCUBE F75 phối keycap Cathedral đỏ trắng, build và mod hoàn thiện tại shop.',
    tag: 'Custom Build',
    duration: '6 ảnh',
    img: 'img/reel-furycube-f75.webp',
    stats: '5.6k lượt xem',
    url: 'https://www.tiktok.com/@_strongxxx/photo/7677022687717379335',
    channel: 'TikTok @_strongxxx'
  },
  {
    id: 'f-3',
    title: 'Custom AULA S75 PRO GUNDAM',
    desc: 'AULA S75 Pro phối keycap Gundam xanh trắng đỏ, màn hình và núm xoay, build hoàn thiện.',
    tag: 'Custom Build',
    duration: '5 ảnh',
    img: 'img/reel-s75-gundam.webp',
    stats: '5.6k lượt xem',
    url: 'https://www.tiktok.com/@_strongxxx/photo/7676793076236553480',
    channel: 'TikTok @_strongxxx'
  },
  {
    id: 'f-4',
    title: 'Custom Hi75c Pro',
    desc: 'Build Leobog Hi75c Pro keycap pastel xanh vàng, hoàn thiện sau khi mod.',
    tag: 'Custom Build',
    duration: '1:26',
    img: 'img/reel-hi75c-pro.webp',
    stats: '12.8k lượt xem',
    url: 'https://www.tiktok.com/@_strongxxx/video/7668906842222808328',
    channel: 'TikTok @_strongxxx'
  },
];

function reveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js-reveal');
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => io.observe(el));
}

export function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.add('is-on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('is-on'), 2500);
}


/* ---------- floating contact widget (strictly bottom right corner) ---------- */
function mountSpeedDial() {
  if ($('#kmod-contact-widget')) return;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="kmod-floating-contact" id="kmod-contact-widget">
      <!-- Nút về đầu trang: chỉ hiện khi đã lướt xuống sâu -->
      <button type="button" class="kmod-contact-btn kmod-back-top" id="kmod-back-top" title="Về đầu trang" aria-label="Về đầu trang" hidden>
        <span aria-hidden="true">↑</span>
        <span class="kmod-btn-tooltip">Về đầu trang</span>
      </button>

      <!-- Nút Hotline -->
      <a href="tel:${CONTACT_HOTLINE.replace(/\s+/g, '')}" class="kmod-contact-btn kmod-contact-btn--phone" title="Gọi Hotline: ${CONTACT_HOTLINE}" aria-label="Gọi Hotline">
        <span>📞</span>
        <span class="kmod-btn-tooltip">Hotline: ${CONTACT_HOTLINE}</span>
      </a>

      <!-- Nút Zalo (Chính) -->
      <a href="${CONTACT_ZALO}" target="_blank" rel="noopener" class="kmod-contact-btn kmod-contact-btn--zalo" title="Chat Zalo tư vấn phím" aria-label="Chat Zalo">
        <span class="kmod-btn-pulse"></span>
        <span style="font-size:13px;font-weight:900">Zalo</span>
        <span class="kmod-btn-tooltip">Chat Zalo tư vấn ngay</span>
      </a>
    </div>
  `);
  const backTop = $('#kmod-back-top');
  const toggleBackTop = () => { backTop.hidden = window.scrollY < 600; };
  toggleBackTop();
  window.addEventListener('scroll', toggleBackTop, { passive: true });
  backTop.addEventListener('click', () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
}

// Universal dialog closer (backdrop click and data-close-dialog)

if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    if (e.target.tagName === 'DIALOG') {
      const rect = e.target.getBoundingClientRect();
      const isInDialog = (
        rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX && e.clientX <= rect.left + rect.width
      );
      if (!isInDialog) {
        e.target.close();
      }
    }
    const closeBtn = e.target.closest('[data-close-dialog]');
    if (closeBtn) {
      closeBtn.closest('dialog')?.close();
    }
  });
}


export function initMegaMenu() {
  if (typeof document === 'undefined') return;
  const dropdownItems = document.querySelectorAll('.menu-item.has-dropdown');
  dropdownItems.forEach((item) => {
    let timer = null;
    const link = item.querySelector('.menu-link');

    item.addEventListener('mouseenter', () => {
      clearTimeout(timer);
      dropdownItems.forEach(other => { if (other !== item) other.classList.remove('is-open'); });
      item.classList.add('is-open');
    });

    item.addEventListener('mouseleave', () => {
      timer = setTimeout(() => {
        item.classList.remove('is-open');
      }, 180);
    });

    if (link) {
      link.addEventListener('click', (e) => {
        // touch screens have no hover: the first tap opens the panel instead of leaving the page (iPad landscape is > 1024px)
        if (window.innerWidth <= 1024 || matchMedia('(hover: none)').matches || e.target.classList.contains('arrow-down')) {
          e.preventDefault();
          const isOpen = item.classList.contains('is-open');
          dropdownItems.forEach(other => other.classList.remove('is-open'));
          if (!isOpen) item.classList.add('is-open');
          dropdownItems.forEach((other) => other.querySelector('.menu-link')?.setAttribute('aria-expanded', String(other.classList.contains('is-open'))));
        }
      });
    }
  });

  // the ☰ button opens the product mega menu (all categories)
  const burger = document.querySelector('.nav__hamburger-kmpd');
  burger?.setAttribute('aria-expanded', 'false');
  const menu = document.querySelector('.main-menu');
  const sheet = (open) => {
    menu?.classList.toggle('is-sheet', open);
    burger?.setAttribute('aria-expanded', String(open));
    (open ? menu.querySelector('.menu-link') : burger)?.focus({ preventScroll: true }); // keyboard users land inside the sheet, and back on the button
  };
  burger?.addEventListener('click', (e) => {
    e.stopPropagation();
    // phones/tablets: the button sits at the bottom (thumb reach) and opens the whole menu as a bottom sheet
    if (matchMedia('(max-width: 1024px)').matches) return sheet(!menu.classList.contains('is-sheet'));
    const first = dropdownItems[0];
    if (!first) return;
    const open = !first.classList.contains('is-open');
    dropdownItems.forEach((other) => other.classList.remove('is-open'));
    first.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.menu-item.has-dropdown')) {
      dropdownItems.forEach(item => item.classList.remove('is-open'));
      burger?.setAttribute('aria-expanded', 'false');
    }
    if (menu?.classList.contains('is-sheet') && !e.target.closest('.menu-list')) sheet(false); // tap on the dimmed backdrop
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu?.classList.contains('is-sheet')) sheet(false); });

  // a menu link to an empty listing is a dead end: hide it until the admin adds a product there
  const live = CATALOG;
  document.querySelectorAll('.main-menu a[href*="sub="], .brands-pill-list a[href*="brand="]').forEach((a) => {
    const q = new URL(a.href).searchParams, cat = q.get('cat'), sub = q.get('sub'), brand = q.get('brand')?.toLowerCase();
    const has = live.some((p) => (!cat || p.category === cat) && (!sub || p.subCategory === sub) && (!brand || p.brand.toLowerCase() === brand));
    (a.parentElement.tagName === 'LI' ? a.parentElement : a).hidden = !has; // brand pills sit inside the menu's own <li>

  });
}


/* ---------- header search (shared by every storefront page) ---------- */
function initSearch() {
  const input = $('#top-search');
  if (!input) return;
  let box = $('#search-dropdown');
  if (!box) {
    input.insertAdjacentHTML('afterend', `
      <div class="search-dropdown" id="search-dropdown">
        <div class="search-dropdown__header">
          <span id="search-results-count">Kết quả tìm kiếm</span>
          <button type="button" id="search-clear-btn" style="cursor:pointer;color:var(--p-action);background:none;border:0;font:inherit">Đóng ✕</button>
        </div>
        <div id="search-results-list"></div>
      </div>`);
    box = $('#search-dropdown');
  }
  const list = $('#search-results-list'), count = $('#search-results-count');
  const run = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) return box.classList.remove('is-open');
    const liveCatalog = CATALOG;
    const matches = liveCatalog.filter((p) => [p.name, p.brand, p.line, p.subCategory].some((v) => v && v.toLowerCase().includes(q))).slice(0, 8);
    count.textContent = matches.length ? `Tìm thấy ${matches.length} sản phẩm` : 'Không có kết quả';
    list.innerHTML = matches.length
      ? matches.map((p) => `
        <a class="search-item" href="${p.isCustomBuild ? 'custom-build.html' : `product.html?id=${encodeURIComponent(p.id)}`}">
          <img src="${firstImg(p)}" alt="${esc(p.name)}" loading="lazy">
          <div class="search-item__info">
            <div class="search-item__name">${esc(p.name)}</div>
            <div class="search-item__meta">${esc(p.brand)} · ${esc(p.category)}</div>
          </div>
          <div class="search-item__price">${priceLabel(p)}</div>
        </a>`).join('')
      : `<p style="padding:16px 12px;margin:0;font-size:13px;color:var(--p-muted)">Không tìm thấy sản phẩm khớp với "${esc(input.value)}".</p>`;
    box.classList.add('is-open');
  };
  // phones show only a search icon; focusing it widens the box over the header row (.is-expanded, see app.css)
  const wrap = input.closest('.nav__search');
  const close = () => { box.classList.remove('is-open'); wrap?.classList.remove('is-expanded'); };
  input.addEventListener('input', run);
  input.addEventListener('focus', () => { wrap?.classList.add('is-expanded'); run(); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); input.blur(); } });
  document.addEventListener('click', (e) => {
    if (e.target.closest('#search-clear-btn')) { input.value = ''; close(); }
    else if (!e.target.closest('.nav__search')) close();
  });
}


if (typeof document !== 'undefined') {
  if (!document.body.classList.contains('admin')) {
    mountSpeedDial();
    initMegaMenu();
    initSearch();
  }
  reveal();
}
