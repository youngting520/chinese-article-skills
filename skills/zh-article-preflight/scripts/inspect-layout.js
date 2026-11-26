() => {
  const visible = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible';
  const selectors = ['#js_content', '#post-content', '.markdown-body', 'article', 'main'];
  const root = selectors.flatMap(s => [...document.querySelectorAll(s)].filter(visible))[0] || document.body;
  const short = s => s.trim().replace(/\s+/g, ' ').slice(0, 80);
  const headings = [...root.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(visible);
  const issues = new Map();
  function report(type, el, detail) {
    if (!issues.has(type)) issues.set(type, { type, count: 0, examples: [] });
    const group = issues.get(type);
    group.count++;
    if (group.examples.length >= 10) return;
    const h = headings.findLast(h => h === el || (h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING));
    group.examples.push({ section: h ? short(h.textContent) : '导言或导航', detail });
  }

  // Use block edges so a separator or an empty intervening paragraph counts in the gap.
  function previousBlock(el) {
    let separator = false;
    for (let level = el; level && level !== root; level = level.parentElement) {
      for (let prev = level.previousElementSibling; prev; prev = prev.previousElementSibling) {
        if (!visible(prev)) continue;
        if (prev.matches('hr,[role="separator"]')) { separator = true; continue; }
        if (prev.textContent.trim() || prev.matches('img,figure,video') || prev.querySelector('img,video')) return { prev, separator };
      }
    }
  }
  const headingGaps = [];
  for (const h of headings.filter(h => h.matches('h2,h3'))) {
    const previous = previousBlock(h);
    if (!previous) continue;
    const { prev, separator } = previous;
    const a = prev.getBoundingClientRect(), b = h.getBoundingClientRect();
    if (a.right <= b.left || a.left >= b.right || a.bottom > b.top) continue;
    const beforePx = Math.round(b.top - a.bottom);
    headingGaps.push({ heading: short(h.textContent), beforePx });
    const style = getComputedStyle(prev);
    const linePx = parseFloat(style.lineHeight) || 1.5 * parseFloat(style.fontSize);
    if (separator && beforePx > 3 * linePx)
      report('section-gap-review', h, { beforePx, previousEnd: prev.textContent.trim().replace(/\s+/g, ' ').slice(-55) });
  }

  const links = new Set([...root.querySelectorAll('a[href]'), ...document.querySelectorAll('nav a[href^="#"], aside a[href^="#"]')]);
  for (const a of links) {
    if (!visible(a)) continue;
    const href = a.getAttribute('href').trim();
    const labelledBy = (a.getAttribute('aria-labelledby') || '').split(/\s+/).map(id => document.getElementById(id)?.textContent || '').join('');
    const name = [a.textContent, a.getAttribute('aria-label'), labelledBy, a.title, ...[...a.querySelectorAll('img')].map(i => i.alt)]
      .find(s => s && s.trim());
    if (!name) report('link-name', a, short(href));
    if (!href) { report('empty-href', a, short(name || '')); continue; }
    if (href === '#') {
      const topLink = /^(?:top$|(?:back|scroll|go|return) to (?:the )?top\b)|(?:页首|页顶|顶部|回到开头|返回开头)/i.test((name || '').trim());
      if (!topLink && !a.matches('[role="button"],[onclick],[aria-controls],[aria-expanded],[aria-haspopup]'))
        report('placeholder-link-review', a, short(name || '#'));
      continue;
    }
    let url;
    try { url = new URL(href, document.baseURI); } catch { report('invalid-url', a, short(href)); continue; }
    if (url.href.split('#')[0] !== location.href.split('#')[0] || !url.hash) continue;
    let id = url.hash.slice(1).split(':~:')[0];
    try { id = decodeURIComponent(id); } catch { /* Literal percent in a fragment. */ }
    if (!id || id.toLowerCase() === 'top') continue;
    const target = document.getElementById(id) || [...document.getElementsByName(id)].find(el => el.tagName === 'A');
    if (!target) report('missing-anchor', a, short((name || '') + ' → #' + id));
  }
  for (const img of [...root.querySelectorAll('img')].filter(visible)) {
    if (!img.hasAttribute('alt') && !img.matches('[role="presentation"],[role="none"],[aria-hidden="true"]'))
      report('missing-alt', img, short(img.getAttribute('src') || img.getAttribute('data-src') || '图片'));
    if (img.currentSrc && img.complete && !img.naturalWidth) report('failed-image', img, short(img.alt || img.currentSrc));
  }

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode, el = node.parentElement;
    if (!node.data.includes('／') || !visible(el) || el.closest('pre,code,kbd,samp,script,style,svg,math,q,blockquote,textarea')) continue;
    const prose = node.data.replace(/https?:\/\/[^\s「」“”<>]+|「[^」]*」|“[^”]*”/gu, '');
    for (const match of prose.matchAll(/／/gu)) report('fullwidth-slash', el, short(prose.slice(Math.max(0,match.index-20),match.index+22)));
  }
  for (const t of [...root.querySelectorAll('table')].filter(visible)) {
    const cells = [...(t.rows[0]?.cells || [])];
    if (cells.length !== 2 || !cells.every(c => c.tagName === 'TH' && c.colSpan === 1)) continue;
    if (![...t.rows].some(r => r.cells.length === 2 && [...r.cells].every(c => c.querySelector('img')))) continue;
    const widths = cells.map(c => c.getBoundingClientRect().width);
    const tableWidth = t.getBoundingClientRect().width;
    if (Math.abs(widths[0] - widths[1]) > tableWidth * 0.1 || tableWidth - widths[0] - widths[1] > 8)
      report('paired-image-table-review', t, { columns: cells.map(c => short(c.textContent)), widths: widths.map(Math.round), tableWidth: Math.round(tableWidth) });
  }
  const viewport = document.documentElement.clientWidth;
  return { scope: root.id || root.tagName, viewport, horizontalOverflowPx: Math.max(0,document.documentElement.scrollWidth - viewport),
    headingGaps, issues: [...issues.values()] };
}
