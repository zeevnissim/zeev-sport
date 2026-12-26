/* Zeev Sport - reliable PDF / print / Word export for every tab. */
(function () {
  if (window.__zeevPdfFixLoaded) return;
  window.__zeevPdfFixLoaded = true;

  var style = document.createElement('style');
  style.textContent = [
    '@media print {',
    '  @page { size: A4 portrait; margin: 7mm; }',
    '  html,body { background:#fff !important; }',
    '  header, .no-print, #toast, #infographic-modal { display:none !important; }',
    '  main { max-width:100% !important; padding:0 !important; margin:0 !important; }',
    '  .tab-panel { display:none !important; }',
    '  .tab-panel.active { display:block !important; }',
    '  .a4-sheet { max-height:none !important; height:auto !important; overflow:visible !important;',
    '    box-shadow:none !important; width:100% !important; max-width:100% !important;',
    '    padding:8px 10px !important; margin:0 !important; break-inside:auto !important; page-break-inside:auto !important; }',
    '  #annual-output { display:block !important; }',
    '  #annual-output > .a4-sheet { break-after:page !important; page-break-after:always !important; }',
    '  #annual-output > .a4-sheet:last-child { break-after:auto !important; page-break-after:auto !important; }',
    '  #panel-gym > *:not(#gym-output) { display:none !important; }',
    '  #gym-output { display:block !important; }',
    '  table { width:100% !important; table-layout:fixed !important; border-collapse:collapse !important; }',
    '  thead { display:table-header-group !important; }',
    '  tr { break-inside:avoid !important; page-break-inside:avoid !important; }',
    '  th,td { overflow-wrap:anywhere !important; word-break:break-word !important; }',
    '  * { animation:none !important; transition:none !important; -webkit-print-color-adjust:exact; print-color-adjust:exact; }',
    '}'
  ].join('\n');
  document.head.appendChild(style);

  function activeKind() {
    var p = document.querySelector('.tab-panel.active');
    var id = p ? p.id : '';
    if (id.indexOf('annual') > -1) return 'annual';
    if (id.indexOf('crossfit') > -1) return 'crossfit';
    if (id.indexOf('gym') > -1) return 'gym';
    if (id.indexOf('ai') > -1) return 'ai';
    return 'single';
  }
  function sourceFor(kind) {
    var map = { single:'single-export-area', annual:'annual-output', crossfit:'cf-export-area',
                gym:'gym-output', ai:'ai-export-area' };
    return document.getElementById(map[kind]);
  }
  var NAMES = { single:'מערך_שיעור', annual:'תוכנית_שנתית', crossfit:'קרוספיט', gym:'חדר_כושר', ai:'מערך_שיעור' };

  function toast(msg) { if (typeof window.showToast === 'function') window.showToast(msg); }

  function cleanClone(src) {
    var clone = src.cloneNode(true);
    clone.removeAttribute('id');
    clone.classList.remove('hidden');
    clone.querySelectorAll('button, .no-print, script').forEach(function (el) { el.remove(); });
    var origFields = src.querySelectorAll('textarea, input, select');
    var cloneFields = clone.querySelectorAll('textarea, input, select');
    cloneFields.forEach(function (field, i) {
      var orig = origFields[i];
      var val = '';
      if (orig) {
        if (orig.tagName === 'SELECT') val = orig.options[orig.selectedIndex] ? orig.options[orig.selectedIndex].text : '';
        else if (orig.type === 'date' && orig.value) {
          var d = orig.value.split('-'); val = d.length === 3 ? d[2] + '/' + d[1] + '/' + d[0] : orig.value;
        } else if (orig.type === 'checkbox' || orig.type === 'radio') val = orig.checked ? '✓' : '';
        else val = orig.value || '';
      }
      var span = document.createElement('span');
      span.textContent = val;
      span.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;';
      field.replaceWith(span);
    });
    clone.querySelectorAll('*').forEach(function (el) {
      el.style.animation = 'none';
      el.style.transition = 'none';
      el.style.maxHeight = 'none';
      if (el.style.overflowX === 'auto' || el.classList.contains('overflow-x-auto')) el.style.overflow = 'visible';
    });
    clone.querySelectorAll('table').forEach(function (t) {
      t.style.width = '100%'; t.style.tableLayout = 'fixed'; t.style.borderCollapse = 'collapse';
    });
    clone.querySelectorAll('th, td').forEach(function (c) {
      c.style.overflowWrap = 'anywhere'; c.style.wordBreak = 'break-word';
    });
    clone.querySelectorAll('img').forEach(function (img) { img.style.maxWidth = '100%'; });
    return clone;
  }

  function exportPDF(src, filename, landscape, onePage) {
    if (!src || !src.textContent.trim()) { toast('יש להפיק קודם תוכן, ואז להוריד PDF'); return; }
    if (typeof window.html2pdf === 'undefined') { window.print(); return; }
    toast('מייצא PDF ברור ומלא...');
    var width = landscape ? 1040 : 740;
    var targetH = landscape ? 720 : 1055;
    var wrap = document.createElement('div');
    wrap.setAttribute('dir', 'rtl');
    wrap.style.cssText = 'position:fixed;top:0;left:-12000px;width:' + width + 'px;background:#fff;z-index:-1;';
    var clone = cleanClone(src);
    clone.style.cssText += ';width:' + width + 'px;max-width:' + width + 'px;height:auto;max-height:none;overflow:visible;' +
      'background:#fff;box-sizing:border-box;padding:14px 16px;margin:0;box-shadow:none;direction:rtl;text-align:right;';
    wrap.appendChild(clone);
    document.body.appendChild(wrap);
    var done = function () { wrap.remove(); };
    var start = function () {
      var h = clone.scrollHeight || clone.offsetHeight;
      if (onePage && h > targetH) {
        var zoom = Math.max(0.5, targetH / h);
        clone.style.zoom = String(zoom);
      }
      window.html2pdf().set({
        margin: 6,
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        pagebreak: { mode: ['css', 'legacy'], avoid: 'tr' },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false,
                       windowWidth: width + 80, scrollX: 0, scrollY: 0 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: landscape ? 'landscape' : 'portrait' }
      }).from(clone).save().then(function () {
        done(); toast('ה-PDF הורד בהצלחה!');
      }).catch(function () { done(); window.print(); });
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ setTimeout(start, 250); });
    else setTimeout(start, 350);
  }

  function exportWord(src, filename) {
    if (!src || !src.textContent.trim()) { toast('יש להפיק קודם תוכן, ואז להוריד ל-Word'); return; }
    var clone = cleanClone(src);
    clone.querySelectorAll('.a4-sheet').forEach(function (s) { s.style.pageBreakAfter = 'always'; });
    var html = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:word'>" +
      "<head><meta charset='utf-8'><style>body{direction:rtl;text-align:right;font-family:Arial,sans-serif;font-size:12pt}" +
      "table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:1px solid #334155;padding:5px;vertical-align:top;word-break:break-word}" +
      "th{background:#e2e8f0}</style></head><body dir='rtl'>" + clone.outerHTML + '</body></html>';
    var blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    toast('הקובץ הורד ל-Word!');
  }

  function handlePDF() {
    var kind = activeKind();
    if (kind === 'annual') {
      var out = sourceFor('annual');
      if (out && !out.textContent.trim() && typeof window.generateAnnualPlan === 'function') window.generateAnnualPlan();
      toast('בחלון ההדפסה בחר: שמור כ-PDF');
      setTimeout(function () { window.print(); }, 300);
      return;
    }
    exportPDF(sourceFor(kind), NAMES[kind] + '_זאב_ניסים.pdf', false, true);
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('button') : null;
    if (!btn) return;
    var text = (btn.textContent || '').trim();
    if (btn.id === 'btn-download-info-pdf') {
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      exportPDF(document.getElementById('infographic-content'), 'אינפוגרפיקה_זאב_ניסים.pdf', true, true);
      return;
    }
    if (btn.id === 'btn-infographic' && activeKind() === 'gym') {
      var src = sourceFor('gym');
      if (src && src.textContent.trim()) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        var content = document.getElementById('infographic-content');
        var modal = document.getElementById('infographic-modal');
        if (content && modal) {
          content.innerHTML = '';
          content.appendChild(cleanClone(src));
          modal.classList.remove('hidden'); modal.classList.add('flex');
        }
      }
      return;
    }
    if (text.indexOf('PDF') > -1) {
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      handlePDF();
      return;
    }
    if (text.indexOf('Word') > -1) {
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      var kind = activeKind();
      exportWord(sourceFor(kind), NAMES[kind] + '_זאב_ניסים.doc');
    }
  }, true);
})();
