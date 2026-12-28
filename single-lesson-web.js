// מערך שיעור בודד: שני לחצני הפקה — מהמאגר הקיים ומהרשת (מקורות חיצוניים).
(function () {
  function byId(id) { return document.getElementById(id); }
  function valueOf(id) { var el = byId(id); return el ? String(el.value || '').trim() : ''; }
  function setValue(id, val) { var el = byId(id); if (el && val) el.value = val; }

  function init() {
    var bankBtn = byId('btn-generate-lesson');
    if (!bankBtn || byId('btn-generate-web')) return;
    bankBtn.textContent = '📚 הפק ממאגר';
    var webBtn = document.createElement('button');
    webBtn.type = 'button';
    webBtn.id = 'btn-generate-web';
    webBtn.className = bankBtn.className;
    webBtn.textContent = '🌐 הפק מהרשת';
    webBtn.style.background = 'linear-gradient(135deg,#0e7490,#155e75)';
    var status = document.createElement('div');
    status.id = 'single-web-status';
    status.setAttribute('role', 'status');
    status.style.cssText = 'flex-basis:100%;font-size:14px;font-weight:700;color:#155e75;min-height:20px;';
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
    var students = valueOf('lp-students') || '25';
    var location = valueOf('lp-location') || 'אולם ספורט / מגרש';
    var equipment = valueOf('single-equipment');
    btn.disabled = true;
    status.style.color = '#155e75';
    status.textContent = '🌐 מפיק מערך מהרשת על הנושא "' + topic + '" לכיתה ' + grade + '…';
    var prompt = [
      'אתה מומחה להוראת חינוך גופני בישראל. הפק מערך שיעור בודד בעברית, מבוסס על מקורות חיצוניים מהרשת בתחום החינוך הגופני: תוכניות לימודים רשמיות, איגודי ספורט ומשאבי הוראה מקצועיים מהרשת. שלב רעיונות תרגול ומשחקונים מגוונים מהמקורות החיצוניים, לא רק מהמאגר המקומי של האתר.',
      'נושא: ' + topic + '. מספר שיעור ביחידה: ' + lessonNum + ' מתוך 8. כיתה: ' + grade + '. מספר לומדים: ' + students + '. מיקום: ' + location + '. ציוד נבחר: ' + (equipment || 'לפי שיקול דעת מקצועי') + '.',
      'המערך באותו מבנה קבוע: פתיחה 3 דקות, מכין 7, עיקרי 20, מסיים 8, סיכום 5 (סה"כ 43 דקות), מותאם לעמוד A4 לרוחב עם טבלה בקווים ברורים.',
      'אל תמציא קישורים. בשדה sources ציין שמות של מקורות או גופים מקצועיים חיצוניים רלוונטיים שעליהם התבססת, וכתובת אינטרנט רק אם אתה בטוח שהיא נכונה.',
      'החזר JSON בלבד, בלי טקסט נוסף ובלי גדרות קוד, במבנה הבא:',
      '{"subject":"","goal":"","operative":"","cognitive":"","interpersonal":"","equipment":"","opening":{"detail":"","purpose":"","knowledge":"","organization":""},"warmup":{"detail":"","purpose":"","knowledge":"","organization":""},"main":{"detail":"","purpose":"","knowledge":"","organization":""},"closing":{"detail":"","purpose":"","knowledge":"","organization":""},"summary":{"detail":"","purpose":"","knowledge":"","organization":""},"assessment":"","next":"","sources":[""]}'
    ].join('\n');
    try {
      var res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt })
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok || !data.text) throw new Error(data.error || ('שגיאת שרת ' + res.status));
      var clean = String(data.text).replace(/```json|```/g, '').trim();
      var start = clean.indexOf('{');
      var end = clean.lastIndexOf('}');
      if (start < 0 || end <= start) throw new Error('התשובה לא הייתה במבנה מערך תקין');
      var plan = JSON.parse(clean.slice(start, end + 1));
      setValue('lp-subject', plan.subject || (topic + ' – שיעור ' + lessonNum));
      setValue('lp-goal', plan.goal);
      setValue('lp-operative', plan.operative);
      setValue('lp-cognitive', plan.cognitive);
      setValue('lp-interpersonal', plan.interpersonal);
      setValue('lp-equipment', plan.equipment);
      ['opening', 'warmup', 'main', 'closing', 'summary'].forEach(function (row) {
        var r = plan[row] || {};
        setValue('lp-' + row + '-detail', r.detail);
        setValue('lp-' + row + '-purpose', r.purpose);
        setValue('lp-' + row + '-knowledge', r.knowledge);
        setValue('lp-' + row + '-organization', r.organization);
      });
      setValue('lp-assessment', plan.assessment);
      setValue('lp-next', plan.next);
      var sources = Array.isArray(plan.sources) ? plan.sources.filter(Boolean) : [];
      status.style.color = '#15803d';
      status.textContent = '✅ המערך הופק מהרשת בהצלחה על הנושא "' + topic + '" לכיתה ' + grade + '.' +
        (sources.length ? ' מקורות חיצוניים: ' + sources.join(' • ') : '');
      var sheet = byId('lesson-sheet');
      if (sheet) sheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
