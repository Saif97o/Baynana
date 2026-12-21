'use strict';
// Only the compressed square portraits are stored, never the original files.
const photoLimit=620000,photoCache=new Map();
const isPhotoData=value=>typeof value==='string'&&value.length<=photoLimit&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
function cachePhoto(data){
 if(!isPhotoData(data))return null;
 if(photoCache.has(data))return photoCache.get(data);
 if(photoCache.size>=8)photoCache.delete(photoCache.keys().next().value);
 const image=new Image(),entry={image,loaded:false,ready:null};
 entry.ready=new Promise((resolve,reject)=>{
  image.onload=()=>{
   if(image.naturalWidth!==image.naturalHeight||image.naturalWidth>720||image.naturalWidth<1){reject(Error('Invalid portrait'));return}
   entry.loaded=true;resolve(image);
   if(typeof update==='function'&&state.markerMode==='photo'&&state.photos.includes(data))update()
  };
  image.onerror=()=>reject(Error('Image unavailable'));
  image.src=data
 });
 // When restoring an invalid saved photo, fall back to the selected love pin.
 entry.ready.catch(()=>{});
 photoCache.set(data,entry);return entry
}
function photoImage(data){
 const item=cachePhoto(data);
 return item?.loaded?item.image:null
}
async function preparePhotos(s,includeHidden=false){
 if(s.markerMode!=='photo'&&!includeHidden)return;
 await Promise.all(s.photos.filter(Boolean).map(data=>{
  const entry=cachePhoto(data);
  if(!entry)throw Error('Invalid portrait');
  return entry.ready
 }))
}
function photoPin(c,x,y,color,sf,image){
 c.save();c.translate(x,y);c.scale(sf,sf);
 // A locator stem ends at the actual map coordinate; the portrait floats above it.
 const stem=new Path2D('M0 -2L-8 -14H8Z');
 c.fillStyle=color;c.fill(stem);stroke(c,stem,'#fffefa',1.1);
 c.save();c.shadowColor='#35232055';c.shadowBlur=3*c.getTransform().a;c.shadowOffsetY=1.8*c.getTransform().a;
 disk(c,0,-30,24,'#fffefa');c.restore();
 disk(c,0,-30,23,color);
 disk(c,0,-30,21,'#fffefa');
 c.save();c.beginPath();c.arc(0,-30,19.8,0,2*pi);c.clip();
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(image,-19.8,-49.8,39.6,39.6);c.restore();
 disk(c,0,0,3.5,'#fffefa',color,1.4);c.restore()
}
function bindPhotos(){
 $('photoPair').innerHTML=[0,1].map(i=>'<div class="photo-unit">'+
  '<button type="button" class="portrait-pick" id="pickPhoto'+i+'"><span class="portrait-thumb" id="thumb'+i+'">'+ic('user-round')+'</span><span class="portrait-text"><b id="photoCity'+i+'"></b><small id="photoAction'+i+'">إضافة صورة</small></span>'+ic('plus')+'</button>'+
  '<button type="button" class="remove-photo" id="removePhoto'+i+'" title="حذف الصورة" aria-label="حذف الصورة" hidden>'+ic('x')+'</button>'+
  '<input id="photoFile'+i+'" type="file" accept="image/*" hidden></div>').join('');
 all('[data-marker-mode]').forEach(button=>button.onclick=()=>{
  state.markerMode=button.dataset.markerMode;clampView(state);refresh()
 });
 for(let i=0;i<2;i++){
  $('pickPhoto'+i).onclick=()=>$('photoFile'+i).click();
  $('removePhoto'+i).onclick=()=>{state.photos[i]='';refresh();toast('تم حذف الصورة')};
  $('photoFile'+i).onchange=async e=>{
   const input=e.currentTarget,file=input.files?.[0];input.value='';
   if(!file)return;
   const current=state,city=state.cities[i];
   if(file.size>35_000_000){toast('اختر صورة بحجم أقل من 35 ميغابايت');return}
   const url=URL.createObjectURL(file);
   try{
    const image=new Image();image.src=url;await image.decode();
    if(!image.naturalWidth||!image.naturalHeight)throw Error();
    if(state!==current||state.cities[i]!==city)return;
    if(modal.open)modal.close();
    openPhotoCrop(i,image)
   }catch{toast('تعذّر فتح الصورة. جرّب JPG أو PNG.')}
   finally{URL.revokeObjectURL(url)}
  }
 }
}
function updatePhotos(){
 const photo=state.markerMode==='photo';
 $('photoMarkers').hidden=!photo;$('pinShapes').hidden=photo;
 all('[data-marker-mode]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.markerMode===state.markerMode));
 for(let i=0;i<2;i++){
  const city=cityName(state.cities[i],state.lang),data=state.photos[i],thumb=$('thumb'+i);
  $('photoCity'+i).textContent=city;
  $('photoAction'+i).textContent=data?'استبدال الصورة':'إضافة صورة';
  $('pickPhoto'+i).setAttribute('aria-label',(data?'استبدال صورة ':'إضافة صورة ')+city);
  $('removePhoto'+i).setAttribute('aria-label','حذف صورة '+city);
  $('removePhoto'+i).hidden=!data;
  if(thumb.dataset.photo!==(data||'')){
   thumb.dataset.photo=data||'';
   thumb.innerHTML=ic('user-round');
   if(data){const img=new Image();img.alt='';img.src=data;thumb.replaceChildren(img)}
  }
  if(data)cachePhoto(data)
 }
}
function openPhotoCrop(index,image){
 const city=cityName(state.cities[index],state.lang);
 dialog('ضبط صورة '+city,
 '<div class="crop-wrap"><canvas id="cropView" width="320" height="320" aria-label="معاينة اقتصاص الصورة"></canvas></div>'+
 '<p class="micro">حرّك الصورة داخل الدائرة أو اضبط المؤشرات لتوسيط الوجه.</p>'+
 '<div class="crop-controls"><label for="cropZoom">التكبير</label><input type="range" id="cropZoom" min="1" max="3" step=".01" value="1" dir="ltr">'+
 '<label for="cropX">الموضع الأفقي</label><input type="range" id="cropX" min="0" max="100" step="1" value="50" dir="ltr">'+
 '<label for="cropY">الموضع العمودي</label><input type="range" id="cropY" min="0" max="100" step="1" value="50" dir="ltr"></div>'+
 '<button class="primary" id="savePortrait">اعتماد الصورة</button>','crop-modal');
 const cv=$('cropView'),ctx=cv.getContext('2d'),z=$('cropZoom'),x=$('cropX'),y=$('cropY');
 const source=()=>{const side=Math.min(image.naturalWidth,image.naturalHeight)/Number(z.value);return [(image.naturalWidth-side)*Number(x.value)/100,(image.naturalHeight-side)*Number(y.value)/100,side,side]};
 function render(){
  const [sx,sy,sw,sh]=source();
  ctx.fillStyle='#fff';ctx.fillRect(0,0,320,320);ctx.imageSmoothingQuality='high';
  ctx.drawImage(image,sx,sy,sw,sh,0,0,320,320);
  ctx.fillStyle='#2e172877';ctx.beginPath();ctx.rect(0,0,320,320);ctx.arc(160,160,159,0,2*Math.PI,true);ctx.fill('evenodd');
  ctx.beginPath();ctx.arc(160,160,159,0,2*Math.PI);ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();
  x.disabled=image.naturalWidth-sw<.01;y.disabled=image.naturalHeight-sh<.01
 }
 [z,x,y].forEach(el=>el.oninput=render);
 let drag=null;
 cv.onpointerdown=e=>{if(e.button!==0)return;cv.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY,Number(x.value),Number(y.value)]};
 cv.onpointermove=e=>{
  if(!drag||e.pointerId!==drag[0])return;
  const side=source()[2],r=cv.getBoundingClientRect(),dx=image.naturalWidth-side,dy=image.naturalHeight-side;
  if(dx>0)x.value=clamp(drag[3]-(e.clientX-drag[1])*side/r.width/dx*100,0,100);
  if(dy>0)y.value=clamp(drag[4]-(e.clientY-drag[2])*side/r.height/dy*100,0,100);
  render()
 };
 cv.onlostpointercapture=()=>{drag=null};
 $('savePortrait').onclick=async e=>{
  const button=e.currentTarget;button.disabled=true;
  try{
   const [sx,sy,sw,sh]=source(),sq=canvas(640,640),c=sq.getContext('2d');
   c.fillStyle='#fff';c.fillRect(0,0,640,640);c.imageSmoothingQuality='high';
   c.drawImage(image,sx,sy,sw,sh,0,0,640,640);
   let data=sq.toDataURL('image/jpeg',.94);
   if(data.length>photoLimit)data=sq.toDataURL('image/jpeg',.84);
   if(data.length>photoLimit)data=sq.toDataURL('image/jpeg',.70);
   if(!isPhotoData(data))throw Error();
   await cachePhoto(data).ready;
   if(!button.isConnected||!modal.open)return;
   state.photos[index]=data;state.markerMode='photo';clampView(state);modal.close();refresh();persist()
  }catch{button.disabled=false;toast('تعذّر حفظ الصورة، جرّب صورة أخرى')}
 };
 render()
}
