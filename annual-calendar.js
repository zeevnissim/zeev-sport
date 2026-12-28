/* Zeev Sport - annual plan by school calendar, MoE vacations skipped, multi-topic selection. */
(function(){
if(window._zeevAnnualCal)return;window._zeevAnnualCal=true;
var DAYN=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
var CLASSES=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ז׳','ח׳','ט׳','י׳','י״א','י״ב'];
var TOPICS=['כושר גופני','התעמלות קרקע/מכשירים','אתלטיקה','משחקי כדור','משחקים','פעילות בשעות הפנאי','יציבה','קואורדינציה','כדורגל','כדורסל','כדורעף','כדוריד'];
var DEFAULT_TOPICS=['התעמלות קרקע/מכשירים','אתלטיקה','משחקי כדור','משחקים'];
var SUBS={
'כושר גופני':['סבולת לב-ריאה','כוח שרירי','גמישות מפרקים','מהירות וזריזות','אימון מחזורי בתחנות','כוח מתפרץ','סבולת שרירית','מבחני כושר וסיכום'],
'התעמלות קרקע/מכשירים':['גלגול לפנים ולאחור','עמידות מוצא ושיווי משקל','גלגלון','קפיצות וניתורים','שיווי משקל על קורה','טיפוס, נתלות ומעבר מכשולים','רצף תרגילי קרקע','מופע התעמלות מסכם'],
'אתלטיקה':['סגנון ריצה נכון','זינוק וריצת מהירות','ריצת שליחים','ריצת סבולת וקצב','קפיצה לרוחק','מעבר משוכות נמוכות','זריקת כדור כוח','תחרות אתלטיקה כיתתית'],
'משחקי כדור':['שליטה וכדרור','מסירה ותפיסה','הובלת כדור','בעיטה / קליעה למטרה','תנועה ללא כדור','הגנה אישית','משחק קבוצתי מוקטן','טורניר כיתתי מסכם'],
'משחקים':['משחקי תפיסה','משחקי רדיפה והתחמקות','משחקי שיתוף פעולה','משחקי שטח וגבולות','משחקי דיוק למטרה','משחקי קבוצות','משחקי חצר מסורתיים','יום משחקים מסכם'],
'פעילות בשעות הפנאי':['הליכה וריצה קלה','רכיבה בטוחה','משחקי חצר ופנאי','ניווט ספורטיבי','פעילות במים ובטיחות','תכנון פעילות שבועית','פעילות משפחתית פעילה','בחירת פעילות אישית וסיכום'],
'יציבה':['מודעות ליציבה נכונה','חיזוק שרירי ליבה','גמישות עמוד שדרה','יציבה בישיבה ובלמידה','הרמת משאות נכונה','שיווי משקל ויציבה','מתיחות ותיקון יציבה','בדיקת יציבה וסיכום'],
'קואורדינציה':['תיאום עין-יד','תיאום עין-רגל','שיווי משקל דינמי','קצב ותנועה','זריזות ושינוי כיוון','תגובה מהירה לאות','שילוב מיומנויות תנועה','אתגר קואורדינציה מסכם'],
'כדורגל':['שליטה וכדרור','מסירות מדויקות','בעיטה לשער','משחק אחד על אחד','הגנה וחטיפת כדור','התקפה קבוצתית','משחק מוקטן','טורניר כדורגל מסכם'],
'כדורסל':['שליטה וכדרור','מסירות ותפיסה','קליעה לסל','צעד וחצי','הגנה אישית','התקפה מתפרצת','משחק שלושה על שלושה','טורניר כדורסל מסכם'],
'כדורעף':['מסירה תחתית','מסירה עילית','הגשה','קבלה והעברת כדור','הנחתה','חסימה','משחק קבוצתי','טורניר כדורעף מסכם'],
'כדוריד':['כדרור ומסירה','זריקה לשער','צעדי זריקה','הגנה אישית וקבוצתית','התקפה מתפרצת','משחק קבוצתי','טקטיקה בסיסית','טורניר כדוריד מסכם']};
var EQUIP={'כושר גופני':'מזרנים, חבלי קפיצה, קונוסים, שעון עצר','התעמלות קרקע/מכשירים':'מזרני התעמלות, קורה נמוכה, ארגז קפיצה, ספסלים','אתלטיקה':'קונוסים, שעון עצר, משוכות נמוכות, כדורי כוח','משחקי כדור':'כדורים, קונוסים, גופיות סימון','משחקים':'קונוסים, חישוקים, כדורי ספוג, גופיות סימון','פעילות בשעות הפנאי':'מפות ניווט, קונוסים, כדורים, בקבוקי מים','יציבה':'מזרנים, כדורי פיזיו, גומיות התנגדות','קואורדינציה':'סולם קואורדינציה, קונוסים, כדורים קטנים, חישוקים','כדורגל':'כדורי רגל, שערים, קונוסים, גופיות סימון','כדורסל':'כדורי סל, סלים, קונוסים, גופיות סימון','כדורעף':'כדורי עף, רשת, קונוסים','כדוריד':'כדורי יד, שערים, קונוסים, גופיות סימון'};
function equip(t){return EQUIP[t]||'קונוסים, כדורים, מזרנים, גופיות סימון';}
function dstr(d){return d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear();}
function addD(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x;}
var hfmt=null;try{hfmt=new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric',month:'long'});}catch(e){}
function heb(d){if(!hfmt)return{day:0,month:''};var p=hfmt.formatToParts(d),o={};p.forEach(function(x){o[x.type]=x.value;});return{day:parseInt(o.day,10),month:o.month};}
function findHeb(y,months,day){var d=new Date(y,8,1),end=new Date(y+1,6,15);while(d<=end){var h=heb(d);if(h.day===day&&months.indexOf(h.month)>-1)return new Date(d);d=addD(d,1);}return null;}
function vacations(y){
var defs=[['ראש השנה',['Tishri'],1,-1,1],['יום הכיפורים',['Tishri'],9,0,1],['סוכות ושמחת תורה',['Tishri'],15,-1,7],['חנוכה',['Kislev'],25,0,7],['פורים',['Adar II','Adar'],14,-1,1],['פסח',['Nisan'],15,-6,7],['יום העצמאות',['Iyar'],5,-1,1],['ל״ג בעומר',['Iyar'],18,0,0],['שבועות',['Sivan'],6,-1,1]];
var out=[];defs.forEach(function(v){var a=findHeb(y,v[1],v[2]);if(a)out.push({name:v[0],from:addD(a,v[3]),to:addD(a,v[4])});});
out.push({name:'חופשת קיץ',from:new Date(y+1,6,1),to:new Date(y+1,7,31)});return out;}
function isVac(d,vacs){var t=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();return vacs.some(function(v){return t>=new Date(v.from.getFullYear(),v.from.getMonth(),v.from.getDate()).getTime()&&t<=new Date(v.to.getFullYear(),v.to.getMonth(),v.to.getDate()).getTime();});}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function selectedTopics(){var vals=[].slice.call(document.querySelectorAll('.ac-topic:checked')).map(function(x){return x.value;});return TOPICS.filter(function(t){return vals.indexOf(t)>-1;});}
function generate(){
var y=parseInt(document.getElementById('ac-year').value,10);
var sh=parseInt(document.getElementById('ac-sh').value,10);
var days=[].slice.call(document.querySelectorAll('.ac-day:checked')).map(function(x){return parseInt(x.value,10);});
var classes=[].slice.call(document.querySelectorAll('.ac-class:checked')).map(function(x){return x.value;});
var sel=selectedTopics();
var msg=document.getElementById('ac-msg');
if(!sel.length){msg.textContent='בחרו לפחות נושא אחד לתוכנית השנתית.';alert('בחרו לפחות נושא אחד לתוכנית השנתית.');return;}
if(!days.length){msg.textContent='בחרו לפחות יום לימוד אחד.';return;}
if(!classes.length){msg.textContent='בחרו לפחות כיתה אחת.';return;}
var vacs=vacations(y);
var slots=[];var d=new Date(y,8,1),end=new Date(y+1,5,30);
while(d<=end){if(days.indexOf(d.getDay())>-1&&!isVac(d,vacs))slots.push(new Date(d));d=addD(d,1);}
var maxL=Math.min(60,slots.length);
if(slots.length>maxL){var step=slots.length/maxL,picked=[];for(var i=0;i<maxL;i++)picked.push(slots[Math.floor(i*step)]);slots=picked;}
var perTopic={};
var lessons=slots.map(function(dt,i){var t=sel[Math.min(sel.length-1,Math.floor(i*sel.length/slots.length))];var n=perTopic[t]||0;perTopic[t]=n+1;var subs=SUBS[t];var sub=subs[Math.min(subs.length-1,Math.floor(n*subs.length/Math.max(1,Math.ceil(slots.length/sel.length))))];return{date:dt,topic:t,sub:sub,num:n+1};});
var MONTHS=['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
var monthMap={},monthOrder=[];
lessons.forEach(function(l){var k=l.date.getFullYear()+'-'+l.date.getMonth();if(!monthMap[k]){monthMap[k]={label:MONTHS[l.date.getMonth()]+' '+l.date.getFullYear(),topics:{},count:0};monthOrder.push(k);}monthMap[k].count++;monthMap[k].topics[l.topic]=(monthMap[k].topics[l.topic]||0)+1;});
var monthRows=monthOrder.map(function(k){var m=monthMap[k];var ts=sel.filter(function(t){return m.topics[t];}).map(function(t){return esc(t)+' ('+m.topics[t]+')';}).join(', ');return '<tr><td>'+m.label+'</td><td>'+ts+'</td><td>'+m.count+'</td></tr>';}).join('');
var vacRows=vacs.map(function(v){return '<tr><td>'+v.name+'</td><td>'+dstr(v.from)+' – '+dstr(v.to)+'</td></tr>';}).join('');
var sched=lessons.map(function(l,i){return '<tr><td>'+(i+1)+'</td><td>'+dstr(l.date)+'</td><td>'+DAYN[l.date.getDay()]+'</td><td>'+esc(l.topic)+'</td><td>'+esc(l.sub)+'</td></tr>';}).join('');
var pages=lessons.map(function(l,i){
var eq=equip(l.topic);
return '<section class="ac-page" style="page-break-before:always;break-before:page;padding:10px">'
+'<h2 style="text-align:center;margin:4px 0">מערך שיעור '+(i+1)+' מתוך '+lessons.length+' – '+esc(l.topic)+': '+esc(l.sub)+'</h2>'
+'<p style="text-align:center;margin:2px 0">תאריך: '+dstr(l.date)+' (יום '+DAYN[l.date.getDay()]+') • כיתות: '+classes.join(', ')+' • '+sh+' ש״ש • שנת לימודים '+y+'–'+(y+1)+' • ציוד: '+eq+'</p>'
+'<table border="1" style="width:100%;border-collapse:collapse;border:2px solid #000;font-size:13px">'
+'<tr><th style="border:2px solid #000;padding:5px">חלק / זמן</th><th style="border:2px solid #000;padding:5px">פירוט ברמת הביצוע</th><th style="border:2px solid #000;padding:5px">מטרה</th><th style="border:2px solid #000;padding:5px">ארגון ובטיחות</th></tr>'
+'<tr><td style="border:2px solid #000;padding:5px">פתיחה 3 דק׳</td><td style="border:2px solid #000;padding:5px">ריכוז, הצגת נושא '+esc(l.sub)+' ובדיקת לבוש ובטיחות.</td><td style="border:2px solid #000;padding:5px">מיקוד קשב ותיאום ציפיות.</td><td style="border:2px solid #000;padding:5px">מעגל ישיבה במרכז, ציוד מאורגן בצד.</td></tr>'
+'<tr><td style="border:2px solid #000;padding:5px">מכין 7 דק׳</td><td style="border:2px solid #000;padding:5px">חימום כללי וכושר גופני משולב: ריצה קלה, תנועתיות מפרקים ומשחק חימום תואם '+esc(l.topic)+'.</td><td style="border:2px solid #000;padding:5px">העלאת דופק והכנת הגוף.</td><td style="border:2px solid #000;padding:5px">מרחב תחום, שמירת מרחק בטיחות.</td></tr>'
+'<tr><td style="border:2px solid #000;padding:5px">עיקרי 20 דק׳</td><td style="border:2px solid #000;padding:5px">תרגול מדורג של '+esc(l.sub)+' בזוגות/קבוצות עם '+eq+', ויישום במשחקון/אתגר מותאם.</td><td style="border:2px solid #000;padding:5px">ביסוס המיומנות ושילובה במצב דינמי.</td><td style="border:2px solid #000;padding:5px">קבוצות מאוזנות, פיקוח בטיחותי רציף.</td></tr>'
+'<tr><td style="border:2px solid #000;padding:5px">מסיים 8 דק׳</td><td style="border:2px solid #000;padding:5px">יישום מסכם של '+esc(l.sub)+', הליכת הרגעה ומתיחות.</td><td style="border:2px solid #000;padding:5px">סיכום יישומי והורדת דופק.</td><td style="border:2px solid #000;padding:5px">עבודה מרווחת ללא לחץ.</td></tr>'
+'<tr><td style="border:2px solid #000;padding:5px">סיכום 5 דק׳</td><td style="border:2px solid #000;padding:5px">רפלקציה קצרה על '+esc(l.sub)+' ואיסוף ציוד.</td><td style="border:2px solid #000;padding:5px">עיגון הידע.</td><td style="border:2px solid #000;padding:5px">חצי מעגל ואיסוף מסודר.</td></tr>'
+'</table><p>הישג מצופה: ביצוע '+esc(l.sub)+' תוך שמירה על כללי הבטיחות וההגינות. כושר גופני כללי משולב בחימום ובמעברים.</p></section>';}).join('');
var html='<section class="ac-page" style="padding:10px">'
+'<h2 style="text-align:center">תוכנית שנתית בחינוך גופני – שנת לימודים '+y+'–'+(y+1)+'</h2>'
+'<p style="text-align:center">כיתות: '+classes.join(', ')+' • '+sh+' ש״ש • ימי לימוד: '+days.map(function(x){return DAYN[x];}).join(', ')+' • סה״כ '+lessons.length+' מערכי שיעור</p>'
+'<p style="text-align:center">הנושאים שנבחרו לתוכנית: <b>'+sel.map(esc).join(', ')+'</b>. התוכנית מורכבת מהנושאים שנבחרו בלבד, מחולקת לתקופות לאורך שנת הלימודים (ספטמבר–יוני) בסדר הנושאים. כושר גופני כללי משולב בכל שיעור בחימום ובמעברים.</p>'
+'<h3>חלוקת נושאים לפי חודשים (כושר גופני כללי משולב בכל שיעור)</h3>'
+'<table border="1" style="width:100%;border-collapse:collapse;border:2px solid #000"><tr><th style="border:2px solid #000;padding:5px">חודש</th><th style="border:2px solid #000;padding:5px">נושא (מספר מערכים)</th><th style="border:2px solid #000;padding:5px">מערכים</th></tr>'+monthRows+'</table>'
+'<h3>חופשות משרד החינוך שדולגו בשיבוץ</h3>'
+'<table border="1" style="width:100%;border-collapse:collapse;border:2px solid #000"><tr><th style="border:2px solid #000;padding:5px">חופשה</th><th style="border:2px solid #000;padding:5px">תאריכים</th></tr>'+vacRows+'</table>'
+'<h3>לוח שיבוץ המערכים</h3>'
+'<table border="1" style="width:100%;border-collapse:collapse;border:2px solid #000"><tr><th style="border:2px solid #000;padding:5px">#</th><th style="border:2px solid #000;padding:5px">תאריך</th><th style="border:2px solid #000;padding:5px">יום</th><th style="border:2px solid #000;padding:5px">נושא</th><th style="border:2px solid #000;padding:5px">תת-נושא</th></tr>'+sched+'</table></section>'+pages;
var out=document.getElementById('annual-export')||document.getElementById('annual-output')||document.querySelector('#annual .output');
if(!out){out=document.createElement('div');out.id='annual-export';var bx=document.getElementById('ac-box');if(bx&&bx.parentNode)bx.parentNode.insertBefore(out,bx.nextSibling);}out.innerHTML=html;out.style.display='block';
msg.textContent='הופקו '+lessons.length+' מערכים בנושאים: '+sel.join(', ')+' (דילוג חופשות משרד החינוך). גללו למטה לצפייה, או הורידו PDF/Word מהכפתורים למעלה.';
if(out)out.scrollIntoView({behavior:'smooth'});
}
function inject(){
if(document.getElementById('ac-box'))return true;var sec=document.getElementById('annual');var anchor=null;if(!sec){var hs=document.querySelectorAll('h3');for(var hi=0;hi<hs.length;hi++){if(hs[hi].textContent.indexOf('הפקת תוכנית הוראה שנתית')>-1){anchor=hs[hi];sec=anchor.parentNode;break;}}}if(!sec)return false;
var box=document.createElement('div');box.id='ac-box';
box.style.cssText='border:2px solid #b91c1c;border-radius:12px;padding:14px;margin:14px 0;background:#fff7f7';
var now=new Date();var y0=now.getMonth()>=8?now.getFullYear():now.getFullYear()-1;
var years='';for(var yy=y0-1;yy<=y0+2;yy++)years+='<option value="'+yy+'"'+(yy===y0?' selected':'')+'>'+yy+'–'+(yy+1)+'</option>';
var dayBoxes=[0,1,2,3,4].map(function(i){return '<label style="margin:0 6px"><input type="checkbox" class="ac-day" value="'+i+'"'+((i===1||i===3)?' checked':'')+'> '+DAYN[i]+'</label>';}).join('');
var classBoxes=CLASSES.map(function(c){return '<label style="margin:0 4px;display:inline-block"><input type="checkbox" class="ac-class" value="'+c+'"'+((c==='ה׳'||c==='ו׳')?' checked':'')+'> '+c+'</label>';}).join('');
var topicBoxes=TOPICS.map(function(t){return '<label style="margin:4px 6px;display:inline-block"><input type="checkbox" class="ac-topic" value="'+t+'"'+(DEFAULT_TOPICS.indexOf(t)>-1?' checked':'')+'> '+t+'</label>';}).join('');
box.innerHTML='<h3 style="margin:0 0 8px">📅 תוכנית שנתית לפי לוח שנה (דילוג חופשות משרד החינוך)</h3>'
+'<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center">'
+'<label>שנת לימודים: <select id="ac-year">'+years+'</select></label>'
+'<label>ש״ש: <select id="ac-sh"><option>1</option><option selected>2</option><option>3</option></select></label>'
+'<span>ימי לימוד:'+dayBoxes+'</span></div>'
+'<div style="margin-top:8px">בחירת כיתות (אפשר כמה): '+classBoxes+'</div>'
+'<div style="margin-top:10px"><b>בחירת נושאים לתוכנית השנתית (אפשר כמה) — התוכנית תורכב מהנושאים שנבחרו בלבד.</b><br>'+topicBoxes+'</div>'
+'<button id="ac-gen" style="margin-top:10px;background:#b91c1c;color:#fff;border:0;border-radius:8px;padding:10px 18px;font-size:16px;cursor:pointer">הפק תוכנית שנתית + מערכים (עד 60)</button>'
+'<div id="ac-msg" style="margin-top:8px;font-weight:bold"></div>';
sec.insertBefore(box,anchor||sec.firstChild);
document.getElementById('ac-gen').addEventListener('click',generate);
return true;}
var tries=0;var iv=setInterval(function(){tries++;if(inject()||tries>40)clearInterval(iv);},300);
if(document.readyState!=='loading')inject();else document.addEventListener('DOMContentLoaded',inject);
})();
