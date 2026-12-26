/* Zeev Sport - Gym AI tab + Annual plan AI (uses existing /api/gemini server function) */
(function () {
  if (window.__zeevGymAiLoaded) return;
  window.__zeevGymAiLoaded = true;

  var SYS = 'אתה מאמן כושר ומורה לחינוך גופני מנוסה בישראל. ענה בעברית בלבד, בצורה מסודרת וברורה, עם כותרות (##), רשימות וטבלאות Markdown כשמתאים. אל תמציא עובדות רפואיות; הוסף הערת בטיחות קצרה כשמתאים.';

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function inline(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'); }

  function renderMarkdown(md) {
    var lines = String(md || '').replace(/\r/g, '').split('\n');
    var html = '', inList = false, table = [];
    function closeList() { if (inList) { html += '</ul>'; inList = false; } }
    function flushTable() {
      if (!table.length) return;
      var rows = table.filter(function (r) { return !/^\|[\s:|-]+\|$/.test(r.trim()); });
      if (rows.length) {
        html += '<div style="overflow-x:auto"><table class="ai-table">';
        rows.forEach(function (r, i) {
          var cells = r.trim().replace(/^\||\|$/g, '').split('|');
          html += '<tr>' + cells.map(function (c) {
            return (i === 0 ? '<th>' : '<td>') + inline(c.trim()) + (i === 0 ? '</th>' : '</td>');
          }).join('') + '</tr>';
        });
        html += '</table></div>';
      }
      table = [];
    }
    lines.forEach(function (line) {
      var t = line.trim();
      if (/^\|.*\|$/.test(t)) { closeList(); table.push(t); return; }
      flushTable();
      if (!t || /^-{3,}$/.test(t)) { closeList(); return; }
      if (/^###\s+/.test(t)) { closeList(); html += '<h4>' + inline(t.replace(/^###\s+/, '')) + '</h4>'; }
      else if (/^##\s+/.test(t)) { closeList(); html += '<h3>' + inline(t.replace(/^##\s+/, '')) + '</h3>'; }
      else if (/^#\s+/.test(t)) { closeList(); html += '<h3>' + inline(t.replace(/^#\s+/, '')) + '</h3>'; }
      else if (/^[-*•]\s+/.test(t)) { if (!inList) { html += '<ul>'; inList = true; } html += '<li>' + inline(t.replace(/^[-*•]\s+/, '')) + '</li>'; }
      else if (/^\d+[.)]\s+/.test(t)) { if (!inList) { html += '<ul>'; inList = true; } html += '<li>' + inline(t) + '</li>'; }
      else { closeList(); html += '<p>' + inline(t) + '</p>'; }
    });
    flushTable(); closeList();
    return html;
  }

  function callGemini(prompt) {
    return fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: prompt, systemPrompt: SYS })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) {
        if (!r.ok) throw new Error((data && data.error) || ('שגיאת שרת ' + r.status));
        var parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
        var text = (parts || []).map(function (p) { return p.text || ''; }).join('');
        if (!text) throw new Error('לא התקבלה תשובה. נסה שוב.');
        return text;
      });
    });
  }

  function downloadWord(title, el) {
    var body = '<html dir="rtl" lang="he"><head><meta charset="utf-8"><title>' + esc(title) + '</title>' +
      '<style>body{font-family:Arial,sans-serif;direction:rtl;text-align:right;font-size:11px;line-height:1.3}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:2px 4px;text-align:right}th{background:#eef2ff}</style></head><body>' +
      '<h1>' + esc(title) + '</h1><p>עורך: זאב ניסים</p>' + el.innerHTML + '</body></html>';
    var blob = new Blob(['\ufeff' + body], { type: 'application/msword' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = title + '.doc';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  function printEl(title, el) {
    var w = window.open('', '_blank');
    if (!w) { alert('הדפדפן חסם חלון חדש. אפשר חלונות קופצים ונסה שוב.'); return; }
    w.document.write('<html dir="rtl" lang="he"><head><meta charset="utf-8"><title>' + esc(title) + '</title>' +
      '<style>body{font-family:Arial,sans-serif;direction:rtl;padding:8px;font-size:11px;line-height:1.3}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:2px 4px;text-align:right}th{background:#eef2ff}</style></head><body>' +
      '<h1>' + esc(title) + '</h1><p>עורך: זאב ניסים</p>' + el.innerHTML + '</body></html>');
    w.document.close(); w.focus();
    setTimeout(function () { w.print(); }, 300);
  }

  function downloadPdf(title, el) {
    if (typeof window.html2pdf === 'function') {
      window.html2pdf().set({ margin: 10, filename: title + '.pdf', html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } }).from(el).save();
    } else { printEl(title, el); }
  }

  function wireExport(prefix, title) {
    var out = document.getElementById(prefix + '-output');
    document.getElementById(prefix + '-word').addEventListener('click', function () { downloadWord(title, out); });
    document.getElementById(prefix + '-pdf').addEventListener('click', function () { downloadPdf(title, out); });
    document.getElementById(prefix + '-print').addEventListener('click', function () { printEl(title, out); });
  }

  var fieldCls = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400';
  var labelCls = 'block text-sm font-bold text-slate-700 mb-1';
  var btnCls = 'rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white shadow hover:bg-indigo-700 disabled:opacity-50';
  var ghostCls = 'rounded-xl border border-slate-300 bg-white px-4 py-2 font-bold text-slate-700 hover:bg-slate-50';

  function exportBar(prefix) {
    return '<div id="' + prefix + '-export" class="mt-4 hidden flex-wrap gap-2">' +
      '<button type="button" id="' + prefix + '-word" class="' + ghostCls + '">📄 הורד ל-Word</button>' +
      '<button type="button" id="' + prefix + '-pdf" class="' + ghostCls + '">🖨️ הורד / שמור PDF</button>' +
      '<button type="button" id="' + prefix + '-print" class="' + ghostCls + '">הדפסה</button></div>';
  }

  function init() {
    var style = document.createElement('style');
    style.textContent = '.ai-output{line-height:1.8;color:#1e293b}.ai-output h3{font-size:1.25rem;font-weight:800;color:#3730a3;margin:1.1em 0 .4em}.ai-output h4{font-size:1.05rem;font-weight:800;margin:.9em 0 .3em}.ai-output ul{list-style:disc;padding-inline-start:1.4em;margin:.4em 0}.ai-output p{margin:.45em 0}.ai-table{border-collapse:collapse;width:100%;margin:.6em 0;font-size:.92rem}.ai-table th,.ai-table td{border:1px solid #cbd5e1;padding:7px 9px;text-align:right;vertical-align:top}.ai-table th{background:#eef2ff;font-weight:800}';
    document.head.appendChild(style);

    /* ---------- Gym AI tab ---------- */
    var firstBtn = document.querySelector('.tab-btn');
    var nav = firstBtn ? firstBtn.parentElement : null;
    if (nav && !document.getElementById('panel-gym')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = firstBtn.className.replace('active', '');
      btn.setAttribute('data-tab', 'gym');
      btn.textContent = '🏋️ חדר כושר';
      nav.appendChild(btn);

      var panel = document.createElement('section');
      panel.id = 'panel-gym';
      panel.className = 'tab-panel';
      panel.innerHTML =
        '<div class="rounded-3xl bg-white/90 p-5 shadow-lg ring-1 ring-slate-200">' +
        '<h2 class="text-2xl font-extrabold text-slate-800">🏋️ תוכנית אימון חדר כושר</h2>' +
        '<p class="mt-1 text-slate-600">בחר רמה, מטרה, מספר אימונים וציוד זמין — ותיבנה עבורך תוכנית שבועית מסודרת.</p>' +
        '<div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">' +
        '<div><label class="' + labelCls + '" for="gym-level">רמה</label><select id="gym-level" class="' + fieldCls + '"><option>מתחיל</option><option>מתקדם</option></select></div>' +
        '<div><label class="' + labelCls + '" for="gym-goal">מטרה</label><select id="gym-goal" class="' + fieldCls + '"><option>כוח</option><option>מסת שריר</option><option>חיטוב</option><option>ירידה במשקל</option></select></div>' +
        '<div><label class="' + labelCls + '" for="gym-days">מספר אימונים בשבוע</label><select id="gym-days" class="' + fieldCls + '"><option>2</option><option selected>3</option><option>4</option><option>5</option><option>6</option></select></div>' +
        '<div><label class="' + labelCls + '" for="gym-duration">משך אימון</label><select id="gym-duration" class="' + fieldCls + '"><option>45 דקות</option><option selected>60 דקות</option><option>75 דקות</option><option>90 דקות</option></select></div>' +
        '<div><label class="' + labelCls + '" for="gym-equipment">ציוד זמין</label><select id="gym-equipment" class="' + fieldCls + '"><option>חדר כושר מלא</option><option>משקולות חופשיות בלבד</option><option>מכשירים בלבד</option><option>בית — משקל גוף וגומיות</option><option>בית — משקולות יד</option></select></div>' +
        '<div><label class="' + labelCls + '" for="gym-notes">מגבלות / דגשים (לא חובה)</label><input id="gym-notes" class="' + fieldCls + '" placeholder="לדוגמה: כאבי גב, דגש על רגליים"></div>' +
        '</div>' +
        '<div class="mt-5 flex flex-wrap items-center gap-3"><button type="button" id="gym-generate" class="' + btnCls + '">✨ הפק תוכנית אימון בעזרת AI</button>' +
        '<span id="gym-status" class="text-sm font-semibold text-slate-600"></span></div>' +
        exportBar('gym') +
        '<div id="gym-output" class="ai-output mt-5 rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-200 hidden"></div>' +
        '</div>';
      var aiPanel = document.getElementById('panel-ai');
      if (aiPanel && aiPanel.parentElement) aiPanel.parentElement.appendChild(panel);
      else document.querySelector('main').appendChild(panel);

      btn.addEventListener('click', function () {
        if (typeof window.switchTab === 'function') window.switchTab('gym');
        else {
          document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.toggle('active', p.id === 'panel-gym'); });
          document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === 'gym'); });
        }
      });
      wireExport('gym', 'תוכנית אימון חדר כושר');

      document.getElementById('gym-generate').addEventListener('click', function () {
        var genBtn = this, status = document.getElementById('gym-status'), out = document.getElementById('gym-output');
        var level = document.getElementById('gym-level').value;
        var goal = document.getElementById('gym-goal').value;
        var days = document.getElementById('gym-days').value;
        var duration = document.getElementById('gym-duration').value;
        var equipment = document.getElementById('gym-equipment').value;
        var notes = document.getElementById('gym-notes').value.trim();
        var prompt = 'בנה תוכנית אימון חדר כושר שבועית בעברית.\n' +
          'רמה: ' + level + '\nמטרה: ' + goal + '\nמספר אימונים בשבוע: ' + days + '\nמשך כל אימון: ' + duration + '\nציוד זמין: ' + equipment +
          (notes ? '\nמגבלות ודגשים: ' + notes : '') +
          '\nהתוכנית תכלול: 1) סקירה קצרה וחלוקת האימונים לימים. 2) לכל יום אימון טבלה עם התרגיל, סטים, חזרות וזמן מנוחה. 3) חימום ושחרור. 4) התקדמות הדרגתית ל-4 שבועות. 5) דגשי טכניקה ובטיחות. 6) המלצות כלליות להתאוששות ותזונה. התאם את העומס והמורכבות לרמה שנבחרה.';
        genBtn.disabled = true; status.textContent = 'מפיק תוכנית בעזרת AI… זה עשוי לקחת כחצי דקה.';
        callGemini(prompt).then(function (text) {
          out.innerHTML = renderMarkdown(text);
          out.classList.remove('hidden');
          var bar = document.getElementById('gym-export'); bar.classList.remove('hidden'); bar.classList.add('flex');
          status.textContent = 'התוכנית הופקה בהצלחה ✔';
          out.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }).catch(function (e) {
          status.textContent = 'שגיאה: ' + e.message;
        }).then(function () { genBtn.disabled = false; });
      });
    }

    /* ---------- Annual plan AI ---------- */
    var annual = document.getElementById('panel-annual');
    if (annual && !document.getElementById('annual-ai-box')) {
      var box = document.createElement('div');
      box.id = 'annual-ai-box';
      box.className = 'mt-5 rounded-3xl bg-indigo-50 p-5 ring-1 ring-indigo-200';
      box.innerHTML =
        '<h3 class="text-xl font-extrabold text-indigo-900">✨ הפקת תוכנית שנתית</h3>' +
        '<p class="mt-1 text-slate-600">התוכנית תופק לפי הנושאים שסימנת למעלה, ובתוספת הכיתה והדגשים שתבחר כאן.</p>' +
        '<div class="mt-4 grid gap-4 sm:grid-cols-2">' +
        '<div><label class="' + labelCls + '" for="annual-ai-grade">כיתה / קבוצת גיל</label><select id="annual-ai-grade" class="' + fieldCls + '">' +
        ['כללי', "א'", "ב'", "ג'", "ד'", "ה'", "ו'", "ז'", "ח'", "ט'", "י'", "י\"א", "י\"ב"].map(function (g) { return '<option>' + g + '</option>'; }).join('') +
        '</select></div>' +
        '<div><label class="' + labelCls + '" for="annual-ai-notes">דגשים נוספים (לא חובה)</label><input id="annual-ai-notes" class="' + fieldCls + '" placeholder="לדוגמה: דגש על כושר גופני ושיתוף פעולה"></div>' +
        '</div>' +
        '<div class="mt-4 flex flex-wrap items-center gap-3"><button type="button" id="annual-ai-generate" class="' + btnCls + '">✨ הפק תוכנית שנתית בעזרת AI</button>' +
        '<span id="annual-ai-status" class="text-sm font-semibold text-slate-600"></span></div>' +
        exportBar('annual-ai') +
        '<div id="annual-ai-output" class="ai-output mt-5 rounded-2xl bg-white p-5 ring-1 ring-slate-200 hidden"></div>';
      var annualOut = document.getElementById('annual-output');
      if (annualOut && annualOut.parentElement === annual) annual.insertBefore(box, annualOut);
      else annual.appendChild(box);
      wireExport('annual-ai', 'תוכנית שנתית');

      document.getElementById('annual-ai-generate').addEventListener('click', function () {
        var genBtn = this, status = document.getElementById('annual-ai-status'), out = document.getElementById('annual-ai-output');
        var subjects = [];
        annual.querySelectorAll('input[type="checkbox"]:checked').forEach(function (cb) {
          if (box.contains(cb)) return;
          var label = cb.closest('label');
          var text = label ? label.textContent.trim() : (cb.value || '');
          if (text && subjects.indexOf(text) === -1) subjects.push(text);
        });
        if (!subjects.length) { status.textContent = 'בחר לפחות נושא אחד למעלה לפני ההפקה.'; return; }
        var grade = document.getElementById('annual-ai-grade').value;
        var notes = document.getElementById('annual-ai-notes').value.trim();
        var prompt = 'בנה תוכנית הוראה שנתית בחינוך גופני בעברית לשנת לימודים בישראל (ספטמבר עד יוני).\n' +
          'נושאי ההוראה שנבחרו: ' + subjects.join(', ') + '\nכיתה / קבוצת גיל: ' + grade +
          (notes ? '\nדגשים: ' + notes : '') +
          '\nהתוכנית תכלול: 1) מטרות שנתיות. 2) טבלה חודשית: חודש, יחידת הוראה ונושא, מטרות, מספר שיעורים משוער ודרך הערכה. 3) חלוקה הגיונית של הנושאים לאורך השנה עם התקדמות הדרגתית. 4) דגשי בטיחות והתאמה לגיל. שמור על תשובה ממוקדת ולא ארוכה מדי.';
        genBtn.disabled = true; status.textContent = 'מפיק תוכנית שנתית בעזרת AI… זה עשוי לקחת כחצי דקה.';
        callGemini(prompt).then(function (text) {
          out.innerHTML = renderMarkdown(text);
          out.classList.remove('hidden');
          var bar = document.getElementById('annual-ai-export'); bar.classList.remove('hidden'); bar.classList.add('flex');
          status.textContent = 'התוכנית השנתית הופקה בהצלחה ✔';
          out.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }).catch(function (e) {
          status.textContent = 'שגיאה: ' + e.message;
        }).then(function () { genBtn.disabled = false; });
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();


/* Site fixes: grouped tabs, clean wording, one-page gym plan with stretches */
(function(){
'use strict';
var busy=false;
function clean(s){if(!s)return s;var o=s;
o=o.replace(/\(\s*Gemini\s*\+\s*Google\s*Search\s*\)/gi,'').replace(/Gemini\s*\+\s*Google\s*Search/gi,'').replace(/\+\s*Search/gi,'').replace(/\(\s*Gemini\s*\+\s*Search\s*\)/gi,'').replace(/Gemini\s*\+\s*Search/gi,'').replace(/\(מופק עם\s*Gemini\)/gi,'').replace(/מופק עם\s*Gemini/gi,'מופק').replace(/\(מופק עם AI\)/g,'').replace(/מופק עם AI/g,'מופק').replace(/הופק מהרשת בעזרת Gemini \+ Google Search/g,'הופק מהרשת').replace(/וה-AI יבנה/g,'ותיבנה').replace(/ה-AI/g,'').replace(/\/api\/gemini/gi,'השרת').replace(/הפקה מהרשת\s*\(AI\)/gi,'הפקה').replace(/הפקה מהרשת/gi,'הפקה');
o=o.replace(/בעזרת\s+AI/gi,'').replace(/באמצעות\s+AI/gi,'').replace(/מופעלת על ידי\s*(Google\s*)?(Gemini)?/gi,'מופעלת').replace(/מופעל על ידי\s*(Google\s*)?(Gemini)?/gi,'מופעל');
o=o.replace(/Google\s+Gemini/gi,'').replace(/Gemini/gi,'').replace(/Google/gi,'').replace(/גוגל/g,'').replace(/ג[׳'׳]?מינאי/g,'').replace(/גמינאי/g,'');
o=o.replace(/מפתח ה-API/gi,'המפתח').replace(/מפתח API/gi,'מפתח').replace(/\bAPI\b/g,'').replace(/\(AI\)/gi,'').replace(/\bAI\b/gi,'');
o=o.replace(/[\u0600-\u06FF\u0900-\u097F\u0400-\u04FF]+/g,'');
o=o.replace(/מה-/g,'מה').replace(/על ידי\s+דרך/g,'דרך').replace(/בעזרת\s*([.…,:;!?)]|$)/g,'$1').replace(/\s{2,}/g,' ').replace(/\s+([.,:;!?…])/g,'$1').replace(/\(\s*\)/g,'');
return o;}
function isAiTab(n){var e=n.nodeType===1?n:n.parentElement;return e&&e.closest&&e.closest('[data-tab="ai"]');}
function cleanDom(){if(!document.body)return;var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentElement;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)||isAiTab(n))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT;}});var nodes=[];while(w.nextNode())nodes.push(w.currentNode);nodes.forEach(function(n){var v=clean(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;});
document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(function(e){if(isAiTab(e))return;['placeholder','title','aria-label'].forEach(function(a){if(e.hasAttribute(a)){var v=clean(e.getAttribute(a));if(v!==e.getAttribute(a))e.setAttribute(a,v);}});});
var goal=document.querySelector('#gym-goal option[value="muscle"]');if(goal&&goal.textContent!=='בניית מסת שריר (היפרטרופיה)')goal.textContent='בניית מסת שריר (היפרטרופיה)';
if(document.title)document.title=clean(document.title);}
function arrange(){var q=function(t){return document.querySelector('[data-tab="'+t+'"]');};var single=q('single'),annual=q('annual'),cross=q('crossfit'),gym=q('gym'),ai=q('ai');if(!single||!annual||!cross||!gym||!ai)return;
var setT=function(e,v){if(e.textContent!==v)e.textContent=v;};setT(single,'📘 מערך שיעור בודד');setT(annual,'📅 תוכנית שנתית');setT(cross,'🏋️ קרוספיט');setT(gym,'💪 חדר כושר');setT(ai,'🤖 הפקה בעזרת AI');
if(document.getElementById('pe-tab-group'))return;var box=single.parentElement;if(!box)return;box.style.alignItems='flex-end';
var group=document.createElement('div');group.id='pe-tab-group';group.className='tab-group';
var label=document.createElement('div');label.className='tab-group-label';label.textContent='חינוך גופני';
var row=document.createElement('div');row.className='tab-group-row';row.appendChild(single);row.appendChild(annual);group.appendChild(label);group.appendChild(row);
box.insertBefore(group,box.firstChild);box.appendChild(cross);box.appendChild(gym);box.appendChild(ai);}
var stretches='<div id="gym-stretches"><h3>מתיחות גוף כללי</h3><div style="overflow-x:auto"><table class="ai-table"><tr><th>מתיחה</th><th>אזור</th><th>משך</th></tr>'+
[['מתיחת צוואר לצדדים','צוואר וכתפיים','20 שניות לכל צד'],['מתיחת חזה בפתח דלת','חזה וכתפיים','30 שניות'],['מתיחת גב עליון','גב עליון','30 שניות'],['כפיפה קדימה בעמידה','ירך אחורית וגב','30 שניות'],['מתיחת ארבע ראשי בעמידה','ירך קדמית','30 שניות לכל רגל'],['מתיחת מכרעים','מכופפי ירך','30 שניות לכל צד'],['מתיחת שוקיים לקיר','שוקיים','30 שניות לכל רגל'],['מתיחת ישבן בשכיבה','ישבן','30 שניות לכל צד']].map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>';}).join('')+'</table></div></div>';
function compact(){var el=document.getElementById('gym-output');if(!el||!el.querySelector('table'))return;
el.querySelectorAll('p').forEach(function(p){p.remove();});
Array.prototype.slice.call(el.querySelectorAll('h3,h4')).forEach(function(h){if(/הסבר|טיפים|תזונה|התקדמות|בטיחות|הערות|סיכום|עקרונות/.test(h.textContent)){var n=h.nextElementSibling;h.remove();while(n&&!/^H[34]$/.test(n.tagName)){var x=n;n=n.nextElementSibling;x.remove();}}});
el.querySelectorAll('li').forEach(function(li){if(li.textContent.trim().length>100)li.remove();});
if(!/מתיחות/.test(el.textContent)){var d=document.createElement('div');d.innerHTML=stretches;el.appendChild(d.firstChild);}
el.classList.add('gym-one-page');}
function run(){if(busy)return;busy=true;try{arrange();cleanDom();compact();arrange();}catch(e){}busy=false;}
var style=document.createElement('style');style.textContent='.tab-group{display:flex;flex-direction:column;gap:2px}.tab-group-label{font-size:11px;font-weight:800;color:#1e3a8a;text-align:center;line-height:1.2}.tab-group-row{display:flex;gap:4px;flex-wrap:wrap}.gym-one-page{font-size:12px;line-height:1.35}.gym-one-page h3{font-size:15px;margin:10px 0 4px}.gym-one-page table{font-size:11.5px}.gym-one-page th,.gym-one-page td{padding:3px 5px}@media print{@page{size:A4;margin:8mm}.gym-one-page{font-size:10.5px}.gym-one-page table{font-size:10px;page-break-inside:avoid}.gym-one-page h3{margin:6px 0 2px}}';document.head.appendChild(style);
var origFetch=window.fetch;
window.fetch=function(input,init){try{var url=typeof input==='string'?input:(input&&input.url)||'';if(url.indexOf('/api/gemini')>-1&&init&&init.body){var data=JSON.parse(init.body);data.systemPrompt=(data.systemPrompt||'')+' ענה בעברית תקינה בלבד, ללא ערבית. אל תזכיר בתשובה AI, Google, Gemini, גוגל או ג׳מינאי.';if(/חדר כושר/.test(data.prompt||'')){data.prompt+='\n\nהוראה גוברת על כל ההוראות הקודמות: התוכנית חייבת להיכנס בעמוד A4 אחד בלבד בהדפסה ובהורדה, כולל חלק המתיחות. הסר את כל ההסברים הארוכים: בלי פסקאות הסבר, בלי טיפים, בלי תזונה, בלי הסברי התקדמות ובטיחות. כתוב רק כותרת קצרה וטבלאות תמציתיות של האימונים (תרגיל, סטים, חזרות, מנוחה). בסוף הוסף חלק בשם "מתיחות גוף כללי" עם טבלה קצרה של 6-8 מתיחות לכל הגוף ומשך כל מתיחה. שמור על תאים קצרים מאוד כדי שהכול ייכנס בעמוד אחד.';}init=Object.assign({},init,{body:JSON.stringify(data)});}}catch(e){}return origFetch.call(this,input,init);};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
var t=null;new MutationObserver(function(){if(busy)return;clearTimeout(t);t=setTimeout(run,800);}).observe(document.documentElement,{childList:true,subtree:true,characterData:false});
})();

/* Gym levels: beginner / intermediate / advanced */
(function(){
'use strict';
var LEVELS=['מתחיל','בינוני','מתקדם'];
function els(){return{level:document.getElementById('gym-level'),days:document.getElementById('gym-days')};}
function allowed(level){return level==='מתחיל'?[3]:level==='בינוני'?[3,4]:[3,4,5,6];}
function preferred(level){return level==='מתחיל'?3:level==='בינוני'?4:6;}
function sync(prefer){
  var e=els();if(!e.level||!e.days)return;
  var curLevel=e.level.value;
  if(e.level.options.length!==3||e.level.options[1].textContent!=='בינוני'){
    e.level.innerHTML=LEVELS.map(function(x){return '<option>'+x+'</option>';}).join('');
    e.level.value=LEVELS.indexOf(curLevel)>-1?curLevel:'מתחיל';
  }
  var list=allowed(e.level.value),sig=list.join(',');
  var curDays=parseInt(e.days.value,10);
  if(e.days.getAttribute('data-level-days')!==sig){
    e.days.innerHTML=list.map(function(n){return '<option value="'+n+'">'+n+' אימונים בשבוע</option>';}).join('');
    e.days.setAttribute('data-level-days',sig);
  }
  e.days.value=String(prefer?preferred(e.level.value):(list.indexOf(curDays)>-1?curDays:preferred(e.level.value)));
  if(!e.level.getAttribute('data-level-sync')){
    e.level.setAttribute('data-level-sync','1');
    e.level.addEventListener('change',function(){sync(true);});
  }
}
function rules(){
  sync(false);
  var e=els(),level=e.level?e.level.value:'מתחיל',days=e.days?e.days.value:'3';
  var common='\nהוראת רמת חדר כושר גוברת על כל הוראה קודמת סותרת: הרמה שנבחרה היא '+level+', ומספר אימוני הכוח בשבוע הוא בדיוק '+days+'. '+
  'פתח בטבלת חלוקה שבועית אחת הכוללת את כל שבעת ימי השבוע (ראשון עד שבת), ובה לכל יום מצוין במפורש שם האימון או "מנוחה או אירובי קל". '+
  'רק טבלאות, בלי הסברים ארוכים ובלי פסקאות; עמוד אחד; בסוף חלק "מתיחות גוף כללי" בטבלה. אל תחרוג ממספר אימוני הכוח שנבחר ואל תוסיף אימון כוח בימי המנוחה/אירובי. ';
  if(level==='מתחיל')return common+'מתחיל: תוכנית גוף מלא בלבד, בדיוק 3 אימונים בשבוע, בלי חלוקה ל-A/B/C. כל אימון הוא גוף מלא. לכל שריר גדול 3-5 סטים באימון, ולא יותר מ-5. ארבעת הימים הנותרים הם מנוחה או אירובי קל ויופיעו כך בטבלת החלוקה השבועית.';
  if(level==='בינוני')return common+'בינוני: תוכניות A ו-B בלבד, '+days+' אימונים בשבוע (הטווח המותר 3-4), בסדר מחזורי A,B,A'+(days==='4'?',B':'')+'. בלי תוכנית C ובלי גוף מלא. הימים הנותרים הם מנוחה או אירובי קל ויופיעו כך בטבלת החלוקה השבועית.';
  return common+'מתקדם: תוכניות A, B ו-C בלבד, '+days+' אימונים בשבוע (הטווח המותר 3-6), בסדר מחזורי A,B,C. הימים הנותרים הם מנוחה או אירובי קל ויופיעו כך בטבלת החלוקה השבועית (ב-6 אימונים: יום אחד מנוחה או אירובי קל). '+
  'נפח סטים מחייב, שני הטווחים יחד: שריר גדול עד 9 סטים באימון יחיד וסך שבועי כולל 12-15 סטים; שריר קטן 4-6 סטים באימון יחיד וסך שבועי כולל 5-8 סטים. '+
  'חשב את סך הסטים השבועי לכל שריר לפני הכתיבה, בנה את חלוקת A/B/C ואת מספר הסטים בכל אימון כך ששני הטווחים מתקיימים יחד, ואל תחרוג מאף תקרה (לא מעל 9 לשריר גדול באימון, לא מעל 6 לשריר קטן באימון, לא מעל 15 לשריר גדול בשבוע ולא מעל 8 לשריר קטן בשבוע). '+
  'לדוגמה ב-6 אימונים כל תוכנית מתבצעת פעמיים: שריר גדול כ-6-7 סטים באימון (סך שבועי 12-15) ושריר קטן 4 סטים באימון (סך שבועי 8). '+
  'הוסף טבלת נפח שבועי קצרה: שריר גדול 12-15 סטים בשבוע, שריר קטן 5-8 סטים בשבוע, והקפד שהתרגילים והסטים בטבלאות A/B/C אכן מסתכמים בתוך הטווחים האלה.';
}
var prevFetch=window.fetch;
window.fetch=function(input,init){
  try{
    var url=typeof input==='string'?input:(input&&input.url)||'';
    if(url.indexOf('/api/gemini')>-1&&init&&init.body){
      var data=JSON.parse(init.body);
      if(data.prompt&&data.prompt.indexOf('בנה תוכנית אימון חדר כושר')===0){
        data.prompt=data.prompt+rules();
        init=Object.assign({},init,{body:JSON.stringify(data)});
      }
    }
  }catch(err){}
  return prevFetch.call(this,input,init);
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){sync(false);});
else sync(false);
var t=null;
new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){sync(false);},60);}).observe(document.documentElement,{childList:true,subtree:true});
})();

/* Gym: exercise tables are mandatory */
(function(){
'use strict';
var prevFetch=window.fetch;
window.fetch=function(input,init){
  try{
    var url=typeof input==='string'?input:(input&&input.url)||'';
    if(url.indexOf('/api/gemini')>-1&&init&&init.body){
      var data=JSON.parse(init.body);
      if(data.prompt&&data.prompt.indexOf('בנה תוכנית אימון חדר כושר')===0){
        var levelEl=document.getElementById('gym-level');
        var level=levelEl?levelEl.value:'מתחיל';
        var need=level==='מתחיל'?'טבלת תרגילים אחת מלאה של אימון גוף מלא (8-10 תרגילים) החוזרת בשלושת האימונים':level==='בינוני'?'שתי טבלאות תרגילים מלאות ונפרדות: תוכנית A ותוכנית B (6-8 תרגילים בכל אחת)':'שלוש טבלאות תרגילים מלאות ונפרדות: תוכנית A, תוכנית B ותוכנית C (6-7 תרגילים בכל אחת)';
        data.prompt=data.prompt+'\nחובה מוחלטת: אחרי טבלת החלוקה השבועית ולפני המתיחות, כלול '+need+', עם עמודות: תרגיל | שריר עיקרי | סטים | חזרות. תוכנית בלי טבלאות התרגילים האלה היא תוכנית חסרה ואסורה. קצר את שאר החלקים כדי שהכול ייכנס בעמוד אחד, אבל אל תשמיט שום טבלת תרגילים.';
        init=Object.assign({},init,{body:JSON.stringify(data)});
      }
    }
  }catch(err){}
  return prevFetch.call(this,input,init);
};
})();

/* Gym advanced: fixed A/B/C split so weekly set totals add up */
(function(){
'use strict';
var prevFetch=window.fetch;
window.fetch=function(input,init){
  try{
    var url=typeof input==='string'?input:(input&&input.url)||'';
    if(url.indexOf('/api/gemini')>-1&&init&&init.body){
      var data=JSON.parse(init.body);
      var levelEl=document.getElementById('gym-level');
      var daysEl=document.getElementById('gym-days');
      if(data.prompt&&data.prompt.indexOf('בנה תוכנית אימון חדר כושר')===0&&levelEl&&levelEl.value==='מתקדם'){
        var days=daysEl?daysEl.value:'6';
        data.prompt=data.prompt+'\nחלוקת מתקדם קבועה ומחייבת, כדי שהסכומים יסתדרו: תוכנית A = חזה (שריר גדול) + כתפיים + יד אחורית בלבד. תוכנית B = גב (שריר גדול) + יד קדמית בלבד. תוכנית C = רגליים (שריר גדול) + תאומים/בטן בלבד. אסור שאותו שריר יופיע ביותר מתוכנית אחת מבין A/B/C, ואסור להוסיף שריר גדול שני לאותה תוכנית. '+
        (days==='6'?'ב-6 אימונים כל תוכנית מתבצעת פעמיים בשבוע, ולכן: בכל תוכנית השריר הגדול מקבל בדיוק 6-7 סטים באימון (למשל 3+3 או 4+3 בשני תרגילים), כך שהסך השבועי הוא 12-14 סטים; כל שריר קטן מקבל בדיוק 4 סטים באימון, כך שהסך השבועי הוא 8 סטים. אל תיתן לשריר גדול 4 סטים בלבד באימון ואל תיתן לשריר קטן יותר מ-4 סטים באימון. ':'ב-'+days+' אימונים סדר A,B,C מחזורי; בכל תוכנית השריר הגדול עד 9 סטים וכל שריר קטן 4-6 סטים באימון, והסך השבועי לעולם לא יחרוג מ-15 לשריר גדול ומ-8 לשריר קטן; התקרות גוברות על היעד השבועי כאשר התדירות אינה מאפשרת את שניהם. ')+
        'לפני הכתיבה סכם בפועל את עמודת הסטים לכל שריר בכל הטבלאות כפול מספר הפעמים שהתוכנית מתבצעת בשבוע, וודא שהסכום האמיתי בתוך הטווחים; טבלת הנפח השבועי חייבת לשקף את הסכום האמיתי הזה.';
        init=Object.assign({},init,{body:JSON.stringify(data)});
      }
    }
  }catch(err){}
  return prevFetch.call(this,input,init);
};
})();

/* Gym advanced: exact row template (overrides exercise counts above) */
(function(){
'use strict';
var prevFetch=window.fetch;
window.fetch=function(input,init){
  try{
    var url=typeof input==='string'?input:(input&&input.url)||'';
    if(url.indexOf('/api/gemini')>-1&&init&&init.body){
      var data=JSON.parse(init.body);
      var levelEl=document.getElementById('gym-level');
      var daysEl=document.getElementById('gym-days');
      if(data.prompt&&data.prompt.indexOf('בנה תוכנית אימון חדר כושר')===0&&levelEl&&levelEl.value==='מתקדם'){
        var six=daysEl&&daysEl.value==='6';
        data.prompt=data.prompt+'\nתבנית שורות מדויקת למתקדם, גוברת על כל מספר תרגילים שנאמר קודם: בכל טבלה השריר הגדול מופיע בדיוק בשני תרגילים, וכל שריר קטן מופיע בדיוק בתרגיל אחד. אסור תרגיל שלישי לשריר גדול ואסור תרגיל שני לשריר קטן. תוכנית A בדיוק 4 שורות: חזה, חזה, כתפיים, יד אחורית. תוכנית B בדיוק 3 שורות: גב, גב, יד קדמית. תוכנית C בדיוק 4 שורות: רגליים, רגליים, תאומים, בטן. '+
        (six?'ב-6 אימונים: שני תרגילי השריר הגדול הם 3+3 או 4+3 סטים (סך 6-7 באימון, 12-14 בשבוע כי התוכנית מתבצעת פעמיים), ותרגיל השריר הקטן הוא בדיוק 4 סטים (8 בשבוע). לדוגמה חזה 4+3=7 באימון ו-14 בשבוע; גב 3+3=6 באימון ו-12 בשבוע; כתפיים 4 באימון ו-8 בשבוע. אסור שסכום הסטים של שריר גדול בטבלה אחת יעלה על 7 ב-6 אימונים, ואסור ששריר קטן יקבל יותר מ-4 סטים בטבלה אחת.':'שני תרגילי השריר הגדול מסתכמים לכל היותר ב-9 סטים, ותרגיל השריר הקטן הוא 4-6 סטים, בלי לחרוג מהסך השבועי.');
        init=Object.assign({},init,{body:JSON.stringify(data)});
      }
    }
  }catch(err){}
  return prevFetch.call(this,input,init);
};
})();
