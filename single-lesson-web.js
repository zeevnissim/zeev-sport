// מערך שיעור בודד: הפק ממאגר / הפק מהרשת, עם בחירת מספר שיעורים 1–8.
(function () {
  function byId(id) { return document.getElementById(id); }
  function val(id) { var el = byId(id); return el ? String(el.value || '').trim() : ''; }
  function setVal(id, v) { var el = byId(id); if (el && v) el.value = v; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function count() { return Math.max(1, Math.min(8, parseInt(val('single-unit-count') || '1', 10) || 1)); }
  function ctx() {
    var sel = byId('single-topic');
    var topic = sel && sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent.trim() : val('single-topic');
    var students = parseInt(val('single-students') || val('lp-count') || '25', 10) || 25;
    return { topic: topic, grade: val('single-grade') || val('lp-grade') || "ו'-ח'", students: students, groups: Math.max(2, Math.ceil(students / 5)), location: val('single-location') || val('lp-location') || 'אולם ספורט / מגרש', equip: val('single-equip-input') || val('lp-equipment') || 'ציוד מותאם לנושא', start: parseInt(val('single-lesson-num') || '1', 10) || 1 };
  }
  function init() {
    var bankBtn = byId('btn-generate-lesson');
    if (!bankBtn || byId('btn-generate-web')) return;
    bankBtn.textContent = '📚 הפק ממאגר';
    var webBtn = document.createElement('button');
    webBtn.type = 'button'; webBtn.id = 'btn-generate-web'; webBtn.className = bankBtn.className;
    webBtn.textContent = '🌐 הפק מהרשת';
    var big = 'flex:1 1 220px;min-height:68px;padding:18px 24px;font-size:23px;font-weight:800;line-height:1.2;border-radius:16px;border:3px solid rgba(255,255,255,.65);box-shadow:0 6px 16px rgba(15,23,42,.28);cursor:pointer;white-space:nowrap;';
    bankBtn.style.cssText += big;
    webBtn.style.cssText += big + 'background:linear-gradient(135deg,#0e7490,#155e75);';
    var row = bankBtn.parentElement;
    if (row) row.style.cssText += 'grid-column:1 / -1;display:flex;flex-wrap:wrap;gap:14px;align-items:stretch;margin-top:6px;';
    var resetBtn = byId('btn-reset-lesson');
    if (resetBtn) resetBtn.style.cssText += 'order:3;flex:0 1 130px;min-height:68px;padding:14px 18px;font-size:18px;font-weight:700;border-radius:16px;';
    var status = document.createElement('div');
    status.id = 'single-web-status'; status.setAttribute('role', 'status');
    status.style.cssText = 'order:4;flex-basis:100%;font-size:16px;font-weight:700;color:#155e75;min-height:20px;';
    bankBtn.insertAdjacentElement('afterend', webBtn);
    webBtn.insertAdjacentElement('afterend', status);
    var equip = byId('single-equip-input');
    if (equip && !byId('single-unit-count')) {
      var wrap = document.createElement('div');
      var opts = '';
      for (var i = 1; i <= 8; i++) opts += '<option value="' + i + '">' + (i === 1 ? 'שיעור אחד' : i + ' שיעורים') + '</option>';
      wrap.innerHTML = '<label class="block text-xs font-bold text-blue-900 mb-1">מספר שיעורים ביחידה</label><select id="single-unit-count" class="w-full border-2 border-blue-300 rounded-lg p-2 text-sm bg-blue-50 font-bold">' + opts + '</select>';
      equip.parentElement.insertAdjacentElement('beforebegin', wrap);
      var oldNum = byId('single-lesson-num'); if (oldNum && oldNum.parentElement) oldNum.parentElement.remove(); var oldSheet = byId('single-export-area'); if (oldSheet) oldSheet.style.display = 'none'; var fields = document.createElement('div'); fields.style.cssText = 'grid-column:1 / -1;display:flex;flex-wrap:wrap;gap:12px;'; fields.innerHTML = '<label style="flex:1 1 160px;font-size:12px;font-weight:700;color:#1e3a8a">כיתה<input id="single-grade" class="w-full border-2 border-blue-300 rounded-lg p-2 text-sm bg-blue-50 font-bold" value="' + esc(val('lp-grade') || "ו'-ח'") + '"></label><label style="flex:1 1 160px;font-size:12px;font-weight:700;color:#1e3a8a">מספר הלומדים<input id="single-students" type="number" min="1" class="w-full border-2 border-blue-300 rounded-lg p-2 text-sm bg-blue-50 font-bold" value="' + esc(val('lp-count') || '25') + '"></label><label style="flex:2 1 220px;font-size:12px;font-weight:700;color:#1e3a8a">מיקום<input id="single-location" class="w-full border-2 border-blue-300 rounded-lg p-2 text-sm bg-blue-50 font-bold" value="' + esc(val('lp-location') || 'אולם ספורט / מגרש') + '"></label>'; if (row && row.parentElement) row.parentElement.insertBefore(fields, row); if (resetBtn) resetBtn.addEventListener('click', function () { var h = byId('unit-output'); if (h) h.innerHTML = ''; status.textContent = ''; });
    }
    bankBtn.addEventListener('click', function () {
      var n = count();
      setTimeout(function () {
        var c = ctx();
        renderPlans(bankPlans(c, n), c);
        status.style.color = '#15803d';
        status.textContent = '✅ הופקו ' + n + ' מערכי שיעור מהמאגר.';
      }, 950);
    });
    webBtn.addEventListener('click', function () {
      webPlans(count(), webBtn, status);
      
    });
  }
  function bankLesson(c, num) {
    var org = 'חלוקה ל-' + c.groups + ' קבוצות מאוזנות (כ-' + c.students + ' לומדים), מרחב תחום ובטוח ב' + c.location + ', ציוד מאורגן מראש: ' + c.equip + '.';
    return {
      subject: c.topic + ' – שיעור ' + num,
      teachGoals: 'הקניית מיומנויות ' + c.topic + ' לכיתה ' + c.grade + ' תוך שמירה על בטיחות והגינות.',
      opGoals: 'הלומד יבצע את משימות השיעור בטכניקה נכונה, ישתף פעולה בקבוצה וישמור על כללי הבטיחות.',
      cogGoals: 'הבנת נקודות המפתח בנושא, קבלת החלטות במשחק ומתן משוב בונה לעמית.',
      softSkills: 'שיתוף פעולה, תקשורת חיובית, אחריות לבטיחות, פרגון והתמדה.',
      equip: c.equip,
      parts: [
        { part: 'פתיחה', min: 3, exec: 'התכנסות, הצגת נושא השיעור (' + c.topic + ' – שיעור ' + num + '), בדיקת לבוש, ציוד וכללי בטיחות.', task: 'מיקוד קשב ותיאום ציפיות.', know: 'מה חשוב לבדוק בשימוש בטוח בציוד?', org: 'חצי מעגל מול המורה, ציוד בצד.' },
        { part: 'מכין', min: 7, exec: 'חימום כללי וייעודי לנושא ' + c.topic + ' בקצב עולה, הנעת מפרקים ותרגילי זריזות עם ' + c.equip + '.', task: 'העלאת דופק והכנת הגוף למאמץ.', know: 'למה חשוב לחמם לפני פעילות עצימה?', org: org },
        { part: 'עיקרי', min: 20, exec: 'לימוד ותרגול ' + c.topic + ': הדגמה, תרגול אישי ובזוגות, תיקון טכניקה ויישום במשחקון מותאם לכיתה ' + c.grade + '.', task: 'ביצוע המיומנות בטכניקה נכונה ובבטיחות.', know: 'איזו החלטה עוזרת להצליח יותר במשימה?', org: org },
        { part: 'מסיים', min: 8, exec: 'יישום מסכם קצר של תוכן השיעור, הליכת הרגעה ומתיחות סטטיות לכל קבוצות השרירים.', task: 'עיגון הלמידה והורדת דופק.', know: 'מה עזר לקבוצה שלכם להצליח היום?', org: 'עבודה מרווחת ורגועה, איסוף ציוד מסודר.' },
        { part: 'סיכום השיעור', min: 5, exec: 'רפלקציה קצרה על השיעור, ציון דוגמה להגינות ספורטיבית ואיסוף מסודר של הציוד.', task: 'עיגון הידע והתארגנות לסיום.', know: 'מה תרצו לשפר בפעם הבאה?', org: 'ישיבה בחצי מעגל.' }
      ],
      assess: 'צפייה ביישום תוכן השיעור במשחקון תוך שמירה על כללי הבטיחות וההגינות.', next: ''
    };
  }
  function bankPlans(c, n) {
    var start = Math.min(c.start, 9 - n), out = [];
    for (var i = 0; i < n; i++) out.push(bankLesson(c, start + i));
    return out;
  }
  function sheetHtml(lesson, c) {
    var rows = (lesson.parts || []).map(function (p) {
      return '<tr><td style="border:1.5px solid #334155;padding:6px;text-align:center;font-weight:800;background:#f1f5f9;width:11%">' + esc(p.part) + '<br>' + esc(p.min) + " דק'</td>" +
        '<td style="border:1.5px solid #334155;padding:6px;width:30%">' + esc(p.exec) + '</td>' +
        '<td style="border:1.5px solid #334155;padding:6px;width:19%">' + esc(p.task) + '</td>' +
        '<td style="border:1.5px solid #334155;padding:6px;width:20%">' + esc(p.know) + '</td>' +
        '<td style="border:1.5px solid #334155;padding:6px;width:20%">' + esc(p.org) + '</td></tr>';
    }).join('');
    return '<article class="unit-sheet" style="page:unit-landscape;box-sizing:border-box;height:194mm;overflow:hidden;background:#fff;border:1.5px solid #94a3b8;border-radius:10px;padding:16px;margin:0 0 22px;page-break-after:always;break-after:page">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2.5px solid #0f172a;padding-bottom:8px;margin-bottom:10px">' +
      '<div><h3 style="margin:0;font-size:19px;font-weight:800">מערך שיעור – להוראת חינוך גופני</h3>' +
      '<div style="font-size:12px;color:#475569">עורך: זאב ניסים • סה"כ זמן שיעור: 43 דק\' • כיתה: ' + esc(c.grade) + ' • לומדים: ' + esc(c.students) + ' • מיקום: ' + esc(c.location) + '</div></div>' +
      '<div style="text-align:center"><div style="font-weight:800;letter-spacing:2px">ZEEV NISSIM</div><div style="font-size:9px;color:#64748b">physical education</div></div></div>' +
      '<div style="font-size:13px;line-height:1.5;display:grid;gap:5px;margin-bottom:10px">' +
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:6px 9px"><strong>נושא השיעור:</strong> ' + esc(lesson.subject) + '</div>' +
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:6px 9px"><strong>מטרת ההוראה:</strong> ' + esc(lesson.teachGoals) + '</div>' +
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:6px 9px"><strong>מטרה אופרטיבית:</strong> ' + esc(lesson.opGoals) + '</div>' +
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:6px 9px"><strong>מיומנויות קוגניטיביות:</strong> ' + esc(lesson.cogGoals) + ' &nbsp; <strong>בינאישיות:</strong> ' + esc(lesson.softSkills) + '</div>' +
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:6px 9px"><strong>ציוד ועזרים:</strong> ' + esc(lesson.equip || c.equip) + '</div></div>' +
      '<table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.4"><thead><tr>' +
      ['חלק / זמן', 'פירוט ברמת הביצוע', 'מטרת המשימה / אפיונים', 'ידע והבנה / שאלות מנחות', 'ארגון הלמידה / בטיחות'].map(function (h) { return '<th style="border:1.5px solid #334155;padding:6px;background:#e2e8f0;text-align:center">' + h + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div style="margin-top:10px;font-size:13px;border:1.5px solid #334155;border-radius:6px;padding:8px 10px"><strong>הישג מצופה – הערכה וקריטריונים:</strong> ' + esc(lesson.assess) + (lesson.next ? '<br><strong>המלצות לשיעור הבא:</strong> ' + esc(lesson.next) : '') + '</div></article>';
  }
  function renderPlans(lessons, c) {
    var host = byId('unit-output');
    if (!host) { host = document.createElement('section'); host.id = 'unit-output'; var a = byId('single-export-area'); if (a) a.insertAdjacentElement('afterend', host); }
    if (!byId('unit-print-style')) { var s = document.createElement('style'); s.id = 'unit-print-style'; s.textContent = '@page unit-landscape { size: A4 landscape; margin: 7mm; } @media print { .unit-sheet { page: unit-landscape; } }'; document.head.appendChild(s); }
    host.style.cssText = 'margin-top:26px;';
    host.innerHTML = '<div class="no-print" style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:18px">' +
      '<button type="button" id="btn-unit-pdf" style="flex:1 1 240px;min-height:60px;padding:14px 20px;font-size:19px;font-weight:800;border-radius:14px;border:none;background:#1e3a8a;color:#fff;cursor:pointer">🖨️ הורד PDF – A4 לרוחב</button>' +
      '<button type="button" id="btn-unit-print" style="flex:1 1 200px;min-height:60px;padding:14px 20px;font-size:19px;font-weight:800;border-radius:14px;border:2px solid #1e3a8a;background:#fff;color:#1e3a8a;cursor:pointer">הדפס</button></div>' +
      '<div id="unit-sheets">' + lessons.map(function (l) { return sheetHtml(l, c); }).join('') + '</div>';
    byId('btn-unit-pdf').addEventListener('click', function () {
      var sheets = byId('unit-sheets');
      if (!sheets || typeof window.html2pdf === 'undefined') { window.print(); return; }
      var clone = sheets.cloneNode(true); clone.style.width = '282mm';
      window.html2pdf().set({ margin: 6, filename: 'מערכי_' + c.topic.replace(/\s+/g, '_') + '_זאב_ניסים.pdf', pagebreak: { mode: ['css', 'legacy'] }, html2canvas: { scale: 2, useCORS: true }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' } }).from(clone).save();
    });
    byId('btn-unit-print').addEventListener('click', function () { window.print(); });
    host.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  async function fetchPlan(prompt) {
    var res = await fetch('/api/gemini', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: prompt }) });
    var data = await res.json().catch(function () { return {}; });
    var cand = data && data.candidates && data.candidates[0];
    var raw = data && data.text ? data.text : cand && cand.content && cand.content.parts ? cand.content.parts.map(function (p) { return p.text || ''; }).join('') : '';
    if (!res.ok || !raw) throw new Error((data && data.error) || ('שגיאת שרת ' + res.status));
    var clean = String(raw).replace(/```json|```/g, '').trim();
    return JSON.parse(clean.slice(clean.indexOf('{'), clean.lastIndexOf('}') + 1));
  }
  var SCHEMA = '{"subject":"","teachGoals":"","opGoals":"","cogGoals":"","softSkills":"","equip":"","parts":[{"part":"פתיחה","min":3,"exec":"","task":"","know":"","org":""},{"part":"מכין","min":7,"exec":"","task":"","know":"","org":""},{"part":"עיקרי","min":20,"exec":"","task":"","know":"","org":""},{"part":"מסיים","min":8,"exec":"","task":"","know":"","org":""},{"part":"סיכום השיעור","min":5,"exec":"","task":"","know":"","org":""}],"assess":"","next":"","sources":[""]}';
  async function generateFromWeb(btn, status) {
    var c = ctx(); var lessonNum = val('single-lesson-num') || '1';
    btn.disabled = true; status.style.color = '#155e75';
    status.textContent = '🌐 מפיק מערך מהרשת על הנושא "' + c.topic + '" לכיתה ' + c.grade + '…';
    var prompt = [
      'אתה מומחה להוראת חינוך גופני בישראל. הפק מערך שיעור בודד בעברית, מבוסס על מקורות חיצוניים מהרשת בתחום החינוך הגופני: תוכניות לימודים רשמיות, איגודי ספורט ומשאבי הוראה מקצועיים מהרשת. שלב רעיונות תרגול ומשחקונים מגוונים מהמקורות החיצוניים, לא רק מהמאגר המקומי של האתר.',
      'נושא: ' + c.topic + '. מספר שיעור ביחידה: ' + lessonNum + ' מתוך 8. כיתה: ' + c.grade + '. מספר לומדים: ' + c.students + '. מיקום: ' + c.location + '. ציוד נבחר: ' + (val('single-equip-input') || 'לפי שיקול דעת מקצועי') + '.',
      'המערך באותו מבנה קבוע: פתיחה 3 דקות, מכין 7, עיקרי 20, מסיים 8, סיכום 5 (סה"כ 43 דקות), מותאם לעמוד A4 לרוחב עם טבלה בקווים ברורים.',
      'אל תמציא קישורים. בשדה sources ציין שמות של מקורות או גופים מקצועיים חיצוניים רלוונטיים שעליהם התבססת, וכתובת אינטרנט רק אם אתה בטוח שהיא נכונה.',
      'החזר JSON בלבד, בלי טקסט נוסף ובלי גדרות קוד, במבנה הבא:', SCHEMA
    ].join('\n');
    try {
      var plan = await fetchPlan(prompt);
      if (!Array.isArray(plan.parts) || !plan.parts.length) throw new Error('התשובה לא כללה טבלת מערך');
      function applyHeader() {
        setVal('lp-subject', plan.subject || (c.topic + ' – שיעור ' + lessonNum));
        setVal('lp-goal-teach', plan.teachGoals); setVal('lp-goal-op', plan.opGoals);
        setVal('lp-goal-cog', plan.cogGoals); setVal('lp-soft-skills', plan.softSkills);
        setVal('lp-equipment', plan.equip);
      }
      applyHeader();
      var tbody = byId('lp-tbody');
      if (tbody) tbody.innerHTML = plan.parts.map(function (p) {
        return '<tr><td class="text-center font-bold bg-slate-50">' + esc(p.part) + '<br><span class="text-blue-900">' + esc(p.min) + " דק'</span></td>" +
          '<td><textarea rows="2" oninput="autoResize(this)">' + esc(p.exec) + '</textarea></td>' +
          '<td><textarea rows="2" oninput="autoResize(this)">' + esc(p.task) + '</textarea></td>' +
          '<td><textarea rows="2" oninput="autoResize(this)">' + esc(p.know) + '</textarea></td>' +
          '<td><textarea rows="2" oninput="autoResize(this)">' + esc(p.org) + '</textarea></td></tr>';
      }).join('');
      setVal('lp-assessment', plan.assess); setVal('lp-next', plan.next);
      if (typeof window.autoResize === 'function') document.querySelectorAll('#single-export-area textarea').forEach(window.autoResize);
      [1000, 3000, 6000].forEach(function (ms) { setTimeout(applyHeader, ms); });
      var sources = Array.isArray(plan.sources) ? plan.sources.filter(Boolean) : [];
      status.style.color = '#15803d';
      status.textContent = '✅ המערך הופק מהרשת בהצלחה על הנושא "' + c.topic + '" לכיתה ' + c.grade + '.' + (sources.length ? ' מקורות חיצוניים: ' + sources.join(' • ') : '');
      var sheet = byId('single-export-area');
      if (sheet) sheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      status.style.color = '#b91c1c';
      status.textContent = '⚠️ ההפקה מהרשת נכשלה: ' + (err && err.message ? err.message : err) + ' — המערך הקיים לא שונה, נסו שוב.';
    } finally { btn.disabled = false; }
  }
  async function webPlans(n, btn, status) {
    var c = ctx();
    btn.disabled = true; status.style.color = '#155e75';
    status.textContent = '🌐 מפיק ' + n + ' מערכי שיעור מהרשת על הנושא "' + c.topic + '" לכיתה ' + c.grade + '…';
    var prompt = [
      'אתה מומחה להוראת חינוך גופני בישראל. הפק ' + n + ' מערכי שיעור בעברית, כל מערך בפני עצמו כמו מערך שיעור בודד רגיל, מבוססים על מקורות חיצוניים מהרשת בתחום החינוך הגופני. אל תמציא קישורים; ב-sources ציין שמות מקורות או גופים מקצועיים.',
      'נושא: ' + c.topic + '. כיתה: ' + c.grade + '. מספר לומדים: ' + c.students + '. מיקום: ' + c.location + '. ציוד: ' + c.equip + '. כל מערך ממוספר שיעור 1 עד ' + n + ' בנושא.',
      'כל שיעור 43 דקות: פתיחה 3, מכין 7, עיקרי 20, מסיים 8, סיכום 5, מותאם לעמוד A4 לרוחב עם טבלה בקווים ברורים. כתוב תמציתי כדי שכל המערכים ייכנסו בתשובה אחת.',
      'החזר JSON בלבד בלי גדרות קוד: {"sources":[""],"lessons":[' + SCHEMA + ']}'
    ].join('\n');
    try {
      var parsed = await fetchPlan(prompt);
      var lessons = Array.isArray(parsed.lessons) ? parsed.lessons.filter(function (l) { return l && Array.isArray(l.parts) && l.parts.length; }) : [];
      if (!lessons.length) throw new Error('התשובה לא כללה מערכי שיעור תקינים');
      var filled = 0;
      if (lessons.length < n) { var bank = bankPlans(c, n); while (lessons.length < n) { lessons.push(bank[lessons.length]); filled++; } }
      renderPlans(lessons.slice(0, n), c);
      status.style.color = '#15803d';
      status.textContent = '✅ הופקו ' + n + ' מערכי שיעור מהרשת על הנושא "' + c.topic + '" לכיתה ' + c.grade + '.' + (filled ? ' (' + filled + ' הושלמו מהמאגר)' : '');
    } catch (err) {
      status.style.color = '#b91c1c';
      status.textContent = '⚠️ ההפקה מהרשת נכשלה: ' + (err && err.message ? err.message : err) + ' — נסו שוב או הפיקו מהמאגר.';
    } finally { btn.disabled = false; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
