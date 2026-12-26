/* Zeev Sport - one A4 landscape page per lesson/workout, native print-to-PDF. */
(function () {
  if (window.__zeevPdfFixLoaded) return;
  window.__zeevPdfFixLoaded = true;
  var style = document.createElement('style');
  style.textContent = [
    '#print-root{display:none}',
    '@media print{',
    '@page{size:A4 landscape;margin:6mm}',
    'html,body{background:#fff!important;margin:0!important;padding:0!important}',
    'body>*:not(#print-root){display:none!important}',
    '#print-root{display:block!important;direction:rtl;text-align:right;background:#fff;color:#111;font-family:Arial,Helvetica,sans-serif}',
    '#print-root .export-area,#print-root #gym-output,#print-root #annual-output{width:100%!important;max-width:100%!important;height:auto!important;max-height:none!important;overflow:visible!important;box-shadow:none!important;border:none!important;padding:0!important;margin:0!important;background:#fff!important}',
    '#print-root *{animation:none!important;transition:none!important;box-sizing:border-box;max-width:100%!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}',
    '#print-root table{width:100%!important;table-layout:fixed!important;border-collapse:collapse!important;font-size:11px!important;line-height:1.35!important}',
    '#print-root thead{display:table-header-group!important}',
    '#print-root tr{break-inside:avoid!important;page-break-inside:avoid!important}',
    '#print-root th,#print-root td{padding:4px 5px!important;overflow-wrap:break-word!important;word-break:normal!important;white-space:normal!important;vertical-align:top!important}',
    '#print-root p,#print-root div,#print-root span,#print-root li{overflow-wrap:break-word!important;word-break:normal!important}',
    '#print-root h1{font-size:20px!important}#print-root h2{font-size:16px!important}#print-root h3{font-size:13px!important}',
    '#print-root .a4-sheet{width:100%!important;max-width:100%!important;height:auto!important;max-height:none!important;overflow:visible!important;box-shadow:none!important;padding:0!important;margin:0!important;break-inside:avoid!important;page-break-inside:avoid!important}',
    '#print-root .print-page{height:197mm!important;overflow:hidden!important;break-inside:avoid!important;page-break-inside:avoid!important;break-after:page!important;page-break-after:always!important;margin:0!important;padding:0!important}',
    '#print-root .print-page:last-child{break-after:auto!important;page-break-after:auto!important}',
    '#print-root img{max-width:100%!important;height:auto!important}#print-root #annual-output{display:block!important;gap:0!important}',
    '}'
  ].join('\n');
  document.head.appendChild(style);
  function activeKind(){var p=document.querySelector('.tab-panel.active');var id=p?p.id:'';
    if(id.indexOf('annual')>-1)return 'annual';if(id.indexOf('crossfit')>-1)return 'crossfit';
    if(id.indexOf('gym')>-1)return 'gym';if(id.indexOf('ai')>-1)return 'ai';return 'single';}
  function sourceFor(kind){var map={single:'single-export-area',annual:'annual-output',crossfit:'cf-export-area',gym:'gym-output',ai:'ai-export-area'};if(kind==='annual'&&window.__annualFull){var d=document.createElement('div');d.id='annual-output';d.innerHTML=window.__annualFull;return d;}return document.getElementById(map[kind]);}
  var NAMES={single:'מערך שיעור',annual:'תוכנית שנתית',crossfit:'קרוספיט',gym:'חדר כושר',ai:'מערך שיעור'};
  function toast(m){if(typeof window.showToast==='function')window.showToast(m);}
  function cleanClone(src){
    var clone=src.cloneNode(true);clone.classList.remove('hidden');
    clone.querySelectorAll('button,.no-print,script').forEach(function(el){el.remove();});
    var orig=src.querySelectorAll('textarea,input,select');
    clone.querySelectorAll('textarea,input,select').forEach(function(field,i){
      var o=orig[i],val='';
      if(o){if(o.tagName==='SELECT')val=o.options[o.selectedIndex]?o.options[o.selectedIndex].text:'';
        else if(o.type==='date'&&o.value){var d=o.value.split('-');val=d.length===3?d[2]+'/'+d[1]+'/'+d[0]:o.value;}
        else if(o.type==='checkbox'||o.type==='radio')val=o.checked?'✓':'';else val=o.value||'';}
      var s=document.createElement('span');s.textContent=val;s.style.whiteSpace='pre-wrap';field.replaceWith(s);});
    clone.querySelectorAll('*').forEach(function(el){el.style.animation='none';el.style.transition='none';el.style.maxHeight='none';
      if(el.classList.contains('overflow-x-auto'))el.style.overflow='visible';});
    return clone;}
  function printPDF(src,title){
    if(!src||!src.textContent.trim()){toast('יש להפיק קודם תוכן, ואז להוריד PDF');return;}
    var old=document.getElementById('print-root');if(old)old.remove();
    var root=document.createElement('div');root.id='print-root';root.setAttribute('dir','rtl');
    root.appendChild(cleanClone(src));document.body.appendChild(root);
    /* Measure at A4 landscape width and shrink to fit exactly one page height. */
    root.style.cssText='display:block;position:fixed;left:-12000px;top:0;width:1060px;background:#fff;direction:rtl;text-align:right;font-family:Arial,sans-serif';
    root.querySelectorAll('table').forEach(function(t){t.style.width='100%';t.style.tableLayout='fixed';t.style.fontSize='11px';});
    var sheets=root.querySelectorAll('#annual-output>.a4-sheet');
    var targets=sheets.length?Array.prototype.slice.call(sheets):[root.firstElementChild];if(sheets.length){targets.forEach(function(t){var w=document.createElement('div');w.className='print-page';t.parentNode.insertBefore(w,t);w.appendChild(t);});}
    targets.forEach(function(t){if(!t)return;if(sheets.length>3){t.style.zoom='0.72';return;}var h=t.scrollHeight;if(h>710)t.style.zoom=String(Math.max(0.42,710/h));});
    root.style.cssText='';
    var oldTitle=document.title;document.title=title+' - זאב ניסים';
    toast('בחלון שנפתח בחר: שמור כ-PDF (A4 לרוחב)');
    function cleanup(){root.style.display='none';document.title=oldTitle;window.removeEventListener('afterprint'leanup);}
    window.addEventListener('afterprint',cleanup);
    if(location.search.indexOf('pdfpreview')>-1){root.style.cssText='display:block;position:fixed;inset:0;overflow:auto;z-index:99999;background:#fff;padding:24px;direction:rtl;text-align:right;font-family:Arial,sans-serif';}else{setTimeout(function(){if(location.search.indexOf('pdfpreview=1')>-1){root.style.cssText='display:block;position:fixed;inset:0;overflow:auto;background:#fff;z-index:99999;padding:20px;direction:rtl';}else{window.print();}},400);}}
  function exportWord(src,filename){
    if(!src||!src.textContent.trim()){toast('יש להפיק קודם תוכן, ואז להוריד ל-Word');return;}
    var clone=cleanClone(src);
    clone.querySelectorAll('.a4-sheet').forEach(function(s){s.style.pageBreakAfter='always';});
    var html="<html><head><meta charset='utf-8'><style>@page{size:A4 landscape;margin:1cm}body{direction:rtl;text-align:right;font-family:Arial,sans-serif;font-size:12pt}table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:1px solid #334155;padding:5px;vertical-align:top;word-break:break-word}th{background:#e2e8f0}</style></head><body dir='rtl'>"+clone.outerHTML+'</body></html>';
    var blob=new Blob(['\ufeff',html],{type:'application/msword'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(a.href);},4000);toast('הקובץ הורד ל-Word!');}
  document.addEventListener('click',function(e){
    var btn=e.target.closest?e.target.closest('button'):null;if(!btn)return;
    var text=(btn.textContent||'').trim();
    if(btn.id==='btn-download-info-pdf'){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
      printPDF(document.getElementById('infographic-content'),'אינפוגרפיקה');return;}
    if(btn.id==='btn-infographic'&&activeKind()==='gym'){
      var src=sourceFor('gym');
      if(src&&src.textContent.trim()){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
        var content=document.getElementById('infographic-content'),modal=document.getElementById('infographic-modal');
        if(content&&modal){content.innerHTML='';content.appendChild(cleanClone(src));modal.classList.remove('hidden');modal.classList.add('flex');}}
      return;}
    if(text.indexOf('PDF')>-1){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
      var kind=activeKind();
      if(kind==='annual'){var out=sourceFor('annual');
        if(out&&!out.textContent.trim()&&typeof window.generateAnnualPlan==='function')window.generateAnnualPlan();}
      printPDF(sourceFor(kind),NAMES[kind]);return;}
    if(text.indexOf('Word')>-1){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
      var k=activeKind();exportWord(sourceFor(k),NAMES[k].replace(/ /g,'_')+'_זאב_ניסים.doc');}
  },true);
})();

;(function(){var s=document.createElement('style');s.textContent='@media print{#print-root{position:static!important;overflow:visible!important;height:auto!important;max-height:none!important;inset:auto!important;padding:0!important}html,body{height:auto!important;max-height:none!important;overflow:visible!important}}';document.head.appendChild(s);})();

(function(){var s=document.createElement('style');s.textContent=[
'#print-root table{border:2px solid #111!important;border-collapse:collapse!important}',
'#print-root th,#print-root td{border:1.5px solid #111!important;padding:5px 6px!important;vertical-align:top!important}',
'#print-root th{background:#c8102e!important;color:#fff!important;font-weight:800!important;text-align:center!important;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}',
'#print-root tr:nth-child(even) td{background:#f7f7f7!important;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}',
'@media print{#print-root table{border:2px solid #111!important}#print-root th,#print-root td{border:1.5px solid #111!important}}'
].join('\n');document.head.appendChild(s)})();
