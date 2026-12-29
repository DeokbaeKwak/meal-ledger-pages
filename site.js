// All sections stay readable with JavaScript disabled. No requests or persistent search history.
(() => {
  const links = [...document.querySelectorAll('.rail nav a')];
  const sections = links.map(a => document.querySelector(a.hash));
  const search = document.querySelector('.search');
  const field = search?.querySelector('input');
  let cancelFilter = () => {};
  const markChapter = () => {
    const visible = sections.filter(section => !section.hidden);
    const current = visible.filter(section => section.getBoundingClientRect().top <= 120).pop() || visible[0];
    for (const a of links) {
      if (current && a.hash === '#' + current.id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
  };
  if (field) {
    const results = document.querySelector('#results');
    const empty = document.querySelector('#empty');
    const rows = [...document.querySelectorAll('#questions details')];
    const normal = s => s.normalize('NFC').toLowerCase().replace(/\s/g, '');
    const index = rows.map(row => {
      const topic = row.closest('section').querySelector('h2').textContent;
      return normal(topic + ' ' + row.textContent);
    });
    const update = () => {
      const words = field.value.trim().split(/\s+/).map(normal).filter(Boolean);
      let n = 0;
      rows.forEach((row, i) => {
        row.hidden = !words.every(word => index[i].includes(word));
        if (!row.hidden) n++;
      });
      sections.forEach(section => section.hidden = !section.querySelector('details:not([hidden])'));
      results.hidden = !words.length;
      empty.hidden = n !== 0;
      results.querySelector('span').textContent = words.length ? '검색 결과 ' + n + '개' : '';
      markChapter();
    };
    field.addEventListener('input', update);
    cancelFilter = () => { field.value = ''; update(); };
    results.querySelector('button').addEventListener('click', () => {
      cancelFilter();
      field.focus();
    });
    links.forEach(a => a.addEventListener('click', cancelFilter));
    search.hidden = false;
    update();
  }
  // Open direct links from the policy and keep the browser's back/forward path usable.
  function showTarget() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('details')) {
      cancelFilter();
      target.open = true;
      target.scrollIntoView();
    } else if (target?.matches('section[hidden]')) {
      cancelFilter();
      target.scrollIntoView();
    }
    markChapter();
  }
  if (links.length) {
    window.addEventListener('hashchange', showTarget);
    window.addEventListener('scroll', markChapter, {passive: true});
    window.addEventListener('resize', markChapter);
    showTarget();
  }
})();
