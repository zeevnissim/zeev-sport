// מערך שיעור בודד: שני לחצני הפקה — מהמאגר הקיים ומהרשת (מקורות חיצוניים).
(function () {
  function byId(id) { return document.getElementById(id); }
  function valueOf(id) { var el = byId(id); return el ? String(el.value || '').trim() : ''; }
  function setValue(id, val) { var el = byId(id); if (el && val) el.value = val; }
  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function init() {
    var bankBtn = byId('btn-generate-lesson');
    if (!bankBtn || byId('btn-generate-web')) return;
    bankBtn.textContent = '📚 הפק ממאגר';
    var webBtn = document.createElement('button');
    webBtn.type = 'button';
    webBtn.id = 'btn-generate-web';
    webBtn.className = bankBtn.className;
    webBtn.textContent = '🌐 הפק מהרשת';
    var big = 'flex:1 1 220px;min-height:68px;padding:18px 24px;font-size:23px;font-weight:800;line-height:1.2;border-radius:16px;border:3px solid rgba(255,255,255,.65);box-shadow:0 6px 16px rgba(15,23,42,.28);cursor:pointer;white-space:nowrap;'; bankBtn.style.cssText += big; webBtn.style.cssText += big + 'background:linear-gradient(135deg,#0e7490,#155e75);'; var row = bankBtn.parentElement; if (row) row.style.cssText += 'grid-column:1 / -1;display:flex;flex-wrap:wrap;gap:14px;align-items:stretch;margin-top:6px;'; var resetBtn = byId('btn-reset-lesson'); if (resetBtn) resetBtn.style.cssText += 'order:3;flex:0 1 130px;min-height:68px;padding:14px 18px;font-size:18px;font-weight:700;border-radius:16px;';
    var status = document.createElement('div');
    status.id = 'single-web-status';
    status.setAttribute('role', 'status');
    status.style.cssText = 'order:4;flex-basis:100%;font-size:16px;font-weight:700;color:#155e75;min-height:20px;';
    bankBtn.insertAdjacentElement('afterend', webBtn);
    webBtn.insertAdjacentElement('afterend', status);
    webBtn.addEventListener('click', function () { generateFromWeb(webBtn, status); });
  }

  async function generateFromWeb(btn, status) {
    var topicSel = byId('single-topic');
    var topic = topicSel && topicSel.options[topicSel.selectedIndex]
      ? topicSel.options[topicSel.selectedIndex].textContent.trim()
      : valueOf('single-topic');
    var lessonNum = valueOf('single-lesson-num') || '1';
    var grade = valueOf('lp-grade') || "ו'-ח'";
    var students = valueOf('lp-count') || '25';
    var location = valueOf('lp-location') || 'אולם ספורט / מגרש';
    var equipment = valueOf('single-equip-input');
    btn.disabled = true;
    status.style.color = '#155e75';
    status.textContent = '🌐 מפיק מערך מהרשת על הנושא "' + topic + '" לכיתה ' + grade + '…';
    var prompt = [
      'אתה מומחה להוראת חינוך גופני בישראל. הפק מערך שיעור בודד בעברית, מבוסס על מקורות חיצוניים מהרשת בתחום החינוך הגופני: תוכניות לימודים רשמיות, איגודי ספורט ומשאבי הוראה מקצועיים מהרשת. שלב רעיונות תרגול ומשחקונים מגוונים מהמקורות החיצוניים, לא רק מהמאגר המקומי של האתר.',
      'נושא: ' + topic + '. מספר שיעור ביחידה: ' + lessonNum + ' מתוך 8. כיתה: ' + grade + '. מספר לומדים: ' + students + '. מיקום: ' + location + '. ציוד נבחר: ' + (equipment || 'לפי שיקול דעת מקצועי') + '.',
      'המערך באותו מבנה קבוע: פתיחה 3 דקות, מכין 7, עיקרי 20, מסיים 8, סיכום 5 (סה"כ 43 דקות), מותאם לעמוד A4 לרוחב עם טבלה בקווים ברורים.',
      'אל תמציא קישורים. בשדה sources ציין שמות של מקורות או גופים מקצועיים חיצוניים רלוונטיים שעליהם התבססת, וכתובת אינטרנט רק אם אתה בטוח שהיא נכונה.',
      'החזר JSON בלבד, בלי טקסט נוסף ובלי גדרות קוד, במבנה הבא:',
      '{"subject":"","teachGoals":"","opGoals":"","cogGoals":"","softSkills":"","equip":"","parts":[{"part":"פתיחה","min":3,"exec":"","task":"","know":"","org":""},{"part":"מכין","min":7,"exec":"","task":"","know":"","org":""},{"part":"עיקרי","min":20,"exec":"","task":"","know":"","org":""},{"part":"מסיים","min":8,"exec":"","task":"","know":"","org":""},{"part":"סיכום השיעור","min":5,"exec":"","task":"","know":"","org":""}],"assess":"","next":"","sources":[""]}'
    ].join('\n');
    try {
      var res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt })
      });
      var data = await res.json().catch(function () { return {}; });
      var candidate = data && data.candidates && data.candidates[0];
      var raw = data && data.text ? data.text
        : candidate && candidate.content && candidate.content.parts
          ? candidate.content.parts.map(function (p) { return p.text || ''; }).join('')
          : '';
      if (!res.ok || !raw) throw new Error((data && data.error) || ('שגיאת שרת ' + res.status));
      var clean = String(raw).replace(/```json|```/g, '').trim();
      var start = clean.indexOf('{');
      var end = clean.lastIndexOf('}');
      if (start < 0 || end <= start) throw new Error('התשובה לא הייתה במבנה מערך תקין');
      var plan = JSON.parse(clean.slice(start, end + 1));
      if (!Array.isArray(plan.parts) || !plan.parts.length) throw new Error('התשובה לא כללה טבלת מערך');
      setValue('lp-subject', plan.subject || (topic + ' – שיעור ' + lessonNum));
      setValue('lp-goal-teach', plan.teachGoals);
      setValue('lp-goal-op', plan.opGoals);
      setValue('lp-goal-cog', plan.cogGoals);
      setValue('lp-soft-skills', plan.softSkills);
      setValue('lp-equipment', plan.equip);
      var tbody = byId('lp-tbody');
      if (tbody) {
        tbody.innerHTML = plan.parts.map(function (p) {
          return '<tr>' +
            '<td class="text-center font-bold bg-slate-50">' + esc(p.part) + '<br><span class="text-blue-900">' + esc(p.min) + " דק'</span></td>" +
            '<td><textarea rows="2" oninput="autoResize(this)">' + esc(p.exec) + '</textarea></td>' +
            '<td><textarea rows="2" oninput="autoResize(this)">' + esc(p.task) + '</textarea></td>' +
            '<td><textarea rows="2" oninput="autoResize(this)">' + esc(p.know) + '</textarea></td>' +
            '<td><textarea rows="2" oninput="autoResize(this)">' + esc(p.org) + '</textarea></td>' +
            '</tr>';
        }).join('');
      }
      setValue('lp-assessment', plan.assess);
      setValue('lp-next', plan.next);
      if (typeof window.autoResize === 'function') {
        document.querySelectorAll('#single-export-area textarea').forEach(window.autoResize);
      }
      var sources = Array.isArray(plan.sources) ? plan.sources.filter(Boolean) : [];
      var attrs = candidate && candidate.groundingMetadata && candidate.groundingMetadata.groundingAttributions;
      if (Array.isArray(attrs)) {
        attrs.forEach(function (a) { if (a && a.web && a.web.title) sources.push(a.web.title); });
      }
      status.style.color = '#15803d';
      status.textContent = '✅ המערך הופק מהרשת בהצלחה על הנושא "' + topic + '" לכיתה ' + grade + '.' +
        (sources.length ? ' מקורות חיצוניים: ' + sources.join(' • ') : '');
      [1000, 3000, 6000].forEach(function (ms) {         setTimeout(function () {           setValue('lp-subject', plan.subject || (topic + ' – שיעור ' + lessonNum));           setValue('lp-goal-teach', plan.teachGoals);           setValue('lp-goal-op', plan.opGoals);           setValue('lp-goal-cog', plan.cogGoals);           setValue('lp-soft-skills', plan.softSkills);           setValue('lp-equipment', plan.equip);         }, ms);       });       var sheet = byId('single-export-area');
      var sheet = byId('single-export-area'); if (sheet) sheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      status.style.color = '#b91c1c';
      status.textContent = '⚠️ ההפקה מהרשת נכשלה: ' + (err && err.message ? err.message : err) + ' — המערך הקיים לא שונה, נסו שוב.';
    } finally {
      btn.disabled = false;
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();


// יחידת לימוד במערך בודד: בחירת 1–8 שיעורים, בנייה מתודית מתקדמת מהמאגר ומהרשת.
(function () {
  function byId(id) { return document.getElementById(id); }
  function val(id) { var el = byId(id); return el ? String(el.value || '').trim() : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function count() { return Math.max(1, Math.min(8, parseInt(val('single-unit-count') || '1', 10) || 1)); }
  function ctx() {
    var sel = byId('single-topic');
    var topic = sel && sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent.trim() : val('single-topic');
    var students = parseInt(val('lp-count') || '25', 10) || 25;
    return {
      topic: topic, grade: val('lp-grade') || "ו'-ח'", students: students,
      groups: Math.max(2, Math.ceil(students / 5)),
      location: val('lp-location') || 'אולם ספורט / מגרש',
      equip: val('single-equip-input') || val('lp-equipment') || 'ציוד מותאם לנושא',
      start: parseInt(val('single-lesson-num') || '1', 10) || 1
    };
  }
  var STAGES = [
    { focus: 'היכרות, בטיחות ויסודות ראשונים', main: 'הדגמה איטית של היסוד המרכזי, תרגול אישי בקצב נוח ובדיקת הבנה', know: 'מהם כללי הבטיחות ונקודות המפתח לביצוע נכון?', assess: 'צפייה בהשתתפות בטוחה ובביצוע ראשוני של היסוד' },
    { focus: 'ביסוס טכניקה ותרגול מודרך', main: 'תרגול בזוגות עם משוב הדדי, תיקון טעויות נפוצות והעלאת דיוק בהדרגה', know: 'איזו טעות נפוצה שמתם לב אליה ואיך תיקנתם אותה?', assess: 'ביצוע 3 חזרות נקיות בטכניקה נכונה' },
    { focus: 'שילוב מיומנויות ותנועה במרחב', main: 'תחנות תרגול המשלבות את המיומנות עם תנועה, שינוי כיוון וקצב משתנה', know: 'איך מתאימים את הביצוע כשמשתנים המרחב והקצב?', assess: 'שילוב המיומנות בתנועה תוך שמירת מרחב אישי' },
    { focus: 'קבלת החלטות ושיתוף פעולה', main: 'משחקונים מותאמים בזוגות ובקבוצות קטנות עם בחירה בין אפשרויות ביצוע', know: 'איזו החלטה עזרה לכם להצליח ומדוע?', assess: 'קבלת החלטות נכונה ושיתוף פעולה במשחקון' },
    { focus: 'יישום במשחק ודיוק תחת לחץ קל', main: 'משחק מותאם בחוקים מדורגים, הגדלת אתגר בהדרגה ושמירה על הגינות', know: 'מה השתנה בביצוע כשהתווסף לחץ של זמן או יריב?', assess: 'יישום המיומנות במשחק תוך שמירת כללים והגינות' },
    { focus: 'אתגר, יצירתיות והעמקה', main: 'אתגרים קבוצתיים ווריאציות מתקדמות, בחירת רמת קושי מותאמת אישית', know: 'איזו וריאציה התאימה לכם ואיך ידעתם?', assess: 'בחירת רמת אתגר מתאימה והתמדה בביצוע' },
    { focus: 'הכנה להערכה ומשחק מסכם', main: 'חזרה ממוקדת על נקודות המפתח, משחק מסכם ומשוב קבוצתי בונה', know: 'מהו הדבר החשוב ביותר שתיקחו לשיעור המסכם?', assess: 'הערכת ביניים לפי קריטריונים ידועים מראש' },
    { focus: 'סיכום יחידה והערכה מסכמת', main: 'הצגת יכולות בקבוצות, משחק חגיגי מסכם והערכה לפי קריטריוני היחידה', know: 'במה התקדמתם מהשיעור הראשון ומה תרצו לשפר בהמשך?', assess: 'הערכה מסכמת: טכניקה, יישום במשחק, שיתוף פעולה ובטיחות' }
  ];
  function bankLesson(c, i, n, start) {
    var st = STAGES[Math.min(7, Math.round(i * 7 / Math.max(1, n - 1)))];
    var num = start + i;
    var org = 'חלוקה ל-' + c.groups + ' קבוצות מאוזנות (כ-' + c.students + ' לומדים), מרחב תחום ובטוח ב' + c.location + ', ציוד מאורגן מראש: ' + c.equip + '.';
    return {
      subject: c.topic + ' – שיעור ' + num + ' מתוך ' + n + ': ' + st.focus,
      focus: st.focus,
      teachGoals: 'קידום מתודי של ' + c.topic + ' לכיתה ' + c.grade + ': ' + st.focus + ', בהמשך ישיר לשיעור הקודם ובהכנה לשיעור הבא.',
      opGoals: 'הלומד יבצע את משימות השיעור בטכניקה נכונה ובבטיחות, ישתף פעולה בקבוצה וישפר ביצוע בהשוואה לשיעור הקודם.',
      cogGoals: 'הבנת נקודות המפתח, קבלת החלטות במשחק ומתן משוב בונה לעמית.',
      softSkills: 'שיתוף פעולה, תקשורת חיובית, אחריות לבטיחות, פרגון והתמדה.',
      equip: c.equip,
      parts: [
        { part: 'פתיחה', min: 3, exec: 'התכנסות, הצגת מטרת שיעור ' + num + ' (' + st.focus + '), חיבור לשיעור הקודם ובדיקת בטיחות וציוד.', task: 'מיקוד קשב ותיאום ציפיות.', know: 'מה למדנו בשיעור הקודם ומה היעד היום?', org: 'חצי מעגל מול המורה, ציוד בצד.' },
        { part: 'מכין', min: 7, exec: 'חימום כללי וייעודי לנושא ' + c.topic + ' בקצב עולה, הנעת מפרקים ותרגילי זריזות עם ' + c.equip + '.', task: 'העלאת דופק והכנת הגוף למאמץ.', know: 'למה חשוב לחמם לפני פעילות עצימה?', org: org },
        { part: 'עיקרי', min: 20, exec: st.main + '. התאמה לכיתה ' + c.grade + ': רמות קושי מדורגות, הדגמה קצרה לפני כל שלב ומשוב מיידי.', task: 'ביסוס וקידום המיומנות בשלב ' + (i + 1) + ' של היחידה.', know: st.know, org: org },
        { part: 'מסיים', min: 8, exec: 'יישום מסכם קצר של תוכן השיעור, הליכת הרגעה ומתיחות סטטיות לכל קבוצות השרירים.', task: 'עיגון הלמידה והורדת דופק.', know: 'מה עזר לקבוצה שלכם להצליח היום?', org: 'עבודה מרווחת ורגועה, איסוף ציוד מסודר.' },
        { part: 'סיכום השיעור', min: 5, exec: 'רפלקציה קצרה, ציון התקדמות והגינות, והצגת ההמשך בשיעור הבא ביחידה.', task: 'עיגון ידע ומוטיבציה להמשך.', know: 'מה תרצו לשפר בשיעור הבא?', org: 'ישיבה בחצי מעגל.' }
      ],
      assess: st.assess + '.',
      next: i + 1 < n ? 'המשך מתודי לשיעור ' + (num + 1) + ' ביחידה.' : 'סיום היחידה; מעבר לנושא הבא בתוכנית.'
    };
  }
  function bankUnit(c, n) {
    var start = Math.min(c.start, 9 - n);
    var out = [];
    for (var i = 0; i < n; i++) out.push(bankLesson(c, i, n, start));
    return out;
  }
  function sheetHtml(lesson, c, i, n) {
    var rows = (lesson.parts || []).map(function (p) {
      return '<tr>' +
        '<td style="border:1.5px solid #334155;padding:7px;text-align:center;font-weight:800;background:#f1f5f9;width:11%">' + esc(p.part) + '<br>' + esc(p.min) + " דק'</td>" +
        '<td style="border:1.5px solid #334155;padding:7px;width:30%">' + esc(p.exec) + '</td>' +
        '<td style="border:1.5px solid #334155;padding:7px;width:19%">' + esc(p.task) + '</td>' +
        '<td style="border:1.5px solid #334155;padding:7px;width:20%">' + esc(p.know) + '</td>' +
        '<td style="border:1.5px solid #334155;padding:7px;width:20%">' + esc(p.org) + '</td></tr>';
    }).join('');
    return '<article class="unit-sheet" style="page:unit-landscape;background:#fff;border:1.5px solid #94a3b8;border-radius:10px;padding:18px;margin:0 0 22px;page-break-after:always;break-after:page">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2.5px solid #0f172a;padding-bottom:8px;margin-bottom:10px">' +
      '<div><h3 style="margin:0;font-size:19px;font-weight:800">מערך שיעור ' + (i + 1) + ' מתוך ' + n + ' – להוראת חינוך גופני</h3>' +
      '<div style="font-size:12px;color:#475569">עורך: זאב ניסים • סה"כ זמן שיעור: 43 דק\' • כיתה: ' + esc(c.grade) + ' • לומדים: ' + esc(c.students) + ' • מיקום: ' + esc(c.location) + '</div></div>' +
      '<div style="text-align:center"><div style="font-weight:800;letter-spacing:2px">ZEEV NISSIM</div><div style="font-size:9px;color:#64748b">physical education</div></div></div>' +
      '<div style="font-size:13.5px;line-height:1.55;display:grid;gap:5px;margin-bottom:10px">' +
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:6px 9px"><strong>נושא השיעור:</strong> ' + esc(lesson.subject) + '</div>' +
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:6px 9px"><strong>מטרת ההוראה:</strong> ' + esc(lesson.teachGoals) + '</div>' +
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:6px 9px"><strong>מטרה אופרטיבית:</strong> ' + esc(lesson.opGoals) + '</div>' +
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:6px 9px"><strong>מיומנויות קוגניטיביות:</strong> ' + esc(lesson.cogGoals) + ' &nbsp; <strong>בינאישיות:</strong> ' + esc(lesson.softSkills) + '</div>' +
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:6px 9px"><strong>ציוד ועזרים:</strong> ' + esc(lesson.equip || c.equip) + '</div></div>' +
      '<table style="width:100%;border-collapse:collapse;font-size:13px;line-height:1.45"><thead><tr>' +
      ['חלק / זמן', 'פירוט ברמת הביצוע', 'מטרת המשימה / אפיונים', 'ידע והבנה / שאלות מנחות', 'ארגון הלמידה / בטיחות'].map(function (h) {
        return '<th style="border:1.5px solid #334155;padding:7px;background:#e2e8f0;text-align:center">' + h + '</th>';
      }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div style="margin-top:10px;font-size:13px;border:1.5px solid #334155;border-radius:6px;padding:8px 10px"><strong>הישג מצופה – הערכה וקריטריונים:</strong> ' + esc(lesson.assess) + '<br><strong>המשך מתודי:</strong> ' + esc(lesson.next) + '</div>' +
      '</article>';
  }
  function renderUnit(lessons, c, sourceLabel, sources) {
    var host = byId('unit-output');
    if (!host) {
      host = document.createElement('section');
      host.id = 'unit-output';
      var anchor = byId('single-export-area');
      if (anchor) anchor.insertAdjacentElement('afterend', host);
    }
    if (!byId('unit-print-style')) {
      var style = document.createElement('style');
      style.id = 'unit-print-style';
      style.textContent = '@page unit-landscape { size: A4 landscape; margin: 7mm; } @media print { .unit-sheet { page: unit-landscape; } }';
      document.head.appendChild(style);
    }
    host.style.cssText = 'margin-top:26px;';
    var seq = lessons.map(function (l, i) { return '<li><strong>שיעור ' + (i + 1) + ':</strong> ' + esc(l.focus || l.subject) + '</li>'; }).join('');
    host.innerHTML =
      '<div class="no-print" style="background:#eff6ff;border:1.5px solid #93c5fd;border-radius:14px;padding:16px 18px;margin-bottom:18px">' +
      '<h3 style="margin:0 0 6px;font-size:21px;font-weight:800;color:#1e3a8a">יחידת לימוד: ' + lessons.length + ' מערכי שיעור – ' + esc(c.topic) + ' (' + esc(sourceLabel) + ')</h3>' +
      '<div style="font-size:14px;color:#334155">בנייה מתודית מתקדמת המותאמת לכיתה ' + esc(c.grade) + ', ' + esc(c.students) + ' לומדים, ' + esc(c.location) + ', ציוד: ' + esc(c.equip) + '. כל מערך בעמוד A4 לרוחב בהורדה ובהדפסה.</div>' +
      '<ol style="margin:10px 18px 12px;font-size:14.5px;line-height:1.7;color:#1e293b">' + seq + '</ol>' +
      (sources && sources.length ? '<div style="font-size:13.5px;color:#155e75;font-weight:700;margin-bottom:12px">מקורות חיצוניים: ' + esc(sources.join(' • ')) + '</div>' : '') +
      '<div style="display:flex;flex-wrap:wrap;gap:12px">' +
      '<button type="button" id="btn-unit-pdf" style="flex:1 1 240px;min-height:60px;padding:14px 20px;font-size:19px;font-weight:800;border-radius:14px;border:none;background:#1e3a8a;color:#fff;cursor:pointer">🖨️ הורד יחידה PDF – A4 לרוחב</button>' +
      '<button type="button" id="btn-unit-print" style="flex:1 1 200px;min-height:60px;padding:14px 20px;font-size:19px;font-weight:800;border-radius:14px;border:2px solid #1e3a8a;background:#fff;color:#1e3a8a;cursor:pointer">הדפס יחידה</button></div></div>' +
      '<div id="unit-sheets">' + lessons.map(function (l, i) { return sheetHtml(l, c, i, lessons.length); }).join('') + '</div>';
    var pdfBtn = byId('btn-unit-pdf');
    if (pdfBtn) pdfBtn.addEventListener('click', function () { downloadUnit(c); });
    var printBtn = byId('btn-unit-print');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
    host.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function downloadUnit(c) {
    var sheets = byId('unit-sheets');
    if (!sheets || typeof window.html2pdf === 'undefined') { window.print(); return; }
    var clone = sheets.cloneNode(true);
    clone.style.width = '282mm';
    window.html2pdf().set({
      margin: 6,
      filename: 'יחידת_' + c.topic.replace(/\s+/g, '_') + '_זאב_ניסים.pdf',
      pagebreak: { mode: ['css', 'legacy'] },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
    }).from(clone).save();
  }
  async function webUnit(n) {
    var c = ctx();
    var btn = byId('btn-generate-web');
    var status = byId('single-web-status');
    if (btn) btn.disabled = true;
    if (status) { status.style.color = '#155e75'; status.textContent = '🌐 מפיק יחידה של ' + n + ' שיעורים מהרשת על הנושא "' + c.topic + '" לכיתה ' + c.grade + '…'; }
    var prompt = [
      'אתה מומחה להוראת חינוך גופני בישראל. הפק יחידת לימוד שלמה בעברית בת ' + n + ' מערכי שיעור, מבוססת על מקורות חיצוניים מהרשת בתחום החינוך הגופני: תוכניות לימודים רשמיות, איגודי ספורט ומשאבי הוראה מקצועיים. אל תמציא קישורים; ב-sources ציין שמות מקורות או גופים מקצועיים.',
      'נושא: ' + c.topic + '. כיתה: ' + c.grade + '. מספר לומדים: ' + c.students + ' (כ-' + c.groups + ' קבוצות). מיקום: ' + c.location + '. ציוד: ' + c.equip + '.',
      'בנייה מתודית מתקדמת: כל שיעור מתקדם מהקודם (היכרות ובטיחות, יסודות, ביסוס, שילוב, החלטות ושיתוף פעולה, יישום במשחק, אתגר והעמקה, סיכום והערכה) בהתאמה למספר השיעורים. כל שיעור 43 דקות: פתיחה 3, מכין 7, עיקרי 20, מסיים 8, סיכום 5, מותאם לעמוד A4 לרוחב עם טבלה בקווים ברורים. כתוב תמציתי כדי שכל היחידה תיכנס בתשובה אחת.',
      'החזר JSON בלבד בלי גדרות קוד: {"sources":[""],"lessons":[{"subject":"","focus":"","teachGoals":"","opGoals":"","cogGoals":"","softSkills":"","equip":"","parts":[{"part":"פתיחה","min":3,"exec":"","task":"","know":"","org":""},{"part":"מכין","min":7,"exec":"","task":"","know":"","org":""},{"part":"עיקרי","min":20,"exec":"","task":"","know":"","org":""},{"part":"מסיים","min":8,"exec":"","task":"","know":"","org":""},{"part":"סיכום השיעור","min":5,"exec":"","task":"","know":"","org":""}],"assess":"","next":""}]}'
    ].join('\n');
    try {
      var res = await fetch('/api/gemini', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: prompt }) });
      var data = await res.json().catch(function () { return {}; });
      var cand = data && data.candidates && data.candidates[0];
      var raw = data && data.text ? data.text : cand && cand.content && cand.content.parts ? cand.content.parts.map(function (p) { return p.text || ''; }).join('') : '';
      if (!res.ok || !raw) throw new Error((data && data.error) || ('שגיאת שרת ' + res.status));
      var clean = String(raw).replace(/```json|```/g, '').trim();
      var parsed = JSON.parse(clean.slice(clean.indexOf('{'), clean.lastIndexOf('}') + 1));
      var lessons = Array.isArray(parsed.lessons) ? parsed.lessons.filter(function (l) { return l && Array.isArray(l.parts) && l.parts.length; }) : [];
      if (!lessons.length) throw new Error('התשובה לא כללה מערכי שיעור תקינים');
      var filled = 0;
      if (lessons.length < n) { var bank = bankUnit(c, n); while (lessons.length < n) { lessons.push(bank[lessons.length]); filled++; } }
      lessons = lessons.slice(0, n);
      renderUnit(lessons, c, 'מהרשת', Array.isArray(parsed.sources) ? parsed.sources.filter(Boolean) : []);
      if (status) { status.style.color = '#15803d'; status.textContent = '✅ יחידה של ' + n + ' שיעורים הופקה מהרשת בהצלחה על הנושא "' + c.topic + '" לכיתה ' + c.grade + '.' + (filled ? ' (' + filled + ' שיעורים הושלמו מהמאגר כדי להגיע ל-' + n + ')' : ''); }
    } catch (err) {
      if (status) { status.style.color = '#b91c1c'; status.textContent = '⚠️ הפקת היחידה מהרשת נכשלה: ' + (err && err.message ? err.message : err) + ' — נסו שוב או הפיקו מהמאגר.'; }
    } finally { if (btn) btn.disabled = false; }
  }
  function initUnit() {
    if (byId('single-unit-count')) return;
    var equip = byId('single-equip-input');
    var bankBtn = byId('btn-generate-lesson');
    if (!equip || !bankBtn) return;
    var wrap = document.createElement('div');
    var opts = '';
    for (var i = 1; i <= 8; i++) opts += '<option value="' + i + '">' + (i === 1 ? 'שיעור אחד' : i + ' שיעורים') + '</option>';
    wrap.innerHTML = '<label class="block text-xs font-bold text-blue-900 mb-1">מספר שיעורים ביחידה</label>' +
      '<select id="single-unit-count" class="w-full border-2 border-blue-300 rounded-lg p-2 text-sm bg-blue-50 font-bold">' + opts + '</select>';
    equip.parentElement.insertAdjacentElement('beforebegin', wrap);
    byId('single-unit-count').addEventListener('change', function () {
      var host = byId('unit-output');
      if (host && count() === 1) host.innerHTML = '';
    });
    bankBtn.addEventListener('click', function () {
      var n = count();
      if (n <= 1) return;
      setTimeout(function () {
        var c = ctx();
        renderUnit(bankUnit(c, n), c, 'מהמאגר', []);
        var status = byId('single-web-status');
        if (status) { status.style.color = '#15803d'; status.textContent = '✅ יחידה של ' + n + ' שיעורים הופקה מהמאגר על הנושא "' + c.topic + '" לכיתה ' + c.grade + '.'; }
      }, 950);
    });
    document.addEventListener('click', function (e) {
      if (e.target && e.target.id === 'btn-generate-web' && count() > 1) {
        e.preventDefault();
        e.stopPropagation();
        webUnit(count());
      }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUnit);
  else initUnit();
})();


// בחירה מרובה בלבד: כל מערך בפני עצמו כמו מערך בודד רגיל, בלי כותרות נוספות.
function bankLesson(c, i, n, start) {
  var num = start + i;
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
    assess: 'צפייה ביישום תוכן השיעור במשחקון תוך שמירה על כללי הבטיחות וההגינות.',
    next: ''
  };
}
function sheetHtml(lesson, c, i, n) {
  var rows = (lesson.parts || []).map(function (p) {
    return '<tr>' +
      '<td style="border:1.5px solid #334155;padding:6px;text-align:center;font-weight:800;background:#f1f5f9;width:11%">' + esc(p.part) + '<br>' + esc(p.min) + " דק'</td>" +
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
    ['חלק / זמן', 'פירוט ברמת הביצוע', 'מטרת המשימה / אפיונים', 'ידע והבנה / שאלות מנחות', 'ארגון הלמידה / בטיחות'].map(function (h) {
      return '<th style="border:1.5px solid #334155;padding:6px;background:#e2e8f0;text-align:center">' + h + '</th>';
    }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table>' +
    '<div style="margin-top:10px;font-size:13px;border:1.5px solid #334155;border-radius:6px;padding:8px 10px"><strong>הישג מצופה – הערכה וקריטריונים:</strong> ' + esc(lesson.assess) + (lesson.next ? '<br><strong>המלצות לשיעור הבא:</strong> ' + esc(lesson.next) : '') + '</div>' +
    '</article>';
}
function renderUnit(lessons, c, sourceLabel, sources) {
  var host = byId('unit-output');
  if (!host) {
    host = document.createElement('section');
    host.id = 'unit-output';
    var anchor = byId('single-export-area');
    if (anchor) anchor.insertAdjacentElement('afterend', host);
  }
  if (!byId('unit-print-style')) {
    var style = document.createElement('style');
    style.id = 'unit-print-style';
    style.textContent = '@page unit-landscape { size: A4 landscape; margin: 7mm; } @media print { .unit-sheet { page: unit-landscape; } }';
    document.head.appendChild(style);
  }
  host.style.cssText = 'margin-top:26px;';
  host.innerHTML =
    '<div class="no-print" style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:18px">' +
    '<button type="button" id="btn-unit-pdf" style="flex:1 1 240px;min-height:60px;padding:14px 20px;font-size:19px;font-weight:800;border-radius:14px;border:none;background:#1e3a8a;color:#fff;cursor:pointer">🖨️ הורד PDF – A4 לרוחב</button>' +
    '<button type="button" id="btn-unit-print" style="flex:1 1 200px;min-height:60px;padding:14px 20px;font-size:19px;font-weight:800;border-radius:14px;border:2px solid #1e3a8a;background:#fff;color:#1e3a8a;cursor:pointer">הדפס</button></div>' +
    '<div id="unit-sheets">' + lessons.map(function (l, i) { return sheetHtml(l, c, i, lessons.length); }).join('') + '</div>';
  var pdfBtn = byId('btn-unit-pdf');
  if (pdfBtn) pdfBtn.addEventListener('click', function () { downloadUnit(c); });
  var printBtn = byId('btn-unit-print');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
  host.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
async function webUnit(n) {
  var c = ctx();
  var btn = byId('btn-generate-web');
  var status = byId('single-web-status');
  if (btn) btn.disabled = true;
  if (status) { status.style.color = '#155e75'; status.textContent = '🌐 מפיק ' + n + ' מערכי שיעור מהרשת על הנושא "' + c.topic + '" לכיתה ' + c.grade + '…'; }
  var prompt = [
    'אתה מומחה להוראת חינוך גופני בישראל. הפק ' + n + ' מערכי שיעור בעברית, כל מערך בפני עצמו כמו מערך שיעור בודד רגיל, מבוססים על מקורות חיצוניים מהרשת בתחום החינוך הגופני. אל תמציא קישורים; ב-sources ציין שמות מקורות או גופים מקצועיים.',
    'נושא: ' + c.topic + '. כיתה: ' + c.grade + '. מספר לומדים: ' + c.students + '. מיקום: ' + c.location + '. ציוד: ' + c.equip + '. כל מערך ממוספר שיעור 1 עד ' + n + ' בנושא.',
    'כל שיעור 43 דקות: פתיחה 3, מכין 7, עיקרי 20, מסיים 8, סיכום 5, מותאם לעמוד A4 לרוחב עם טבלה בקווים ברורים. כתוב תמציתי כדי שכל המערכים ייכנסו בתשובה אחת.',
    'החזר JSON בלבד בלי גדרות קוד: {"sources":[""],"lessons":[{"subject":"","teachGoals":"","opGoals":"","cogGoals":"","softSkills":"","equip":"","parts":[{"part":"פתיחה","min":3,"exec":"","task":"","know":"","org":""},{"part":"מכין","min":7,"exec":"","task":"","know":"","org":""},{"part":"עיקרי","min":20,"exec":"","task":"","know":"","org":""},{"part":"מסיים","min":8,"exec":"","task":"","know":"","org":""},{"part":"סיכום השיעור","min":5,"exec":"","task":"","know":"","org":""}],"assess":"","next":""}]}'
  ].join('\n');
  try {
    var res = await fetch('/api/gemini', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: prompt }) });
    var data = await res.json().catch(function () { return {}; });
    var cand = data && data.candidates && data.candidates[0];
    var raw = data && data.text ? data.text : cand && cand.content && cand.content.parts ? cand.content.parts.map(function (p) { return p.text || ''; }).join('') : '';
    if (!res.ok || !raw) throw new Error((data && data.error) || ('שגיאת שרת ' + res.status));
    var clean = String(raw).replace(/```json|```/g, '').trim();
    var parsed = JSON.parse(clean.slice(clean.indexOf('{'), clean.lastIndexOf('}') + 1));
    var lessons = Array.isArray(parsed.lessons) ? parsed.lessons.filter(function (l) { return l && Array.isArray(l.parts) && l.parts.length; }) : [];
    if (!lessons.length) throw new Error('התשובה לא כללה מערכי שיעור תקינים');
    var filled = 0;
    if (lessons.length < n) { var bank = bankUnit(c, n); while (lessons.length < n) { lessons.push(bank[lessons.length]); filled++; } }
    lessons = lessons.slice(0, n);
    renderUnit(lessons, c, 'מהרשת', []);
    if (status) { status.style.color = '#15803d'; status.textContent = '✅ הופקו ' + n + ' מערכי שיעור מהרשת על הנושא "' + c.topic + '" לכיתה ' + c.grade + '.' + (filled ? ' (' + filled + ' הושלמו מהמאגר)' : ''); }
  } catch (err) {
    if (status) { status.style.color = '#b91c1c'; status.textContent = '⚠️ ההפקה מהרשת נכשלה: ' + (err && err.message ? err.message : err) + ' — נסו שוב או הפיקו מהמאגר.'; }
  } finally { if (btn) btn.disabled = false; }
}
document.addEventListener('DOMContentLoaded', function () {
  var bankBtn = byId('btn-generate-lesson');
  if (!bankBtn) return;
  bankBtn.addEventListener('click', function () {
    var n = count();
    if (n <= 1) return;
    setTimeout(function () {
      var status = byId('single-web-status');
      if (status) { status.style.color = '#15803d'; status.textContent = '✅ הופקו ' + n + ' מערכי שיעור מהמאגר.'; }
    }, 1250);
  });
});
