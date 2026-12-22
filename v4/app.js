'use strict';
const $=id=>document.getElementById(id),all=(q,el=document)=>[...el.querySelectorAll(q)];
const icon=n=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICONS[n]+'</svg>';
const ic=n=>'<i>'+icon(n)+'</i>';
const esc=str=>String(str).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const initial=()=>({...freshOptions(),cities:['الحلة','العمارة'].map(n=>CITIES.find(x=>x[0]===n&&x[2]==='IQ')),theme:0,color:'#d73240',route:'heart',lang:'ar',labels:true,compass:true,footer:true,title:'',subtitle:'',names:'',note:'مهما طالت المسافات،\nيبقى قلبي قريباً منك.',dateText:'',showDistance:true,showCoords:true,zoom:1,pan:[0,0]});
let state=initial(),face='front',saveTimer,toastTimer,redraw=0,big=false;
const storage='baynana.pages.'+location.pathname.replace(/index\.html$/,'');const modal=$('modal'),editor=$('editor'),cv=$('view');
try{
 const saved=JSON.parse(localStorage.getItem(storage));
 if(saved)state=validateDesign(saved);
}catch{}
function persist(){
 try{localStorage.setItem(storage,JSON.stringify(state))}catch{}
}
function toast(message){
 clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;
 toastTimer=setTimeout(()=>$('toast').hidden=true,3100)
}
function dialog(title,html,cls=""){
 modal.className=cls;
 $('dialogtitle').textContent=title;$('dialogbody').innerHTML=html;modal.setAttribute('aria-labelledby','dialogtitle');
 modal.showModal()
}
$('close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{
 if(e.target!==modal)return;let r=modal.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
});
function draw(){
 redraw=0;drawCard(cv,state,face);
 cv.setAttribute('aria-label',(face==='front'?'خريطة بين ':'إهداء بين ')+state.cities.map(c=>cityName(c,state.lang)).join(' و '));
}
function update(){
 if(!redraw)redraw=requestAnimationFrame(draw);
 clearTimeout(saveTimer);saveTimer=setTimeout(persist,190)
}
function syncZoom(){
 $('scale').textContent=Math.round(state.zoom*100)+'%';
 $('minus').disabled=state.zoom<=.5;$('plus').disabled=state.zoom>=1.23
}
function resetMap(){state.zoom=1;state.pan=[0,0];syncZoom()}
function zoom(factor){
 state.zoom=clamp(Math.round(factor*100)/100,.5,1.23);clampView(state);syncZoom();update()
}
function setFace(which){
 if(face!==which&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  $('card').animate([{transform:'rotateY(-38deg) scale(.94)',opacity:.6},{transform:'none',opacity:1}],{duration:270,easing:'ease-out'})
 }
 face=which;const back=face==='back';$('back').hidden=!back;$('front').hidden=back;
 $('heading').textContent=back?'تخصيص الإهداء':'تخصيص البطاقة';
 all('[data-face]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.face===which));
 for(let el of [$('minus'),$('scale'),$('plus'),document.querySelector('.zoom .vline')])el.hidden=back;
 editor.scrollTop=0;cv.classList.toggle('back',back);update()
}
function refresh(){
 for(const [i,c] of state.cities.entries()){
  const n=cityName(c,state.lang);
  $('field'+i).innerHTML='<button class="city" aria-label="اختيار المدينة '+(i?'الثانية':'الأولى')+'، '+esc(n)+'"><i style="color:'+state.color+'">'+
   '<svg width="22" height="26" viewBox="0 0 42 48"><path fill="currentColor" d="M21 47C18 41 2 30 2 19a19 19 0 1 1 38 0c0 11-16 22-19 28Z"/><path fill="white" d="M21 30C16 26 9.6 22.4 9.6 16.8A6.25 6.25 0 0 1 21 13.6a6.25 6.25 0 0 1 11.4 3.2C32.4 22.4 26 26 21 30Z"/></svg></i>'+
   '<span class="cityname"><bdi>'+esc(n)+'</bdi><span class="country">'+(c[2]?'، '+esc(country(c[2])):'')+'</span></span><i class="search">'+icon('search')+'</i></button>';
  $('field'+i).firstChild.onclick=()=>openSearch(i)
 }
 $('distance').innerHTML=ic('move-horizontal')+'<bdi>'+distanceText(...state.cities)+'</bdi>';
 for(const key of ['theme','route','color'])all('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',b.dataset[key]===String(state[key])));
 $('custom').value=state.color;
 $('custom').parentElement.classList.toggle('chosen',!colorChoices.some(c=>c[0]===state.color));
 all('input,select,textarea',editor).forEach(e=>{if(e.id in state){if(e.type==='checkbox')e.checked=state[e.id];else e.value=state[e.id]}});
 updateStudio();syncZoom();update()
}
function terrain(){
 const w=$('desk').clientWidth,h=$('desk').clientHeight;
 let svg='';
 const f=Math.min(w/860,h/740);
 for(const [cx,cy,start,end,n,theta] of [[-.12,.15,.11,.57,35,.36],[1.14,.90,.16,.65,40,2.9]]){
  for(let k=0;k<n;k++){
   const q=k/n,r=(start+(end-start)*q)*740*f;let segments='';
   for(let j=0;j<=200;j++){
    const a=2*pi*j/200;
    const radius=r*(1+.115*Math.sin(3*a+theta+q)+.065*Math.sin(6*a+q*2)+.033*Math.sin(a*9+q*3)+.02*Math.cos(13*a+theta-q));
    const x=cx*w+radius*Math.cos(a),y=cy*h+radius*Math.sin(a)*1.13;
    segments+=(j?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)
   }
   svg+='<path d="'+segments+'Z" fill="none" stroke="#998f84" opacity="'+(.235*(1-q*q))+'" stroke-width="'+(k%5===0?1:.68)+'"/>'
  }
 }
 $('contours').innerHTML=svg
}
const colorChoices=[['#d73240','أحمر'],['#db769b','وردي'],['#274874','أزرق'],['#317563','أخضر'],['#292a2f','أسود']];
function controls(){
 bindStudio();
 all('i[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
 all('[data-face]').forEach(b=>b.onclick=()=>setFace(b.dataset.face));
 $('themes').innerHTML=palettes.map((p,i)=>'<button data-theme="'+i+'"><canvas width="216" height="170" aria-hidden="true"></canvas>'+ic('check')+p.label+'</button>').join('');
 all('[data-theme]').forEach(b=>b.onclick=()=>{state.theme=+b.dataset.theme;refresh()});
 $('colors').innerHTML=colorChoices.map(([v,n])=>'<button title="'+n+'" aria-label="'+n+'" data-color="'+v+'" style="background:'+v+'"></button>').join('')+
 '<label class="chooser" title="لون مخصّص">'+ic('plus')+'<input type="color" aria-label="لون مخصّص" id="custom"></label>';
 all('[data-color]').forEach(b=>b.onclick=()=>{state.color=b.dataset.color;refresh()});
 $('custom').oninput=e=>{state.color=e.target.value;refresh()};
 const strokes=[
  ['heart','منحنى القلب','M3 23 C12 14 23 31 34 24 C47 16 47 5 38 7 Q35 8 34 11 Q33 8 30 7 C21 5 21 16 34 24 C44 30 55 13 65 19'],
  ['arc','قوس متقطّع','M4 24 Q33 -5 64 24'],['straight','خط مستقيم','M6 16H62'],['none','بدون مسار','M14 16a2 2 0 1 1 0 .1 M50 16a2 2 0 1 1 0 .1']];
 $('routes').innerHTML=strokes.map(([v,n,p],i)=>'<button title="'+n+'" aria-label="'+n+'" data-route="'+v+'"><svg viewBox="0 0 68 32" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="'+p+'" '+(i<2?'stroke-dasharray="3.2 3.2"':'')+'/></svg></button>').join('');
 all('[data-route]').forEach(b=>b.onclick=()=>{state.route=b.dataset.route;refresh()});
 all('input,select,textarea',editor).forEach(e=>{
  if(!(e.id in state))return;
  e.addEventListener('input',()=>{
   state[e.id]=e.type==='checkbox'?e.checked:e.value;
   if(e.id==='footer')clampView(state);
   if(e.id==='lang')refresh();else update()
  })
 });
 $('swap').onclick=()=>{state.cities.reverse();
  [state.label0,state.label1]=[state.label1,state.label0];
  [state.faces.label0,state.faces.label1]=[state.faces.label1,state.faces.label0];state.photos.reverse();refresh();toast('تم تبديل ترتيب المدينتين في الإهداء')};
 $('plus').onclick=()=>zoom(state.zoom+.1);$('minus').onclick=()=>zoom(state.zoom-.1);
 $('scale').onclick=()=>{resetMap();update()};

}
function themes(){
 const sample=initial();sample.zoom=.79;
 all('[data-theme]').forEach((b,i)=>{
  const c=b.querySelector('canvas').getContext('2d');sample.theme=i;
  c.scale(1.38,1.38);c.translate(-108,-196);drawFront(c,sample,0,true)
 })
}
function toggleBig(){
 big=!big;document.body.classList.toggle('big',big);$('exit').hidden=!big;
 $('fit').innerHTML=ic(big?'minimize':'maximize');$('fit').title=big?'تصغير المعاينة':'توسيع المعاينة';
 $('fit').setAttribute('aria-label',$('fit').title)
}
$('fit').onclick=$('exit').onclick=toggleBig;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&big)toggleBig()});
let drag=null;
cv.addEventListener('pointerdown',e=>{
 if(face!=='front'||e.button!==0||drag)return;
 const f=W/cv.clientWidth;cv.setPointerCapture(e.pointerId);
 drag=[e.pointerId,e.clientX,e.clientY,...state.pan,f]
});
cv.addEventListener('pointermove',e=>{
 if(!drag||drag[0]!==e.pointerId)return;
 state.pan=[drag[3]+(e.clientX-drag[1])*drag[5],drag[4]+(e.clientY-drag[2])*drag[5]];
 clampView(state);update()
});
cv.onlostpointercapture=()=>{drag=null};
cv.addEventListener('wheel',e=>{if(face!=='front'||e.ctrlKey)return;e.preventDefault();zoom(state.zoom+(e.deltaY<0?.06:-.06))},{passive:false});
const norm=text=>text.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065Fـ]/g,'').toLowerCase().replace(/[إأآٱ]/g,'ا').replace(/ة/g,'ه').replace(/[یى]/g,'ي').replace(/ک/g,'ك').replace(/[\s.'’\-‘،,]/g,'');
let cityIndex=[],indexed=false,loadingTowns=false;
function addIndex(cities){for(let r of cities)cityIndex.push([r,norm(r[0]),norm(r[1]),norm(r[7])])}
function loadTowns(){
 if(loadingTowns||indexed)return;loadingTowns=true;
 let t=document.createElement('script');t.src='../shared/towns.js';
 t.onload=()=>{
  let i=0;
  function portion(){
   addIndex(TOWNS.slice(i,i+6500));i+=6500;
   if(i<TOWNS.length)setTimeout(portion,1);
   else{indexed=true;loadingTowns=false;if(modal.open&&$('query'))$('query').dispatchEvent(new Event('input'));update()}
  }
  portion()
 };
 t.onerror=()=>{loadingTowns=false;if(modal.open&&$('query'))$('query').dispatchEvent(new Event('input'))};document.head.appendChild(t)
}
function findCities(str,scope,cc){
 const q=norm(str);
 if(!q&&scope==='any'&&!cc)return CITIES.filter(r=>r[2]==='IQ'&&r[6]).slice(0,15);
 const high=[],mid=[],rest=[];
 for(let i=0;i<cityIndex.length;i++){
  const [r,a,b,alt]=cityIndex[i];
  if(cc&&cc!==r[2]||scope==='away'&&r[2]==='IQ'||scope==='iq'&&r[2]!=='IQ')continue;
  if(!q){if(r[6]||cc||scope==='iq')high.push(r);if(high.length>=28)break;continue}
  if(a===q||b===q||a==='ال'+q||b==='al'+q)high.push(r);
  else if(a.startsWith(q)||b.startsWith(q)||a.startsWith('ال'+q)||alt.startsWith(q))mid.push(r);
  else if(rest.length<20&&q.length>=2&&(a.includes(q)||b.includes(q)||alt.includes(q)))rest.push(r)
 }
 return high.concat(mid,rest).slice(0,22)
}
function openSearch(which){
 let scope='any';loadTowns();dialog('اختر المدينة '+(which?'الثانية':'الأولى'),
 regionalPicker()+ '<div class="find">'+ic('search')+'<input id="query" autocomplete="off" aria-label="اسم المدينة" placeholder="ابحث بالعربية أو الإنجليزية" autofocus></div><div class="info" id="resultinfo" style="margin-top:12px"></div><div id="results"></div><button id="manual" class="quiet" style="color:var(--red);margin-top:15px">'+ic('locate-fixed')+'تحديد مكان بالإحداثيات</button>','location-modal');
 fillCountries(scope);
 all('[data-scope]').forEach(b=>b.onclick=()=>{scope=b.dataset.scope;fillCountries(scope);fill()});
 $('countryFilter').onchange=()=>fill();
 const input=$('query'),box=$('results');let timer=0,choice=-1;
 function pick(r){
  let other=state.cities[1-which];
  if(km(r,other)<.001){$('resultinfo').textContent='اختر موقعاً مختلفاً عن المدينة الأخرى';return}
  if(r[3]!==state.cities[which][3]||r[4]!==state.cities[which][4])state['label'+which]='';
  state.cities[which]=r;resetMap();modal.close();refresh()
 }
 function fill(){
  if(!input.isConnected)return;
  choice=-1;const cc=$('countryFilter').value,results=findCities(input.value.trim(),scope,cc);
  $('resultinfo').textContent=input.value?(loadingTowns?'جارٍ تحميل بقية المدن…':'نتائج البحث'):(cc?'مدن '+country(cc):scope==='away'?'مدن حول العالم':'مدن عراقية');
  box.innerHTML=results.map(r=>'<button><i>'+icon('map-pin')+'</i><span><b>'+esc(cityName(r,state.lang))+'</b><small>'+esc(country(r[2]))+' · <bdi>'+esc(r[1])+'</bdi></small></span><span class="lat">'+r[3].toFixed(2)+', '+r[4].toFixed(2)+'</span></button>').join('')||'<p>لم نجد هذا الاسم. جرّب تهجئة أخرى أو أدخل الإحداثيات.</p>';
  all('button',box).forEach((b,i)=>b.onclick=()=>pick(results[i]));box.scrollTop=0
 }
 input.oninput=()=>{clearTimeout(timer);timer=setTimeout(fill,90)};
 input.onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();if(timer&&choice===-1){clearTimeout(timer);fill()}all('button',box)[Math.max(0,choice)]?.click();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();let list=all('button',box);if(!list.length)return;
  choice=(choice+(e.key==='ArrowDown'?1:-1)+list.length)%list.length;
  list.forEach((b,i)=>b.classList.toggle('active',choice===i));list[choice].scrollIntoView({block:'nearest'})
 };
 fill();input.focus();
 $('manual').onclick=()=>{
  clearTimeout(timer);
  modal.close();dialog('إضافة موقع بالإحداثيات','<form id="location"><div class="box"><label for="place">اسم المكان على البطاقة</label><input id="place" type="text" required dir="auto" placeholder="مثلاً، مكان لقائنا"><button type="button" class="small-link" id="placeSmile">'+ic('smile')+'إضافة رمز</button><label for="coords">خط العرض، خط الطول</label><input id="coords" dir="ltr" type="text" required placeholder="32.46367, 44.41963"></div><p class="info" id="resultinfo">انسخ الإحداثيات من تطبيق الخرائط وألصقها هنا.</p><button class="primary">اعتماد الموقع</button></form>');
  $('place').value=graphemes(input.value.trim()).slice(0,32).join('');
  $('place').oninput=()=>keepWhole($('place'));$('placeSmile').onclick=()=>openSymbols($('place'));
  $('location').onsubmit=e=>{
   e.preventDefault();let name=$('place').value.trim();
   let val=$('coords').value.trim().replace(/[٠-٩]/g,x=>x.charCodeAt(0)-1632).replace(/٫/g,'.').replace(/[\u200e\u200f]/g,'');
   const co=val.match(/^([+-]?\d+(?:\.\d+)?)(?:\s*[,،;]\s*|\s+)([+-]?\d+(?:\.\d+)?)$/);
   if(!name||!co||Math.abs(+co[1])>90||Math.abs(+co[2])>180){$('resultinfo').textContent='تحقق من الاسم والإحداثيات. مثال 32.46367, 44.41963';return}
   pick([name,name,'',+co[1],+co[2],0,0,''])
  }
 }
}
$('reset').onclick=()=>{
 dialog('إعادة ضبط البطاقة','<p>ستعود الخريطة إلى الحلة والعمارة وتُحذف تعديلاتك على الوجهين من هذا المتصفح.</p><button class="primary" id="confirm">إعادة ضبط الوجهين</button><button id="cancel" style="margin:16px auto 0;display:flex">إلغاء</button>');
 $('confirm').onclick=()=>{state=initial();setFace('front');togglePanel(false);setThemes(false);refresh();modal.close();persist()};
 $('cancel').onclick=()=>modal.close()
};
$('how').onclick=guide;
$('download').onclick=()=>{
 let fmt='pdf',side=face,bleed=0,dpi=300;
 dialog('تحميل البطاقة',
  '<span class="dialog-label">صيغة الملف</span><div class="choice" id="formats"><button data-value="pdf">PDF للطباعة</button><button data-value="png">صورة PNG</button></div>'+
  '<span class="dialog-label">الوجه المطلوب</span><div class="choice" id="faces"><button data-value="front">الأمامي</button><button data-value="back">الخلفي</button><button data-value="both">الوجهان</button></div>'+
  '<span class="dialog-label">دقة التصدير</span><div class="choice" id="dpis" dir="ltr"><button data-value="300">300 DPI</button><button data-value="600">600 DPI</button></div>'+
  '<div class="row inline"><label for="bleed">إضافة 3 ملم للقص من كل جانب</label><input id="bleed" type="checkbox" role="switch"></div><p id="specs" class="info"></p><button class="primary" id="getfile">'+ic('download')+'حفظ الملف</button>');
 function sync(){
  for(const [id,val] of [['formats',fmt],['faces',side],['dpis',dpi]])all('button',$(id)).forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===String(val)));
  $('faces').lastChild.hidden=fmt==='png';
  const x=53.98+2*bleed,y=85.60+2*bleed;
  $('specs').innerHTML='<bdi dir="ltr">'+x.toFixed(2)+' × '+y.toFixed(2)+' mm · '+Math.round(x*dpi/25.4)+' × '+Math.round(y*dpi/25.4)+' px · RGB</bdi><br>'+
    (fmt==='pdf'?(side==='both'?'صفحتان بالترتيب، الأمامي ثم الخلفي. ':'')+'اطبع بالحجم الفعلي 100%.':'كل صورة تحتوي على وجه واحد.')
 }
 for(const [id,set] of [['formats',v=>{fmt=v;if(v==='png'&&side==='both')side=face}],['faces',v=>side=v],['dpis',v=>dpi=Number(v)]]){
  all('button',$(id)).forEach(b=>b.onclick=()=>{set(b.dataset.value);sync()})
 }
 $('bleed').onchange=e=>{bleed=e.target.checked?3:0;sync()};sync();
 $('getfile').onclick=async e=>{
  let btn=e.currentTarget;btn.disabled=true;btn.textContent='جارٍ تجهيز الملف…';
  try{await downloadCard(structuredClone(state),fmt,side,bleed,dpi);if(btn.isConnected)modal.close();toast('تم تجهيز الملف للتحميل')}
  catch(err){console.error(err);btn.disabled=false;btn.textContent='تعذّر الحفظ، أعد المحاولة'}
 }
};
window.addEventListener('pagehide',persist);
document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()});
controls();addIndex(CITIES);refresh();terrain();
new ResizeObserver(terrain).observe($('desk'));
const loaded=Promise.all([loadPairs(state),document.fonts.load('700 36px Script','العراق'),document.fonts.load('700 36px Amiri','العراق'),document.fonts.load('500 20px Vazir','المدن')]);
loaded.then(update).catch(update);
requestAnimationFrame(()=>{themes();setTimeout(loadTowns,170)});

// Direct entry points for the project guide.
function openCardSection(){
  if (location.hash === '#guide' && !modal.open) $('how').click();
  if (location.hash === '#dedication') setFace('back');
}
window.addEventListener('hashchange',openCardSection);
openCardSection();
