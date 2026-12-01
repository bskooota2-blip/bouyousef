'use strict';
(function(){

// DiDi inside Alipay: copy destination without delaying the user-initiated app launch.
function openDidiAlipay(value){
 const text=String(value||'').trim();
 function fallbackCopy(){const el=document.createElement('textarea');el.value=text;el.style.cssText='position:fixed;opacity:0;left:0;top:0';document.body.append(el);el.select();try{document.execCommand('copy')}catch(e){}el.remove();}
 if(text){if(navigator.clipboard?.writeText&&window.isSecureContext){navigator.clipboard.writeText(text).catch(fallbackCopy);}else fallbackCopy();}
 window.location.href='alipays://platformapi/startapp?appId=20000778';
}

 const DB=window.BY3_OTHER_CITIES?.cities||{};
 const loc=()=>window.BY2_L10N;
 const tr=v=>loc()?.term(v)||v;
 const placeName=r=>loc()?.place(r)||r.ar||r.en||r.zh;
 function openedIn2025or2026(r){
  const year=Number(r.openingYear),kind=String(r.openingKind||'opened');
  return (year===2025||year===2026)&&['opened','phased','trial'].includes(kind)&&Boolean(r.openingSourceUrl||r.openingVerified===true);
 }
 function appendEnglishOpeningBadge(heading,r){
  if(!openedIn2025or2026(r))return;
  const badge=make('span','by2-opening-new-badge','✨ NEW');
  badge.style.cssText='display:inline-flex;align-items:center;margin-inline-start:7px;padding:2px 8px;border-radius:9px;background:#d9f7ff;border:1px solid #6ad9ee;color:#075a83;font-size:.65em;font-weight:900;line-height:1.5;white-space:nowrap;vertical-align:middle;direction:ltr';
  badge.setAttribute('aria-label','Opened in '+r.openingYear);
  heading.append(badge);
 }
  // V041 – Verified opening dates for other cities, localized in three languages.
  function openingText(r){
    const year=Number(r.openingYear);
    if(!Number.isInteger(year)||year<1000||year>new Date().getFullYear())return '';
    const language=currentLang(),kind=r.openingKind||'opened';
    const shown=language==='ar'?String(year).replace(/[0-9]/g,c=>'٠١٢٣٤٥٦٧٨٩'[Number(c)]):String(year);
    if(language==='zh')return kind==='phased'?shown+'年起分阶段开放':kind==='trial'?shown+'年试运营':kind==='founded'?shown+'年成立':kind==='reopened'?shown+'年重新开业':kind==='renovated'?shown+'年翻新':shown+'年开业';
    const labels=language==='en'?{opened:'Opened in ',phased:'Opened in phases from ',trial:'Trial opening in ',founded:'Established in ',reopened:'Reopened in ',renovated:'Renovated in '}:{opened:'افتُتح عام ',phased:'بدأ افتتاحه عام ',trial:'بدأ التشغيل عام ',founded:'تأسس عام ',reopened:'أُعيد افتتاحه عام ',renovated:'جُدّد عام '};
    return (labels[kind]||labels.opened)+shown;
  }
 const currentLang=()=>loc()?.language()||'ar';
  function metroCompact(raw){
    const lang=currentLang();
    const original=String(raw||'').trim();
    if(!original||/^(?:تحقق|محطتان)/.test(original))return '';
    // Remove guidance, routes, distances and verification notes from visible text.
    let value=original.split(/[؛;]/,1)[0].trim();
    value=value.replace(/\([^()]*?(?:تحقق|راجع|يحتاج|بحسب|قد يلزم|نحو|verify|أقرب|متر|المول)[^()]*\)/gi,'').trim();
    // Station names may appear in English followed by a Chinese name in parentheses.
    let station='';
    const chineseFirst=value.match(/^([\u3400-\u9fff]+站)(?:\s*\(([^)]*)\))?/);
    if(chineseFirst){
      station=chineseFirst[1]+(chineseFirst[2]&&!/(?:الخط|المخرج|line|exit)/i.test(chineseFirst[2])?' ('+chineseFirst[2]+')':'');
    }else{
      const prefix=value.split(/\s+[–—-]\s+|\s+\b(?:Lines?|Exits?|L\d)\b|\s+الخط(?:ان)?\b|\s+المخرج\b|\s+المخارج\b/i)[0].trim();
      station=prefix.replace(/\s*\((?:Lines?|Exits?|الخط|المخرج)[^)]*\)/gi,'').trim();
      // Support bilingual station names separated by an en dash.
      const bilingual=value.match(/^(.+?)\s+[–—]\s+([\u3400-\u9fff]+站)/);
      if(bilingual)station=bilingual[1].trim()+' ('+bilingual[2]+')';
    }
    station=station.replace(/\s*\([^)]*?(?:الخط|المخرج|Line|Exit)[^)]*\)/gi,'').trim();
    // Strip incidental descriptive fragments; do not invent an unconfirmed station.
    if(!station||/(?:تحقق|راجع|المسافة|محطتان|أقرب محطة|مخرج عبر)/.test(station))return '';
    station=station.replace(/\s*[-–—]\s*$/,'').replace(/\s*\([^)]*$/,'').trim();
    let line='';
    const arabic=value.match(/(?:الخط(?:ان)?|خط\s*المترو)\s*([0-9٠-٩]+(?:\s*(?:و|\/|،|,|&|and)\s*[0-9٠-٩]+)*)/i);
    const english=value.match(/\bLines?\s*([0-9]+(?:\s*(?:\/|,|&|and)\s*[0-9]+)*)/i);
    const shorthand=value.match(/\bL([0-9]+(?:\/L?[0-9]+)*)/i);
    const apm=/\bAPM\b/i.test(original);
    let rawLine=arabic?.[1]||english?.[1]||shorthand?.[1]||'';
    if(rawLine){
      const digits=(rawLine.match(/[0-9٠-٩]+/g)||[]).map(x=>x.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))).filter(Boolean);
      const key=Array.from(new Set(digits)).join('/');
      line=lang==='en'?'Line '+key:lang==='zh'?'地铁'+key+'号线':'الخط '+key;
    }else if(apm){line='APM';}
    let exit='';
    const exitMatch=original.match(/(?:المخرج|المخارج|مخرج|Exits?)\s*([A-Z0-9]+(?:\s*(?:أو|or|\/|,|،)\s*[A-Z0-9]+)*)/i);
    if(exitMatch){
      const val=exitMatch[1].replace(/\s*(?:أو|or|،|,)\s*/gi,'/').replace(/\s*\/\s*/g,'/').trim();
      // A stated but explicitly unconfirmed exit should not be presented as certain.
      const unconfirmed=/(?:يحتاج تأكيد|غير مؤكد|راجع المخرج|تأكد من المخرج|verify)/i.test(original);
      if(!unconfirmed)exit=lang==='en'?'Exit '+val:lang==='zh'?val+'号出口':'المخرج '+val;
    }
    return [station,line,exit].filter(Boolean).join(' — ');
  }
 const localizedInfo=(icon,ar,en,zh,value)=>icon+' '+(currentLang()==='en'?en:currentLang()==='zh'?zh:ar)+': '+value;
 const labels={markets:'الأسواق',malls:'المجمعات التجارية',dining:'المطاعم والكافيهات',tourism:'الأماكن السياحية',hotels:'الفنادق',transport:'المواصلات',mosques:'المساجد',information:'معلومات المدينة'};
 const icons={markets:'🏪',malls:'🛍️',dining:'🍽️',tourism:'🏞️',hotels:'🏨',transport:'🚆',mosques:'🕌',information:'ℹ️'};
 const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
 const normalize=v=>String(v||'').normalize('NFKC').toLocaleLowerCase().replace(/[\u064b-\u065f\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
 const available=v=>typeof v==='string' && !!v.trim() && !/^(?:null|undefined|nan|n\/a|غير موثق)$/i.test(v.trim());
 let filter='الكل',regionFilter='الكل',searchTerm='',max=12,lastKey='';
 let beijingDiningGroup='الكل'; // parent filter matches Guangzhou's single-row cuisine categories
 function copy(v,button){
  if(!v)return;
  const ok=()=>{button.textContent='✓ تم النسخ';setTimeout(()=>button.textContent=button.dataset.label,1800)};
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(v).then(ok,()=>prompt('انسخ النص:',v));
  else prompt('انسخ النص:',v);
 }
 function button(txt,click,cls){const b=make('button',cls||'',txt);b.type='button';b.addEventListener('click',click);return b;}
 function filterIcon(f){
  const x=String(f||'').toLowerCase();
  if(f==='الكل')return '▦';
  if(/نسائي|نساء|سيدات/.test(x))return '👗';
  if(/رجال|رجالي/.test(x))return '👔';
  if(/أطفال/.test(x))return '🧒';
  if(/أقمشة|خامات/.test(x))return '🧵';
  if(/أثاث|مفروشات/.test(x))return '🛋️';
  if(/إلكترون|هواتف/.test(x))return '📱';
  if(/سوق|أسواق|جملة/.test(x))return '🏪';
  if(/مجمع|مول/.test(x))return '🛍️';
  if(/عرب/.test(x))return '🥙';
  if(/ترك/.test(x))return '🥘';
  if(/هند|باكستان/.test(x))return '🍛';
  if(/إيران/.test(x))return '🍢';
  if(/بيتزا/.test(x))return '🍕';
  if(/برغر|برجر/.test(x))return '🍔';
  if(/مخبز|مخابز/.test(x))return '🥐';
  if(/المطاعم الصينية/.test(x))return '🥢';
  if(/دلائل عامة|غير محدد/.test(x))return '🔎';
  if(/غير مصنفة/.test(x))return '🏨';
  if(/المطارات/.test(x))return '✈️';
  if(/محطات القطارات/.test(x))return '🚆';
  if(/تصنيف فوربس/.test(x))return '🌟';
  if(/كافيه|قهوة/.test(x))return '☕';
  if(/حلال|آسيوي/.test(x))return '🍜';
  if(/مطعم/.test(x))return '🍽️';
  if(/5 نجوم/.test(x))return '🌟';
  if(/4 نجوم/.test(x))return '⭐';
  if(/3 نجوم|فندق/.test(x))return '🏨';
  if(/مطار/.test(x))return '✈️';
  if(/قطار/.test(x))return '🚆';
  return '📍';
 }
 function place(r,citySlug){
  const article=make('article','gz-place by3-place');article.id='place-'+r.id;
  const content=make('div','gz-place-main by3-place-main');
  const heading=make('h3','gz-place-name',placeName(r));const opening=openingText(r);if(opening){const year=make('small','by2-opening-year','🗓️ '+opening);year.style.cssText='display:inline-flex;align-items:center;gap:4px;vertical-align:middle;max-width:100%;border:1px solid #9ed5fa;border-radius:9px;background:#eff9ff;padding:3px 9px;margin-inline-start:9px;margin-block:3px;color:#075b96;font-size:.7em;font-weight:750;line-height:1.55;white-space:normal';year.setAttribute('aria-label',opening);if(r.openingSourceUrl)year.title=opening+' — '+r.openingSourceUrl;heading.append(year)}appendEnglishOpeningBadge(heading,r);content.append(heading);
  if(available(r.ar)&&currentLang()!=='ar')content.append(make('p','gz-info by2-original-arabic',r.ar));
  if(available(r.en)&&r.en!==placeName(r))content.append(make('p','gz-en',r.en));
  if(available(r.zh)&&r.zh!==placeName(r))content.append(make('p','gz-zh',r.zh));
  if(available(r.sourceCategory))content.prepend(make('span','gz-tag',tr(r.sourceCategory)));
  // Show a verified Chinese street address on specially completed place cards only.
  if(r.showAddressOnCard && available(r.addressZh))content.append(make('p','gz-info gz-address-zh','📍 '+r.addressZh));
  if(available(r.metro)){const shortMetro=metroCompact(r.metro);if(shortMetro)content.append(make('p','gz-info gz-metro-compact','🚇 '+tr('المترو')+': '+shortMetro));}
  // Keep original addresses and notes in the records for copy, maps, and search.
  const actions=make('div','gz-place-actions by3-place-actions');
  function action(label,symbol,value,cls){
   if(!available(value))return;
   const b=button('',()=>cls==='gz-action-didi'?openDidiAlipay(value):copy(value,b),'gz-action '+(cls||''));
   b.dataset.label=label;
   b.setAttribute('aria-label',label);
   b.title=label;
   if(cls==='gz-action-didi'){const img=make('img','gz-action-icon by3-didi-image');img.src='assets/didi-taxi-approved.png';img.style.cssText='display:block!important;width:27px!important;height:27px!important;min-width:27px!important;max-width:27px!important;max-height:27px!important;object-fit:contain!important;flex:0 0 27px!important;margin:0 auto!important;padding:0!important;border:0!important;background:transparent!important';img.alt='';img.setAttribute('aria-hidden','true');b.append(img);}else b.append(make('span','gz-action-icon',symbol));b.append(make('span','gz-action-label',cls==='gz-action-didi'?'DiDi':label==='نسخ الاسم والعنوان الصيني'?'نسخ':label));
   actions.append(b);
  }
  // V038.1: a single copy control retains both pieces of Chinese information.
  const copyParts=[r.zh,r.addressZh].filter(available);
  const copyText=[...new Set(copyParts.map(v=>v.trim()))].join('\n');
  action('نسخ الاسم والعنوان الصيني','⧉',copyText,'gz-action-copy');
  const dest=[r.addressZh,r.zh,r.en,r.ar].find(available);
  if(available(dest)){
   action('فتح DiDi داخل Alipay','🚕',dest,'gz-action-didi');
   const a=make('a','gz-action gz-action-amap');
   a.target='_blank';a.rel='noopener noreferrer';a.href='https://uri.amap.com/search?keyword='+encodeURIComponent(dest);
   a.setAttribute('aria-label','البحث في AMAP');a.title='البحث في AMAP';
   a.append(make('span','gz-action-icon','📍'),make('span','gz-action-label','AMAP'));
   actions.append(a);
  }
  actions.append(window.BYSharePlaceButton(r,citySlug));
  const beijingDiningIcon=cityCode==='北京'&&r.section==='dining' ? (/مخابز|الحلويات التقليدية/.test(String(r.subtype||''))?'🥐':/كافيه/.test(String(r.subtype||''))?'☕':'🍽️') : null;
  const side=make('div','gz-place-side by3-place-side',beijingDiningIcon||icons[r.section]||'📍');
  article.append(side,content,actions);return window.BY2_FAVORITES.addHeart(article,r,citySlug);
 }

 // V022: Shenzhen-only cards share Guangzhou's DOM class layout and CSS.
 // V027.1: Only Yangshuo and Zhangjiajie distinguish full Chinese addresses from locality descriptions.
 function preciseChineseAddress(raw,name){
  if(!available(raw))return false;
  const a=String(raw).trim();
  if(!/[\u3400-\u9fff]/.test(a))return false;
  if(a===String(name||'').trim())return false;
  // A county/district/town/city name alone is not a street address.
  if(/^(?:[\u3400-\u9fff]{1,12}(?:市|区|县|镇|乡|街道|村)|[\u3400-\u9fff]{1,10}山)$/.test(a))return false;
  // Require a verifiable street/number, building or venue descriptor, not an area name.
  return /(?:路|街|巷|大道|号|弄|栋|楼|广场|机场|车站|大厦|中心|园区)/.test(a) && (/[0-9０-９]/.test(a)||a.length>=13);
 }
 function copyVerified(value,button){
  if(!value)return;
  const original=button.innerHTML;
  const succeeded=()=>{button.innerHTML='<span class="gz-action-icon">✓</span><span class="gz-action-label">تم النسخ</span>';setTimeout(()=>{button.innerHTML=original},1500)};
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(value).then(succeeded,()=>prompt('انسخ النص:',value));
  else prompt('انسخ النص:',value);
 }
 function shenzhenPlace(r,cityCode){
  const shanghaiDining=cityCode==='上海'&&r.section==='dining';
  const article=make('article','gz-place by3-place'+(shanghaiDining?' by3-shanghai-dining':''));article.id='place-'+r.id;article.dataset.placeId=r.id;
  const actionsWrap=make('div','gz-place-actions by3-place-actions'),actions=make('div','gz-buttons');
  // Force one left-to-right row (Copy, DiDi, AMAP) across legacy city-specific styles.
  actions.style.setProperty('direction','ltr','important');
  actions.style.setProperty('flex-direction','row','important');
  actions.style.setProperty('flex-wrap','nowrap','important');
  const scopedChineseOnly=cityCode==='阳朔'||cityCode==='张家界'||cityCode==='重庆'||cityCode==='海南'||cityCode==='上海'||cityCode==='北京';
  const fullChineseAddress=(cityCode==='上海'||cityCode==='北京')
   ? (preciseChineseAddress(r.addressZh,r.zh) && /[0-9０-９]/.test(String(r.addressZh||'')) && /(?:路|街|巷|弄|道|号)/.test(String(r.addressZh||'')))
   : preciseChineseAddress(r.addressZh,r.zh);
  const addCopy=(label,value,icon)=>{if(!available(value))return;const b=button('',()=>scopedChineseOnly?copyVerified(value,b):copy(value,b),'gz-action gz-action-copy');b.dataset.label=label;b.title=label;b.setAttribute('aria-label',label);b.append(make('span','gz-action-icon',icon),make('span','gz-action-label','نسخ'));actions.append(b);};
  // V038.1: one visible copy button, without losing either original copy value.
  const nameEligible=(cityCode!=='上海'&&cityCode!=='北京')||/[\u3400-\u9fff]/.test(String(r.zh||''));
  const addressEligible=(!scopedChineseOnly || fullChineseAddress)&&String(r.addressZh||'').trim()!==String(r.zh||'').trim();
  const copyValues=[nameEligible?r.zh:null,addressEligible?r.addressZh:null].filter(available);
  const combinedChineseCopy=[...new Set(copyValues.map(v=>v.trim()))].join('\n');
  if(combinedChineseCopy)addCopy('نسخ الاسم والعنوان الصيني',combinedChineseCopy,'⧉');
  // Prefer the actual Chinese place name unless a full Chinese address is known.
  const destination=shanghaiDining ? (fullChineseAddress?[String(r.zh||'').trim(),String(r.addressZh||'').trim()].filter(available).join(' ') : [r.zh,r.en,r.ar].find(available)) : (cityCode==='上海'||cityCode==='北京')?[r.zh,fullChineseAddress?r.addressZh:null,r.en,r.ar].find(available):(scopedChineseOnly?[fullChineseAddress?r.addressZh:null,r.zh,r.en,r.ar].find(available):[r.addressZh,r.zh,r.en,r.ar].find(available));
  if(destination){const b=button('',()=>openDidiAlipay(destination),'gz-action gz-action-didi');b.dataset.label='DiDi';b.title='فتح DiDi داخل Alipay';b.setAttribute('aria-label','فتح DiDi داخل Alipay');const img=make('img','gz-action-icon by3-didi-image');img.src='assets/didi-taxi-approved.png';img.style.cssText='display:block!important;width:27px!important;height:27px!important;min-width:27px!important;max-width:27px!important;max-height:27px!important;object-fit:contain!important;flex:0 0 27px!important;margin:0 auto!important;padding:0!important;border:0!important;background:transparent!important';img.alt='';img.setAttribute('aria-hidden','true');b.append(img,make('span','gz-action-label','DiDi'));actions.append(b);
   const a=make('a','gz-amap gz-action gz-action-amap');a.href='https://uri.amap.com/search?keyword='+encodeURIComponent(destination)+'&city='+encodeURIComponent(cityCode||'深圳');a.target='_blank';a.rel='noopener noreferrer';a.title='البحث عن الوجهة في AMAP (ليس عنوانًا مؤكدًا)';a.setAttribute('aria-label',a.title);a.append(make('span','gz-action-icon','➤'),make('span','gz-action-label','AMAP'));actions.append(a);}
  actions.append(window.BYSharePlaceButton(r,cityCode));
  actionsWrap.append(actions);
  const main=make('div','gz-place-main by3-place-main'),top=make('div','gz-place-top');
  if(available(r.subtype)&&!(shanghaiDining&&r.subtype==='المخابز'))top.append(make('span','gz-tag',tr(r.subtype)));else if(available(r.sourceCategory))top.append(make('span','gz-tag',tr(r.sourceCategory)));else top.append(make('span','gz-tag',labels[r.section]||r.section));main.append(top);
  const placeHeading=make('h3','gz-place-name',placeName(r));
  const opening=openingText(r);
  if(opening){
    const year=make('small','by2-opening-year','🗓️ '+opening);
    year.style.cssText='display:inline-flex;align-items:center;gap:4px;vertical-align:middle;max-width:100%;border:1px solid #9ed5fa;border-radius:9px;background:#eff9ff;padding:3px 9px;margin-inline-start:9px;margin-block:3px;color:#075b96;font-size:.7em;font-weight:750;line-height:1.55;white-space:normal';
    year.setAttribute('aria-label',opening);
    if(r.openingSourceUrl)year.title=opening+' — '+r.openingSourceUrl;
    placeHeading.append(year);
  }
  appendEnglishOpeningBadge(placeHeading,r);
  main.append(placeHeading);
  if(available(r.ar)&&currentLang()!=='ar')main.append(make('p','gz-info by2-original-arabic',r.ar));
  if(available(r.en)&&r.en!==placeName(r))main.append(make('p','gz-en',r.en));
  if(available(r.zh)&&r.zh!==placeName(r))main.append(make('p','gz-zh',r.zh));
  if(available(r.metro)){const shortMetro=metroCompact(r.metro);if(shortMetro)main.append(make('p','gz-info gz-metro-compact','🚇 '+tr('المترو')+': '+shortMetro));}
  // V041.23.9: hide verbose location descriptions, notes, and other detail lines
  // in the visual cards only. Keep complete source records for search, copying,
  // DiDi and AMAP; never modify stored place data.
  const beijingDiningIcon=cityCode==='北京'&&r.section==='dining' ? (/مخابز|الحلويات التقليدية/.test(String(r.subtype||''))?'🥐':/كافيه/.test(String(r.subtype||''))?'☕':'🍽️') : null;
  // V038: presentation-only icon choice; no record fields or category values are changed.
  const type=String(r.subtype||r.sourceCategory||'');
  const displayIcon=beijingDiningIcon || (r.section==='dining' ?
    (/مخبز|مخابز|حلويات/.test(type)?'🥐':/كافيه|مقهى|قهوة/.test(type)?'☕':/بيتزا/.test(type)?'🍕':/برغر|برجر/.test(type)?'🍔':'🍽️') :
    (r.section==='transport' ? (/مطار|طيران/.test(type)?'✈️':/قطار|مترو/.test(type)?'🚆':'🚌') : (icons[r.section]||'📍')));
  const side=make('div','gz-place-side by3-place-side',displayIcon);
  article.append(actionsWrap,main,side);return window.BY2_FAVORITES.addHeart(article,r,({深圳:'shenzhen',佛山:'foshan',义乌:'yiwu',桂林:'guilin',阳朔:'yangshuo',张家界:'zhangjiajie',重庆:'chongqing',海南:'hainan',上海:'shanghai',北京:'beijing'}[cityCode]||cityCode));
 }
 function info(box,city,records){
  const c=DB[city.slug],root=make('div','gz-info-detail');root.dir='rtl';root.lang='ar';
  if(typeof lang!=='undefined' && lang!=='ar')root.append(make('p','gz-info-lang-note',currentLang()==='en'?'City information below is currently available in Arabic only.':'以下城市信息目前仅提供阿拉伯语。'));
  root.append(make('div','gz-info-intro',c.intro));
  const layout=make('div','gz-info-layout'),nearCol=make('div','gz-info-column'),highCol=make('div','gz-info-column');
  const panel=(parent,icon,title)=>{const n=make('section','gz-info-panel-block');n.append(make('h3','gz-info-title',icon+' '+title));parent.append(n);return n;};
  const highlights=panel(highCol,'⭐','أولاً: أهم ما تشتهر به '+city.ar),features=make('div','gz-feature-list');
  (c.features||[]).forEach(([ic,title,desc])=>{const item=make('article','gz-feature'),body=make('div');body.append(make('h4','',title),make('p','',desc));item.append(make('span','gz-feature-icon',ic),body);features.append(item);});
  highlights.append(features);
  const near=panel(nearCol,'🚄','ثانيًا: المدن المحيطة ووسائل الوصول');
  const table=make('table','gz-cities-table'),thead=make('thead'),heads=make('tr');
  ['المدينة','بماذا تشتهر؟','المواصلات','نقطة الانطلاق','المدة التقريبية'].forEach(v=>heads.append(make('th','',v)));
  thead.append(heads);table.append(thead);const tbody=make('tbody'),mobile=make('div','gz-info-cards-mobile');
  (c.nearby||[]).forEach(([ar,en,known,mode,departure,duration])=>{
   const tr=make('tr'),td=make('td');td.append(document.createTextNode(ar),make('small','',en));tr.append(td);
   [known,mode,departure,duration].forEach(v=>tr.append(make('td','',v)));tbody.append(tr);
   const item=make('article','gz-near-city');item.append(make('h4','',ar+' — '+en));const dl=make('dl');
   [['تشتهر بـ: ',known],['المواصلات: ',mode],['نقطة الانطلاق: ',departure],['المدة: ',duration]].forEach(([label,val])=>{const line=make('div');line.append(make('dt','',label),make('dd','',val));dl.append(line);});item.append(dl);mobile.append(item);
  });table.append(tbody);near.append(table,mobile);
  const tips=panel(nearCol,'💡','نصائح سريعة للتنقل'),tipGrid=make('div','gz-tip-grid');
  (c.tips||[]).forEach(([ic,title,desc])=>{const item=make('article','gz-tip');item.append(make('span','tip-icon',ic),make('h4','',title),make('p','',desc));tipGrid.append(item);});tips.append(tipGrid);
  layout.append(highCol,nearCol);root.append(layout);
  const count=records.length, zhMiss=records.filter(r=>!r.zh).length, addressMiss=records.filter(r=>!r.addressZh).length, metroMiss=records.filter(r=>!r.metro).length;
  const messages=[];
  if(count===0)messages.push('لا توجد قوائم أماكن مستخرجة من V385 لهذه المدينة؛ المعلومات العامة هنا ليست بديلًا عن دليل الأماكن.');
  else {messages.push('ليست جميع العناوين متحققة ميدانيًا.');if(zhMiss)messages.push('بعض الأسماء الصينية غير متوفرة.');if(addressMiss)messages.push('بعض العناوين الصينية التفصيلية غير متوفرة.');if(metroMiss)messages.push('بعض بيانات المترو غير متوفرة.');}
  messages.push('لم تُعتمد مدد زمنية ثابتة من دون جدول رحلة محدد. تحقق من وسائل النقل والعناوين قبل الزيارة.');
  root.append(make('div','gz-info-caveat','تنبيه: '+messages.join(' ')));box.append(root);
 }

 window.renderOtherCitiesSection=function(){
  const area=document.getElementById('sectionContentArea');if(!area)return;
  let wrapper=document.getElementById('by3OtherListing');
  if(!wrapper){wrapper=make('div','gz-listing');wrapper.id='by3OtherListing';area.append(wrapper);}
  const active=state.kind==='section'&&state.city!==0;
  wrapper.hidden=!active;
  // Never override the Guangzhou renderer's construction state.
  const construction=area.querySelector('.construction-box');if(construction && state.city!==0)construction.hidden=active;
  if(!active)return;
  const city=cities[state.city],record=DB[city.slug],rows=record?.items||[],id=state.section||'markets',key=city.slug+'/'+id;
  if(key!==lastKey){filter='الكل';beijingDiningGroup='الكل';regionFilter='الكل';searchTerm='';max=12;lastKey=key;}if(city.slug==='yiwu'||city.slug==='guilin'||city.slug==='yangshuo'||city.slug==='zhangjiajie'||city.slug==='chongqing'||city.slug==='hainan'||city.slug==='shanghai'||city.slug==='beijing')searchTerm='';
  const relevant=rows.filter(x=>x.section===id && !(x.excludeFromListing && (city.slug==='guilin'||city.slug==='yangshuo'||city.slug==='zhangjiajie'||city.slug==='chongqing'||city.slug==='hainan'||city.slug==='shanghai'||city.slug==='beijing')));
  const globalTarget=window.BY3_GLOBAL_TARGET;
  if(globalTarget&&globalTarget.city===state.city&&globalTarget.section===id){
   filter='الكل';beijingDiningGroup='الكل';regionFilter='الكل';searchTerm='';
   const destinationRecord=relevant.find(x=>String(x.id)===String(globalTarget.id));
   if(city.slug==='beijing'&&id==='dining'&&destinationRecord){
    beijingDiningGroup=/مخابز|الحلويات التقليدية/.test(String(destinationRecord.subtype||''))?'المخابز':/كافيه/.test(String(destinationRecord.subtype||''))?'الكافيهات':String(destinationRecord.subtype||'الكل');
    const groupItems=relevant.filter(x=>beijingDiningGroup==='المخابز'?/مخابز|الحلويات التقليدية/.test(String(x.subtype||'')):beijingDiningGroup==='الكافيهات'?/كافيه/.test(String(x.subtype||'')):x.subtype===beijingDiningGroup);
    max=Math.max(32,groupItems.findIndex(x=>x.id===destinationRecord.id)+1);
   }else{const index=relevant.findIndex(x=>String(x.id)===String(globalTarget.id));max=Math.max(32,index+1);}
  }

  wrapper.replaceChildren();wrapper.lang=currentLang();wrapper.dir=currentLang()==='ar'?'rtl':'ltr';const panel=make('div','gz-panel');
  const header=make('div','gz-panel-head'),heading=make('div','gz-panel-title-wrap');
  heading.append(make('div','gz-section-title',cityName(state.city)+' / '+tr(labels[id]||id)));
  header.append(heading,make('div','gz-panel-icon',icons[id]||'📍'));panel.append(header);
  const nav=make('div','gz-section-tools'),ret=make('div','gz-return-buttons');
  ret.append(button(tr('العودة لأقسام المدينة'),()=>navigate({kind:'city',city:state.city})),button(tr('العودة إلى الرئيسية'),()=>navigate({kind:'home'})));
  nav.append(ret);panel.append(nav);
  if(id==='information'){const content=make('div',(city.slug==='shenzhen'||city.slug==='foshan'||city.slug==='yiwu'||city.slug==='guilin'||city.slug==='yangshuo'||city.slug==='zhangjiajie'||city.slug==='chongqing'||city.slug==='hainan'||city.slug==='shanghai'||city.slug==='beijing'||city.slug==='yangshuo')?'gz-shenzhen-information':'gz-grid gz-other-information-grid');panel.append(content);if(record)info(content,city,rows);else content.append(make('p','gz-empty','لا توجد معلومات من المصدر.'));wrapper.append(panel);return;}
  const tools=make('div','gz-controls'),input=make('input');input.type='search';input.value=searchTerm;input.placeholder=tr('ابحث داخل القسم...');if(city.slug!=='yiwu' && city.slug!=='guilin' && city.slug!=='yangshuo' && city.slug!=='zhangjiajie' && city.slug!=='chongqing' && city.slug!=='hainan' && city.slug!=='shanghai' && city.slug!=='beijing')tools.append(input);
  const beijingDining=city.slug==='beijing'&&id==='dining';
  const groupPills=beijingDining?make('div','gz-pills by3-beijing-primary'):null;
  const pills=make('div','gz-pills');
  if(beijingDining){tools.classList.add('by3-beijing-dining-controls');groupPills.setAttribute('aria-label','تصنيفات المطاعم والكافيهات والمخابز — على نمط غوانزو');pills.classList.add('by3-beijing-secondary');pills.setAttribute('aria-label','أنواع الكافيهات أو المخابز');tools.append(groupPills,pills);}
  else tools.append(pills);
  const regionPills=city.slug==='hainan'?make('div','gz-pills by3-hainan-regions'):null; if(regionPills)tools.prepend(regionPills);panel.append(tools);
  const counter=make('p','gz-count'),grid=make('div','gz-grid'),pager=make('div','gz-pagination');panel.append(grid,pager);wrapper.append(panel);
  const shenzhen=city.slug==='shenzhen'||city.slug==='foshan'||city.slug==='yiwu'||city.slug==='guilin'||city.slug==='yangshuo'||city.slug==='zhangjiajie'||city.slug==='chongqing'||city.slug==='hainan'||city.slug==='shanghai'||city.slug==='yangshuo'||city.slug==='beijing';
  const subtypes=city.slug==='shanghai'&&id==='mosques'?[]:[...new Set(relevant.map(r=>r.subtype).filter(Boolean))];if(city.slug==='beijing' && id==='mosques')subtypes.splice(0,subtypes.length);if(city.slug==='shanghai'&&id==='dining'){const order=['المطاعم العربية','المطاعم التركية','المطاعم الهندية والباكستانية','المطاعم الإيرانية','المطاعم الآسيوية الحلال','المطاعم الأوروبية','البيتزا','البرغر','المأكولات البحرية','الكافيهات','المخابز'];subtypes.splice(0,subtypes.length,...new Set([...order,...subtypes]));}if(city.slug==='beijing'&&id==='hotels'){const order=['5 نجوم','4 نجوم','3 نجوم','غير مصنفة'];subtypes.sort((a,b)=>order.indexOf(a)-order.indexOf(b));}if(city.slug==='beijing'&&id==='transport'){const order=['المطارات','محطات القطارات','المترو والمواصلات الأخرى'];subtypes.sort((a,b)=>order.indexOf(a)-order.indexOf(b));}if((city.slug==='guilin'||city.slug==='yangshuo'||city.slug==='zhangjiajie'||city.slug==='chongqing'||city.slug==='hainan'||city.slug==='shanghai')&&id==='hotels'){const order=['5 نجوم','4 نجوم','3 نجوم','غير مصنفة'];subtypes.sort((a,b)=>order.indexOf(a)-order.indexOf(b));}
  if(shenzhen){panel.classList.add('v022-shenzhen-panel');input.setAttribute('aria-label',tr('ابحث داخل القسم...')+' — '+tr(labels[id]||id));}

  function paint(){
   if(regionPills){regionPills.replaceChildren();const availableRegions=[...new Set(relevant.map(r=>r.region).filter(Boolean))];['الكل',...availableRegions].forEach(reg=>{const b=button((reg==='الكل'?'🏝️ ':'📍 ')+reg,()=>{regionFilter=reg;filter='الكل';max=12;paint()},'gz-pill'+(regionFilter===reg?' active':''));b.setAttribute('aria-pressed',String(regionFilter===reg));regionPills.append(b)})}
   pills.replaceChildren();
   let matches;
   if(beijingDining){
    // Guangzhou parity: restaurants by cuisine at the first level; cafes and bakeries
    // reveal their own tags only when selected. All categories are data-driven.
    const isBakery=r=>/مخابز|الحلويات التقليدية/.test(String(r.subtype||''));
    const isCafe=r=>!isBakery(r)&&/كافيه/.test(String(r.subtype||''));
    const isRestaurant=r=>!isBakery(r)&&!isCafe(r);
    const tagsOf=r=>[r.subtype,...(Array.isArray(r.v0313Tags)?r.v0313Tags:[])];
    const cuisineOrder=['المطاعم العربية','المطاعم التركية','المطاعم الهندية','المطاعم الهندية والباكستانية','المطاعم الإيرانية','المطاعم الصينية الحلال','المطاعم الآسيوية الحلال','المطاعم الأوروبية','المطاعم الأمريكية','المأكولات البحرية','البيتزا'];
    const availableCuisine=[...new Set(relevant.filter(isRestaurant).map(r=>r.subtype).filter(Boolean))].sort((a,b)=>{
     const ia=cuisineOrder.indexOf(a),ib=cuisineOrder.indexOf(b);return (ia<0?999:ia)-(ib<0?999:ib)||a.localeCompare(b,'ar');
    });
    const groupOrder=['الكل',window.BY43_EDITORIAL.FILTER,...window.BY43_EDITORIAL.worthFilter(id),'❤️ المفضلة',...availableCuisine,...(relevant.some(isCafe)?['الكافيهات']:[]),...(relevant.some(isBakery)?['المخابز']:[])];
    if(!groupOrder.includes(beijingDiningGroup))beijingDiningGroup='الكل';
    const labelOf=g=>g===window.BY43_EDITORIAL.FILTER?window.BY43_EDITORIAL.label(city.slug,relevant):tr(g);
    groupPills.replaceChildren();
    for(const g of groupOrder){
     const btn=button('',()=>{beijingDiningGroup=g;filter='الكل';max=12;paint()},'gz-pill'+(beijingDiningGroup===g?' active':'')+(g==='❤️ المفضلة'?' by2-fav-pill':''));
     btn.setAttribute('aria-pressed',String(beijingDiningGroup===g));
     btn.append(make('span','gz-filter-icon',g===window.BY43_EDITORIAL.FILTER?'⭐':g===window.BY43_EDITORIAL.WORTH?'💎':g==='المأكولات البحرية'?'🦐':filterIcon(g)),make('span','gz-filter-label',labelOf(g)));
     groupPills.append(btn);
    }
    const groupItems=relevant.filter(r=>beijingDiningGroup==='الكل'||(beijingDiningGroup===window.BY43_EDITORIAL.WORTH&&window.BY43_EDITORIAL.worth(r))||(beijingDiningGroup===window.BY43_EDITORIAL.FILTER&&window.BY43_EDITORIAL.recommended(city.slug,r))||(beijingDiningGroup==='❤️ المفضلة'&&window.BY2_FAVORITES.isSaved(city.slug,r.id))||(beijingDiningGroup==='المخابز'?isBakery(r):beijingDiningGroup==='الكافيهات'?isCafe(r):r.subtype===beijingDiningGroup));
    const tagChoices=beijingDiningGroup==='الكافيهات'?
     [['الكافيهات السياحية','📸 كافيه سياحي'],['الكافيهات ذات الإطلالات','🌆 ذو إطلالة'],['الكافيهات التاريخية','🏛️ تراثي'],['الكافيهات المميزة','✨ مميز']]:
     beijingDiningGroup==='المخابز'?
     [['المخابز المميزة','🥐 مخبز مميز'],['المخابز السياحية','🏛️ مخبز سياحي']]:[];
    const tagOptions=tagChoices.filter(([id])=>groupItems.some(r=>tagsOf(r).includes(id)));
    if(!tagOptions.some(([id])=>id===filter))filter='الكل';
    pills.hidden=!tagChoices.length;
    pills.replaceChildren();
    if(tagChoices.length){
     const heading=make('div','gz-cafe-tag-heading',beijingDiningGroup==='الكافيهات'?'☕ أنواع الكافيهات':'🥐 أنواع المخابز');
     pills.append(heading);
     const tags=make('div','gz-cafe-tags');
     for(const [id,label] of [['الكل','☕ الكل'],...tagOptions]){
      const btn=button(label,()=>{filter=id;max=12;paint()},'gz-pill gz-cafe-pill'+(filter===id?' active':''));
      btn.setAttribute('aria-pressed',String(filter===id));tags.append(btn);
     }
     if(beijingDiningGroup==='المخابز'&&tags.firstElementChild)tags.firstElementChild.textContent='🥐 الكل';
     pills.append(tags);
    }
    matches=groupItems.filter(r=>(filter==='الكل'||tagsOf(r).includes(filter))&&(!searchTerm||[r.ar,r.en,r.zh,r.addressZh,r.addressEn,r.note,r.metro,r.subtype,r.sourceCategory,window.BY43_EDITORIAL.searchText(city.slug,r),...(r.searchAliases||[])].some(t=>normalize(t).includes(normalize(searchTerm)))));
   }else{
    ['الكل',window.BY43_EDITORIAL.FILTER,...window.BY43_EDITORIAL.worthFilter(id),...subtypes,'❤️ المفضلة'].forEach(f=>pills.append((()=>{const b=button('',()=>{filter=f;if(f==='❤️ المفضلة'||f===window.BY43_EDITORIAL.FILTER||f===window.BY43_EDITORIAL.WORTH)regionFilter='الكل';max=12;paint()},'gz-pill'+(filter===f?' active':'')+(f==='❤️ المفضلة'?' by2-fav-pill':''));b.setAttribute('aria-pressed',String(filter===f));b.append(make('span','gz-filter-icon',f===window.BY43_EDITORIAL.FILTER?'⭐':f===window.BY43_EDITORIAL.WORTH?'💎':city.slug==='shanghai'&&id==='markets'&&f==='الأنفاق والسراديب'?'🚇':(f==='❤️ المفضلة'?'♥':filterIcon(f))),make('span','gz-filter-label',f===window.BY43_EDITORIAL.FILTER?window.BY43_EDITORIAL.label(city.slug,relevant):tr(f)));return b})()));
    matches=relevant.filter(r=>(filter==='الكل'||(filter===window.BY43_EDITORIAL.WORTH&&window.BY43_EDITORIAL.worth(r))||(filter===window.BY43_EDITORIAL.FILTER&&window.BY43_EDITORIAL.recommended(city.slug,r))||(filter==='❤️ المفضلة'&&window.BY2_FAVORITES.isSaved(city.slug,r.id))||r.subtype===filter||(city.slug==='shenzhen'&&Array.isArray(r.filterCategories)&&r.filterCategories.includes(filter))||(city.slug==='beijing'&&Array.isArray(r.v0313Tags)&&r.v0313Tags.includes(filter)))&&(city.slug!=='hainan'||regionFilter==='الكل'||r.region===regionFilter)&&(!searchTerm||[r.ar,r.en,r.zh,r.addressZh,r.addressEn,r.note,r.metro,r.subtype,r.sourceCategory,window.BY43_EDITORIAL.searchText(city.slug,r),...(r.searchAliases||[])].some(t=>normalize(t).includes(normalize(searchTerm)))));
   }
   grid.replaceChildren();pager.replaceChildren();
   matches.slice(0,max).forEach(x=>grid.append(shenzhen?shenzhenPlace(x,city.slug==='foshan'?'佛山':city.slug==='yiwu'?'义乌':city.slug==='guilin'?'桂林':city.slug==='yangshuo'?'阳朔':city.slug==='zhangjiajie'?'张家界':city.slug==='chongqing'?'重庆':city.slug==='hainan'?'海南':city.slug==='shanghai'?'上海':city.slug==='beijing'?'北京':'深圳'):place(x,city.slug)));
   if(globalTarget&&window.BY3_GLOBAL_TARGET===globalTarget){const hit=[...grid.querySelectorAll('.by3-place')].find(el=>el.id==='place-'+globalTarget.id);if(hit){window.BY3_GLOBAL_TARGET=null;hit.classList.add('by3-search-highlight');requestAnimationFrame(()=>requestAnimationFrame(()=>hit.scrollIntoView({block:'center',behavior:'smooth'})));}}
   if(!matches.length)grid.append(make('p','gz-empty',(filter===window.BY43_EDITORIAL.WORTH||beijingDiningGroup===window.BY43_EDITORIAL.WORTH)?window.BY43_EDITORIAL.worthEmpty:(filter===window.BY43_EDITORIAL.FILTER||beijingDiningGroup===window.BY43_EDITORIAL.FILTER)?window.BY43_EDITORIAL.empty():(filter==='❤️ المفضلة'||beijingDiningGroup==='❤️ المفضلة')?tr('لم تقم بإضافة أماكن إلى المفضلة بعد ❤️'):city.slug==='shanghai'&&id==='dining'?tr('لا توجد أماكن موثقة حاليًا لهذا التصنيف.'):tr('لا توجد مواقع في هذا القسم ضمن النسخة المصدر.')));
   if(max<matches.length)pager.append(button(tr('شاهد المزيد'),()=>{max+=12;paint()}));
  }
  if(city.slug!=='yiwu' && city.slug!=='guilin' && city.slug!=='yangshuo' && city.slug!=='zhangjiajie' && city.slug!=='chongqing' && city.slug!=='hainan' && city.slug!=='shanghai' && city.slug!=='beijing')input.addEventListener('input',()=>{searchTerm=input.value;max=12;paint()});paint();
 };
 window.BY2_FAVORITES.subscribe(()=>{if(state.kind==='section'&&state.city!==0)window.renderOtherCitiesSection()});
 document.addEventListener('by43-editorial-changed',()=>{if(state.kind==='section'&&state.city!==0)window.renderOtherCitiesSection()});
})();
