(function(){
if('serviceWorker' in navigator){navigator.serviceWorker.register('/sw.js').catch(function(){});}
var deferred=null;
function standalone(){return window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;}
function init(){
 if(standalone()||document.getElementById('install-app-btn'))return;
 var b=document.createElement('button');b.id='install-app-btn';b.type='button';b.textContent='📱 שמור כאפליקציה במסך הבית';
 b.style.cssText='display:block;margin:14px auto;background:#c8102e;color:#fff;border:0;border-radius:999px;padding:14px 28px;font-size:18px;font-weight:800;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25);font-family:inherit';
 var host=document.querySelector('header')||document.body;host.appendChild(b);
 b.addEventListener('click',function(){
  if(deferred){deferred.prompt();deferred.userChoice.then(function(){deferred=null;});return;}
  alert('להתקנה כאפליקציה:\n\nבאנדרואיד (Chrome): פתח את תפריט ⋮ ובחר "התקנת אפליקציה" או "הוספה למסך הבית".\n\nבאייפון (Safari): לחץ על כפתור השיתוף ובחר "הוסף למסך הבית".');
 });
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;init();});
window.addEventListener('appinstalled',function(){var b=document.getElementById('install-app-btn');if(b)b.remove();});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
