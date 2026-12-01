/* BouYousef2 V041.30: Guangzhou manager-only private directory.
   The static site contains NO private records; Supabase enforces manager authorization. */
(function(){'use strict';
 let request=0, records=[];
 window.BY41_MANAGER_ALLOWED=false;
 const sectionRoute=()=>typeof state!=='undefined'&&state.kind==='section'&&state.city===0&&state.section==='manager';
 function text(tag,cls,value){const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=String(value||'');return e;}
 function copy(v){if(!v)return;navigator.clipboard?.writeText(v).catch(()=>{});}
 function action(label,onClick){const b=text('button','by41-private-action',label);b.type='button';b.addEventListener('click',onClick);return b;}
 function linkAction(label,url){return action(label,()=>{if(url)window.open(url,'_blank','noopener,noreferrer');});}
 const sewingFactories=[
   {"ar":"سَنوزي – ملابس الأطفال والمواليد","en":"Sunnozy – Lihu Shop","zh":"Sunnozy（荔湖大厦店）","city":"غوانزو – ليوان","specialty":"ملابس ومنتجات المواليد والأطفال بالجملة؛ OEM / ODM؛ خبرة معلنة 20 سنة.","moq":"غير مذكور؛ يُستفسر عنه مباشرة.","whatsapp":"+86 18665472575","wechat":"19270446005","email":"","website":"","addressZh":"广州市荔湾区中山八路荔湖大厦南座二楼A2140档","note_ar":"العنوان لمعرض البيع حسب الفيديو؛ عنوان المصنع الفعلي والحد الأدنى للطلب يحتاجان إلى تأكيد. بيانات التواصل من حساب المورد المرسل."},
   {
     ar:'مصنع كيه إكس إن إتش للملابس ⭐',
     en:'Guangzhou KXNH Clothing Co., Ltd.',
     zh:'Guangzhou KXNH Clothing Co., Ltd.',
     city:'غوانزو',
     specialty:'ملابس نسائية وأزياء جملة وتصنيع خاص OEM / Private Label.',
     moq:'MOQ مرن – مناسب للبدايات، والعينة خلال 5–7 أيام عمل حسب الموقع.',
     whatsapp:'+86 15902052326',
     wechat:'+86 15902052326',
     email:'sales@kxnhclothing.com',
     website:'https://kxnhclothing.com/contact/',
     addressZh:'广州市天河区沙河万佳服装批发市场二楼五街21A',
     note_ar:'مرشح للبداية لأن التواصل مباشر من غوانزو، ويفيد إذا كنت تريد زيارة ومعاينة أسرع.'
   },
   {
     ar:'مصنع جياشون للملابس ⭐',
     en:'Dongguan Jiashun Clothing Co., Ltd.',
     zh:'东莞市珈顺服饰有限公司',
     city:'دونغقوان – هومن',
     specialty:'تصنيع ملابس خاصة، ستريت وير، كاجوال، Private Label.',
     moq:'يطلب تزويدهم بالمواصفات أولًا ثم يحددون MOQ والعينة.',
     whatsapp:'+86 13316626415',
     wechat:'غير مذكور',
     email:'sales@jiashunclothing.com',
     website:'https://www.jiashunclothing.com/contact',
     addressZh:'广东省东莞市虎门镇龙眼九路54号2栋401室',
     note_ar:'مرشح للبداية لأن الموقع يوضح وسائل التواصل الرسمية ويحذر من الأرقام غير الرسمية، وهذا جيد من ناحية الأمان.'
   },
   {
     ar:'جينغتشي أباريل ⭐',
     en:'Jingqi Apparel',
     zh:'Jingqi Apparel',
     city:'دونغقوان – هومن',
     specialty:'تصنيع ملابس بعلامة خاصة، Low MOQ، تطوير عينات وإنتاج كامل.',
     moq:'Low MOQ حسب الموقع.',
     whatsapp:'+86 17722308901',
     wechat:'غير مذكور',
     email:'info@jingqiapparel.com',
     website:'https://www.jingqiapparel.com/contact/',
     addressZh:'广东省东莞市虎门镇博美三角园',
     note_ar:'مناسب إذا كان هدفك علامة تجارية خاصة وكميات أولية صغيرة.'
   },
   {
     ar:'ترانزيون للألبسة',
     en:'Hangzhou Transion Apparels Co., Ltd.',
     zh:'Hangzhou Transion Apparels Co., Ltd.',
     city:'هانغتشو',
     specialty:'ملابس متنوعة، تطوير منتج، تنسيق إنتاج، تعبئة وتصدير.',
     moq:'يتم تحديده حسب المشروع.',
     whatsapp:'+86 18267181077',
     wechat:'+86 18267181077',
     email:'info@transion.com.cn',
     website:'https://www.transion.com.cn/',
     addressZh:'浙江省杭州市上城区九环路6号通达广场2号楼602–606室',
     note_ar:'مفيد إذا كنت تريد جهة تنسيق تجمع بين التطوير والإنتاج والتصدير.'
   },
   {
     ar:'يومولين للملابس',
     en:'Yumulin Clothing Manufacturing',
     zh:'Yumulin Clothing Manufacturing',
     city:'دونغقوان – هومن',
     specialty:'OEM / ODM للملابس، من العينة إلى الإنتاج الكمي.',
     moq:'يُحدَّد بعد إرسال نوع القطعة والكميات.',
     whatsapp:'+86 13928125027',
     wechat:'غير مذكور',
     email:'Daidoloem@gmail.com',
     website:'https://www.ymlclothing.com/contact',
     addressZh:'广东省东莞市虎门镇龙眼工业路34号',
     note_ar:'خيار جيد إذا كنت تريد التواصل السريع عبر واتساب وشرح مشروعك بشكل مباشر.'
   },
   {
     ar:'بيجون أباريل',
     en:'Beijun Apparel',
     zh:'Dongguan Beijun E-commerce Co., Ltd.',
     city:'دونغقوان – نانتشنغ',
     specialty:'ستريت وير، كاجوال، OEM / ODM، طباعة وتطريز وعلامة خاصة.',
     moq:'غير مذكور بوضوح في صفحة التواصل.',
     whatsapp:'+86 13650391963',
     wechat:'غير مذكور',
     email:'support@beijunapparel.com',
     website:'https://www.beijunapparel.com/contact',
     addressZh:'广东省东莞市南城街道宏福西路ICC大厦308室',
     note_ar:'مفيد إذا كان تركيزك على الستريت وير والمنتجات الشبابية.'
   }
 ];
 const shoeFactories=[
   {
     ar:'مصنع إكس دي إس للأحذية ⭐',
     en:'XDS / China Shoe Factory',
     zh:'XDS / China Shoe Factory',
     city:'جينجيانغ – فوجيان',
     specialty:'أحذية رجالية ونسائية وكاجوال ورياضية، OEM / ODM.',
     moq:'يدعم الدُفعات الصغيرة وفق الموقع.',
     whatsapp:'+86 13950003760',
     wechat:'+86 13950003760',
     email:'andy@chinashoefactory.com',
     website:'https://www.chinashoefactory.com/contact-us/',
     addressZh:'福建省晋江市沿河路45号新德盛商务大厦',
     note_ar:'مرشح قوي للبداية لأن الموقع يذكر وضوحًا العمل مع small-batch orders.'
   },
   {
     ar:'لانسي شوز ⭐',
     en:'Chongqing Langchi Shoes Co., Ltd. (LANCI Shoes)',
     zh:'Chongqing Langchi Shoes Co., Ltd.',
     city:'تشونغتشينغ',
     specialty:'أحذية خاصة بعلامة تجارية خاصة Private Label، خاصة الرجالية والكاجوال.',
     moq:'يبدأ من 50 زوجًا للتخصيص الصغير حسب الموقع.',
     whatsapp:'+86 18083007154',
     wechat:'غير مذكور',
     email:'info@lancishoes.com',
     website:'https://www.lancishoes.com/contact-us/',
     addressZh:'重庆市璧山区璧泉街道沿河东路南段183号',
     note_ar:'من أفضل الخيارات للبداية إذا كنت تريد كمية صغيرة نسبيًا مع علامة خاصة.'
   },
   {
     ar:'بيكس شوز',
     en:'Peix Shoes',
     zh:'Peix Shoes',
     city:'هويتشو – هويدونغ',
     specialty:'أحذية نسائية خاصة، Private Label، تطوير عينات.',
     moq:'التطوير الخاص يبدأ تقريبًا من 160 زوجًا لكل تصميم/لون.',
     whatsapp:'+86 13059541681',
     wechat:'13059541681',
     email:'veraa@peixshoes.com',
     website:'https://www.peixshoes.com/contact-us',
     addressZh:'广东省惠州市惠东县东进大道86号前座',
     note_ar:'أنسب إذا كان تركيزك على الأحذية النسائية المتخصصة وليس أقل MOQ في القائمة.'
   },
   {
     ar:'إكس دي دي دي فوتوير',
     en:'Guangdong XDDD Footwear Co., Ltd.',
     zh:'广东XDDD鞋业有限公司',
     city:'فوشان – نانهاي',
     specialty:'أحذية رجالية وكاجوال ورياضية وخارجية، OEM / ODM.',
     moq:'غير موضح في صفحة الأسئلة لكن التخصيص الكامل متاح.',
     whatsapp:'+86 13924839874',
     wechat:'+86 13924839874',
     email:'benzhao@exao.com.cn',
     website:'https://www.xinddd.com/',
     addressZh:'广东省佛山市南海区盐步隔海工业区',
     note_ar:'مفيد لأنه قريب نسبيًا من غوانزو، ويمكن دمجه مع زيارة فوشان.'
   },
   {
     ar:'تشايني للشنط النسائية والأحذية',
     en:'Chinee Women Shoes Co., Ltd.',
     zh:'Chinee Women Shoes Co., Ltd.',
     city:'غوانزو / هويدونغ',
     specialty:'أحذية نسائية OEM / ODM، جملة وتخصيص.',
     moq:'يعتمد على الطلب ويُراجع مع فريق المبيعات.',
     whatsapp:'+86 15302299938',
     wechat:'غير مذكور',
     email:'export@china-womenshoes.com',
     website:'https://www.china-womenshoes.com/Contact-Us/',
     addressZh:'广州市海珠区工业大道南855号顺景商贸中心6楼（办公室） / 广东省惠州市惠东县吉隆镇黄埠鞋业工业园（工厂）',
     note_ar:'خيار جيد إذا كنت تريد مكتبًا في غوانزو مع مصنع في هويدونغ للأحذية النسائية.'
   }
 ];
 function renderPlace(r,targetCards){
   const item=document.createElement('article');item.className='by41-private-place';
   item.append(text('h4','',r.name_ar||r.name_zh),text('p','by41-private-english',r.name_en),text('p','by41-private-chinese',r.name_zh));
   item.append(text('p','',r.area_ar||'غوانزو'),text('p','by41-private-address',r.address_zh));
   item.append(text('p','',r.services_ar));
   if(r.note_ar)item.append(text('p','by41-private-caution',r.note_ar));
   const tools=document.createElement('div');tools.className='by41-private-actions';
   const address=r.address_zh||r.name_zh;
   tools.append(action('نسخ الاسم الصيني',()=>copy(r.name_zh)),action('نسخ العنوان',()=>copy(address)));
   tools.append(action('AMAP',()=>window.open('https://uri.amap.com/search?keyword='+encodeURIComponent(address),'_blank','noopener,noreferrer')));
   tools.append(action('DiDi – نسخ الوجهة',()=>copy(address)));
   item.append(tools);targetCards.append(item);
 }
 function renderFactoryCard(r,targetCards){
   const item=document.createElement('article');item.className='by41-private-place';
   item.append(text('h4','',r.ar));
   item.append(text('p','by41-private-english',r.en));
   if(r.zh)item.append(text('p','by41-private-chinese',r.zh));
   item.append(text('p','by41-private-meta','📍 المدينة: '+r.city));
   item.append(text('p','',r.specialty));
   if(r.moq)item.append(text('p','by41-private-caution','📦 '+r.moq));
   if(r.addressZh)item.append(text('p','by41-private-address',r.addressZh));
   if(r.note_ar)item.append(text('p','by41-private-caution','📝 '+r.note_ar));
   const contact=document.createElement('div');contact.className='by41-private-contact';
   if(r.whatsapp)contact.append(text('span','by41-private-chip','واتساب: '+r.whatsapp));
   if(r.wechat&&r.wechat!=='غير مذكور')contact.append(text('span','by41-private-chip','ويشات: '+r.wechat));
   if(r.email)contact.append(text('span','by41-private-chip','بريد: '+r.email));
   item.append(contact);
   const tools=document.createElement('div');tools.className='by41-private-actions';
   if(r.website)tools.append(linkAction('الموقع',r.website));
   if(r.whatsapp)tools.append(linkAction('واتساب','https://wa.me/'+String(r.whatsapp).replace(/\D/g,'')));
   if(r.wechat&&r.wechat!=='غير مذكور')tools.append(action('نسخ ويشات',()=>copy(r.wechat)));
   if(r.email)tools.append(linkAction('بريد', 'mailto:'+r.email));
   if(r.addressZh)tools.append(action('نسخ العنوان',()=>copy(r.addressZh)));
   item.append(tools);
   targetCards.append(item);
 }
 function appendFactorySection(listing,title,note,data){
   const heading=text('h3','by41-private-heading',title);
   const sub=text('p','by41-private-note',note);
   const cards=document.createElement('div');cards.className='by41-private-grid';
   data.forEach(r=>renderFactoryCard(r,cards));
   listing.append(heading,sub,cards);
 }
 window.BY41_RENDER_GZ_MANAGER=function(){
   const area=document.getElementById('sectionContentArea');if(!area||!sectionRoute())return;
   if(window.BY41_MANAGER_ALLOWED!==true){area.hidden=true;return;}
   area.hidden=false;
   const placeholder=area.querySelector('.construction-box');if(placeholder)placeholder.hidden=true;
   const listing=document.getElementById('gzListing')||document.createElement('div');
   listing.id='gzListing';listing.className='gz-listing by41-private-listing';listing.hidden=false;
   listing.replaceChildren();if(!listing.isConnected)area.append(listing);
   const heading=text('h3','by41-private-heading','🔐 المدير – مراكز العلاج الطبيعي والتدليك – غوانزو');
   const note=text('p','by41-private-note','تظهر هذه القائمة للمدير المعتمد فقط. تضم مراكز تدليك تقليدي وتوينا؛ ولا يُفترض أن جميعها تقدم علاجًا طبيعيًا طبيًا مرخّصًا. تأكد من الخدمات والعناوين قبل الزيارة.');
   const isSavedPlace=r=>String(r.id||'').startsWith('gz-manager-place-');
   const cards=document.createElement('div');cards.className='by41-private-grid';
   records.filter(r=>!isSavedPlace(r)).forEach(r=>renderPlace(r,cards));
   listing.append(heading,note,cards);
   const savedPlaces=records.filter(isSavedPlace);
   if(savedPlaces.length){
     const savedTitle=text('h3','by41-private-heading','📍 المدير – العناوين الخاصة المحفوظة – غوانزو');
     const savedNote=text('p','by41-private-note','عناوين خاصة بالمدير فقط؛ راجع ملاحظات التحقق قبل الزيارة.');
     const savedCards=document.createElement('div');savedCards.className='by41-private-grid';
     savedPlaces.forEach(r=>renderPlace(r,savedCards));
     listing.append(savedTitle,savedNote,savedCards);
   }
   appendFactorySection(
     listing,
     '🧵 المدير – مشاغل خياطة ومصانع ملابس – الصين',
     'بطاقات خاصة للمدير فقط. أدرجت وسائل التواصل الرسمية قدر الإمكان. النجمة ⭐ تعني أني أراها أنسب كنقطة بداية أولى أو أوضح من ناحية التواصل ومرونة الطلب.',
     sewingFactories
   );
   appendFactorySection(
     listing,
     '👟 المدير – مصانع أحذية – الصين',
     'القائمة مخصصة للتصنيع والعينات والعلامة الخاصة. النجمة ⭐ للمصانع التي تبدو أفضل للبداية من حيث وضوح التواصل أو مرونة الكميات.',
     shoeFactories
   );
 };
 function redraw(){if(typeof createCards==='function')createCards();if(sectionRoute())window.BY41_RENDER_GZ_MANAGER();}
 async function updateAuth(){
   const ticket=++request;records=[];window.BY41_MANAGER_ALLOWED=false;
   const l=document.getElementById('gzListing');if(l&&sectionRoute())l.replaceChildren();
   redraw();
   if(window.BY41_IS_MEMBER!==true||typeof window.BY41_FETCH_GZ_MANAGER!=='function')return;
   try{
     const result=await window.BY41_FETCH_GZ_MANAGER();
     if(ticket!==request||window.BY41_IS_MEMBER!==true)return;
     if(!result||result.is_admin!==true||!Array.isArray(result.centers))return;
     records=result.centers;window.BY41_MANAGER_ALLOWED=true;
     redraw();
   }catch(_){/* The server denies unauthorized users; no manager card or data. */}
 }
 document.addEventListener('by41-auth-changed',updateAuth);
 updateAuth();
})();
