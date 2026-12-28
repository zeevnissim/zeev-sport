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
    webBtn.addEventListener('click', function () { generateFromWeb(webBtn, status); }); bankBtn.addEventListener('click', function () { setTimeout(function () { var sel = byId('single-topic'); var topic = sel && sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent.trim() : ''; var num = valueOf('single-lesson-num') || '1'; var subj = byId('lp-subject'); if (subj && topic) subj.value = topic + ' – שיעור ' + num; var assess = byId('lp-assessment'); if (assess) assess.value = 'צפייה ביישום תוכן השיעור (' + topic + ') במשחקון תוך שמירה על כללי הבטיחות וההגינות.'; var n = byId('lp-next'); if (n && !n.value.trim()) { n.value = 'להמשיך לתרגל את תוכן השיעור ולהעלות את רמת הביצוע בהדרגה בשיעור הבא.'; if (typeof window.autoResize === 'function') window.autoResize(n); } }, 800); });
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
      'חשוב מאוד – התאמת עמודות הטבלה לכותרות: exec = פירוט ברמת הביצוע בלבד (כל מה שעושים בפועל, תרגילים, תחנות, חזרות וזמנים); task = מטרת המשימה בלבד, משפט מטרה קצר אחד עד 10 מילים, בלי שום פירוט ביצוע, בלי תחנות, בלי חזרות ובלי זמנים; know = ידע והבנה או שאלה מנחה אחת בלבד; org = ארגון הלמידה ובטיחות בלבד (חלוקה לקבוצות, מרחב, ציוד ובטיחות), בלי פירוט תרגילים. אסור להעביר פירוט ביצוע לעמודת task.',       'אל תמציא קישורים. בשדה sources ציין שמות של מקורות או גופים מקצועיים חיצוניים רלוונטיים שעליהם התבססת, וכתובת אינטרנט רק אם אתה בטוח שהיא נכונה.',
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
      if (!Array.isArray(plan.parts) || !plan.parts.length) throw new Error('התשובה לא כללה טבלת מערך'); var ORDER = [['פתיחה', 3, 'מיקוד קשב ותיאום ציפיות.'], ['מכין', 7, 'העלאת דופק והכנת הגוף למאמץ.'], ['עיקרי', 20, 'ביצוע המיומנות בטכניקה נכונה ובבטיחות.'], ['מסיים', 8, 'עיגון הלמידה והורדת דופק.'], ['סיכום השיעור', 5, 'עיגון הידע והתארגנות לסיום.']]; plan.parts = ORDER.map(function (o, i) { var p = plan.parts.filter(function (x) { return x && String(x.part || '').indexOf(o[0].split(' ')[0]) === 0; })[0] || plan.parts[i] || {}; p.part = o[0]; p.min = o[1]; if (!p.task || String(p.task).length > 90) { if (p.task) p.exec = String(p.exec || '') + ' ' + p.task; p.task = o[2]; } return p; });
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
      [1000, 3000, 6000].forEach(function (ms) { setTimeout(function () { setValue('lp-subject', plan.subject || (topic + ' – שיעור ' + lessonNum)); setValue('lp-goal-teach', plan.teachGoals); setValue('lp-goal-op', plan.opGoals); setValue('lp-goal-cog', plan.cogGoals); setValue('lp-soft-skills', plan.softSkills); setValue('lp-equipment', plan.equip); }, ms); }); var sheet = byId('single-export-area'); if (sheet) sheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
      status.style.color = '#15803d';
      status.textContent = '✅ המערך הופק מהרשת בהצלחה על הנושא "' + topic + '" לכיתה ' + grade + '.' +
        (sources.length ? ' מקורות חיצוניים: ' + sources.join(' • ') : '');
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
