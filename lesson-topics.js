(function(){
var T={
'כושר גופני':{g:'שיפור סבולת לב־ריאה, כוח, גמישות ומהירות; ביצוע בטוח ובהדרגה',e:'מזרנים, קונוסים, חבלי קפיצה, שעון עצר',s:['ריצת סבולת בקצב אישי','תחנות כוח: שכיבות סמיכה, כפיפות בטן וסקוואט','קפיצה בחבל וזריזות בין קונוסים','אימון מחזורי לכל מרכיבי הכושר']},
'התעמלות קרקע':{g:'שליטה בגוף, שיווי משקל, גמישות ותנועות קרקע בטוחות',e:'מזרני התעמלות, ספסלים, קונוסים',s:['גלגול לפנים ולאחור','עמידת ידיים בתמיכה וגלגלון','שיווי משקל, קפיצות ונחיתה נכונה','רצף תנועות קרקע']},
'התעמלות מכשירים':{g:'כוח, שיווי משקל וביטחון בעבודה על מכשירים',e:'ספסלים, קופסת קפיצה, מקבילים נמוכים, מזרנים',s:['הליכה ושיווי משקל על ספסל','קפיצה מעל מכשול ונחיתה','תלייה וטיפוס בטוח','מעבר בין תחנות מכשירים']},
'אתלטיקה':{g:'סגנון ריצה נכון, מהירות, קפיצה וזריקה',e:'קונוסים, משוכות נמוכות, כדורי כוח, סרט מדידה',s:['סגנון ריצה וזינוק','ריצת שליחים','קפיצה לרוחק מהמקום ומהרצה','זריקת כדור כוח']},
'כדורגל':{g:'שליטה בכדור, מסירה, בעיטה, תנועה ללא כדור ומשחק קבוצתי',e:'כדורי רגל, קונוסים, גופיות, שערים',s:['הובלת כדור ועצירה','מסירה וקבלה בזוגות','בעיטה לשער','משחקון עם חוקי בטיחות']},
'כדורסל':{g:'כדרור, מסירה, קליעה, תנועה במרחב ומשחק קבוצתי',e:'כדורי סל, סלים, קונוסים, גופיות',s:['כדרור ביד חזקה וחלשה','מסירות חזה והקפצה','קליעה מהמקום וצעד וחצי','משחקון 3 על 3']},
'כדורעף':{g:'מסירת אצבעות ותחתית, הגשה, תנועה למקום ומשחק קבוצתי',e:'כדורי עף, רשת, קונוסים',s:['מסירת תחתית','מסירת אצבעות','הגשה תחתית','משחקון עם שלוש נגיעות']},
'כדוריד':{g:'מסירה וקליטה, כדרור, זריקה לשער ומשחק קבוצתי',e:'כדורי יד, שערים, קונוסים, גופיות',s:['מסירה וקליטה בתנועה','כדרור ושינוי כיוון','זריקה לשער בצעד וחצי','משחקון מותאם']},
'משחקי כדור':{g:'מיומנויות כדור מגוונות, שיתוף פעולה וקבלת החלטות',e:'כדורים בגדלים שונים, קונוסים, גופיות',s:['מסירה וקליטה','הובלה וכדרור','קליעה וזריקה למטרה','משחק קבוצתי']},
'משחקים':{g:'שיתוף פעולה, מהירות תגובה, התמצאות במרחב והנאה מפעילות',e:'קונוסים, כדורים רכים, חישוקים, גופיות',s:['משחקי תופסת מותאמים','משחקי שליחים','משחקי שיתוף פעולה','משחק סיכום קבוצתי']},
'פעילות גופנית בשעות הפנאי':{g:'הרגלי פעילות, נופש פעיל, הליכה, משחקי חצר ופעילות בטבע',e:'קונוסים, חבלים, כדורים, מפת תחנות',s:['הליכה מהירה וניווט קצר','משחקי חצר פעילים','תחנות נופש פעיל','תכנון פעילות אישית בשעות הפנאי']},
'יציבה':{g:'מודעות ליציבה נכונה, חיזוק שרירי ליבה וגב, נשימה והרפיה',e:'מזרנים, כדורי פיזיו, גומיות',s:['יציבה בעמידה ובהליכה','חיזוק ליבה וגב','מתיחות ושחרור כתפיים','תרגילי נשימה והרפיה']},
'קואורדינציה ותנועה':{g:'תיאום עין־יד ורגל, שיווי משקל, קצב ותנועה במרחב',e:'חישוקים, סולמות קואורדינציה, כדורים, קונוסים',s:['צעדים בסולם קואורדינציה','זריקה ותפיסה בתנועה','שיווי משקל וסיבובים','רצף תנועה בקצב']}
};
function init(){
 var sels=[].slice.call(document.querySelectorAll('select'));
 var sel=sels.filter(function(s){return [].some.call(s.options,function(o){return o.text.indexOf('כדורסל')>-1})})[0];
 if(!sel||sel.dataset.topics)return; sel.dataset.topics='1';
 var cur=sel.value; sel.innerHTML='';
 var groups=[['נושאי תוכנית הלימודים',['כושר גופני','התעמלות קרקע','התעמלות מכשירים','אתלטיקה','משחקי כדור','משחקים','פעילות גופנית בשעות הפנאי','יציבה','קואורדינציה ותנועה']],['משחקי כדור לפי ענף',['כדורגל','כדורסל','כדורעף','כדוריד']]];
 groups.forEach(function(gr){var g=document.createElement('optgroup');g.label=gr[0];gr[1].forEach(function(n){var o=document.createElement('option');o.value=n;o.textContent=n;g.appendChild(o)});sel.appendChild(g)});
 sel.value=T[cur]?cur:'כושר גופני';
 var lab=sel.closest('label')||sel.parentElement; if(lab&&lab.textContent.indexOf('בחרו נושא')<0){var h=document.createElement('div');h.textContent='בחרו נושא מתוכנית הלימודים:';h.style.cssText='font-weight:800;color:#c8102e;margin-bottom:4px';lab.insertBefore(h,sel)}
 document.addEventListener('click',function(ev){
  var b=ev.target.closest('button'); if(!b||b.textContent.indexOf('צור מערך')<0)return;
  setTimeout(function(){apply(sel)},80); setTimeout(function(){apply(sel)},350);
 },true);
}
function setVal(el,v){if(!el)return;el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
function apply(sel){
 var name=sel.value,d=T[name]; if(!d)return;
 var root=document.querySelector('#single-export-area')||document;
 var num=1; document.querySelectorAll('input').forEach(function(i){if(i.value&&/^\d+$/.test(i.value)&&+i.value<100)num=+i.value});
 var sub=d.s[(Math.max(1,num)-1)%d.s.length];
 var subject=document.getElementById('lp-subject');
 var goalTeach=document.getElementById('lp-goal-teach');
 var goalOp=document.getElementById('lp-goal-op');
 var goalCog=document.getElementById('lp-goal-cog');
 var equipment=document.getElementById('lp-equipment');
 var soft=document.getElementById('lp-soft-skills');
 var equipInput=document.getElementById('single-equip-input');
 if(subject)setVal(subject,name+' – שיעור '+num+': '+sub);
 if(goalTeach)setVal(goalTeach,'הקניית מיומנויות '+name+': '+d.g+'.');
 if(goalOp)setVal(goalOp,'התלמיד יבצע '+sub+' בטכניקה נכונה, בהדרגה ובהתאם לרמתו.');
 if(goalCog)setVal(goalCog,'התלמיד יסביר את כללי הבטיחות ואת נקודות המפתח ב'+name+'.');
 if(equipment)setVal(equipment,(equipInput&&equipInput.value.trim())||d.e);
 if(soft)setVal(soft,'שיתוף פעולה, הקשבה, עידוד עמיתים וקבלת משוב.');
 var assessment=document.getElementById('lp-assessment');
 if(assessment)setVal(assessment,'צפייה בביצוע '+sub+' תוך בדיקת שליטה, דיוק, השתתפות ושמירה על כללי הבטיחות.');
 var rows=root.querySelectorAll('#lp-tbody tr');
 var contents=[
  'התכנסות, בדיקת נוכחות והצגת נושא השיעור: '+name+' — '+sub+'. הסבר מטרות וכללי בטיחות.',
  'חימום כללי והכנה ייעודית: ריצה קלה, הנעת מפרקים ותרגילי הכנה ל'+sub+'.',
  'הדגמה ותרגול מדורג של '+sub+': תרגול אישי ובזוגות, תיקון טכניקה ויישום במשחק או בתחנות.',
  'הליכה קלה, נשימות, מתיחות ושחרור שרירים.',
  'סיכום נקודות המפתח ב'+sub+', משוב לתלמידים והערכת ביצוע.'
 ];
 var goals=[
  'הבנת מטרת השיעור והיערכות בטוחה.',
  'העלאת דופק והכנת הגוף לפעילות.',
  'ביצוע '+sub+' בטכניקה נכונה ובהתאם לרמת הלומד.',
  'הורדת דופק והתאוששות הדרגתית.',
  'רפלקציה והערכת השגת המטרה.'
 ];
 var questions=[
  'מה נלמד היום? אילו כללי בטיחות חשובים?',
  'כיצד מכינים את הגוף לפעילות?',
  'מהן נקודות המפתח לביצוע '+sub+'?',
  'כיצד מרגיש הגוף לאחר הפעילות?',
  'מה הצליח ומה כדאי לשפר בפעם הבאה?'
 ];
 var orgs=[
  'חצי מעגל מול המורה; מרווח אישי.',
  'תנועה במרחב מסומן, ללא מגע.',
  'זוגות או קבוצות קטנות בתחנות; מרחק בטוח בין הפעילויות.',
  'מעגל במרחב פנוי; תנועה בקצב אישי.',
  'מעגל מסכם ואיסוף ציוד מסודר.'
 ];
 rows.forEach(function(r,i){
  if(i>=5)return;
  var cells=r.querySelectorAll('textarea');
  if(cells[0])setVal(cells[0],contents[i]);
  if(cells[1])setVal(cells[1],goals[i]);
  if(cells[2])setVal(cells[2],questions[i]);
  if(cells[3])setVal(cells[3],orgs[i]);
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
setTimeout(init,600);setTimeout(init,1500);
})();
