/* Zeev Sport - annual plan scheduled by school calendar, MoE vacations skipped. */
(function(){
if(window._zeevAnnualCal)return;window._zeevAnnualCal=true;
var DAYN=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
var CLASSES=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ז׳','ח׳','ט׳','י׳','י״א','י״ב'];
var TOPIC={8:'אתלטיקה',9:'אתלטיקה וכושר גופני',10:'משחקי כדור',11:'משחקי כדור',0:'התעמלות וקרקע',1:'התעמלות, יציבה ומשחקים',2:'משחקי כדור ומשחקים',3:'כושר גופני ונופש פעיל',4:'אתלטיקה ומשחקי כדור',5:'נופש פעיל, כושר גופני וסיכום שנה'};
var SUBS={
'אתלטיקה':['סגנון ריצה נכון','זינוק וריצת מהירות','ריצת שליחים','ריצת סבולת וקצב','קפיצה לרוחק','מעבר משוכות נמוכות','זריקה למטרה','קרב־רב ומדידת הישגים'],
'אתלטיקה וכושר גופני':['ריצת סבולת מדורגת','כוח משקל גוף','זריזות ושינוי כיוון','קפיצות וניתורים','שיווי משקל ויציבה','תחנות כושר','מדידת כושר אישית','משחקי כושר קבוצתיים'],
'משחקי כדור':['שליטה וכדרור','מסירה ותפיסה','הובלת כדור','בעיטה / קליעה למטרה','תנועה ללא כדור','הגנה ושמירה','משחקון קבוצתי','טורניר ושיפוט עצמי'],
'התעמלות וקרקע':['גלגול לפנים','גלגול לאחור','עמידות מוצא ושיווי משקל','קפיצות וניתורים','רצף תנועתי','גמישות ומתיחות','עבודה בזוגות','הצגת רצף מסכם'],
'התעמלות, יציבה ומשחקים':['יציבה נכונה','שיווי משקל','כוח ליבה','גמישות מפרקים','קואורדינציה','משחקי תנועה','תחנות יציבה וכוח','משחק קבוצתי מסכם'],
'משחקי כדור ומשחקים':['משחקי מסירה','משחקי תפיסה והתחמקות','כדורגל / כדורסל מותאם','כדורעף מותאם','משחקי שטח ומרחב','שיתוף פעולה קבוצתי','טורניר כיתתי','משחקי סיכום והוגנות'],
'כושר גופני ונופש פעיל':['הליכה וריצה קלה','אימון תחנות','כוח וסבולת שריר','משחקי נופש פעיל','מתיחות גוף כללי','פעילות במרחב פתוח','אתגר כושר אישי','משחק קבוצתי פעיל'],
'אתלטיקה ומשחקי כדור':['ריצה וקפיצה','מסירה וקליעה','זריזות עם כדור','משחקון 3X3','ריצת שליחים עם כדור','הגנה והתקפה','טורניר מסכם','מדידה וסיכום'],
'נופש פעיל, כושר גופני וסיכום שנה':['משחקי נופש','תחנות כושר מסכמות','טורניר סוף שנה','פעילות קבוצתית במרחב','אתגר אישי וקבוצתי','מתיחות ושחרור','משחקי סיכום','חגיגת סיום שנה']};
var EQUIP={'אתלטיקה':'קונוסים, שעון עצר, משוכות נמוכות','משחקי כדור':'כדורים, קונוסים, גופיות סימון','התעמלות וקרקע':'מזרנים, ספסלים, קונוסים'};
function equip(t){for(var k in EQUIP)if(t.indexOf(k)>-1)return EQUIP[k];return 'קונוסים, כדורים, מזרנים, גופיות סימון';}
function dstr(d){return d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear();}
function addD(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x;}
var hfmt=null;try{hfmt=new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric',month:'long'});}catch(e){}
function heb(d){if(!hfmt)return{day:0,month:''};var p=hfmt.formatToParts(d),o={};p.forEach(function(x){o[x.type]=x.value;});return{day:parseInt(o.day,10),month:o.month};}
function findHeb(y,months,day){var d=new Date(y,8,1),end=new Date(y+1,6,15);while(d<=end){var h=heb(d);if(h.day===day&&months.indexOf(h.month)>-1)return new Date(d);d=addD(d,1);}return null;}
function vacations(y){
var defs=[['ראש השנה',['Tishri'],1,-1,1],['יום הכיפורים',['Tishri'],9,0,1],['סוכות ושמחת תורה',['Tishri'],14,0,9],['חנוכה',['Kislev'],25,0,7],['פורים ושושן פורים',['Adar II','Adar'],13,0,2],['פסח',['Nisan'],9,0,13],['יום הזיכרון ויום העצמאות',['Iyar'],4,0,1],['ל״ג בעומר',['Iyar'],18,0,0],['שבועות',['Sivan'],5,0,2]];
var out=[];defs.forEach(function(v){var a=findHeb(y,v[1],v[2]);if(a)out.push({name:v[0],from:addD(a,v[3]),to:addD(a,v[4])});});return out;}
function isVac(d,vacs){var t=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();return vacs.some(function(v){return t>=v.from.getTime()&&t<=v.to.getTime();});}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function generate(){
var y=parseInt(document.getElementById('ac-year').value,10);
var sh=parseInt(document.getElementById('ac-sh').value,10);
var days=[].slice.call(document.querySelectorAll('.ac-day:checked')).map(function(x){return parseInt(x.value,10);});
var classes=[].slice.call(document.querySelectorAll('.ac-class:checked')).map(function(x){return x.value;});
var msg=document.getElementById('ac-msg');
if(!days.length){msg.textContent='בחרו לפחות יום לימוד אחד.';return;}
if(!classes.length){msg.textContent='בחרו לפחות כיתה אחת.';return;}
var vacs=vacations(y),start=new Date(y,8,1),end=new Date(y+1,5,30);
var weeks={},d=new Date(start);
while(d<=end){if(days.indexOf(d.getDay())>-1&&!isVac(d,vacs)){var sun=addD(d,-d.getDay()),key=sun.getTime();(weeks[key]=weeks[key]||[]).push(new Date(d));}d=addD(d,1);}
var slots=[],wk=0;
Object.keys(weeks).sort(function(a,b){return a-b;}).forEach(function(k){var c=weeks[k],pick=[];
if(c.length>=sh){for(var i=0;i<sh;i++)pick.push(c[(wk+i)%c.length]);}
else{pick=c.slice();}
pick.sort(function(a,b){return a-b;});slots=slots.concat(pick);wk++;});
var totalSlots=slots.length;
if(slots.length>60){var picked=[];for(var i=0;i<60;i++)picked.push(slots[Math.round(i*(slots.length-1)/59)]);slots=picked;}
var yearLabel=document.getElementById('ac-year').selectedOptions[0].textContent;
var classLabel=classes.join(', '),dayLabel=days.map(function(x){return DAYN[x];}).join(', ');
var counters={},lessons=slots.map(function(dt,i){var topic=TOPIC[dt.getMonth()]||'כושר גופני';counters[topic]=(counters[topic]||0)+1;var subs=SUBS[topic]||SUBS['אתלטיקה'];var sub=subs[(counters[topic]-1)%subs.length];return{date:dt,topic:topic,sub:sub,n:i+1};});
var vacRows=vacs.map(function(v){return '<tr><td>'+esc(v.name)+'</td><td>'+dstr(v.from)+' – '+dstr(v.to)+'</td><td>אין שיעורים – דילוג בשיבוץ</td></tr>';}).join('');
var monthRows=[8,9,10,11,0,1,2,3,4,5].map(function(m){var mn=['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'][m];return '<tr><td>'+mn+'</td><td>'+TOPIC[m]+'</td><td>כושר גופני כללי בכל שיעור ובמעברים בין נושאים</td></tr>';}).join('');
var html='<div class="a4-sheet"><h3>תוכנית הוראה שנתית בחינוך גופני – שיבוץ לפי לוח שנה</h3>'
+'<p><b>שנת לימוד:</b> '+esc(yearLabel)+' | <b>כיתות:</b> '+esc(classLabel)+' | <b>שעות שבועיות (ש״ש):</b> '+sh+' | <b>ימי לימוד:</b> '+esc(dayLabel)+'</p>'
+'<p>התוכנית בנויה חודש לנושא: מתחילה באתלטיקה, ממשיכה במשחקי כדור, התעמלות ומשחקים, ונופש וכושר גופני לאורך השנה ובמעברים בין מגמות. שובצו '+lessons.length+' מערכי שיעור מתוך '+totalSlots+' מועדים אפשריים (עד 60 מערכים), בלי שיעורים בחופשות ובחגים לפי לוח החופשות של משרד החינוך.</p>'
+'<h4>חלוקת נושאים לפי חודשים</h4><table><tr><th>חודש</th><th>נושא</th><th>דגש</th></tr>'+monthRows+'</table>'
+'<h4>חופשות וחגים שדולגו בשיבוץ (לוח משרד החינוך)</h4><table><tr><th>חופשה / חג</th><th>תאריכים</th><th>שיבוץ</th></tr>'+vacRows+'</table></div>';
for(var s=0;s<lessons.length;s+=30){var part=lessons.slice(s,s+30);
html+='<div class="a4-sheet"><h3>לוח שיבוץ שנתי – שיעורים '+(s+1)+'–'+(s+part.length)+'</h3><p>שנת לימוד: '+esc(yearLabel)+' | כיתות: '+esc(classLabel)+' | '+sh+' ש״ש</p><table><tr><th>מס׳</th><th>תאריך</th><th>יום</th><th>נושא החודש</th><th>מערך השיעור</th></tr>'
+part.map(function(L){return '<tr><td>'+L.n+'</td><td>'+dstr(L.date)+'</td><td>'+DAYN[L.date.getDay()]+'</td><td>'+L.topic+'</td><td>'+L.sub+'</td></tr>';}).join('')+'</table></div>';}
lessons.forEach(function(L){
var eq=equip(L.topic);
html+='<div class="a4-sheet"><h3>מערך שיעור – להוראת חינוך גופני (שיעור '+L.n+' מתוך '+lessons.length+')</h3>'
+'<p><b>זאב ניסים</b> | <b>תאריך השיעור:</b> יום '+DAYN[L.date.getDay()]+', '+dstr(L.date)+' | <b>כיתות:</b> '+esc(classLabel)+' | <b>שנת לימוד:</b> '+esc(yearLabel)+'</p>'
+'<p><b>נושא החודש:</b> '+L.topic+' | <b>נושא השיעור:</b> '+L.sub+'</p>'
+'<p><b>מטרת ההוראה:</b> הקניית יסודות '+L.sub+' במסגרת '+L.topic+', תוך פיתוח כושר גופני כללי, שיתוף פעולה והוגנות. התאמה לכיתות '+esc(classLabel)+': בכיתות צעירות דגש על יסודות ומשחק, ובכיתות בוגרות יותר דגש על טכניקה, דיוק ויישום במשחקון.</p>'
+'<p><b>מטרה אופרטיבית:</b> ביצוע '+L.sub+' ב־3 חזרות נקיות, שילוב המיומנות במשחקון מותאם, ושמירת מרחב אישי ובטיחות.</p>'
+'<p><b>ציוד ועזרים:</b> '+eq+'</p>'
+'<table><tr><th>חלק / זמן</th><th>פירוט ברמת הביצוע</th><th>מטרת המשימה</th><th>ידע והבנה</th><th>ארגון ובטיחות</th></tr>'
+'<tr><td>פתיחה 3 דק׳</td><td>ריכוז והצגת מטרות השיעור ('+L.sub+'). בדיקת לבוש וכללי בטיחות.</td><td>מיקוד קשב ותיאום ציפיות.</td><td>מה חשוב לבדוק לפני תחילת פעילות?</td><td>מעגל ישיבה במרכז. ציוד מאורגן בצד.</td></tr>'
+'<tr><td>מכין 7 דק׳</td><td>חימום כללי וכושר גופני: תנועה במרחב בקצב עולה, מפרקים ומתיחות דינמיות, משחק חימום תואם נושא.</td><td>העלאת דופק והכנת הגוף.</td><td>למה חשוב חימום לפני מאמץ?</td><td>מרחב תחום בקונוסים, שמירת מרחק בטיחות.</td></tr>'
+'<tr><td>עיקרי 20 דק׳</td><td>שלב א׳ (8 דק׳): תרגול טכני מדורג של '+L.sub+' בזוגות/שלשות, מהקל אל המורכב. שלב ב׳ (12 דק׳): תחנות/משחקון יישומי ליישום המיומנות במצב דינמי, עם מעבר כושר גופני קצר בין תחנות.</td><td>ביסוס המיומנות ושילובה בתנאי משחק.</td><td>איזו החלטה עוזרת להצליח יותר ב'+L.sub+'?</td><td>חלוקה לקבוצות מאוזנות, פיקוח בטיחותי רציף.</td></tr>'
+'<tr><td>מסיים 8 דק׳</td><td>יישום מסכם של '+L.sub+': אתגר קבוצתי קצר, ולאחר מכן הליכת הרגעה ומתיחות סטטיות לכל קבוצות השרירים.</td><td>יישום מסכם והורדת דופק.</td><td>מה עזר לקבוצה שלכם לשתף פעולה?</td><td>עבודה מסודרת ומרווחת, ללא לחץ.</td></tr>'
+'<tr><td>סיכום השיעור 5 דק׳</td><td>שיחת רפלקציה קצרה על '+L.sub+', ציון דוגמה להגינות ספורטיבית ואיסוף מסודר של הציוד.</td><td>עיגון הידע והתארגנות לסיום.</td><td>מה תרצו לשפר בשיעור הבא?</td><td>ישיבה בחצי מעגל ואיסוף ציוד.</td></tr></table>'
+'<p><b>הערכה (צפייה):</b> צפייה ביישום '+L.sub+' במשחקון תוך שמירה על כללי הבטיחות וההוגנות.</p></div>';});
var out=document.getElementById('annual-output');window.__annualFull=html;if(location.search.indexOf('autopdf=1')>-1){setTimeout(function(){var bs=[].slice.call(document.querySelectorAll('button'));var pb=bs.filter(function(x){return /PDF/.test(x.textContent);})[0];if(pb)pb.click();},800);}var tmp=document.createElement('div');tmp.innerHTML=html;out.innerHTML='';[].slice.call(tmp.children,0,1).forEach(function(n){out.appendChild(n);});out.insertAdjacentHTML('beforeend','<div style="background:#fff;border:2px solid #2563eb;border-radius:12px;padding:16px;margin:16px 0;text-align:center;font-weight:bold">מוצגים כאן עמוד הפתיחה ולוח השיבוץ. כל המערכים ייכללו בקובץ אחד בהורדת PDF. <button type="button" onclick="document.getElementById(\'annual-output\').innerHTML=window.__annualFull" style="background:#2563eb;color:#fff;border:0;border-radius:10px;padding:10px 18px;cursor:pointer;font-weight:bold">הצג את כל המערכים במסך</button></div>');
msg.textContent='התוכנית הופקה בהצלחה ✔ '+lessons.length+' מערכים, כל מערך בעמוד A4 לרוחב משלו. להורדה לחצו על ״הורד / שמור PDF״ למעלה.';
out.scrollIntoView({behavior:'smooth'});
}
function init(){
var out=document.getElementById('annual-output');
if(!out){setTimeout(init,600);return;}
if(document.getElementById('annual-cal-box'))return;
var box=document.createElement('div');box.id='annual-cal-box';box.dir='rtl';
box.style.cssText='background:#eef4ff;border:2px solid #2563eb;border-radius:14px;padding:16px;margin:16px 0;text-align:right;font-family:Arial,sans-serif;color:#111';
var years=[[2025,'תשפ״ו 2025–2026'],[2026,'תשפ״ז 2026–2027'],[2027,'תשפ״ח 2027–2028'],[2028,'תשפ״ט 2028–2029'],[2029,'תש״ץ 2029–2030']];
box.innerHTML='<h3 style="margin:0 0 8px">📅 שיבוץ תוכנית שנתית לפי לוח שנה</h3>'
+'<p style="margin:0 0 12px">בחרו שנת לימוד, ימי לימוד, שעות שבועיות (ש״ש) וכיתות (אפשר כמה יחד). התוכנית תשובץ חודש לנושא, תתחיל באתלטיקה, ותדלג על חופשות וחגים לפי לוח החופשות של משרד החינוך. כל מערך יופיע בעמוד A4 אחד לרוחב עם תאריך השיעור.</p>'
+'<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-end">'
+'<label>שנת לימוד<br><select id="ac-year" style="padding:8px;border-radius:8px">'+years.map(function(y){return '<option value="'+y[0]+'"'+(y[0]===2026?' selected':'')+'>'+y[1]+'</option>';}).join('')+'</select></label>'
+'<label>שעות שבועיות (ש״ש)<br><select id="ac-sh" style="padding:8px;border-radius:8px"><option value="1">1 ש״ש</option><option value="2" selected>2 ש״ש</option><option value="3">3 ש״ש</option></select></label>'
+'<div>ימי לימוד בשבוע<br>'+[0,1,2,3,4,5].map(function(d){return '<label style="margin-left:8px"><input type="checkbox" class="ac-day" value="'+d+'"'+((d===0||d===3)?' checked':'')+'> '+DAYN[d]+'</label>';}).join('')+'</div></div>'
+'<div style="margin-top:12px">כיתות (אפשר לבחור כמה יחד)<br>'+CLASSES.map(function(c){return '<label style="margin-left:8px"><input type="checkbox" class="ac-class" value="'+c+'"'+((c==='א׳'||c==='ג׳')?' checked':'')+'> כיתה '+c+'</label>';}).join('')+'</div>'
+'<button id="ac-go" type="button" style="margin-top:14px;background:#2563eb;color:#fff;border:0;border-radius:10px;padding:12px 22px;font-size:16px;cursor:pointer">📅 הפק תוכנית שנתית לפי לוח שנה</button>'
+'<div id="ac-msg" style="margin-top:10px;font-weight:bold"></div>';
out.parentNode.insertBefore(box,out);
document.getElementById('ac-go').addEventListener('click',generate);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

;(function(){var orig=null;document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(!b)return;var t=b.textContent||'';if(t.indexOf('לפי לוח שנה')>-1){setTimeout(function(){if(typeof window.generateAnnualPlan==='function'&&!orig){orig=window.generateAnnualPlan;window.generateAnnualPlan=function(){};}},80);}else if(orig&&(t.indexOf('הפק תוכנית')>-1||t.indexOf('הפק 8')>-1)){window.generateAnnualPlan=orig;orig=null;}},true);})();

