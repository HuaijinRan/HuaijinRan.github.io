(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const languageButton = $('#language-toggle');
  const menuButton = $('#menu-toggle');
  const nav = $('#site-nav');
  const tabs = $$('.research-tabs [data-topic]');
  const search = $('#publication-search');
  const allWorkButton = $('#all-work');
  const copyButton = $('#copy-email');
  const topics = {
    analysis: {
      en: ['When is a path guaranteed to win?', 'I study how to certify a route’s cost or the order of two arrivals when measurements are uncertain.'],
      zh: ['什么条件下能保证一条路径胜出？', '当测量存在不确定性时，我研究怎样验证一条路径的成本，或判断两条路径的到达先后。'],
      works: [
        ['robust-path-certificates', 'Robust path certificates', '路径鲁棒性证书'],
        ['racecert', 'RaceCert', 'RaceCert']
      ]
    },
    security: {
      en: ['What can code tell us about security and privacy?', 'I use static analysis to infer how smart contracts behave and annotated Android code to evaluate tools that detect privacy violations.'],
      zh: ['从代码中能看出哪些安全与隐私问题？', '我用静态分析推断智能合约的行为，也用经过标注的 Android 代码评估工具识别隐私违规的能力。'],
      works: [
        ['spectra-ndss', 'SPECTRA', 'SPECTRA'],
        ['gdprbench', 'GDPR-Bench-Android', 'GDPR-Bench-Android']
      ]
    },
    ai: {
      en: ['How can we trace the origin of an AI-generated patch?', 'I study what a patch’s behavior reveals about its origin and how much evidence a code watermark can provide.'],
      zh: ['怎样追溯 AI 生成的补丁？', '我研究能否通过补丁的行为追溯其来源，以及代码水印能为来源判断提供多少证据。'],
      works: [
        ['whowrotethispatch', 'Who Wrote This Patch?', 'Who Wrote This Patch?'],
        ['watermarkparadox', 'The Watermark Paradox', 'The Watermark Paradox']
      ]
    }
  };

  let lang = 'en';
  let topic = 'analysis';
  let filter = 'selected';
  let copyTimer;
  try { if (localStorage.getItem('language') === 'zh') lang = 'zh'; } catch {}

  function renderWorks() {
    window.renderPublications(lang, filter, search.value);
  }

  function selectTopic(next) {
    topic = next;
    const data = topics[topic];
    const [title, description] = data[lang];
    $('#topic-title').textContent = title;
    $('#topic-description').textContent = description;
    $('.research-stage').dataset.active = topic;
    tabs.forEach(button => {
      const active = button.dataset.topic === topic;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      if (active) $('#research-panel').setAttribute('aria-labelledby', button.id);
    });
    const links = data.works.map(([id, en, zh]) => {
      const work = window.publications.find(item => item.id === id);
      const link = document.createElement('a');
      link.className = 'topic-work-link';
      link.href = '#work-' + id;
      link.dataset.work = id;
      link.title = work.title;
      const name = document.createElement('span');
      name.className = 'topic-work-title';
      name.textContent = lang === 'zh' ? zh : en;
      const kind = document.createElement('span');
      kind.className = 'topic-work-kind';
      kind.textContent = work.kind[lang] + ' ';
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';
      kind.append(arrow);
      link.append(name, kind);
      return link;
    });
    $('#topic-works').replaceChildren(...links);
  }


  const certificateDialog = $('#certificate-dialog');
  const certificateImage = $('#certificate-image');
  let activeCertificate;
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
    nav.setAttribute('aria-label', chinese ? '主导航' : 'Main navigation');
    clearTimeout(copyTimer);
    $('#copy-status').textContent = '';
    setMenu(false);
    selectTopic(topic);
    renderWorks();
  }

  languageButton.addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    try { localStorage.setItem('language', lang); } catch {}
    applyLanguage();
  });
  menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) setMenu(false, true);
  });
  document.addEventListener('click', event => {
    if (nav.classList.contains('open') && !event.target.closest('.site-header')) setMenu(false);
  });
  matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));

  tabs.forEach(button => button.addEventListener('click', () => selectTopic(button.dataset.topic)));
  $('.research-tabs').setAttribute('aria-orientation', 'horizontal');
  $('.research-tabs').addEventListener('keydown', event => {
    const current = tabs.indexOf(event.target);
    if (current < 0) return;
    let next;
    switch (event.key) {
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      case 'ArrowLeft': next = (current + tabs.length - 1) % tabs.length; break;
      case 'ArrowRight': next = (current + 1) % tabs.length; break;
      default: return;
    }
    event.preventDefault();
    selectTopic(tabs[next].dataset.topic);
    tabs[next].focus();
  });

  function setFilter(next) {
    filter = next;
    $$('[data-filter]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    });
    allWorkButton.hidden = filter !== 'selected';
    renderWorks();
  }

  $$('[data-filter]').forEach(button => {
    button.addEventListener('click', () => setFilter(button.dataset.filter));
  });
  search.addEventListener('input', () => {
    if (search.value.trim() && filter === 'selected') setFilter('all');
    else renderWorks();
  });
  allWorkButton.addEventListener('click', () => {
    setFilter('all');
    $('[data-filter="all"]').focus();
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
  scheduleNavUpdate();
  revealWork(location.hash);
})();
