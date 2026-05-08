/* ═══════════════════════════════════════════
   DzFix — Main Script
   Arabic RTL | Dark Glassmorphism
═══════════════════════════════════════════ */

'use strict';

// ══════════════ DATA ══════════════
const PROBLEMS = [
  {
    id: 1,
    title: 'شاشة مكسورة',
    icon: 'fas fa-tablet-alt',
    color: '#3b82f6',
    colorBg: 'rgba(59,130,246,0.15)',
    price: '3,000 – 15,000 دج',
    time: '1 – 2 ساعة',
    difficulty: 'متوسط',
    diffColor: '#f59e0b',
    desc: 'استبدال الشاشة المكسورة أو التالفة بشاشة أصلية أو ذات جودة عالية. نستخدم أدوات احترافية لضمان أفضل نتيجة.',
    badge: 'الأكثر طلباً',
    badgeBg: 'rgba(59,130,246,0.2)',
    badgeColor: '#93c5fd',
  },
  {
    id: 2,
    title: 'مشكلة البطارية',
    icon: 'fas fa-battery-quarter',
    color: '#f59e0b',
    colorBg: 'rgba(245,158,11,0.15)',
    price: '1,500 – 6,000 دج',
    time: '30 – 60 دقيقة',
    difficulty: 'سهل',
    diffColor: '#10b981',
    desc: 'تغيير البطارية الضعيفة أو المتضخمة ببطارية جديدة أصلية. تحسين فوري في عمر البطارية وأداء الجهاز.',
    badge: 'سريع',
    badgeBg: 'rgba(16,185,129,0.2)',
    badgeColor: '#6ee7b7',
  },
  {
    id: 3,
    title: 'مشكلة الشحن',
    icon: 'fas fa-charging-station',
    color: '#10b981',
    colorBg: 'rgba(16,185,129,0.15)',
    price: '1,000 – 4,000 دج',
    time: '30 – 90 دقيقة',
    difficulty: 'سهل',
    diffColor: '#10b981',
    desc: 'إصلاح أو استبدال منفذ الشحن، تنظيف الاتصالات الداخلية، وفحص الدارة الكاملة لاستعادة الشحن الطبيعي.',
    badge: 'اليوم نفسه',
    badgeBg: 'rgba(16,185,129,0.2)',
    badgeColor: '#6ee7b7',
  },
  {
    id: 4,
    title: 'مشكلة الكاميرا',
    icon: 'fas fa-camera',
    color: '#8b5cf6',
    colorBg: 'rgba(139,92,246,0.15)',
    price: '2,000 – 10,000 دج',
    time: '1 – 3 ساعات',
    difficulty: 'متوسط',
    diffColor: '#f59e0b',
    desc: 'إصلاح الكاميرا الأمامية أو الخلفية، تنظيف العدسة، استبدال وحدة الكاميرا لاستعادة جودة الصور والفيديو.',
    badge: 'دقة عالية',
    badgeBg: 'rgba(139,92,246,0.2)',
    badgeColor: '#c4b5fd',
  },
  {
    id: 5,
    title: 'الهاتف لا يشتغل',
    icon: 'fas fa-power-off',
    color: '#ef4444',
    colorBg: 'rgba(239,68,68,0.15)',
    price: '2,500 – 12,000 دج',
    time: '2 – 24 ساعة',
    difficulty: 'صعب',
    diffColor: '#ef4444',
    desc: 'تشخيص شامل للجهاز الميت أو الذي لا يستجيب، إصلاح اللوحة الأم، البرمجيات، أو استعادة البيانات.',
    badge: 'تشخيص مجاني',
    badgeBg: 'rgba(239,68,68,0.2)',
    badgeColor: '#fca5a5',
  },
  {
    id: 6,
    title: 'مشكلة الصوت',
    icon: 'fas fa-volume-mute',
    color: '#06b6d4',
    colorBg: 'rgba(6,182,212,0.15)',
    price: '1,000 – 5,000 دج',
    time: '30 – 60 دقيقة',
    difficulty: 'سهل',
    diffColor: '#10b981',
    desc: 'إصلاح السماعة الداخلية أو الخارجية، المايكروفون، أو تنظيف منفذ سماعة الرأس لاستعادة الصوت الواضح.',
    badge: 'بسيط',
    badgeBg: 'rgba(6,182,212,0.2)',
    badgeColor: '#67e8f9',
  },
  {
    id: 7,
    title: 'مشكلة الفلاش',
    icon: 'fas fa-bolt',
    color: '#f97316',
    colorBg: 'rgba(249,115,22,0.15)',
    price: '1,500 – 5,000 دج',
    time: '30 – 90 دقيقة',
    difficulty: 'متوسط',
    diffColor: '#f59e0b',
    desc: 'إصلاح أو استبدال وحدة الفلاش المعطلة لاستعادة وظائف التصوير الليلي والمصباح الضوئي.',
    badge: 'اليوم نفسه',
    badgeBg: 'rgba(249,115,22,0.2)',
    badgeColor: '#fdba74',
  },
  {
    id: 8,
    title: 'تغيير الزجاج',
    icon: 'fas fa-shield-alt',
    color: '#ec4899',
    colorBg: 'rgba(236,72,153,0.15)',
    price: '1,000 – 4,000 دج',
    time: '30 – 60 دقيقة',
    difficulty: 'سهل',
    diffColor: '#10b981',
    desc: 'تغيير الزجاج الخارجي للشاشة (بدون تغيير اللحة) لإصلاح الخدوش والشقوق الطفيفة بتكلفة منخفضة.',
    badge: 'اقتصادي',
    badgeBg: 'rgba(236,72,153,0.2)',
    badgeColor: '#f9a8d4',
  },
];

const SHOPS = [
  { name: 'DzFix الجزائر العاصمة — حيدرة', city: 'الجزائر العاصمة', address: 'حيدرة، الجزائر', rating: '4.9', reviews: 342, phone: '0550000001', wa: '213550000001', hours: '09:00–18:00' },
  { name: 'DzFix الجزائر — باب الوادي', city: 'الجزائر العاصمة', address: 'باب الوادي، الجزائر', rating: '4.8', reviews: 215, phone: '0550000002', wa: '213550000002', hours: '09:00–18:00' },
  { name: 'DzFix وهران — المدينة الجديدة', city: 'وهران', address: 'المدينة الجديدة، وهران', rating: '4.7', reviews: 189, phone: '0560000001', wa: '213560000001', hours: '09:00–17:30' },
  { name: 'DzFix قسنطينة — الزيادية', city: 'قسنطينة', address: 'الزيادية، قسنطينة', rating: '4.8', reviews: 156, phone: '0570000001', wa: '213570000001', hours: '09:00–18:00' },
  { name: 'DzFix عنابة — وسط المدينة', city: 'عنابة', address: 'وسط المدينة، عنابة', rating: '4.6', reviews: 98, phone: '0580000001', wa: '213580000001', hours: '09:00–17:00' },
  { name: 'DzFix بجاية — أرقن', city: 'بجاية', address: 'أرقن، بجاية', rating: '4.7', reviews: 124, phone: '0590000001', wa: '213590000001', hours: '09:00–18:00' },
  { name: 'DzFix سطيف — وسط المدينة', city: 'سطيف', address: 'وسط المدينة، سطيف', rating: '4.5', reviews: 87, phone: '0560000002', wa: '213560000002', hours: '09:00–17:30' },
];

// ══════════════ STATE ══════════════
let currentProblem = null;
let selectedSlot = null;
let currentPage = 'home';
let isDark = true;

// ══════════════ INIT ══════════════
document.addEventListener('DOMContentLoaded', () => {
  createParticles();
  renderDiagCards();
  renderShops(SHOPS);
  setMinDate();
  bindNavigation();
  bindDiagnosis();
  bindLocation();
  bindBooking();
  bindTheme();
  bindHamburger();
  bindModal();
  bindSuccessClose();
});

// ══════════════ PARTICLES ══════════════
function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  const count = window.innerWidth < 600 ? 12 : 22;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 6 + 3;
    p.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random()*100}%;
      animation-duration:${Math.random()*15+10}s;
      animation-delay:${Math.random()*10}s;
      background:${Math.random()>.5?'rgba(37,99,235,0.2)':'rgba(124,58,237,0.2)'};
    `;
    container.appendChild(p);
  }
}

// ══════════════ NAVIGATION ══════════════
function bindNavigation() {
  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      const page = el.getAttribute('data-page');
      navigateTo(page);
      // Close mobile menu
      const mm = document.getElementById('mobileMenu');
      if (mm) mm.classList.remove('open');
    });
  });
}

function navigateTo(page) {
  if (page === currentPage) return;
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Show target
  const target = document.getElementById('page-' + page);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  // Update nav links
  document.querySelectorAll('.nav-link, .mob-link').forEach(l => {
    l.classList.toggle('active', l.getAttribute('data-page') === page);
  });
  currentPage = page;
}

// ══════════════ HAMBURGER ══════════════
function bindHamburger() {
  const btn = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  if (!btn || !menu) return;
  btn.addEventListener('click', () => menu.classList.toggle('open'));
}

// ══════════════ THEME TOGGLE ══════════════
function bindTheme() {
  const btn = document.getElementById('themeBtn');
  const icon = document.getElementById('themeIcon');
  if (!btn) return;
  btn.addEventListener('click', () => {
    isDark = !isDark;
    document.body.classList.toggle('dark-mode', isDark);
    document.body.classList.toggle('light-mode', !isDark);
    if (icon) {
      icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    }
    showToast(isDark ? 'تم تفعيل الوضع الداكن 🌙' : 'تم تفعيل الوضع الفاتح ☀️');
  });
}

// ══════════════ DIAGNOSIS CARDS ══════════════
function renderDiagCards() {
  const grid = document.getElementById('diagGrid');
  if (!grid) return;
  grid.innerHTML = PROBLEMS.map(p => `
    <div class="diag-card glass-card" data-id="${p.id}">
      <div class="diag-card-icon" style="background:${p.colorBg};color:${p.color}">
        <i class="${p.icon}"></i>
      </div>
      <h3>${p.title}</h3>
      <p class="diag-price"><i class="fas fa-coins" style="color:#f59e0b"></i> ${p.price}</p>
      <span class="diag-badge" style="background:${p.badgeBg};color:${p.badgeColor}">${p.badge}</span>
      <span class="tap-hint"><i class="fas fa-hand-pointer"></i> اضغط لعرض التفاصيل</span>
    </div>
  `).join('');

  grid.querySelectorAll('.diag-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = parseInt(card.dataset.id);
      const prob = PROBLEMS.find(p => p.id === id);
      if (prob) openModal(prob);
    });
  });
}

// ══════════════ DIAGNOSIS MODAL ══════════════
function bindDiagnosis() {
  // handled in renderDiagCards
}

function openModal(prob) {
  currentProblem = prob;
  const backdrop = document.getElementById('modalBackdrop');
  const icon = document.getElementById('modalIcon');
  const ring = document.getElementById('modalIconRing');
  const title = document.getElementById('modalTitle');
  const price = document.getElementById('mPrice');
  const time = document.getElementById('mTime');
  const diff = document.getElementById('mDiff');
  const desc = document.getElementById('mDesc');

  if (icon) { icon.className = prob.icon; }
  if (ring) {
    ring.style.background = prob.colorBg;
    ring.style.color = prob.color;
    ring.style.setProperty('--ring-color', prob.color);
    ring.style.borderColor = prob.color;
    ring.style.cssText += `
      background:${prob.colorBg};color:${prob.color};
      box-shadow:0 0 30px ${prob.color}40;
    `;
    // ring ::after color via JS trick
    ring.setAttribute('data-color', prob.color);
  }
  if (title) title.textContent = prob.title;
  if (price) price.textContent = prob.price;
  if (time) time.textContent = prob.time;
  if (diff) {
    diff.textContent = prob.difficulty;
    diff.style.color = prob.diffColor;
  }
  if (desc) desc.textContent = prob.desc;

  if (backdrop) backdrop.classList.add('open');
}

function bindModal() {
  const backdrop = document.getElementById('modalBackdrop');
  const closeBtn = document.getElementById('modalClose');
  const bookBtn = document.getElementById('bookFromModal');

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) {
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) closeModal();
    });
  }
  if (bookBtn) {
    bookBtn.addEventListener('click', () => {
      closeModal();
      navigateTo('booking');
      // Pre-select issue in booking form
      if (currentProblem) {
        setTimeout(() => {
          const sel = document.getElementById('issueType');
          if (sel) {
            // Try to match
            for (const opt of sel.options) {
              if (opt.text.includes(currentProblem.title.substring(0, 6))) {
                opt.selected = true; break;
              }
            }
          }
        }, 200);
      }
    });
  }
}

function closeModal() {
  const backdrop = document.getElementById('modalBackdrop');
  if (backdrop) backdrop.classList.remove('open');
}

// ══════════════ LOCATION PAGE ══════════════
function renderShops(shops) {
  const grid = document.getElementById('shopsGrid');
  if (!grid) return;
  if (shops.length === 0) {
    grid.innerHTML = `<div class="glass-card" style="padding:32px;text-align:center;grid-column:1/-1;color:var(--text3)">
      <i class="fas fa-search" style="font-size:2rem;margin-bottom:12px;display:block"></i>
      لا توجد ورشات في هذه المدينة حالياً
    </div>`;
    return;
  }
  grid.innerHTML = shops.map(s => `
    <div class="shop-card glass-card">
      <div class="shop-header">
        <div class="shop-avatar"><i class="fas fa-tools"></i></div>
        <div>
          <div class="shop-name">${s.name}</div>
          <div class="shop-city"><i class="fas fa-map-marker-alt" style="color:#3b82f6;margin-left:4px"></i> ${s.address}</div>
        </div>
      </div>
      <div class="shop-rating">
        <div class="shop-stars">${'★'.repeat(Math.floor(parseFloat(s.rating)))}${'☆'.repeat(5-Math.floor(parseFloat(s.rating)))}</div>
        <span>${s.rating} (${s.reviews} تقييم)</span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;font-size:0.82rem;color:var(--text3)">
        <i class="fas fa-clock" style="color:#3b82f6"></i> ${s.hours}
      </div>
      <div class="shop-actions">
        <a class="call-btn" href="tel:${s.phone}"><i class="fas fa-phone"></i> اتصال</a>
        <a class="wa-btn" href="https://wa.me/${s.wa}" target="_blank"><i class="fab fa-whatsapp"></i> واتساب</a>
      </div>
    </div>
  `).join('');
}

function bindLocation() {
  const search = document.getElementById('citySearch');
  if (search) {
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      const filtered = q ? SHOPS.filter(s =>
        s.city.toLowerCase().includes(q) || s.name.toLowerCase().includes(q) || s.address.toLowerCase().includes(q)
      ) : SHOPS;
      renderShops(filtered);
    });
  }

  // Map pins
  document.querySelectorAll('.map-pin').forEach(pin => {
    pin.addEventListener('click', () => {
      const city = pin.getAttribute('data-city');
      if (search) search.value = city;
      const filtered = SHOPS.filter(s => s.city === city);
      renderShops(filtered);
      showToast(`عرض ورشات ${city}`);
    });
  });
}

// ══════════════ BOOKING PAGE ══════════════
function setMinDate() {
  const dateInput = document.getElementById('bookDate');
  if (!dateInput) return;
  const today = new Date();
  today.setDate(today.getDate() + 1);
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  dateInput.min = `${yyyy}-${mm}-${dd}`;
  dateInput.value = `${yyyy}-${mm}-${dd}`;
}

function bindBooking() {
  // Time slots
  document.querySelectorAll('.tslot').forEach(slot => {
    slot.addEventListener('click', () => {
      document.querySelectorAll('.tslot').forEach(s => s.classList.remove('selected'));
      slot.classList.add('selected');
      selectedSlot = slot.textContent.trim();
    });
  });

  // Step navigation
  const toStep2 = document.getElementById('toStep2');
  const toStep3 = document.getElementById('toStep3');
  const backToStep1 = document.getElementById('backToStep1');
  const backToStep2 = document.getElementById('backToStep2');
  const confirmBtn = document.getElementById('confirmBooking');

  if (toStep2) toStep2.addEventListener('click', () => {
    if (!validateStep1()) return;
    goToStep(2);
  });
  if (backToStep1) backToStep1.addEventListener('click', () => goToStep(1));
  if (toStep3) toStep3.addEventListener('click', () => {
    if (!validateStep2()) return;
    buildSummary();
    goToStep(3);
  });
  if (backToStep2) backToStep2.addEventListener('click', () => goToStep(2));
  if (confirmBtn) confirmBtn.addEventListener('click', submitBooking);
}

function validateStep1() {
  const name = document.getElementById('clientName')?.value.trim();
  const phone = document.getElementById('clientPhone')?.value.trim();
  const phoneType = document.getElementById('phoneType')?.value;
  const issue = document.getElementById('issueType')?.value;
  if (!name) { showToast('⚠️ الرجاء إدخال الاسم الكامل'); shakeInput('clientName'); return false; }
  if (!phone || phone.length < 9) { showToast('⚠️ الرجاء إدخال رقم هاتف صحيح'); shakeInput('clientPhone'); return false; }
  if (!phoneType) { showToast('⚠️ الرجاء اختيار نوع الهاتف'); return false; }
  if (!issue) { showToast('⚠️ الرجاء اختيار نوع العطل'); return false; }
  return true;
}

function validateStep2() {
  const date = document.getElementById('bookDate')?.value;
  const shop = document.getElementById('shopSelect')?.value;
  if (!date) { showToast('⚠️ الرجاء اختيار التاريخ'); return false; }
  if (!selectedSlot) { showToast('⚠️ الرجاء اختيار وقت الموعد'); return false; }
  if (!shop) { showToast('⚠️ الرجاء اختيار الورشة'); return false; }
  return true;
}

function buildSummary() {
  const name = document.getElementById('clientName')?.value.trim();
  const phone = document.getElementById('clientPhone')?.value.trim();
  const phoneType = document.getElementById('phoneType')?.value;
  const issue = document.getElementById('issueType')?.value;
  const date = document.getElementById('bookDate')?.value;
  const shop = document.getElementById('shopSelect')?.value;

  const box = document.getElementById('summaryBox');
  if (!box) return;
  const rows = [
    { icon: 'fas fa-user', label: 'الاسم', val: name },
    { icon: 'fas fa-phone', label: 'الهاتف', val: phone },
    { icon: 'fas fa-mobile-alt', label: 'نوع الجهاز', val: phoneType },
    { icon: 'fas fa-wrench', label: 'نوع العطل', val: issue },
    { icon: 'fas fa-calendar', label: 'التاريخ', val: formatDate(date) },
    { icon: 'fas fa-clock', label: 'الوقت', val: selectedSlot },
    { icon: 'fas fa-map-marker-alt', label: 'الورشة', val: shop },
  ];
  box.innerHTML = rows.map(r => `
    <div class="summary-row">
      <div class="s-label"><i class="${r.icon}" style="color:#3b82f6"></i> ${r.label}</div>
      <div class="s-val">${r.val || '—'}</div>
    </div>
  `).join('');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  return `${parseInt(d)} ${months[parseInt(m)-1]} ${y}`;
}

function goToStep(n) {
  document.querySelectorAll('.form-step').forEach(s => s.classList.add('hidden'));
  const target = document.getElementById('fStep' + n);
  if (target) target.classList.remove('hidden');

  // Update step indicators
  document.querySelectorAll('.step-item').forEach((si, i) => {
    si.classList.remove('active', 'done');
    if (i + 1 < n) si.classList.add('done');
    if (i + 1 === n) si.classList.add('active');
  });

  // Scroll to top of form
  const card = document.querySelector('.booking-form-card');
  if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function submitBooking() {
  const btn = document.getElementById('confirmBooking');
  if (!btn) return;

  // Loading state
  const orig = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جارٍ الحجز...';
  btn.disabled = true;

  setTimeout(() => {
    btn.innerHTML = orig;
    btn.disabled = false;

    // Generate ref
    const ref = 'DZ-' + Math.random().toString(36).substring(2,6).toUpperCase() + '-' + Math.floor(Math.random()*1000);
    const refEl = document.getElementById('bookRef');
    if (refEl) refEl.textContent = ref;

    // Update success message
    const name = document.getElementById('clientName')?.value.trim();
    const msgEl = document.getElementById('successMsg');
    if (msgEl && name) msgEl.textContent = `مرحباً ${name}، سيتصل بك فريقنا قريباً لتأكيد موعدك`;

    // Show success overlay
    const overlay = document.getElementById('successOverlay');
    if (overlay) overlay.classList.remove('hidden');

    // Reset form
    goToStep(1);
    document.getElementById('clientName').value = '';
    document.getElementById('clientPhone').value = '';
    document.getElementById('phoneType').selectedIndex = 0;
    document.getElementById('issueType').selectedIndex = 0;
    document.getElementById('shopSelect').selectedIndex = 0;
    document.querySelectorAll('.tslot').forEach(s => s.classList.remove('selected'));
    selectedSlot = null;
  }, 1800);
}

function bindSuccessClose() {
  const btn = document.getElementById('successClose');
  const overlay = document.getElementById('successOverlay');
  if (!btn || !overlay) return;
  btn.addEventListener('click', () => {
    overlay.classList.add('hidden');
    navigateTo('home');
  });
}

// ══════════════ TOAST ══════════════
function showToast(msg, duration = 3000) {
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toastMsg');
  if (!toast || !msgEl) return;
  msgEl.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
}

// ══════════════ SHAKE INPUT ══════════════
function shakeInput(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.animation = 'none';
  el.style.borderColor = 'var(--red)';
  el.style.boxShadow = '0 0 0 3px rgba(239,68,68,0.2)';
  setTimeout(() => {
    el.style.borderColor = '';
    el.style.boxShadow = '';
  }, 1500);
}

// ══════════════ NAVBAR SCROLL ══════════════
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) {
    nav.style.background = window.scrollY > 40
      ? 'rgba(5,8,16,0.97)'
      : 'rgba(5,8,16,0.85)';
  }
}, { passive: true });
