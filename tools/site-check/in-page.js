// Runs inside the page. Every function returns plain data; site-qc.mjs decides what is a problem.
window.HHQC = (() => {
  const vis = el => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false;
    return el.checkVisibility ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : true; };
  const name = el => { let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; else if (typeof el.className === 'string' && el.className.trim()) s += '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.');
    const t = (el.innerText || el.getAttribute('aria-label') || el.getAttribute('src') || '').trim().replace(/\s+/g, ' ').slice(0, 50); return t ? `${s} "${t}"` : s; };
  // One box per line of text
  const lines = el => { const out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (!n.data.trim()) continue; const r = document.createRange(); r.selectNodeContents(n);
      for (const b of r.getClientRects()) { if (b.width < 1) continue; const l = out.find(x => Math.abs((x.top + x.bottom) / 2 - (b.top + b.bottom) / 2) < b.height * .5);
        if (l) { l.left = Math.min(l.left, b.left); l.right = Math.max(l.right, b.right); l.top = Math.min(l.top, b.top); l.bottom = Math.max(l.bottom, b.bottom); }
        else out.push({ left: b.left, right: b.right, top: b.top, bottom: b.bottom }); } }
    return out.sort((a, b) => a.top - b.top); };
  const boxed = el => { const c = getComputedStyle(el); return el.tagName === 'IMG' || c.backgroundImage !== 'none' || !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || (parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== 'none'); };
  const inBook = el => !!el.closest('.spread,.hb-book,.book,[aria-hidden="true"]');

  function layout(vw) {
    const p = [], add = (kind, detail) => p.push([kind, detail]), all = [...document.querySelectorAll('body *')];
    const over = document.documentElement.scrollWidth - vw;
    if (over > 1) { const w = all.filter(e => vis(e) && e.getBoundingClientRect().right > vw + .5 && getComputedStyle(e).position !== 'fixed').slice(0, 3).map(name); add('page slides sideways', `${over}px too wide: ${w.join(' | ')}`); }
    // one short word alone on the last line of a heading, label or button
    for (const el of document.querySelectorAll('h1,h2,h3,.eyebrow,.btn,button,nav a')) { if (!vis(el) || inBook(el) || el.closest('.ws-alts,.ws-more,.st-steps') || el.children.length > 1 || el.querySelector('b,small,div')) continue;
      const l = lines(el); if (l.length < 2) continue; const last = l[l.length - 1], widest = Math.max(...l.map(x => x.right - x.left));
      if ((last.right - last.left) < widest * .15) add('one word left alone on a line', name(el));
      if (/^(A|BUTTON)$/.test(el.tagName) && l.length > 2) add('button text on three or more lines', name(el)); }
    // buttons that touch or cover something
    const tap = all.filter(e => e.matches('a.btn,button,.pager,input,select,textarea') && vis(e) && !e.closest('.spread,.hb-book,[aria-hidden="true"]') && !(e.matches('input') && e.closest('label')));
    for (const e of tap) { const s = e.previousElementSibling; if (!s || !vis(s) || !boxed(s) && !s.matches('.spread,.hb-stage')) continue; if (/absolute|fixed|sticky/.test(getComputedStyle(e).position + getComputedStyle(s).position)) continue;
      const a = s.getBoundingClientRect(), b = e.getBoundingClientRect(); if (a.left >= b.right || b.left >= a.right) continue; const gap = b.top - a.bottom;
      if (gap > -b.height && gap < 4 && (boxed(e) || e.matches('.pager')) && !e.closest('.seg,.look-nav')) add('button touches what is above it', `${name(e)} is ${gap.toFixed(0)}px under ${name(s)}`); }
    for (let i = 0; i < tap.length; i++) for (let j = i + 1; j < tap.length; j++) { const x = tap[i], y = tap[j]; if (x.contains(y) || y.contains(x)) continue;
      if (/fixed|sticky/.test(getComputedStyle(x).position + getComputedStyle(y).position) || x.closest('.p-bar,header') || y.closest('.p-bar,header')) continue;
      const a = x.getBoundingClientRect(), b = y.getBoundingClientRect(), w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 3 && h > 3) { const cx = (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2; add('two buttons on top of each other', `${name(x)} and ${name(y)} (${w.toFixed(0)}x${h.toFixed(0)}px)`); } }
    for (const el of all) { if (!vis(el)) continue; const c = getComputedStyle(el);
      const own = [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim());
      if (own && !inBook(el) && !el.closest('.p-bar')) {
        if (/hidden|clip/.test(c.overflowX + c.overflowY) && c.position !== 'absolute' && c.webkitLineClamp === 'none' && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 4) && el.clientWidth > 2) add(c.textOverflow === 'ellipsis' ? 'text shortened with dots' : 'text cut off', name(el));
        if (parseFloat(c.fontSize) < 11 && !el.closest('svg')) add('text smaller than 11px', `${parseFloat(c.fontSize).toFixed(1)}px ${name(el)}`); }
      if (el.matches('textarea') && (el.value || el.placeholder) && el.clientHeight > 20 && el.scrollHeight > el.clientHeight + 6) add('message cut off in its box', `${name(el)}${el.id || ''} needs ${el.scrollHeight}px, has ${el.clientHeight}px`);
      if (el.matches('textarea,select,input[type=text],input:not([type])') && /^(monospace|arial)$/i.test(c.fontFamily)) add('form box without our style', name(el) + (el.id || ''));
      if (vw < 700 && el.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]):not([type=color]),select,textarea') && parseFloat(c.fontSize) < 16) add('iPhone zooms in when this box is tapped', `${parseFloat(c.fontSize)}px ${name(el)}${el.id || ''}`);
      if (el.tagName === 'IMG' && el.complete && el.naturalWidth && !/svg/.test(el.currentSrc) && !inBook(el)) { const w = el.clientWidth, h = el.clientHeight; if (w > 40 && h > 40) {
        if (c.objectFit === 'fill' && Math.abs((w / h) / (el.naturalWidth / el.naturalHeight) - 1) > .04) add('picture stretched', `${el.getAttribute('src')} shown ${w}x${h}, is ${el.naturalWidth}x${el.naturalHeight}`);
        const need = c.objectFit === 'cover' ? Math.max(w / el.naturalWidth, h / el.naturalHeight) : w / el.naturalWidth; if (need > 1.15) add('picture blurry', `${el.getAttribute('src')} is ${el.naturalWidth}px wide, shown at ${w}px`); } } }
    const cap = [...document.querySelectorAll('.book .notice,.hb-note,.notice')].filter(vis), mine = document.getElementById('mine');
    if (mine) for (const n of cap) if (/details above|names above|above and watch/i.test(n.innerText) && mine.getBoundingClientRect().top > n.getBoundingClientRect().top) add('says "above" but it is below', n.innerText.slice(0, 110));
    return p; }

  function facts() {
    const ids = {}, dup = []; document.querySelectorAll('[id]').forEach(e => { if (e.closest('svg')) return; ids[e.id] = (ids[e.id] || 0) + 1; if (ids[e.id] === 2) dup.push(e.id); });
    const spy = [...document.querySelectorAll('a[href]')].map(a => ({ raw: a.getAttribute('href'), href: a.href, text: (a.innerText || '').trim().slice(0, 40), seen: vis(a) }));
    return { dup, links: spy, text: document.body.innerText + '\n' + [...document.querySelectorAll('[placeholder],[aria-label],[alt],[title]')].map(e => [e.placeholder, e.getAttribute('aria-label'), e.alt, e.title].filter(Boolean).join('\n')).join('\n'), broken: [...document.images].filter(i => i.complete && !i.naturalWidth && i.getAttribute('src')).map(i => i.getAttribute('src')),
      anchors: spy.filter(l => /^#./.test(l.raw) && !document.getElementById(decodeURIComponent(l.raw.slice(1)))).map(l => `${l.raw} "${l.text}"`) }; }

  // The open spread of a sample book: pages, their words, and anything lying on the words
  // svg.big, svg.pile and .huge are left out: letters as tall as the page on purpose
  function spread() {
    const box = [...document.querySelectorAll('.spread,.hb-spread')].filter(e => vis(e) && !e.closest('.st-peek'))[0]; if (!box) return null; const out = [];
    const full = box.closest('.hb,.book') || box.parentElement;
    const label = (full.querySelector('.pager span,.hb-count') || {}).textContent || '';
    const sb = box.getBoundingClientRect(); const pages = [...box.querySelectorAll(':scope > .page, :scope > .hb-pg')], text = [];
    for (const img of box.querySelectorAll('img')) if (img.complete && !img.naturalWidth) out.push(['picture missing in a book', img.getAttribute('src')]); else if (!img.complete) out.push(['picture did not load in time', img.getAttribute('src')]);
    const arrows = [...full.querySelectorAll('.look-nav')].filter(vis).map(a => a.getBoundingClientRect());
    // the words of both pages are compared together: when a layout breaks, the left page's words can land on the right page's (Dec 25)
    const boxes = [];
    for (const pg of pages) { const p0 = pg.getBoundingClientRect(), r = pg.querySelector('.tag,[class*=tag]') ? { left: sb.left, right: sb.right, top: p0.top, bottom: p0.bottom, width: p0.width } : p0, w = document.createTreeWalker(pg, NodeFilter.SHOW_TEXT); let n, least = 99; // size 0 = the logo's name, there for screen readers only
      while ((n = w.nextNode())) { if (!n.data.trim() || /^Inside of the cover\. Blank/.test(n.data.trim()) /* a note on the screen, not printed */ || !n.parentElement || !vis(n.parentElement) || n.parentElement.closest('style,script,title,svg.big,svg.pile,.huge,.ph-slot,.ph-add,[data-ph]') || /^(\+|(Your|Add a|Their) photo)$/i.test(n.data.trim())) continue; text.push(n.data.trim());
        const rg = document.createRange(); rg.selectNodeContents(n); const fs = parseFloat(getComputedStyle(n.parentElement).fontSize); if (fs && !n.parentElement.closest('svg')) least = Math.min(least, fs);
        // a name inside a picture across two pages (a door sign, a team shirt) is drawn on both and cut at the fold: each page keeps its own piece
        const half = /wide-/.test(pg.className) && n.parentElement.closest('.name-tags') || n.parentElement.closest('.pl-squad .pl-nm'), cut = b => { const x = Math.max(b.left, p0.left), y = Math.min(b.right, p0.right); return { left: x, right: y, top: b.top, bottom: b.bottom, width: y - x, height: b.height }; };
        for (const c of rg.getClientRects()) { const b = half ? cut(c) : c; if (b.width < 2 || b.height > p0.height * .5) continue; /* one word as tall as the page, on purpose (BECAUSE!) */ const sl = Math.min(4, b.height * .2);
          if (b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - sl || b.bottom > r.bottom + sl) out.push(['words run off the page in a book', `"${n.data.trim().slice(0, 60)}"`]);
          for (const a of arrows) if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3) out.push(['arrow covers words in a book', `"${n.data.trim().slice(0, 60)}"`]);
          boxes.push([n.parentElement.closest('p,h1,h2,h3,h4,li,.tag,figcaption,div') || n.parentElement, b, n.data.trim()]); } }
      out.push(['_font', +(least / r.width * 100).toFixed(2)]); }
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const [e, a, s] = boxes[i], [f, b, t] = boxes[j]; if (e === f || e.contains(f) || f.contains(e)) continue;
        const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top), x = Math.min(a.right, b.right) - Math.max(a.left, b.left); if (x > 3 && h > Math.min(a.height, b.height) * .45) out.push(['words on top of other words in a book', `"${s.slice(0, 30)}" and "${t.slice(0, 30)}"`]); }
    return { label, text: text.join(' '), out, n: pages.length, html: box.innerHTML.length }; }
  return { layout, facts, spread };
})();
