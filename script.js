(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  const storage = { get(key) { try { return localStorage.getItem(key); } catch { return null; } }, set(key, value) { try { localStorage.setItem(key, value); } catch {} } };
  let lang = storage.get('language') === 'zh' ? 'zh' : 'en';
  let filter = 'selected';
  let topic = 'analysis';
  const topics = {
    analysis: { en: ['PROGRAM ANALYSIS & VERIFICATION', 'From code to confidence.', 'Static analysis, abstract interpretation, and formal reasoning for compilers, runtimes, and concurrent systems.'], zh: ['程序分析与验证', '从代码，到可信的结论。', '运用静态分析、抽象解释与形式化推理，探索编译器、运行时，以及并发与并行系统。'], labels: ['semantics', 'evidence', 'verification'] },
    security: { en: ['SOFTWARE SECURITY & PRIVACY', 'Security you can reason about.', 'Detecting compliance violations, analyzing side channels, and making the behavior of complex software easier to audit.'], zh: ['软件安全与隐私', '让安全建立在推理之上。', '识别软件合规问题、分析侧信道风险，让复杂软件的行为更易理解、审查与验证。'], labels: ['privacy', 'analysis', 'assurance'] },
    ai: { en: ['TRUSTWORTHY AI FOR SOFTWARE ENGINEERING', 'More capable. More accountable.', 'Studying LLM-assisted development, automated program repair, and the provenance of AI-generated code.'], zh: ['面向软件工程的可信人工智能', '更强大的能力，更清晰的责任。', '探索大语言模型辅助开发、自动化程序修复，以及 AI 生成代码的来源与可问责机制。'], labels: ['agents', 'provenance', 'accountability'] }
  };
  const topicWorks = {
    analysis: ['racecert', 'constantguard'],
    security: ['spectra-ndss', 'gdprbench'],
    ai: ['whowrotethispatch', 'msesta']
  };
  const topicWorkNames = { racecert: 'RaceCert', constantguard: 'ConstantGuard', 'spectra-ndss': 'SPECTRA', gdprbench: 'GDPRBench', whowrotethispatch: 'Who Wrote This Patch?', msesta: 'MSESTA' };
  const render = () => window.renderPublications?.(lang, filter, $('#publication-search').value);
  function selectTopic(next) {
    topic = next;
    const data = topics[topic][lang];
    $('#topic-kicker').textContent = data[0];
    $('#topic-title').textContent = data[1];
    $('#topic-description').textContent = data[2];
    $('.research-stage').dataset.active = topic;
    $('#research-panel').setAttribute('aria-labelledby', `tab-${topic}`);
    $$('.orbit-label').forEach((el, i) => { el.textContent = topics[topic].labels[i]; });
    $('.stage-index').textContent = `0${Object.keys(topics).indexOf(topic) + 1} / 03`;
    $$('[data-topic]').forEach(button => { const active = button.dataset.topic === topic; button.setAttribute('aria-selected', String(active)); button.tabIndex = active ? 0 : -1; });
    const works = $('#topic-works');
    if (works) {
      works.innerHTML = topicWorks[topic].map(id => {
        const work = window.publications?.find(item => item.id === id);
        if (!work) return '';
        const kind = work.kind?.[lang] ?? work.kind?.en ?? '';
        return `<a class="topic-work-link" href="#work-${escapeHTML(id)}" data-work="${escapeHTML(id)}" title="${escapeHTML(work.title)}"><span class="topic-work-title">${escapeHTML(topicWorkNames[id] ?? work.title)}</span><span class="topic-work-kind">${escapeHTML(kind)} <span aria-hidden="true">↗</span></span></a>`;
      }).join('');
    }
  }
  function closeMenu(restoreFocus = false) {
    $('#site-nav').classList.remove('open');
    $('#menu-toggle').setAttribute('aria-expanded', 'false');
    $('#menu-toggle').setAttribute('aria-label', lang === 'zh' ? '打开菜单' : 'Open menu');
    if (restoreFocus) $('#menu-toggle').focus();
  }
  function applyLanguage() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    $$('[data-en][data-zh]').forEach(el => { el.textContent = el.dataset[lang]; });
    $('#language-toggle').setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换到中文');
    $('#language-toggle').innerHTML = lang === 'zh' ? 'EN<span class="language-divider">/</span>中' : '中<span class="language-divider">/</span>EN';
    $('#publication-search').placeholder = lang === 'zh' ? '搜索论文' : 'Find a paper';
    $('#publication-search').setAttribute('aria-label', lang === 'zh' ? '搜索研究成果' : 'Search publications');
    $('#site-nav').setAttribute('aria-label', lang === 'zh' ? '主导航' : 'Main navigation');
    document.title = lang === 'zh' ? '冉怀瑾 — 以可信为本。' : 'Huaijin Ran — Software, with trust.';
    storage.set('language', lang);
    selectTopic(topic);
    closeMenu();
    render();
  }
  $('#language-toggle').addEventListener('click', () => { lang = lang === 'en' ? 'zh' : 'en'; applyLanguage(); });
  $('#menu-toggle').addEventListener('click', () => { const open = $('#site-nav').classList.toggle('open'); $('#menu-toggle').setAttribute('aria-expanded', String(open)); $('#menu-toggle').setAttribute('aria-label', lang === 'zh' ? (open ? '关闭菜单' : '打开菜单') : (open ? 'Close menu' : 'Open menu')); });
  $$('#site-nav a').forEach(link => link.addEventListener('click', () => closeMenu()));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && $('#site-nav').classList.contains('open')) closeMenu(true); });
  document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
  matchMedia('(min-width: 601px)').addEventListener('change', () => closeMenu());
  $$('[data-topic]').forEach(button => button.addEventListener('click', () => selectTopic(button.dataset.topic)));
  $('.research-tabs').addEventListener('keydown', event => {
    const buttons = $$('[data-topic]');
    let index = buttons.indexOf(document.activeElement);
    if (index < 0 || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = buttons.length - 1;
    else index = (index + (['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1) + buttons.length) % buttons.length;
    selectTopic(buttons[index].dataset.topic);
    buttons[index].focus();
  });
  function setFilter(next) {
    filter = next;
    $$('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
    $('#all-work').hidden = filter !== 'selected';
    render();
  }
  $$('[data-filter]').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));
  $('#publication-search').addEventListener('input', () => { if ($('#publication-search').value.trim() && filter === 'selected') setFilter('all'); else render(); });
  $('#all-work').addEventListener('click', () => { setFilter('all'); $('[data-filter="all"]').focus({ preventScroll: true }); });
  function revealWork(id, updateHash = true) {
    if (!window.publications?.some(item => item.id === id)) return;
    $('#publication-search').value = '';
    setFilter('all');
    const work = document.getElementById(`work-${id}`);
    if (!work) return;
    work.focus({ preventScroll: true });
    work.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    if (updateHash) {
      try { history.replaceState(null, '', `#work-${id}`); } catch {}
    }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-work]');
    if (!link) return;
    event.preventDefault();
    revealWork(link.dataset.work);
  });
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#work-')) revealWork(location.hash.slice(6), false);
  });
  let copyTimer;
  $('#copy-email').addEventListener('click', async () => {
    clearTimeout(copyTimer);
    try {
      const mailto = $('.email-link').getAttribute('href') ?? '';
      const email = decodeURIComponent(mailto.replace(/^mailto:/i, '').split('?')[0]);
      if (!/^mailto:/i.test(mailto) || !email) throw new Error('Email link unavailable');
      await navigator.clipboard.writeText(email);
      $('#copy-email span').textContent = lang === 'zh' ? '已复制' : 'Copied';
      $('#copy-status').textContent = lang === 'zh' ? '邮箱已复制到剪贴板' : 'Email copied to clipboard';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents($('.email-link').firstChild);
      selection.removeAllRanges(); selection.addRange(range);
      $('#copy-status').textContent = lang === 'zh' ? '请复制已选中的邮箱地址' : 'Select and copy the email address, or use the email link.';
      $('#copy-email span').textContent = lang === 'zh' ? '请手动复制' : 'Select & copy';
    }
    copyTimer = setTimeout(() => { $('#copy-email span').textContent = lang === 'zh' ? '复制邮箱' : 'Copy email'; $('#copy-status').textContent = ''; }, 3000);
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { $$('#site-nav a').forEach(link => { const active = link.hash === `#${entry.target.id}`; link.classList.toggle('active', active); if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); }); } });
    }, { rootMargin: '-15% 0px -65% 0px', threshold: 0 });
    $$('main section[id]').forEach(section => observer.observe(section));
  }
  applyLanguage();
  if (location.hash.startsWith('#work-')) revealWork(location.hash.slice(6), false);
})();


