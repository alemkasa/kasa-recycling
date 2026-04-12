// ========== INIT ==========
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();
  initThemeToggle();
  initMobileNav();
  initFAQ();
  initChatbot();
  initMap();
  initCounters();
  initScrollHeader();
  initPWA();
  initI18n();
});

// ========== PWA ==========
let deferredPrompt = null;

function initPWA() {
  // Register service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('SW registered:', reg.scope))
      .catch(err => console.log('SW registration failed:', err));
  }

  // Listen for beforeinstallprompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    showPWABanner();
  });

  // Install button
  const installBtn = document.getElementById('pwaInstallBtn');
  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log('PWA install outcome:', outcome);
      deferredPrompt = null;
      hidePWABanner();
    });
  }

  // Dismiss button
  const dismissBtn = document.getElementById('pwaDismissBtn');
  if (dismissBtn) {
    dismissBtn.addEventListener('click', hidePWABanner);
  }

  // Hide if already installed
  window.addEventListener('appinstalled', () => {
    hidePWABanner();
    deferredPrompt = null;
  });
}

function showPWABanner() {
  const banner = document.getElementById('pwaInstallBanner');
  if (banner) {
    banner.style.display = 'block';
    lucide.createIcons();
  }
}

function hidePWABanner() {
  const banner = document.getElementById('pwaInstallBanner');
  if (banner) banner.style.display = 'none';
}

// ========== THEME TOGGLE ==========
function initThemeToggle() {
  const toggle = document.querySelector('[data-theme-toggle]');
  const root = document.documentElement;
  let theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  root.setAttribute('data-theme', theme);
  updateThemeIcon(toggle, theme);
  
  toggle && toggle.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', theme);
    toggle.setAttribute('aria-label', theme === 'dark' ? 'מעבר למצב בהיר' : 'מעבר למצב כהה');
    updateThemeIcon(toggle, theme);
  });
}

function updateThemeIcon(btn, theme) {
  if (!btn) return;
  btn.innerHTML = theme === 'dark'
    ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
    : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
}

// ========== SCROLL HEADER ==========
function initScrollHeader() {
  const header = document.querySelector('.header');
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 60) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
    lastY = y;
  }, { passive: true });
}

// ========== MOBILE NAV ==========
function initMobileNav() {
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('mobileNav');
  
  burger && burger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    burger.classList.toggle('active');
    burger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
}

function closeMobileNav() {
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('mobileNav');
  nav.classList.remove('open');
  burger.classList.remove('active');
  burger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

// ========== FAQ ==========
function initFAQ() {
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const wasOpen = item.classList.contains('open');
      
      // Close all
      document.querySelectorAll('.faq-item.open').forEach(el => {
        el.classList.remove('open');
        el.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      
      // Open clicked if wasn't open
      if (!wasOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

// ========== CHATBOT ==========
function initChatbot() {
  const fab = document.getElementById('chatbotFab');
  const panel = document.getElementById('chatbotPanel');
  const input = document.getElementById('chatInput');
  
  fab.addEventListener('click', () => {
    panel.classList.toggle('open');
  });
  
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendChatMsg();
  });
}

const botResponses = {
  'איך מתחילים?': 'קודם כל, הורידו את אפליקציית KASA. הירשמו עם מייל, Apple ID או Google. אחר כך, מצאו מכונת KASA קרובה במפה, סרקו את הבקבוק והכניסו אותו למכונה. ההחזר הכספי ייכנס לארנק הדיגיטלי שלכם!',
  'איפה יש מכונות?': 'מכונות KASA ממוקמות ברחבי ישראל — בבנייני מגורים, קמפוסים, מרכזי קניות ומקומות עבודה. השתמשו במפה באפליקציה או באתר שלנו למציאת המכונה הקרובה.',
  'כמה מקבלים על בקבוק?': 'ההחזר תלוי בסוג ובגודל הבקבוק, בהתאם לחוק הפיקדון. בממוצע, בקבוק PET קטן — 0.25₪, בקבוק גדול — 0.50₪. עקבו אחרי המבצעים באפליקציה לבונוסים!',
  'כמה כסף מקבלים על כל בקבוק?': 'ההחזר תלוי בסוג ובגודל הבקבוק, בהתאם לחוק הפיקדון. בממוצע, בקבוק PET קטן — 0.25₪, בקבוק גדול — 0.50₪. עקבו אחרי המבצעים באפליקציה לבונוסים!',
  'איך מושכים כסף?': 'בארנק הדיגיטלי באפליקציה, לחצו על "משיכה" ובחרו את השיטה: העברה בנקאית, תשלום בבתי עסק שותפים, או תרומה לעמותה. ההעברה מתבצעת תוך 1-3 ימי עסקים.'
};

function sendQuickMsg(text) {
  addChatMsg(text, 'user');
  document.getElementById('quickBtns').style.display = 'none';
  setTimeout(() => {
    let response;
    if (currentLang === 'en' && typeof botResponsesEn !== 'undefined') {
      response = botResponsesEn[text] || 'Thanks for reaching out! A representative will get back to you soon. In the meantime, check the FAQ section.';
    } else {
      response = botResponses[text] || 'תודה על הפנייה! נציג שלנו יחזור אליכם בהקדם. בינתיים, בדקו את השאלות הנפוצות באתר.';
    }
    addChatMsg(response, 'bot');
  }, 800);
}

function sendChatMsg() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;
  
  addChatMsg(text, 'user');
  input.value = '';
  document.getElementById('quickBtns').style.display = 'none';
  
  setTimeout(() => {
    // Try to match
    let response = null;
    for (const [key, val] of Object.entries(botResponses)) {
      if (text.includes(key) || key.includes(text)) {
        response = val;
        break;
      }
    }
    
    if (!response) {
      if (currentLang === 'en' && typeof botResponsesEn !== 'undefined') {
        // English keyword matching
        const lc = text.toLowerCase();
        if (lc.includes('price') || lc.includes('cost') || lc.includes('money') || lc.includes('much')) {
          response = botResponsesEn['How much per bottle?'];
        } else if (lc.includes('machine') || lc.includes('where') || lc.includes('location') || lc.includes('find')) {
          response = botResponsesEn['Where are machines?'];
        } else if (lc.includes('start') || lc.includes('sign') || lc.includes('download') || lc.includes('begin')) {
          response = botResponsesEn['How do I start?'];
        } else if (lc.includes('withdraw') || lc.includes('bank') || lc.includes('transfer') || lc.includes('cash')) {
          response = botResponsesEn['How to withdraw?'];
        } else {
          response = 'Thanks for reaching out! 😊 I\'m not sure I understood. Try asking about: how to get started, machine locations, refund amounts, or withdrawals. For complex queries, contact us at: info@kasa-recycle.co.il';
        }
      } else {
        if (text.includes('מחיר') || text.includes('עלות') || text.includes('כסף')) {
          response = botResponses['כמה מקבלים על בקבוק?'];
        } else if (text.includes('מכונ') || text.includes('איפה') || text.includes('מיקום')) {
          response = botResponses['איפה יש מכונות?'];
        } else if (text.includes('התחל') || text.includes('הרשמ') || text.includes('הורד')) {
          response = botResponses['איך מתחילים?'];
        } else if (text.includes('משיכ') || text.includes('בנק') || text.includes('העבר')) {
          response = botResponses['איך מושכים כסף?'];
        } else {
          response = 'תודה על הפנייה! 😊 לא בטוח שהבנתי. נסו לשאול על: איך מתחילים, מיקומי מכונות, החזרים כספיים או משיכת כסף. לשאלות מורכבות, צרו קשר ב: info@kasa-recycle.co.il';
        }
      }
    }
    
    addChatMsg(response, 'bot');
  }, 1000);
}

function addChatMsg(text, sender) {
  const container = document.getElementById('chatMessages');
  const msg = document.createElement('div');
  msg.className = `chat-msg ${sender}`;
  msg.textContent = text;
  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
}

// ========== MAP ==========
function initMap() {
  const mapEl = document.getElementById('map');
  if (!mapEl) return;
  
  try {
    const map = new maplibregl.Map({
      container: 'map',
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [34.78, 32.08],
      zoom: 11,
      attributionControl: true
    });
    
    map.addControl(new maplibregl.NavigationControl(), 'top-left');
    
    const locations = [
      { lng: 34.7818, lat: 32.0853, name: 'KASA — דיזנגוף סנטר', desc: 'קומה -1, ליד הכניסה הראשית' },
      { lng: 34.7926, lat: 32.0697, name: 'KASA — עזריאלי', desc: 'מגדל העגול, לובי' },
      { lng: 34.7745, lat: 32.1041, name: 'KASA — אוניברסיטת תל אביב', desc: 'בניין שנקר, כניסה מערבית' },
      { lng: 34.7695, lat: 32.0505, name: 'KASA — נמל יפו', desc: 'ליד הנגרייה' },
      { lng: 34.8073, lat: 32.1150, name: 'KASA — רמת אביב מול', desc: 'קומת קרקע, כניסה צפונית' },
      { lng: 34.7550, lat: 32.0560, name: 'KASA — שוק הפשפשים', desc: 'רחוב עולי ציון 42' },
    ];
    
    locations.forEach(loc => {
      const el = document.createElement('div');
      el.style.cssText = 'width:36px;height:36px;background:#16803c;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;cursor:pointer;';
      el.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
      
      new maplibregl.Marker({ element: el })
        .setLngLat([loc.lng, loc.lat])
        .setPopup(new maplibregl.Popup({ offset: 25, className: 'kasa-popup' })
          .setHTML(`<div style="direction:rtl;text-align:right;padding:4px"><strong>${loc.name}</strong><br><small>${loc.desc}</small></div>`))
        .addTo(map);
    });
  } catch(e) {
    mapEl.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--color-text-muted);font-size:var(--text-sm);">המפה לא זמינה כרגע</div>';
  }
}

// ========== COUNTER ANIMATION ==========
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'));
        animateCounter(el, target);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.3 });
  
  counters.forEach(c => observer.observe(c));
}

function animateCounter(el, target) {
  const duration = 1500;
  const start = performance.now();
  
  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = Math.round(eased * target);
    el.textContent = current.toLocaleString('he-IL');
    
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      // Add + suffix for large numbers
      if (target >= 1000) {
        el.textContent = target.toLocaleString('he-IL') + '+';
      }
    }
  }
  
  requestAnimationFrame(update);
}

// ========== ACCESSIBILITY ==========
function toggleA11y() {
  const panel = document.getElementById('a11yPanel');
  const overlay = document.getElementById('a11yOverlay');
  const isOpen = panel.classList.toggle('open');
  overlay.classList.toggle('open', isOpen);
}

document.querySelector('[data-a11y-toggle]')?.addEventListener('click', toggleA11y);
document.getElementById('a11yOverlay')?.addEventListener('click', toggleA11y);

function toggleBodyClass(className, enabled) {
  document.body.classList.toggle(className, enabled);
}

function setFontSize(percent) {
  document.documentElement.style.fontSize = percent + '%';
  document.querySelectorAll('.a11y-font-btn').forEach((btn, i) => {
    btn.classList.toggle('active', 
      (percent === 100 && i === 0) || 
      (percent === 115 && i === 1) || 
      (percent === 130 && i === 2)
    );
  });
}

function toggleReadingGuide(enabled) {
  document.body.classList.toggle('a11y-reading-guide', enabled);
  if (enabled) {
    document.addEventListener('mousemove', moveReadingLine);
  } else {
    document.removeEventListener('mousemove', moveReadingLine);
  }
}

function moveReadingLine(e) {
  const line = document.getElementById('readingLine');
  if (line) {
    line.style.top = (e.clientY - 20) + 'px';
  }
}

// ========== SPA NAVIGATION ==========
function showPage(pageId) {
  document.getElementById('main-content').classList.add('hidden');
  document.querySelector('.footer').style.display = 'none';
  document.querySelectorAll('.page-section').forEach(p => p.classList.remove('active'));
  document.getElementById(pageId).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  lucide.createIcons();
}

function showMain() {
  document.querySelectorAll('.page-section').forEach(p => p.classList.remove('active'));
  document.getElementById('main-content').classList.remove('hidden');
  document.querySelector('.footer').style.display = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ========== GALLERY SLIDESHOW ==========
(function initGallery() {
  const track = document.getElementById('galleryTrack');
  const caption = document.getElementById('galleryCaption');
  const dotsContainer = document.getElementById('galleryDots');
  const prevBtn = document.getElementById('galleryPrev');
  const nextBtn = document.getElementById('galleryNext');
  const playBtn = document.getElementById('galleryPlayBtn');
  const playIcon = document.getElementById('galleryPlayIcon');
  const playText = document.getElementById('galleryPlayText');
  
  if (!track) return;
  
  const slides = track.querySelectorAll('.gallery-slide');
  const totalSlides = slides.length;
  let currentIndex = 0;
  let autoplayInterval = null;
  let isPlaying = true;
  
  // Create dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'gallery-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `\u05e9\u05e7\u05e3 ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  });
  
  function goToSlide(index) {
    currentIndex = index;
    // RTL: we move in positive direction since layout is RTL
    track.style.transform = `translateX(${currentIndex * 100}%)`;
    caption.textContent = slides[currentIndex].dataset.caption || '';
    dotsContainer.querySelectorAll('.gallery-dot').forEach((d, i) => {
      d.classList.toggle('active', i === currentIndex);
    });
  }
  
  function nextSlide() {
    goToSlide((currentIndex + 1) % totalSlides);
  }
  
  function prevSlide() {
    goToSlide((currentIndex - 1 + totalSlides) % totalSlides);
  }
  
  function startAutoplay() {
    stopAutoplay();
    autoplayInterval = setInterval(nextSlide, 4000);
    isPlaying = true;
    if (playIcon) playIcon.setAttribute('data-lucide', 'pause');
    if (playText) playText.textContent = '\u05e2\u05e6\u05d9\u05e8\u05d4';
    lucide.createIcons();
  }
  
  function stopAutoplay() {
    clearInterval(autoplayInterval);
    autoplayInterval = null;
    isPlaying = false;
    if (playIcon) playIcon.setAttribute('data-lucide', 'play');
    if (playText) playText.textContent = '\u05d4\u05e4\u05e2\u05dc\u05d4';
    lucide.createIcons();
  }
  
  // RTL: prev goes right (next slide), next goes left (prev slide)
  if (prevBtn) prevBtn.addEventListener('click', () => { nextSlide(); if (isPlaying) startAutoplay(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { prevSlide(); if (isPlaying) startAutoplay(); });
  if (playBtn) playBtn.addEventListener('click', () => isPlaying ? stopAutoplay() : startAutoplay());
  
  // Touch/swipe support
  let touchStartX = 0;
  let touchEndX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
  track.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    // RTL: swipe left = prev, swipe right = next
    if (Math.abs(diff) > 50) {
      if (diff > 0) prevSlide();
      else nextSlide();
      if (isPlaying) startAutoplay();
    }
  }, { passive: true });
  
  // Keyboard
  document.addEventListener('keydown', (e) => {
    const gallerySection = document.getElementById('gallery');
    if (!gallerySection) return;
    const rect = gallerySection.getBoundingClientRect();
    const inView = rect.top < window.innerHeight && rect.bottom > 0;
    if (!inView) return;
    // RTL: ArrowRight = next slide, ArrowLeft = prev slide
    if (e.key === 'ArrowRight') { nextSlide(); if (isPlaying) startAutoplay(); }
    if (e.key === 'ArrowLeft') { prevSlide(); if (isPlaying) startAutoplay(); }
  });
  
  // Start autoplay
  startAutoplay();
  
  // Pause on hover
  const slideshow = document.querySelector('.gallery-slideshow');
  if (slideshow) {
    slideshow.addEventListener('mouseenter', () => { if (isPlaying) { clearInterval(autoplayInterval); } });
    slideshow.addEventListener('mouseleave', () => { if (isPlaying) startAutoplay(); });
  }
})();

// ========== i18n LANGUAGE SWITCHER ==========
let currentLang = 'he';

function initI18n() {
  const saved = localStorage.getItem('kasa-lang');
  currentLang = saved || 'he';
  if (currentLang !== 'he') {
    setLanguage(currentLang);
  }
  // Language toggle button
  const btn = document.getElementById('langToggle');
  if (btn) {
    btn.addEventListener('click', () => {
      const newLang = currentLang === 'he' ? 'en' : 'he';
      setLanguage(newLang);
    });
  }
}

function setLanguage(lang) {
  currentLang = lang;
  const t = translations[lang];
  if (!t) return;

  // Update all data-i18n (textContent)
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (t[key] !== undefined) el.textContent = t[key];
  });

  // Update all data-i18n-html (innerHTML)
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const key = el.getAttribute('data-i18n-html');
    if (t[key] !== undefined) el.innerHTML = t[key];
  });

  // Update all data-i18n-placeholder
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (t[key] !== undefined) el.setAttribute('placeholder', t[key]);
  });

  // Update all data-i18n-aria (aria-label)
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria');
    if (t[key] !== undefined) el.setAttribute('aria-label', t[key]);
  });

  // Update gallery slide captions data attributes
  document.querySelectorAll('[data-i18n-caption]').forEach(el => {
    const key = el.getAttribute('data-i18n-caption');
    if (t[key] !== undefined) el.setAttribute('data-caption', t[key]);
  });

  // Update current gallery caption display
  const captionEl = document.getElementById('galleryCaption');
  if (captionEl) {
    const activeSlide = document.querySelector('.gallery-slide');
    if (activeSlide) {
      // Get current slide index from track transform
      const track = document.getElementById('galleryTrack');
      const slides = track ? track.querySelectorAll('.gallery-slide') : [];
      let idx = 0;
      if (track) {
        const transform = track.style.transform;
        const match = transform.match(/translateX\(([\d.]+)%\)/);
        if (match) idx = Math.round(parseFloat(match[1]) / 100);
      }
      if (slides[idx]) {
        captionEl.textContent = slides[idx].getAttribute('data-caption') || '';
      }
    }
  }

  // Update page title
  if (t['page-title']) document.title = t['page-title'];

  // Set dir and lang on html
  const root = document.documentElement;
  root.setAttribute('lang', lang);
  root.setAttribute('dir', lang === 'he' ? 'rtl' : 'ltr');

  // Toggle lang-en class on body
  document.body.classList.toggle('lang-en', lang === 'en');

  // Update blog arrow icon direction
  document.querySelectorAll('.blog-arrow-icon').forEach(icon => {
    icon.setAttribute('data-lucide', lang === 'en' ? 'arrow-right' : 'arrow-left');
  });

  // Update gallery nav arrows for LTR/RTL
  const galleryPrevIcon = document.querySelector('#galleryPrev i');
  const galleryNextIcon = document.querySelector('#galleryNext i');
  if (galleryPrevIcon) galleryPrevIcon.setAttribute('data-lucide', lang === 'en' ? 'chevron-left' : 'chevron-right');
  if (galleryNextIcon) galleryNextIcon.setAttribute('data-lucide', lang === 'en' ? 'chevron-right' : 'chevron-left');

  // Re-bind chatbot quick buttons with new language
  rebindQuickBtns(lang);

  // Re-create Lucide icons to pick up data-lucide changes
  lucide.createIcons();

  // Save preference
  localStorage.setItem('kasa-lang', lang);
}

function rebindQuickBtns(lang) {
  const quickBtns = document.querySelectorAll('.chat-quick-btn');
  const t = translations[lang];
  const quickKeyMap = {
    quick1: { he: 'איך מתחילים?', en: 'How do I start?' },
    quick2: { he: 'איפה יש מכונות?', en: 'Where are machines?' },
    quick3: { he: 'כמה מקבלים על בקבוק?', en: 'How much per bottle?' },
    quick4: { he: 'איך מושכים כסף?', en: 'How to withdraw?' },
  };
  quickBtns.forEach(btn => {
    const key = btn.getAttribute('data-quick-key');
    if (key && quickKeyMap[key]) {
      const msg = quickKeyMap[key][lang];
      // Clone to remove old event listeners
      const newBtn = btn.cloneNode(true);
      newBtn.addEventListener('click', () => sendQuickMsg(msg));
      btn.parentNode.replaceChild(newBtn, btn);
    }
  });
}

// ========== CONTACT FORM ==========
function handleContactForm(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  const origText = btn.innerHTML;
  btn.innerHTML = '<span>ההודעה נשלחה בהצלחה! ✓</span>';
  btn.style.background = 'var(--color-secondary)';
  setTimeout(() => {
    btn.innerHTML = origText;
    btn.style.background = '';
    e.target.reset();
    lucide.createIcons();
  }, 3000);
}
