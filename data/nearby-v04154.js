/* BouYousef nearby search — no location storage, no API key. */
(function(){
'use strict';
if(window.BY_NEARBY_LOADED)return;window.BY_NEARBY_LOADED=true;
const source=document.currentScript;
const countries={china:'الصين',thailand:'تايلند',malaysia:'ماليزيا','hong-kong':'هونغ كونغ',macau:'مكاو'};
const fixed=source&&source.dataset.country||Object.keys(countries).find(c=>location.pathname.split('/').includes(c))||'';
const categories=[['🍽️','المطاعم','餐厅','restaurants'],['☕','الكافيهات','咖啡馆','cafes'],['🏪','الأسواق','市场','markets'],['🛍️','المجمعات التجارية','购物中心','shopping malls'],['🏞️','الأماكن السياحية','旅游景点','tourist attractions'],['🏨','الفنادق','酒店','hotels'],['🕌','المساجد','清真寺','mosques'],['🏥','الصحة','医院','hospitals'],['🚇','المواصلات','地铁站','transit stations'],['🥙','مطاعم حلال','清真餐厅','halal restaurants']];
function gcj(lat,lng){
 if(lng<72.004||lng>137.8347||lat<0.8293||lat>55.8271)return [lat,lng];
 const x=lng-105,y=lat-35,p=Math.PI,a=6378245,ee=0.00669342162296594323;
 let dlat=-100+2*x+3*y+.2*y*y+.1*x*y+.2*Math.sqrt(Math.abs(x));
 let dlng=300+x+2*y+.1*x*x+.1*x*y+.1*Math.sqrt(Math.abs(x));
 dlat+=(20*Math.sin(6*x*p)+20*Math.sin(2*x*p))*2/3+(20*Math.sin(y*p)+40*Math.sin(y*p/3))*2/3+(160*Math.sin(y*p/12)+320*Math.sin(y*p/30))*2/3;
 dlng+=(20*Math.sin(6*x*p)+20*Math.sin(2*x*p))*2/3+(20*Math.sin(x*p)+40*Math.sin(x*p/3))*2/3+(150*Math.sin(x*p/12)+300*Math.sin(x*p/30))*2/3;
 const rad=lat*p/180,s=Math.sin(rad),m=1-ee*s*s,rt=Math.sqrt(m);
 return [lat+dlat*180/(a*(1-ee)/(m*rt)*p),lng+dlng*180/(a/rt*Math.cos(rad)*p)];
}
function links(country,cat,pos,radius){
 const e=encodeURIComponent;
 if(country==='china'){
   const p=pos?gcj(pos.lat,pos.lng):null;
   const app='https://uri.amap.com/search?keyword='+e(p?cat[2]:'附近'+cat[2])+(p?'&center='+e(p[1].toFixed(6)+','+p[0].toFixed(6)):'')+'&view=list&src=bouyousef&callnative=1';
   return {app,embed:p?'https://www.amap.com/ssr/embed/search?keyword='+e(cat[2])+'&lng='+p[1].toFixed(6)+'&lat='+p[0].toFixed(6)+'&radius='+radius+'&platform=pc&src=bouyousef':null};
 }
 return {app:'https://www.google.com/maps/search/?api=1&query='+e(cat[3]+(pos?' near '+pos.lat.toFixed(6)+','+pos.lng.toFixed(6):' near me')),embed:null};
}
function init(){
 if(document.getElementById('byNearbyFab'))return;
 const css=document.createElement('style');
 css.textContent='#byNearbyFab{position:fixed;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:1000;background:#0879ad;color:#fff;border:2px solid #87c8e5;border-radius:999px;padding:9px 15px;line-height:1.4;font-family:inherit;font-size:15px;font-weight:700;box-shadow:0 3px 12px #194c6c50;cursor:pointer;white-space:nowrap}html.by071-lock-pending #byNearbyFab{display:none!important}#byNearbyDialog{box-sizing:border-box;width:min(94vw,540px);max-height:86vh;max-height:86dvh;overflow:auto;overscroll-behavior:contain;border:3px solid #7bc9e7;border-radius:25px;padding:18px;color:#153e59;background:#f5fbfd;font-family:inherit;text-align:right;direction:rtl;box-shadow:0 14px 45px #173c5955}#byNearbyDialog::backdrop{background:#102d44a8}#byNearbyDialog *{box-sizing:border-box}#byNearbyDialog h2{font-size:21px;margin:0;line-height:1.5}#byNearbyDialog p{margin:8px 0;color:#315a70;font-size:13px;line-height:1.6}#byNearbyDialog button,#byNearbyDialog select,#byNearbyDialog a{font-family:inherit;font-size:15px;line-height:1.5;min-height:44px}#byNearbyDialog button,#byNearbyDialog a{cursor:pointer}#byNearbyDialog button:focus-visible,#byNearbyDialog a:focus-visible,#byNearbyDialog select:focus-visible{outline:3px solid #0879ad;outline-offset:2px}#byNearbyDialog .bn-head,#byNearbyDialog .bn-row{display:flex;gap:8px;align-items:center}#byNearbyDialog .bn-head{justify-content:space-between}#byNearbyDialog .bn-row{flex-wrap:wrap;margin:10px 0}#byNearbyDialog .bn-close{width:44px;flex:none;background:white;color:#19415e;border:1px solid #9bc6d9;border-radius:12px;font-size:23px}#byNearbyDialog .bn-primary,#byNearbyDialog .bn-link{display:block;text-align:center;text-decoration:none;border:1px solid #d4ac44;border-radius:12px;background:#0879ad;color:white;padding:9px 12px;font-weight:700}#byNearbyDialog .bn-primary{width:100%}#byNearbyDialog button:disabled{opacity:.55;cursor:default}#byNearbyDialog select{min-width:0;flex:1;background:white;border:1px solid #95c4d5;color:#153e59;border-radius:10px;padding:6px 9px}#byNearbyDialog .bn-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:10px 0}#byNearbyDialog .bn-cat{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:76px;border:2px solid #d2af52;border-radius:16px;background:white;color:#153e59;font-weight:700;padding:7px}#byNearbyDialog .bn-cat[aria-pressed=true]{background:#d9effb;border-color:#0879ad}#byNearbyDialog .bn-emoji{font-size:25px;line-height:1.2}#byNearbyDialog .bn-map{width:100%;height:360px;max-height:46vh;border:1px solid #a5ccdd;border-radius:12px;background:white;margin-top:8px}#byNearbyDialog [hidden]{display:none!important}';
 document.head.append(css);
 const fab=document.createElement('button');fab.id='byNearbyFab';fab.type='button';fab.textContent='📍 قريب مني';fab.setAttribute('aria-haspopup','dialog');
 const dialog=document.createElement('dialog');dialog.id='byNearbyDialog';dialog.setAttribute('aria-labelledby','bnTitle');
 dialog.innerHTML='<div class="bn-head"><h2 id="bnTitle">📍 الأماكن القريبة مني</h2><button type="button" class="bn-close" aria-label="إغلاق">×</button></div><div class="bn-row" id="bnCountryRow"><label for="bnCountry">الدولة</label><select id="bnCountry"><option value="">اختر الدولة</option></select></div><p id="bnProvider"></p><button class="bn-primary" id="bnLocate" type="button">📍 تحديد موقعي الحالي</button><p id="bnStatus" role="status" aria-live="polite">نطلب إذنك لتحديد موقعك، ولن نحفظه.</p><div class="bn-row" id="bnRadiusRow" hidden><label for="bnRadius">نطاق البحث في الخريطة</label><select id="bnRadius"><option value="1000">1 كم</option><option value="3000" selected>3 كم</option><option value="5000">5 كم</option><option value="10000">10 كم</option></select></div><div class="bn-grid" id="bnCategories"></div><p id="bnNotice">النتائج من تطبيق الخرائط، وقد تتضمن أماكن غير مسجلة في دليل بويوسف.</p><button type="button" class="bn-primary" id="bnSearch" disabled>بحث عن الأماكن القريبة</button><section id="bnResults" hidden><p id="bnResultTitle"></p><a id="bnOpenApp" class="bn-link" target="_blank" rel="noopener noreferrer">فتح تطبيق الخرائط</a><iframe class="bn-map" id="bnMap" title="نتائج AMap" referrerpolicy="no-referrer" loading="lazy" hidden></iframe><a id="bnOpenMap" target="_blank" rel="noopener noreferrer" hidden>فتح خريطة النطاق في نافذة جديدة</a></section>';
 document.body.append(fab,dialog);
 const $=id=>dialog.querySelector('#'+id),co=$('bnCountry'),grid=$('bnCategories'),loc=$('bnLocate'),status=$('bnStatus'),search=$('bnSearch'),frame=$('bnMap'),results=$('bnResults');
 let pos=null,cat=null,seq=0;
 Object.entries(countries).forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;co.append(o);});
 if(fixed){co.value=fixed;$('bnCountryRow').hidden=true;}
 function clearResults(){results.hidden=true;frame.hidden=true;frame.removeAttribute('src');$('bnOpenApp').removeAttribute('href');$('bnOpenMap').removeAttribute('href');}
 function refresh(){
  const c=co.value,cn=c==='china';$('bnProvider').textContent=c?'الخرائط: '+(cn?'AMap 高德地图':'Google Maps'):'اختر الدولة لاستخدام الخرائط المناسبة.';
  $('bnRadiusRow').hidden=!cn||!pos;
  $('bnNotice').textContent='النتائج من تطبيق الخرائط، وليست محصورة في دليل بويوسف.'+(cn?' عند تحديد الموقع، يمكن عرض نطاق البحث على خريطة AMap.':' خرائط Google تعرض نتائج قريبة دون ضمان نطاق محدد.');
  search.disabled=!c||!cat;search.textContent=cn&&pos?'عرض النتائج على خريطة AMap':'بحث في '+(cn?'AMap':'الخرائط');
 }
 categories.forEach(c=>{const b=document.createElement('button');b.type='button';b.className='bn-cat';b.setAttribute('aria-pressed','false');const icon=document.createElement('span');icon.className='bn-emoji';icon.textContent=c[0];const name=document.createElement('span');name.textContent=c[1];b.append(icon,name);b.onclick=()=>{cat=c;grid.querySelectorAll('button').forEach(i=>i.setAttribute('aria-pressed',String(i===b)));clearResults();refresh();};grid.append(b);});
 co.onchange=()=>{clearResults();refresh();};$('bnRadius').onchange=clearResults;
 loc.onclick=()=>{
  if(!navigator.geolocation){status.textContent='المتصفح لا يدعم تحديد الموقع. يمكنك البحث من تطبيق الخرائط مباشرة.';return;}
  loc.disabled=true;status.textContent='جارٍ تحديد الموقع…';const token=++seq;
  navigator.geolocation.getCurrentPosition(p=>{
   if(token!==seq)return;pos={lat:p.coords.latitude,lng:p.coords.longitude};loc.disabled=false;loc.textContent='📍 تحديث موقعي';status.textContent='تم تحديد الموقع (دقة تقريبية '+Math.round(p.coords.accuracy)+' متر). اختر القسم ثم ابحث.';clearResults();refresh();
  },()=>{if(token!==seq)return;pos=null;loc.disabled=false;status.textContent='تعذر تحديد الموقع. اسمح بالوصول من إعدادات المتصفح أو ابحث عبر تطبيق الخرائط.';clearResults();refresh();},{enableHighAccuracy:true,timeout:12000,maximumAge:0});
 };
 search.onclick=()=>{
  if(!co.value||!cat)return;
  const u=links(co.value,cat,pos,Number($('bnRadius').value));
  if(!u.embed){window.open(u.app,'_blank','noopener,noreferrer');return;}
  $('bnResultTitle').textContent=cat[1]+' • ضمن نطاق '+Number($('bnRadius').value)/1000+' كم على AMap';
  $('bnOpenApp').href=u.app;$('bnOpenApp').textContent='فتح تطبيق AMap (بدون فلتر النطاق)';
  $('bnOpenMap').href=u.embed;$('bnOpenMap').hidden=false;
  frame.src=u.embed;frame.hidden=false;results.hidden=false;results.scrollIntoView({block:'nearest',behavior:'smooth'});
 };
 fab.onclick=()=>{if(dialog.open)return;dialog.showModal();refresh();};
 dialog.querySelector('.bn-close').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>{seq++;pos=null;loc.disabled=false;loc.textContent='📍 تحديد موقعي الحالي';status.textContent='نطلب إذنك لتحديد موقعك، ولن نحفظه.';clearResults();refresh();});
 function place(){
  // Prefer the fixed site-wide search, never an inline form's submit button.
  const candidates=document.querySelectorAll('#by3GlobalSearchTrigger,#by4-search-fab,.by4-search-fab,#by164-search-fab,.by164-search-fab,.by068-search-btn');
  let anchor=null,rect=null;
  for(const el of candidates){
   if(getComputedStyle(el).position!=='fixed')continue;
   const r=el.getBoundingClientRect();
   if(r.width>0&&r.height>0&&r.top>=0&&r.bottom<=innerHeight+4&&r.right>innerWidth/2){anchor=el;rect=r;break;}
  }
  if(rect){
   // Keep an explicit gap between the two independent controls.
   fab.style.bottom=Math.ceil(innerHeight-rect.top+12)+'px';
   fab.style.right=Math.max(8,Math.round(innerWidth-rect.right))+'px';
  }else{
   fab.style.removeProperty('bottom');fab.style.removeProperty('right');
  }
  if(anchor!==observedAnchor){
   if(anchorResize&&observedAnchor)anchorResize.unobserve(observedAnchor);
   if(anchorResize&&anchor)anchorResize.observe(anchor);
   observedAnchor=anchor;
  }
 }
 let observedAnchor=null,framePending=false;
 const schedulePlace=()=>{if(!framePending){framePending=true;requestAnimationFrame(()=>{framePending=false;place();});}};
 const anchorResize=typeof ResizeObserver==='function'?new ResizeObserver(schedulePlace):null;
 window.addEventListener('resize',schedulePlace);window.addEventListener('scroll',schedulePlace,{passive:true});
 window.addEventListener('load',schedulePlace,{once:true});
 if(window.visualViewport){visualViewport.addEventListener('resize',schedulePlace);visualViewport.addEventListener('scroll',schedulePlace);}
 // Some pages inject the search button after loading.
 if(typeof MutationObserver==='function')new MutationObserver(schedulePlace).observe(document.body,{childList:true,subtree:true});
 setTimeout(schedulePlace,600);place();refresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();