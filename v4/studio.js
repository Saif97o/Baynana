'use strict';
const limits={label0:32,label1:32,title:36,subtitle:46,names:38,note:160,dateText:40,place:32};
function togglePanel(text){
 $('captions').hidden=!text;$('design').hidden=text;
 $('typeTab').setAttribute('aria-pressed',text);$('designTab').setAttribute('aria-pressed',!text);
 editor.scrollTop=0
}
function setThemes(expanded){
 $('allStyles').setAttribute('aria-expanded',expanded);
 $('allStyles').textContent=expanded?'عرض أقل':'عرض الكل ('+palettes.length+')';
 all('[data-theme]').forEach(b=>{
  const i=Number(b.dataset.theme);
  b.hidden=!expanded&&i!==state.theme&&i>=(state.theme>=4?3:4)
 })
}
function makeField(id){
 const name=textParts[id],note=id==='note';
 return '<div class="text-unit"><div class="row"><label for="'+id+'">'+name+'</label><button class="font-button" data-font="'+id+'" aria-label="تغيير خط '+name+'">'+ic('case')+'<span></span>'+ic('chevron-down')+'</button></div><div class="text-input">'+
 (note?'<textarea id="note" rows="3" dir="auto" placeholder="اكتب كلماتك هنا"></textarea>':'<input type="text" id="'+id+'" dir="auto">')+
 '<button data-add="'+id+'" title="رموز تعبيرية" aria-label="إضافة رمز إلى '+name+'">'+ic('smile')+'</button></div></div>'
}
function keepWhole(input){
 const values=graphemes(input.value);if(values.length>limits[input.id]){
  input.value=values.slice(0,limits[input.id]).join('');toast('الحد الأقصى لهذا الحقل '+limits[input.id]+' حرفاً')
 }
}
function bindStudio(){
 $('cityTexts').innerHTML=makeField('label0')+makeField('label1');
 $('bottomTexts').innerHTML=makeField('title')+makeField('subtitle');
 $('backTexts').innerHTML=makeField('names')+makeField('note')+makeField('dateText');
 $('dateText').placeholder='اكتب التاريخ أو اختره من التقويم';
 $('dateText').parentNode.insertAdjacentHTML('beforeend','<label class="calendar" title="اختر من التقويم"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10H21M8 3V7M16 3V7M8 14h1M12 14h1M16 14h1M8 17h1M12 17h1"/></svg><input type="date" id="calendar" aria-label="اختر من التقويم"></label>');
 $('calendar').onchange=e=>{
  const t=$('dateText'),iso=e.target.value;if(!iso)return;
  const pretty=iso.split('-').reverse().join('  ·  '),old=t.value;
  const numeric=/\d{1,2}\s*[.·/-]\s*\d{1,2}\s*[.·/-]\s*\d{4}/;
  const symbols=graphemes(old).filter(g=>glyphIndex(g)!==undefined).join('');
  t.value=numeric.test(old)?old.replace(numeric,pretty):pretty+(symbols?' '+symbols:'');
  t.dispatchEvent(new Event('input',{bubbles:true}));e.target.value=''
 };
 $('typeTab').onclick=()=>togglePanel(true);$('designTab').onclick=()=>togglePanel(false);
 $('allStyles').onclick=()=>setThemes($('allStyles').getAttribute('aria-expanded')!=='true');
 $('pinShapes').innerHTML=pinNames.map((n,i)=>'<button data-pin="'+i+'" title="'+n+'" aria-label="'+n+'"><canvas width="108" height="114" aria-hidden="true"></canvas></button>').join('');
 all('[data-pin]').forEach(b=>b.onclick=()=>{state.pinStyle=+b.dataset.pin;refresh()});
 all('[data-font]').forEach(b=>b.onclick=()=>openFonts(b.dataset.font));
 all('[data-add]').forEach(b=>b.onclick=()=>openSymbols($(b.dataset.add)));
 for(const id of Object.keys(textParts)){
  $(id).addEventListener('input',e=>{if(!e.isComposing)keepWhole(e.target)})
 }
 $('footer').addEventListener('change',()=>{$('bottomTexts').hidden=!state.footer});
 bindPhotos();
 bindSong();
 $('extras').onclick=transferDialog
}
function updateStudio(){
 for(const id of Object.keys(textParts)){
  const pair=state.faces[id],button=document.querySelector('[data-font="'+id+'"]');
  button.querySelector('span').textContent=arabicFaces[pair[0]]+' · '+englishFaces[pair[1]];
  $(id).style.fontFamily=family(pair)
 }
 ['label0','label1'].forEach((key,i)=>$(key).placeholder=cityName(state.cities[i],state.lang));
 $('title').placeholder='اسم البلد تلقائياً';$('subtitle').placeholder='تاريخ أو عبارة قصيرة';
 $('names').placeholder='تُستخدم أسماء المدينتين تلقائياً';$('bottomTexts').hidden=!state.footer;
 setThemes($('allStyles').getAttribute('aria-expanded')==='true');
 updatePhotos();
 updateSong();
 all('[data-pin]').forEach(b=>{
  const ctx=b.firstChild.getContext('2d');ctx.resetTransform();ctx.clearRect(0,0,108,114);
  ctx.translate(54,100);ctx.scale(1.95,1.95);lovePin(ctx,0,0,state.color,1,+b.dataset.pin);
  b.setAttribute('aria-pressed',state.pinStyle===+b.dataset.pin)
 });
}
function openFonts(id){
 const pair=state.faces[id].slice();let page=state.lang==='ar'?0:1;
 const cc=state.cities[0][2],same=cc&&cc===state.cities[1][2],ar=state.lang==='ar';
 const fallback={
  names:cardName(state,0)+(ar?' و':' & ')+cardName(state,1),
  title:same?country(cc,!ar):(ar?'بيننا':'Between Us'),
  subtitle:same&&ar?country(cc,true).toUpperCase():distanceText(...state.cities),
  dateText:'28 · 11 · 2026'
 };
 const value=$(id).value.trim()||fallback[id]||$(id).placeholder;
 if(/[ء-ي]/.test(value))page=0;else if(/[a-zA-Z0-9]/.test(value))page=1;
 dialog('خط '+textParts[id],
  '<div class="choice" id="fontTabs"><button>العربية</button><button>English</button></div>'+
  '<div id="fontList"></div><p class="micro">اختر خطاً لكل لغة. يطبّق المحرّر الخطّين معاً عند مزج العربية والإنجليزية.</p>'+
  (id.startsWith('label')?'<div class="row inline"><label for="pairFonts">تطبيق على المدينتين</label><input type="checkbox" role="switch" id="pairFonts"></div>':'')+
  '<button id="saveFont" class="primary">اعتماد الخط</button>','font-modal');
 function render(){
  all('button',$('fontTabs')).forEach((b,i)=>b.setAttribute('aria-pressed',page===i));
  const text=page?(/[a-zA-Z0-9]/.test(value)?value:'Two cities, one heart'):(/[ء-ي]/.test(value)?value:'حكاية مدينتين');
  const sample=graphemes(text).filter(g=>glyphIndex(g)===undefined).slice(0,26).join('')||(page?'Our story':'حكايتنا');
  $('fontList').innerHTML=Object.entries(page?englishFaces:arabicFaces).map(([key,label])=>
   '<button data-face-id="'+key+'" aria-label="'+label+'" aria-pressed="'+(key===pair[page])+'"><span dir="auto" style="font-family:'+key+',Vazir,sans-serif;font-weight:'+weightFor(key)+'">'+esc(sample)+'</span><small>'+label+'</small>'+ic('check')+'</button>').join('');
  $('fontList').scrollTop=0;
  all('[data-face-id]').forEach(b=>b.onclick=()=>{pair[page]=b.dataset.faceId;all('[data-face-id]').forEach(a=>a.setAttribute('aria-pressed',a===b))});
  $('fontList').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 }
 all('button',$('fontTabs')).forEach((b,i)=>b.onclick=()=>{page=i;render()});
 $('saveFont').onclick=()=>{
  state.faces[id]=pair;
  if($('pairFonts')?.checked)state.faces[id==='label0'?'label1':'label0']=pair.slice();
  modal.close();refresh();loadPairs(state).then(update).catch(()=>toast('تعذّر تحميل الخط. تحقّق من اتصالك.'))
 };
 render()
}
const featured='❤️ 🥰 😍 🥹 💍 🫶 💕 💋 🩷 🤍 💜 💙 🖤 🧡 💛 💚 🩵 💖 💗 💓 ❤️‍🔥 💞 🫂 🤗 🌹 💐 🌷 🦋 ✨ 💫 🕊️ 🏡 💌 🌙 ☀️ 👩‍❤️‍👨 👩‍❤️‍👩 👨‍❤️‍👨 👩‍❤️‍💋‍👨 👫 👰 🤵 🇮🇶 ✈️ 📍 🗺️'.split(' ').map(glyphIndex).filter(n=>n!==undefined);
function symbolName(i){
 const [symbol,g,en,ar,,tone]=SYMBOLS[i];
 if(g===9&&symbol.length===4){
  const flag=String.fromCodePoint(...Array.from(symbol,t=>t.codePointAt(0)-127397));
  if(/^[A-Z]{2}$/.test(flag))return 'علم '+country(flag)
 }
 const shades=['','فاتحة','فاتحة متوسطة','متوسطة','داكنة متوسطة','داكنة'];
 const variant=[tone].flat().map(t=>shades[t]).filter(Boolean).join(' و');
 const name=ar||(/couple with heart/.test(en)?'ثنائي مع قلب':/^kiss:/.test(en)?'قبلة':en);
 return name+(variant?'، بشرة '+variant:'')
}
const headings=['الوجوه والقلوب','الأشخاص والأيدي','درجات البشرة والشعر','الحيوانات والطبيعة','الطعام','السفر والأماكن','الأنشطة','الأشياء','الرموز','الأعلام'];
function openSymbols(input){
 const pop=$('symbols');
 const origStart=input.selectionStart??input.value.length,origEnd=input.selectionEnd??origStart;
 let start=origStart,end=origEnd,group=-1,shown=0,results=[],batch=0;
 pop.innerHTML='<div class="dialoghead"><h2>رموز تعبيرية</h2><button aria-label="إغلاق">'+ic('x')+'</button></div>'+
 '<div class="find">'+ic('search')+'<input type="search" id="emoSearch" placeholder="ابحث عن قلب، ورد، علم…" aria-label="بحث عن رمز"></div>'+
 '<div id="groups" role="group" aria-label="مجموعات الرموز">'+['للحبايب',...headings].map((t,i)=>'<button data-cat="'+(i-1)+'" title="'+t+'" aria-label="'+t+'">'+ic(['heart','smile','heart-handshake','palette','sparkles','cup','globe','medal','lightbulb','case','flag'][i])+'</button>').join('')+'</div>'+
 '<div class="row"><strong id="groupName"></strong><small id="matches"></small></div><div id="symbolList"></div>'+
 '<div class="inserted"><bdi id="linePreview"></bdi><button id="deleteSymbol" aria-label="حذف الحرف السابق">'+ic('delete')+'</button><button id="doneSymbols" class="primary">تم</button></div>';
 const search=$('emoSearch'),list=$('symbolList'),line=$('linePreview');
 pop.showModal();line.textContent=input.value;
 function display(){
  line.replaceChildren();
  const edge=graphemes(input.value.slice(0,start)).slice(-15);
  for(const item of edge){
   const idx=glyphIndex(item);if(idx===undefined){line.append(item);continue}
   const outlet=document.createElement('span');line.append(outlet);showSymbol(outlet,idx)
  }
 }
 function showSymbol(outlet,idx){
  let p=picture(idx);
  const show=()=>{if(!outlet.isConnected)return;
   if(p.image.tagName==='CANVAS')outlet.textContent=SYMBOLS[idx][0];
   else{const img=document.createElement('img');img.src=p.image.src;img.alt='';outlet.replaceChildren(img)}
  };
  p.ready.then(show).catch(()=>outlet.textContent=SYMBOLS[idx][0])
 }
 function change(text){
  let next=input.value.slice(0,start)+text+input.value.slice(end);
  if(graphemes(next).length>limits[input.id]){$('matches').textContent='وصلت إلى الحد الأقصى';return}
  input.value=next;start+=text.length;end=start;
  input.dispatchEvent(new Event('input',{bubbles:true}));display()
 }
 function more(){
  const chunk=results.slice(shown,shown+72);shown+=chunk.length;
  for(const i of chunk){
   const key=SYMBOLS[i][0],b=document.createElement('button');
   b.title=symbolName(i);b.setAttribute('aria-label',b.title+' '+key);
   b.onclick=()=>change(key);list.appendChild(b);showSymbol(b,i)
  }
 }
 function filter(){
  let q=norm(search.value.trim());
  all('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',!q&&+b.dataset.cat===group));
  results=group===-1&&!q?[...featured]:[];
  if(q||group!==-1)SYMBOLS.forEach(([symbol,g,en,ar,keywords,tone],i)=>{
   if(!q&&group!==g)return;
   if(!q||symbol.includes(search.value.trim())||norm(en+' '+keywords+' '+symbolName(i)).includes(q)||q==='علم'&&g===9)results.push(i)
  });
  $('groupName').textContent=q?'نتائج البحث':(headings[group]||'للحبايب');
  $('matches').textContent=results.length+' رمز';
  shown=0;list.replaceChildren();list.scrollTop=0;more();
  if(!results.length)list.textContent='جرّب كلمة أخرى أو الصق الرمز من لوحة المفاتيح.'
 }
 all('[data-cat]').forEach(b=>b.onclick=()=>{group=+b.dataset.cat;search.value='';filter()});
 search.oninput=()=>{clearTimeout(batch);batch=setTimeout(filter,130)};
 list.onscroll=()=>{if(list.scrollHeight-list.scrollTop-list.clientHeight<100&&shown<results.length)more()};
 $('deleteSymbol').onclick=()=>{if(start===end)start-=graphemes(input.value.slice(0,start)).at(-1)?.length||0;change('')};
 $('doneSymbols').onclick=pop.querySelector('.dialoghead button').onclick=()=>pop.close();
 pop.onclose=()=>{clearTimeout(batch);input.focus({preventScroll:true});input.setSelectionRange(start,end)};
 filter();display()
}
function regionalPicker(selected){
 return '<div class="choice" id="scope"><button data-scope="any">كل الدول</button><button data-scope="iq">العراق</button><button data-scope="away">خارج العراق</button></div>'+
 '<div class="select place-filter"><select aria-label="اختر الدولة" id="countryFilter"></select>'+ic('chevron-down')+'</div>'
}
function fillCountries(scope){
 const list=PLACES.filter(cc=>scope==='away'?cc!=='IQ':scope==='iq'?cc==='IQ':true).map(cc=>[cc,country(cc),country(cc,true)]).sort((a,b)=>a[1].localeCompare(b[1],'ar'));
 $('countryFilter').innerHTML=(scope==='iq'?'':'<option value="">'+(scope==='any'?'جميع الدول':'جميع الدول خارج العراق')+'</option>')+list.map(([cc,ar,en])=>'<option value="'+cc+'">'+esc(ar)+' · '+esc(en)+'</option>').join('');
 $('countryFilter').parentElement.hidden=scope==='iq';
 all('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.scope===scope))
}
function transferDialog(){
 dialog('نقل التصميم',
  '<div class="transfer-art">'+ic('monitor')+'<span></span>'+ic('heart')+'<span></span>'+ic('smartphone')+'</div>'+
  '<h3>كمّل بطاقتك على جهاز آخر</h3><p>احفظ نسخة قابلة للتعديل، وافتحها من هذا الزر على جهازك الآخر. يحتوي الملف على نصوص البطاقة وإحداثياتها والصور الشخصية وباركود الأغنية الذي أضفته.</p>'+
  '<p class="tip">للحصول على إيموجي الآيفون، افتح النسخة على الآيفون ثم حمّل البطاقة من هناك. تظهر الرموز المتاحة على الجهاز بشكل Apple، وباقي الرموز من المجموعة الملوّنة المرفقة.</p>'+
  '<button class="primary" id="saveProject">'+ic('download')+'حفظ نسخة للتعديل</button><button class="secondary" id="loadProject">'+ic('files')+'فتح نسخة محفوظة</button>'+
  '<input hidden type="file" id="project" accept=".json,application/json"><p class="micro" id="projectInfo"></p>');
 $('saveProject').onclick=()=>{
  let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({baynana:2,face,project:state})],{type:'application/json'}));
  a.download='Baynana-design.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 };
 $('loadProject').onclick=()=>$('project').click();
 $('project').onchange=async e=>{
  let file=e.target.files?.[0];if(!file)return;
  try{
   if(file.size>2_600_000)throw Error();
   const raw=JSON.parse(await file.text());if(raw.baynana!==2)throw Error();
   const next=validateDesign(raw.project);
   await Promise.all([preparePhotos(next,true),prepareSong(next,true)]);
   $('projectInfo').textContent='ستحل بطاقة '+next.cities.map(r=>cityName(r,next.lang)).join(' و')+' محل التصميم الحالي في هذا المتصفح.';
   $('loadProject').textContent='تأكيد فتح البطاقة';
   $('loadProject').onclick=()=>{state=next;modal.close();togglePanel(false);setFace(raw.face==='back'?'back':'front');refresh();prepareText(state).then(update).catch(update);persist()}
  }catch{$('projectInfo').textContent='تعذّر فتح الملف. اختر ملف تصميم حفظته من «بيننا».'}
 }
}
function validateDesign(d){
 const def=initial(),valid=ok=>{if(!ok)throw Error('Invalid design')};
 valid(d&&Array.isArray(d.cities)&&d.cities.length===2);
 def.cities=d.cities.map(r=>{
  valid(Array.isArray(r)&&r.length>=5&&r.slice(0,3).every(x=>typeof x==='string'&&x.length<=512)&&(!r[2]||PLACES.includes(r[2]))&&Number.isFinite(r[3])&&Math.abs(r[3])<=90&&Number.isFinite(r[4])&&Math.abs(r[4])<=180);
  return [...r.slice(0,5),0,0,'']
 });
 valid(km(...def.cities)>=.001);
 for(const id of Object.keys(textParts)){
  if(typeof d[id]==='string')def[id]=graphemes(d[id]).slice(0,limits[id]).join('');
  const pair=d.faces?.[id];
  if(pair&&Object.hasOwn(arabicFaces,pair[0])&&Object.hasOwn(englishFaces,pair[1]))def.faces[id]=[pair[0],pair[1]]
 }
 if(!d.faces&&Object.hasOwn(arabicFaces,d.typeface))def.faces.names[0]=d.typeface;
 for(const k of ['footer','compass','labels','showDistance','showCoords'])if(typeof d[k]==='boolean')def[k]=d[k];
 if(['none','heart','arc','straight'].includes(d.route))def.route=d.route;
 if(Number.isInteger(d.pinStyle)&&pinNames[d.pinStyle])def.pinStyle=d.pinStyle;
 if(d.markerMode==='photo')def.markerMode='photo';
 if(Array.isArray(d.photos)&&d.photos.length===2)def.photos=d.photos.map(photo=>isPhotoData(photo)?photo:'');
 if(['link','image'].includes(d.songMode))def.songMode=d.songMode;
 if(typeof d.songUrl==='string')def.songUrl=d.songUrl.slice(0,512);
 if(isSongImage(d.songImage))def.songImage=d.songImage;
 if(Number.isInteger(d.theme)&&palettes[d.theme])def.theme=d.theme;
 if(/^#[a-f0-9]{6}$/i.test(d.color))def.color=String(d.color);
 if(!def.dateText&&/^\d{4}-\d\d-\d\d$/.test(d.date))def.dateText=String(d.date).split('-').reverse().join('  ·  ');
 if(d.lang==='en')def.lang='en';
 if(Number.isFinite(d.zoom))def.zoom=clamp(d.zoom,.5,1.23);
 if(Array.isArray(d.pan)&&d.pan.length===2&&d.pan.every(Number.isFinite))def.pan=d.pan.map(v=>clamp(v,-450,450));
 clampView(def);return def
}
const lessons=[
 ['map-pin','المدينتان','مدينتان وقلب واحد','اضغط على اسم المدينة الأولى وابحث بالعربية أو الإنجليزية. للبحث في بلد آخر، اختر «خارج العراق» ثم حدّد الدولة. كرّر الخطوة مع المدينة الثانية.','لم تجد المكان؟ اختر «تحديد مكان بالإحداثيات» والصق خط العرض ثم خط الطول.','اختيار المدينتين'],
 ['palette','الخريطة','اختر ألوان حكايتك','اضغط «عرض الكل» لمقارنة أنماط الخريطة. اختر رمز الحب أو صور الشخصين لكل مدينة، ثم حدّد لون الدبابيس وشكل المسار. يمكنك اقتصاص كل صورة وتكبيرها قبل اعتمادها.','اسحب الخريطة لضبط التكوين. اضغط على نسبة التكبير لإعادة التوسيط.','تخصيص الخريطة'],
 ['type','الخطوط','لكل كلمة خطّها','افتح «النصوص والخطوط» وعدّل اسم كل مدينة والعنوان والسطر الثاني. اضغط اسم الخط بجانب الحقل، وجرّب الخط العربي والإنجليزي على نصّك.','اضغط الوجه المبتسم وأضف الرموز في موضع المؤشّر، أو الصقها من لوحة المفاتيح.','اختيار الخطوط'],
 ['heart','الإهداء','اكتب ما بينكما','اختر «الوجه الخلفي» وضع الأسماء وعبارة الإهداء. اختر خطّاً لكل منهما، ثم اكتب التاريخ أو حدّده من التقويم وزيّنه برمز. فعّل «باركود الأغنية» وأضف رابطها أو صورة باركود جاهزة.','يمكنك إخفاء المسافة والإحداثيات. لإكمال بطاقتك على الآيفون، اختر «نقل التصميم» أعلى الصفحة.','كتابة الإهداء'],
 ['printer','الطباعة','جاهزة للمحفظة','اختر «تحميل البطاقة» ثم PDF والوجهين للحصول على صفحتين، أو PNG لحفظ صورة واحدة. اختر 300 أو 600 نقطة في البوصة.','اطبع بالحجم الفعلي 100% لبطاقة 53.98 × 85.60 ملم. فعّل إضافة 3 ملم فقط إذا كانت المطبعة ستقصّ الحواف.','خيارات التحميل']
];
function guide(){
 let step=0;
 dialog('دليل تصميم البطاقة','<div id="tutorial"></div><details class="credits"><summary>عن الخرائط والخصوصية '+ic('chevron-down')+'</summary>'+
 '<p>يحفظ المحرّر تصميمك وصورك في المتصفح فقط، دون رفع الصور إلى خادم الموقع. تُحسب المسافة الجوية تقريبياً، وخطوط الخريطة توضيحية ولا تصف طرق القيادة.</p><p>بيانات المدن من <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> بأسماء منقّحة وفق <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. الحدود والمياه من Natural Earth عبر QGIS وsane-topojson. الرموز الملوّنة من Microsoft Fluent Emoji وNoto Emoji، والتسميات من Unicode CLDR.</p></details>','guide');
 function show(){
  const [symbol,,title,body,tip,action]=lessons[step];
  $('tutorial').innerHTML='<div class="chapters">'+lessons.map(([sym,label],i)=>'<button data-step="'+i+'" aria-pressed="'+(i===step)+'">'+ic(sym)+label+'</button>').join('')+'</div>'+
   '<div class="guideHero"><canvas id="guideArt" width="770" height="218"></canvas><div><small>الخطوة '+['الأولى','الثانية','الثالثة','الرابعة','الخامسة'][step]+' من خمس</small><strong>'+title+'</strong></div></div>'+
   '<p>'+body+'</p><div class="tip">'+ic('sparkles')+'<span>'+tip+'</span></div>'+
   '<button class="small-link jump">'+action+'</button>'+
   '<div class="guideFoot"><button id="nextLesson" class="primary">'+(step===4?'ابدأ التصميم':'التالي')+'</button><button class="secondary" id="prevLesson">'+(step?'السابق':'إغلاق')+'</button></div>';
  const ctx=$('guideArt').getContext('2d');ctx.scale(2,2);
  ctx.save();ctx.translate(80,54);ctx.rotate(-.16);ctx.fillStyle='#ffffff';ctx.shadowBlur=18;ctx.shadowColor='#652a4030';ctx.beginPath();ctx.roundRect(-45,-58,87,140,8);ctx.fill();ctx.clip();ctx.shadowBlur=0;
  ctx.drawImage(cv,-43,-56,83,132);ctx.restore();
  ctx.save();ctx.translate(148,68);ctx.rotate(.26);disk(ctx,0,0,22,'#fff','#ca3e4d',.9);disk(ctx,0,0,18.5,null,'#ca3e4d',.65);heart(ctx,0,0,1,'#c33243');ctx.restore();
  all('[data-step]').forEach(b=>b.onclick=()=>{step=+b.dataset.step;show()});
  $('nextLesson').onclick=()=>{if(step===4)modal.close();else{step++;show()}};
  $('prevLesson').onclick=()=>{if(!step)modal.close();else{step--;show()}};
  document.querySelector('.jump').onclick=()=>{
   modal.close();if(step===4){$('download').click();return}
   setFace(step===3?'back':'front');togglePanel(step===2);
   if(step===0)openSearch(0);
   else if(step===1){setThemes(true);$('themes').scrollIntoView({block:'nearest'})}
   else if(step===2)$('label0').focus();else $('names').focus()
  }
 }
 show()
}
