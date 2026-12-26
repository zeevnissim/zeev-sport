(function(){
function lessonText(){
 var parts=['מערכי שיעור חינוך גופני - זאב ניסים','https://zeev-sport.vercel.app',''];
 var sheets=[].slice.call(document.querySelectorAll('.a4-sheet')).filter(function(s){return s.offsetParent!==null});
 if(!sheets.length)sheets=[document.body];
 sheets.slice(0,3).forEach(function(s){
  s.querySelectorAll('h1,h2,h3').forEach(function(h){if(h.innerText.trim())parts.push(h.innerText.trim())});
  s.querySelectorAll('input,textarea').forEach(function(f){var v=(f.value||'').trim();if(v&&v.length>1)parts.push(v)});
  if(!s.querySelector('input,textarea'))parts.push(s.innerText.slice(0,3000));
 });
 return parts.join('\n').slice(0,3500);
}
function init(){
 if(document.getElementById('share-lesson-box'))return;
 var box=document.createElement('div');box.id='share-lesson-box';box.dir='rtl';
 box.style.cssText='position:fixed;right:14px;bottom:14px;z-index:9998;text-align:right;font-family:inherit';
 var menu=document.createElement('div');menu.style.cssText='display:none;background:#fff;border:2px solid #111;border-radius:14px;box-shadow:0 8px 28px rgba(0,0,0,.25);padding:10px;margin-bottom:8px;min-width:230px';
 var title=document.createElement('div');title.textContent='שיתוף המערך / התוכנית';title.style.cssText='font-weight:900;margin-bottom:6px';menu.appendChild(title);
 function btn(label,bg,fn){var b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='display:block;width:100%;margin:5px 0;padding:11px 14px;border:0;border-radius:10px;background:'+bg+';color:#fff;font-size:16px;font-weight:800;cursor:pointer';b.onclick=fn;menu.appendChild(b)}
 btn('💬 שליחה בוואטסאפ','#25d366',function(){window.open('https://wa.me/?text='+encodeURIComponent(lessonText()),'_blank')});
 btn('✉️ שליחה במייל','#444',function(){location.href='mailto:?subject='+encodeURIComponent('מערך שיעור חינוך גופני - זאב ניסים')+'&body='+encodeURIComponent(lessonText())});
 btn('🔗 העתקת טקסט המערך','#666',function(){var t=lessonText();if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){alert('טקסט המערך הועתק!')},function(){prompt('העתיקו:',t)});else prompt('העתיקו:',t)});
 btn('📤 שיתוף…','#c8102e',function(){var t=lessonText();if(navigator.share)navigator.share({title:'מערך שיעור חינוך גופני - זאב ניסים',text:t,url:'https://zeev-sport.vercel.app'}).catch(function(){});else alert('בחרו וואטסאפ, מייל או העתקת טקסט. לקובץ PDF הורידו תחילה בכפתור ההורדה וצרפו אותו.')});
 var main=document.createElement('button');main.type='button';main.textContent='...';main.title='שיתוף מערך';main.setAttribute('aria-label','שיתוף מערך');
 main.style.cssText='width:44px;height:44px;padding:0;border:0;border-radius:50%;background:#111;color:#fff;font-size:24px;line-height:40px;font-weight:900;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3)';
 main.onclick=function(){menu.style.display=menu.style.display==='none'?'block':'none'};
 box.appendChild(menu);box.appendChild(main);document.body.appendChild(box);
 var st=document.createElement('style');st.textContent='@media print{#share-lesson-box{display:none!important}}';document.head.appendChild(st);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
