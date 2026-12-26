(function(){
var URL='https://zeev-sport.vercel.app';
var TEXT='מורים לחינוך גופני, מוזמנים להשתמש במחולל מערכי השיעור והתוכנית השנתית של זאב ניסים — מערכי שיעור, תוכנית שנתית לפי לוח שנה, קרוספיט וחדר כושר, עם הורדה ל־PDF:';
function init(){
 if(document.getElementById('share-box'))return;
 var box=document.createElement('div');box.id='share-box';box.dir='rtl';
 box.style.cssText='position:fixed;left:14px;bottom:14px;z-index:9998;font-family:inherit;text-align:right';
 var menu=document.createElement('div');menu.style.cssText='display:none;background:#fff;border:2px solid #c8102e;border-radius:14px;box-shadow:0 8px 28px rgba(0,0,0,.25);padding:10px;margin-bottom:8px;min-width:220px';
 function btn(label,bg,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='display:block;width:100%;margin:5px 0;padding:11px 14px;border:0;border-radius:10px;background:'+bg+';color:#fff;font-size:16px;font-weight:800;cursor:pointer';b.onclick=fn;menu.appendChild(b);return b}
 btn('💬 שיתוף בוואטסאפ','#25d366',function(){window.open('https://wa.me/?text='+encodeURIComponent(TEXT+' '+URL),'_blank')});
 btn('🔗 העתקת קישור','#444',function(){var done=function(){alert('הקישור הועתק! אפשר להדביק ולשלוח: '+URL)};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(URL).then(done,function(){prompt('העתיקו את הקישור:',URL)})}else prompt('העתיקו את הקישור:',URL)});
 btn('📤 שיתוף…','#c8102e',function(){if(navigator.share){navigator.share({title:'מערכי שיעור חינוך גופני - זאב ניסים',text:TEXT,url:URL}).catch(function(){})}else{menu.style.display='block';alert('בחרו שיתוף בוואטסאפ או העתקת קישור')}});
 var main=document.createElement('button');main.type='button';main.textContent='📤 שתפו את האתר';
 main.style.cssText='padding:13px 20px;border:0;border-radius:999px;background:#c8102e;color:#fff;font-size:17px;font-weight:900;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.3)';
 main.onclick=function(){menu.style.display=menu.style.display==='none'?'block':'none'};
 box.appendChild(menu);box.appendChild(main);document.body.appendChild(box);
 var st=document.createElement('style');st.textContent='@media print{#share-box{display:none!important}}';document.head.appendChild(st);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
(function(){function small(){var b=document.querySelector('#share-box>button');if(!b)return;b.textContent='⋮';b.title='שיתוף האתר';b.setAttribute('aria-label','שיתוף האתר');b.style.cssText='width:44px;height:44px;padding:0;border:0;border-radius:50%;background:#c8102e;color:#fff;font-size:26px;line-height:44px;font-weight:900;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3)'}setInterval(small,500);small()})();

setInterval(function(){var b=document.querySelector('#share-box>button');if(b&&b.textContent!=='...')b.textContent='...'},400);

