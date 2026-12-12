(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const languageButton = $('#language-toggle');
  const menuButton = $('#menu-toggle');
  const nav = $('#site-nav');
  const search = $('#publication-search');
  const clearSearch = $('#clear-search');
  const typeSelect = $('#publication-type');
  const copyButton = $('#copy-email');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const filters = $('.filters');
  const filterButtons = $$('[data-filter]');

  let lang = 'en';
  let filter = 'selected';
  let copyTimer;
  try { if (localStorage.getItem('language') === 'zh') lang = 'zh'; } catch {}

  function renderWorks() {
    clearSearch.hidden = !search.value;
    window.renderPublications(lang, filter, search.value);
  }
  clearSearch.addEventListener('click', () => {
    search.value = '';
    renderWorks();
    search.focus({ preventScroll: true });
  });

  // The three research directions and their links are also available without JS.
  $$('a[data-work]').forEach(link => {
    const work = window.publications.find(item => item.id === link.dataset.work);
    if (work) link.title = work.title;
  });

  const certificateDialog = $('#certificate-dialog');
  const certificateImage = $('#certificate-image');
  let activeCertificate;

  // Only fetch a small image after a deliberate hover or keyboard focus.
  const preview = $('.certificate-preview');
  const canHover = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  let previewRow, previewTimer, dismissedRow;
  function dismissPreview() {
    if (!previewRow) return;
    clearTimeout(previewTimer);
    previewRow?.classList.remove('previewing');
    previewRow = null;
    preview.classList.remove('visible');
  }

  function requestPreview(row) {
    if (row === previewRow || row === dismissedRow || certificateDialog.open || activeCertificate) return;
    dismissPreview();
    previewRow = row;
    previewTimer = setTimeout(async () => {
      const link = row.querySelector('.certificate-action');
      const img = new Image();
      img.alt = '';
      img.src = link.href.replace(/\.webp$/, '-thumb.webp');
      try { await img.decode(); } catch { return; }
      if (previewRow !== row || certificateDialog.open) return;

      // Use the white space next to the button when available. On narrower screens
      // open above or below the current row, clear of the sticky navigation.
      const rect = row.getBoundingClientRect();
      const action = link.getBoundingClientRect();
      const copy = row.querySelector('.honor-copy').getBoundingClientRect();
      const top = $('.site-header').getBoundingClientRect().bottom;
      const gap = 12;
      const side = action.left - copy.right > 216;
      const above = rect.top - top;
      const below = window.innerHeight - rect.bottom;
      const up = above > below;
      const right = action.left - rect.left > 300 ? action.left - 20 : rect.right;
      const frame = 14; // two 6px mats and two 1px borders
      const space = side ? window.innerHeight - top : Math.max(above, below);
      const maxHeight = Math.min(270, space - 2 * gap - frame);
      const maxWidth = side ? Math.min(254, right - copy.right - gap - frame)
        : Math.min(280, right - rect.left - frame);
      if (maxHeight < 90 || maxWidth < 100) return;
      const scale = Math.min(maxWidth / img.naturalWidth, maxHeight / img.naturalHeight);
      const width = Math.round(img.naturalWidth * scale) + frame;
      const height = Math.round(img.naturalHeight * scale) + frame;
      preview.style.width = width + 'px';
      preview.style.left = right - width + 'px';
      const middle = (action.top + action.bottom - height) / 2;
      const aligned = Math.min(window.innerHeight - height - gap, Math.max(top + gap, middle));
      preview.style.top = (side ? aligned : up ? rect.top - height - gap : rect.bottom + gap) + 'px';
      preview.style.setProperty('--origin', side ? 'right center' : up ? '80% bottom' : '80% top');
      preview.replaceChildren(img);
      row.classList.add('previewing');
      preview.classList.add('visible');
    }, 145);
  }

  $$('.honor').forEach(row => {
    const link = row.querySelector('.certificate-action');
    // Use actual movement so scrolling a row under a stationary mouse won't pop it open.
    row.addEventListener('pointermove', event => {
      if (canHover.matches && event.pointerType !== 'touch' && !event.buttons) requestPreview(row);
    });
    function leaveRow() {
      if (previewRow === row) dismissPreview();
      if (dismissedRow === row) dismissedRow = null;
    }
    row.addEventListener('pointerleave', leaveRow);
    link.addEventListener('focus', () => {
      if (activeCertificate || certificateDialog.open) return;
      if (link.matches(':focus-visible')) requestAnimationFrame(() => {
        if (document.activeElement === link) requestPreview(row);
      });
    });
    link.addEventListener('blur', leaveRow);
  });
  window.addEventListener('scroll', dismissPreview, { passive: true });
  window.addEventListener('resize', dismissPreview);
  window.addEventListener('blur', dismissPreview);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && previewRow) {
      dismissedRow = previewRow;
      dismissPreview();
    }
  });
  function updateCertificate(link) {
    const title = lang === 'zh' ? link.dataset.titleZh : link.dataset.certificate;
    $('#certificate-title').textContent = title;
    $('#certificate-note').textContent = lang === 'zh' ? link.dataset.noteZh : link.dataset.noteEn;
    certificateImage.alt = lang === 'zh' ? title + '证书' : title + ' certificate';
    certificateImage.src = link.href;
    $('#certificate-original').href = link.href;
  }
  if (typeof certificateDialog.showModal === 'function') {
    document.querySelectorAll('a[data-certificate]').forEach(link => {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        dismissPreview();
        activeCertificate = link;
        updateCertificate(link);
        certificateDialog.showModal();
      });
    });
    $('#certificate-close').addEventListener('click', () => certificateDialog.close());
    certificateDialog.addEventListener('click', event => {
      if (event.target !== certificateDialog) return;
      const rect = certificateDialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) certificateDialog.close();
    });
    certificateDialog.addEventListener('close', () => {
      certificateImage.removeAttribute('src');
      activeCertificate?.focus({ preventScroll: true });
      activeCertificate = null;
    });
  }

  function setMenu(open, returnFocus = false) {
    nav.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    const labels = lang === 'zh' ? ['打开菜单', '关闭菜单'] : ['Open menu', 'Close menu'];
    menuButton.setAttribute('aria-label', labels[Number(open)]);
    if (returnFocus) menuButton.focus();
  }

  function applyLanguage() {
    dismissPreview();
    const chinese = lang === 'zh';
    document.documentElement.lang = chinese ? 'zh-CN' : 'en';
    document.title = chinese ? '冉怀瑾 | 计算机科学研究' : 'Huaijin Ran | Computer Science Research';
    $$('[data-en][data-zh]').forEach(el => { el.textContent = el.dataset[lang]; });
    $$('[data-en-aria][data-zh-aria]').forEach(el => {
      el.setAttribute('aria-label', chinese ? el.dataset.zhAria : el.dataset.enAria);
    });
    $$('[data-en-alt][data-zh-alt]').forEach(image => {
      image.alt = chinese ? image.dataset.zhAlt : image.dataset.enAlt;
    });
    languageButton.textContent = chinese ? 'English' : '中文';
    languageButton.lang = chinese ? 'en' : 'zh-CN';
    languageButton.setAttribute('aria-label', chinese ? 'Switch to English' : '切换到中文');
    search.placeholder = chinese ? '搜索研究成果' : 'Search publications';
    search.setAttribute('aria-label', search.placeholder);
    const total = window.publications.length;
    const selected = window.selectedPublicationIds.length;
    $('#selected-label').textContent = chinese
      ? `精选（${selected}/${total}）`
      : `Selected (${selected} of ${total})`;
    clearTimeout(copyTimer);
    $('#copy-status').textContent = '';
    setMenu(false);
    renderWorks();
  }

  // Match the nearest row across translations, including newly rendered publications.
  function readingPosition() {
    if (window.scrollY === 0) return () => {};
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      return () => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    }
    const top = $('.site-header').getBoundingClientRect().bottom;
    const candidates = $$('.hero, .updates, #publications, .publication-item, #research, .topic, #journey, .timeline article, #activities, .activities figure, #recognition, .honor, #contact');
    const nearest = candidates.reduce((best, el) => {
      const y = el.getBoundingClientRect().top;
      return Math.abs(y - top) < Math.abs(best.y - top) ? { el, y } : best;
    }, { y: Infinity });
    return () => {
      const row = nearest.el.isConnected ? nearest.el : document.getElementById(nearest.el.id);
      if (row) window.scrollBy({ top: row.getBoundingClientRect().top - nearest.y, behavior: 'instant' });
    };
  }

  languageButton.addEventListener('click', () => {
    const restorePosition = readingPosition();
    lang = lang === 'en' ? 'zh' : 'en';
    try { localStorage.setItem('language', lang); } catch {}
    applyLanguage();
    measureFilters();
    restorePosition();
  });
  menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) setMenu(false, true);
  });
  document.addEventListener('click', event => {
    if (nav.classList.contains('open') && !event.target.closest('.site-header')) setMenu(false);
  });
  // Follow visual order when the links move below the mobile menu toggle.
  const compactHeader = matchMedia('(max-width: 760px)');
  const headerActions = $('.header-actions');
  function orderNavigation() {
    setMenu(false);
    if (compactHeader.matches) headerActions.after(nav);
    else headerActions.before(nav);
  }
  orderNavigation();
  compactHeader.addEventListener('change', orderNavigation);
  $('.site-header').addEventListener('focusout', event => {
    if (nav.classList.contains('open') && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu(false);
  });

  // The lens and its ink move in opposite directions, so the labels never slide.
  const glass = $('.filter-glass');
  const ink = $('.filter-ink');
  const controls = [...filterButtons, typeSelect.parentElement];
  const labels = controls.map(() => ink.appendChild(document.createElement('span')));
  labels.at(-1).className = 'type-label';
  let slots, trackWidth, lens, lensFrame, drag;

  function paintLens(box) {
    lens = box;
    glass.style.transform = `translate(${box.x}px, ${box.y}px)`;
    glass.style.width = box.w + 'px';
    glass.style.height = box.h + 'px';
    glass.style.setProperty('--glint', (15 + 70 * (box.x + box.w / 2) / trackWidth) + '%');
    ink.style.transform = `translate(${-box.x}px, ${-box.y}px)`;
  }

  function positionLens(animate) {
    cancelAnimationFrame(lensFrame);
    const index = filterButtons.findIndex(button => button.dataset.filter === filter);
    const target = slots[index].w ? slots[index] : slots.at(-1);
    labels.at(-1).dataset.label = typeSelect.selectedOptions[0].textContent;
    const from = lens;
    if (!animate || reduceMotion.matches || !from || from.y !== target.y || from === target) {
      paintLens(target);
      return;
    }
    // Restart at the current geometry, even if another click interrupts the glide.
    const distance = Math.abs(target.x - from.x);
    const duration = Math.min(385, 260 + distance * .22);
    const start = performance.now();
    function glide(now) {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      if (t === 1 || reduceMotion.matches) return paintLens(target);
      const progress = 1 - (1 - t) ** 3 * (1 + 1.6 * t);
      const stretch = Math.min(distance * .27, 48) * Math.sin(Math.PI * t) * (1 - t);
      const w = from.w + (target.w - from.w) * progress + stretch;
      const x = from.x + (target.x - from.x) * progress - stretch / 2;
      paintLens({ x, y: target.y, w, h: target.h });
      lensFrame = requestAnimationFrame(glide);
    }
    lensFrame = requestAnimationFrame(glide);
  }

  function measureFilters() {
    if (drag) {
      drag = null;
      filters.classList.remove('dragging');
    }
    const group = filters.getBoundingClientRect();
    trackWidth = group.width || 1;
    slots = controls.map(control => {
      const r = control.getBoundingClientRect();
      return { x: r.left - group.left, y: r.top - group.top, w: r.width, h: r.height };
    });
    slots.forEach(({x, y, w, h}, i) => {
      const label = labels[i];
      label.hidden = !w;
      if (!w) return;
      if (filterButtons[i]) label.dataset.label = filterButtons[i].textContent;
      Object.assign(label.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    });
    positionLens(false);
    filters.classList.add('has-glass');
  }

  function setFilter(next, interactive = false) {
    const changed = filter !== next;
    filter = next;
    typeSelect.value = (filter === 'selected' || filter === 'all') ? '' : filter;
    typeSelect.parentElement.classList.toggle('active', Boolean(typeSelect.value));
    filterButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    });
    positionLens(interactive);
    renderWorks();
    if (interactive && changed && !reduceMotion.matches) {
      $$('.publication-list > li:nth-child(-n + 3)').forEach((row, i) => {
        row.animate?.([{ opacity: .55, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }],
          { duration: 195, delay: 20 * i, easing: 'ease-out', fill: 'backwards' });
      });
    }
  }

  function selectButton(button) {
    if (button.dataset.filter === 'selected') search.value = '';
    setFilter(button.dataset.filter, true);
  }

  // A horizontal drag previews the destination. Commit once on release so the
  // paper list stays still during the gesture. Native scrolling wins vertically.
  filters.addEventListener('pointerdown', event => {
    const button = event.target.closest('button');
    if (!button || !event.isPrimary || event.button !== 0) return;
    const row = slots[filterButtons.indexOf(button)].y;
    const choices = slots.slice(0, -1).filter(box => box.w && box.y === row);
    button.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, start: event.clientX, left: filters.getBoundingClientRect().left, choices };
  });
  filters.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId || !event.buttons) return;
    if (!drag.moved) {
      if (Math.abs(event.clientX - drag.start) < 6) return;
      filters.classList.add('dragging');
      drag.moved = true;
      cancelAnimationFrame(lensFrame);
    }
    const x = event.clientX - drag.left;
    const center = box => box.x + box.w / 2;
    const left = drag.choices.findLast(box => center(box) <= x) || drag.choices[0];
    const right = drag.choices.find(box => center(box) >= x) || drag.choices.at(-1);
    const t = left === right ? 0 : (x - center(left)) / (center(right) - center(left));
    drag.target = filterButtons[slots.indexOf(t < .5 ? left : right)];
    if (reduceMotion.matches) return;
    const bulge = 12 * Math.sin(Math.PI * t);
    paintLens({ x: left.x + (right.x - left.x) * t - bulge / 2, y: left.y,
      w: left.w + (right.w - left.w) * t + bulge, h: left.h });
  });
  function finishDrag(event) {
    if (drag?.id !== event.pointerId) return;
    filters.classList.remove('dragging');
    if (drag.moved && event.type === 'pointerup') {
      drag.target.focus({ preventScroll: true });
      selectButton(drag.target);
    } else if (drag.moved) positionLens(true);
    // The click generated after pointerup belongs to the captured start button.
    const finished = drag;
    setTimeout(() => { if (drag === finished) drag = null; }, 0);
  }
  filters.addEventListener('pointerup', finishDrag);
  filters.addEventListener('pointercancel', finishDrag);

  filterButtons.forEach(button => {
    button.addEventListener('click', event => {
      if (!event.detail || !drag?.moved) selectButton(button);
    });
    button.addEventListener('keydown', event => {
      const visible = filterButtons.filter(b => b.offsetWidth);
      const i = visible.indexOf(button);
      const next = { ArrowLeft: i - 1, ArrowRight: (i + 1) % visible.length, Home: 0, End: -1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      visible.at(next).focus({ preventScroll: true });
      selectButton(visible.at(next));
    });
  });
  typeSelect.addEventListener('change', () => setFilter(typeSelect.value || 'all', true));
  search.addEventListener('input', () => {
    if (search.value.trim() && filter === 'selected') setFilter('all');
    else renderWorks();
  });

  function revealWork(hash) {
    if (!hash.startsWith('#work-')) return;
    const id = hash.slice(6);
    if (!window.publications.some(item => item.id === id)) return;
    search.value = '';
    setFilter('all');
    const work = document.getElementById('work-' + id);
    work.focus({ preventScroll: true });
    work.scrollIntoView({ block: 'start' });
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#work-"]');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    revealWork(link.hash);
  });
  window.addEventListener('hashchange', () => revealWork(location.hash));

  copyButton.addEventListener('click', async () => {
    clearTimeout(copyTimer);
    const emailLink = $('.email-link');
    const email = decodeURIComponent(emailLink.getAttribute('href').replace(/^mailto:/i, '').split('?')[0]);
    const caption = copyButton.querySelector('[data-en][data-zh]') || copyButton.querySelector('span');
    const status = $('#copy-status');
    try {
      await navigator.clipboard.writeText(email);
      caption.textContent = lang === 'zh' ? '已复制' : 'Copied';
      status.textContent = lang === 'zh' ? '邮箱已复制到剪贴板。' : 'Email address copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(emailLink.firstChild);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      caption.textContent = lang === 'zh' ? '请手动复制' : 'Copy selected text';
      status.textContent = lang === 'zh' ? '邮箱地址已选中，请手动复制。' : 'Email address selected. Copy the selected text.';
    }
    copyTimer = setTimeout(() => {
      caption.textContent = lang === 'zh' ? '复制邮箱' : 'Copy email';
      status.textContent = '';
    }, 3000);
  });

  const navLinks = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const navSections = navLinks.map(link => document.getElementById(link.hash.slice(1)));
  let navFrame;
  function updateCurrentSection() {
    navFrame = null;
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const current = atEnd ? navSections.at(-1) : navSections.findLast(section =>
      section.getBoundingClientRect().top <= window.innerHeight * 0.25
    );
    navLinks.forEach(link => {
      const active = current && link.hash === '#' + current.id;
      link.classList.toggle('active', Boolean(active));
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleNavUpdate() {
    if (!navFrame) navFrame = requestAnimationFrame(updateCurrentSection);
  }
  window.addEventListener('scroll', scheduleNavUpdate, { passive: true });
  window.addEventListener('resize', scheduleNavUpdate);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleNavUpdate).observe(document.body);

  applyLanguage();
  document.documentElement.classList.add('js');
  measureFilters();
  if ('ResizeObserver' in window) {
    const sizes = new ResizeObserver(measureFilters);
    [filters, ...controls].forEach(control => sizes.observe(control));
  } else {
    window.addEventListener('resize', measureFilters);
    document.fonts?.ready.then(measureFilters);
  }
  scheduleNavUpdate();
  revealWork(location.hash);
})();
