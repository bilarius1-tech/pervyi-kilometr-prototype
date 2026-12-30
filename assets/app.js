(() => {
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

  // ===== 1. DESKTOP MEGA MENU (hover + safe gap + click + keyboard + Esc) =====
  const megaTrigger = $('#megaTrigger');
  const megaPanel = $('#megaPanel');
  const megaBackdrop = $('#megaBackdrop');
  const megaWrap = $('#megaWrap');
  let closeTimer = null;
  let openedByHoverAt = 0;

  function setMegaTop() {
    const header = $('#siteHeader');
    if (header && megaPanel) {
      megaPanel.style.top = header.getBoundingClientRect().bottom + 'px';
    }
  }
  function openMega(byHover = false) {
    if (window.innerWidth < 960) { openSheet('servicesSheet'); return; }
    clearTimeout(closeTimer);
    setMegaTop();
    const wasOpen = megaPanel.classList.contains('is-open');
    megaPanel.classList.add('is-open');
    megaBackdrop.classList.add('is-open');
    megaTrigger.setAttribute('aria-expanded', 'true');
    if (byHover && !wasOpen) openedByHoverAt = Date.now();
  }
  function closeMega(immediate = false) {
    clearTimeout(closeTimer);
    const doClose = () => {
      megaPanel.classList.remove('is-open');
      megaBackdrop.classList.remove('is-open');
      megaTrigger.setAttribute('aria-expanded', 'false');
    };
    if (immediate) doClose();
    else closeTimer = setTimeout(doClose, 200);
  }

  if (megaTrigger && megaPanel) {
    megaTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      if (window.innerWidth < 960) { openSheet('servicesSheet'); return; }
      const isOpen = megaPanel.classList.contains('is-open');
      if (isOpen && Date.now() - openedByHoverAt > 400) closeMega(true);
      else openMega(false);
    });
    megaWrap.addEventListener('mouseenter', () => { if (window.innerWidth >= 960) openMega(true); });
    megaWrap.addEventListener('mouseleave', () => { if (window.innerWidth >= 960) closeMega(false); });
    megaPanel.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    megaPanel.addEventListener('mouseleave', () => { if (window.innerWidth >= 960) closeMega(false); });
    megaBackdrop.addEventListener('click', () => closeMega(true));
    window.addEventListener('resize', () => { if (megaPanel.classList.contains('is-open')) setMegaTop(); });
  }

  // «Каталог услуг» buttons: mobile opens the services sheet, desktop scrolls to the catalog
  $$('[data-open-mega]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (window.innerWidth < 960) openSheet('servicesSheet');
      else {
        const el = $('#services');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Quick category tiles / footer links: show that group in the catalog and scroll to it
  $$('[data-goto-group]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const id = el.getAttribute('data-goto-group');
      $$('.filter-pill').forEach(p => p.classList.toggle('is-active', p.getAttribute('data-filter') === 'all'));
      $$('.svc-card').forEach(card => card.classList.remove('is-hidden'));
      const card = $('#grp-' + id);
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // ===== 2. MOBILE BOTTOM SHEETS (MEGA MENU + QUICK CALL) =====
  const sheetOverlay = $('#sheetOverlay');
  let activeSheet = null;

  function openSheet(id) {
    const el = $('#' + id);
    if (!el) return;
    if (activeSheet && activeSheet !== el) activeSheet.classList.remove('is-open');
    activeSheet = el;
    sheetOverlay.classList.add('is-open');
    el.classList.add('is-open');
    document.body.classList.add('sheet-open');
    if (id === 'servicesSheet') {
      setTabActive('services');
    } else if (id === 'callSheet') {
      setTabActive('call');
    }
  }
  function closeSheets() {
    if (activeSheet) activeSheet.classList.remove('is-open');
    activeSheet = null;
    sheetOverlay.classList.remove('is-open');
    document.body.classList.remove('sheet-open');
  }

  sheetOverlay.addEventListener('click', closeSheets);
  $$('[data-close-sheet]').forEach(btn => btn.addEventListener('click', closeSheets));
  $$('[data-open-sheet]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openSheet(btn.getAttribute('data-open-sheet'));
    });
  });

  // Keyboard Escape closes everything
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMega(true);
      closeSheets();
    }
  });

  // Mobile Mega Menu Accordions
  $$('.sheet-group-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const grp = btn.closest('.sheet-group');
      const open = grp.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  // Mobile Mega Menu Live Search
  const searchInput = $('#mobServiceSearch');
  const searchClear = $('#mobSearchClear');
  const searchEmpty = $('#mobSearchEmpty');

  function runSearch(q) {
    const term = q.trim().toLowerCase();
    searchClear.classList.toggle('is-vis', term.length > 0);
    let totalMatches = 0;
    $$('.sheet-group').forEach(grp => {
      const gName = (grp.getAttribute('data-group-name') || '').toLowerCase();
      const items = $$('.sheet-item-btn', grp);
      let gMatches = 0;
      items.forEach(item => {
        const txt = item.textContent.toLowerCase();
        const ok = !term || txt.includes(term) || gName.includes(term);
        item.classList.toggle('is-hidden', !ok);
        if (ok) gMatches++;
      });
      grp.classList.toggle('is-hidden', gMatches === 0);
      if (term && gMatches > 0) grp.classList.add('is-open');
      totalMatches += gMatches;
    });
    searchEmpty.classList.toggle('is-vis', totalMatches === 0);
  }
  if (searchInput) {
    searchInput.addEventListener('input', (e) => runSearch(e.target.value));
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      runSearch('');
      searchInput.focus();
    });
  }

  // ===== 3. HOMEPAGE SERVICES CATEGORY FILTER PILLS =====
  $$('.filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const cat = pill.getAttribute('data-filter');
      $$('.filter-pill').forEach(p => p.classList.toggle('is-active', p === pill));
      $$('.svc-card').forEach(card => {
        const match = cat === 'all' || card.getAttribute('data-cat') === cat;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  // ===== 4. PRE-FILL LEAD FORM FROM ANY SERVICE OR BRAND =====
  const serviceSelect = $('#leadService');
  const brandInput = $('#leadBrand');
  const leadFormSection = $('#lead-form');

  function selectServiceAndScroll(serviceLabel) {
    closeMega(true);
    closeSheets();
    if (serviceSelect && serviceLabel) {
      let matched = false;
      for (const opt of serviceSelect.options) {
        if (opt.value === serviceLabel || opt.textContent.trim() === serviceLabel) {
          serviceSelect.value = opt.value;
          matched = true;
          break;
        }
      }
      if (!matched) {
        const opt = document.createElement('option');
        opt.value = serviceLabel;
        opt.textContent = serviceLabel;
        serviceSelect.appendChild(opt);
        serviceSelect.value = serviceLabel;
      }
      serviceSelect.classList.remove('is-flash');
      void serviceSelect.offsetWidth;
      serviceSelect.classList.add('is-flash');
      setTimeout(() => serviceSelect.classList.remove('is-flash'), 1600);
    }
    if (leadFormSection) {
      leadFormSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => { $('#leadName')?.focus({ preventScroll: true }); }, 500);
    }
  }

  $$('[data-service]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      selectServiceAndScroll(el.getAttribute('data-service'));
    });
  });

  // Brand selection chips (both in Brands bar and inside Form)
  function setBrand(brand) {
    if (brandInput) brandInput.value = brand;
    $$('.brand-chip').forEach(ch => ch.classList.toggle('is-active', ch.getAttribute('data-brand') === brand));
  }
  $$('.brand-chip').forEach(ch => {
    ch.addEventListener('click', () => setBrand(ch.getAttribute('data-brand')));
  });
  $$('[data-pick-brand]').forEach(btn => {
    btn.addEventListener('click', () => {
      setBrand(btn.getAttribute('data-pick-brand'));
      if (leadFormSection) leadFormSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // ===== 5. MOBILE BOTTOM TAB BAR ACTIVE STATE =====
  function setTabActive(key) {
    $$('.mob-tab[data-tab]').forEach(t => t.classList.toggle('is-active', t.getAttribute('data-tab') === key));
  }
  $$('.mob-tab[data-scroll]').forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      closeSheets();
      const target = tab.getAttribute('data-scroll');
      setTabActive(tab.getAttribute('data-tab'));
      if (target === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
      else {
        const el = $(target);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Sync active tab on scroll
  const sectionsMap = [
    { id: 'contacts', tab: 'contacts' },
    { id: 'lead-form', tab: 'lead' },
    { id: 'services', tab: 'services' },
  ];
  window.addEventListener('scroll', () => {
    if (activeSheet) return;
    const y = window.scrollY + 260;
    let current = 'home';
    for (const s of sectionsMap) {
      const el = $('#' + s.id);
      if (el && el.offsetTop <= y) { current = s.tab; break; }
    }
    setTabActive(current);
  }, { passive: true });

  // ===== 6. SHARED LEAD FORM DEMO SUBMISSION =====
  const form = $('#sharedLeadForm');
  const formStatus = $('#formStatus');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#leadName').value.trim();
      const phone = $('#leadPhone').value.trim();
      const consent = $('#leadConsent').checked;
      const svc = serviceSelect.value;
      const brand = brandInput.value || 'Не указана';
      const station = $('#leadStation').value;

      if (!name || phone.replace(/\D/g, '').length < 10) {
        formStatus.className = 'form-status is-err';
        formStatus.textContent = 'Укажите имя и корректный номер телефона для обратной связи.';
        return;
      }
      if (!consent) {
        formStatus.className = 'form-status is-err';
        formStatus.textContent = 'Необходимо подтвердить согласие на обработку персональных данных.';
        return;
      }
      formStatus.className = 'form-status is-ok';
      formStatus.textContent = `Демо-заявка сформирована (никуда не отправляется): «${svc}», техника: ${brand}, станция: ${station}. Мастер-приёмщик свяжется по номеру ${phone}.`;
      showToast('Демо-заявка проверена и принята');
    });
  }

  // ===== 7. DEMO TOAST FOR AUXILIARY LINKS =====
  let toastTimer = null;
  const toastEl = $('#toast');
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-vis');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-vis'), 2800);
  }
  $$('[data-demo-msg]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      showToast(el.getAttribute('data-demo-msg'));
    });
  });
})();
