'use strict';
// A QR is generated locally from the shared link. No network request is made.
const songUrlLimit=240,songImageLimit=700000,songMatrices=new Map(),songImages=new Map();
function normalizeSongUrl(raw){
 let value=String(raw||'').trim();
 if(!value)return '';
 if(!/^https?:\/\//i.test(value)){
  if(/^[\w-]+(?:\.[\w-]+)+(?:[\/:?#]|$)/i.test(value))value='https://'+value;
  else return ''
 }
 try{
  const u=new URL(value);
  if(!['https:','http:'].includes(u.protocol)||!u.hostname||u.username||u.password||!u.hostname.includes('.'))return '';
  if(u.href.length>songUrlLimit||/[^\x20-\x7e]/.test(u.href))return '';
  return u.href
 }catch{return ''}
}
function songMatrix(raw){
 const url=normalizeSongUrl(raw);
 if(!url)return null;
 if(songMatrices.has(url))return songMatrices.get(url);
 try{
  const q=new BaynanaQRCode(0,0); // automatic version, medium error correction
  q.addData(url);q.make();
  const matrix=q.modules;
  if(songMatrices.size>=16)songMatrices.delete(songMatrices.keys().next().value);
  songMatrices.set(url,matrix);return matrix
 }catch{return null}
}
const isSongImage=value=>typeof value==='string'&&value.length<=songImageLimit&&/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
function cachedSongImage(data){
 if(!isSongImage(data))return null;
 if(songImages.has(data))return songImages.get(data);
 if(songImages.size>=4)songImages.delete(songImages.keys().next().value);
 const image=new Image(),item={image,loaded:false,ready:null};
 item.ready=new Promise((resolve,reject)=>{
  image.onload=()=>{
   if(!image.naturalWidth||!image.naturalHeight||Math.max(image.naturalWidth,image.naturalHeight)>1000){reject(Error('Invalid code image'));return}
   item.loaded=true;resolve(image);
   if(typeof update==='function'&&state.songMode==='image'&&state.songImage===data){updateSong();update()}
  };
  image.onerror=()=>reject(Error('Image unavailable'));image.src=data
 });
 item.ready.catch(()=>{});
 songImages.set(data,item);return item
}
async function prepareSong(s,includeHidden=false){
 if((s.songMode==='image'||includeHidden)&&s.songImage){
  const item=cachedSongImage(s.songImage);if(!item)throw Error('Invalid code image');await item.ready
 }
}
function songBadge(s){
 if(s.songMode==='link'){
  const matrix=songMatrix(s.songUrl);if(matrix)return {matrix}
 }else if(s.songMode==='image'){
  const item=cachedSongImage(s.songImage);if(item?.loaded)return {image:item.image}
 }
 return null
}
// The four-module white quiet zone is part of the QR itself.
// Align the module grid to integer canvas pixels for clean PNG/PDF output.
function paintSongQR(c,matrix,cx,cy,side){
 const tr=c.getTransform(),n=matrix.length+8;
 const pitch=Math.max(1,Math.floor(side*Math.min(tr.a,tr.d)/n));
 const actual=n*pitch;
 const left=Math.round(cx*tr.a+tr.e-actual/2),top=Math.round(cy*tr.d+tr.f-actual/2);
 c.save();c.resetTransform();c.fillStyle='#fff';c.fillRect(left,top,actual,actual);c.fillStyle='#000';
 for(let row=0;row<matrix.length;row++)for(let col=0;col<matrix.length;col++){
  if(matrix[row][col])c.fillRect(left+(col+4)*pitch,top+(row+4)*pitch,pitch,pitch)
 }
 c.restore()
}
function drawSongBadge(c,s,p,badge){
 const centerY=451;
 if(badge.matrix){
  paintSongQR(c,badge.matrix,W/2,centerY,146);
 }else{
  const img=badge.image,ratio=Math.min(248/img.naturalWidth,130/img.naturalHeight);
  const w=img.naturalWidth*ratio,h=img.naturalHeight*ratio;
  c.fillStyle='#fff';c.fillRect((W-w)/2-7,centerY-h/2-7,w+14,h+14);
  c.save();c.imageSmoothingEnabled=false;c.drawImage(img,(W-w)/2,centerY-h/2,w,h);c.restore()
 }
 type(c,s.lang==='ar'?(badge.matrix?'امسح الرمز لسماع أغنيتنا':'أغنيتنا'):(badge.matrix?'Scan to play our song':'Our song'),W/2,539,12,p.ink,{weight:650,max:280})
}
function bindSong(){
 $('songEnabled').onchange=e=>{
  state.songMode=e.target.checked?(state.songImage&&!state.songUrl?'image':'link'):'none';updateSong();update()
 };
 all('[data-song-mode]').forEach(b=>b.onclick=()=>{state.songMode=b.dataset.songMode;updateSong();update()});
 $('songLinkInput').oninput=e=>{state.songUrl=e.target.value.slice(0,512);updateSongStatus();update()};
 $('pickSongImage').onclick=()=>$('songFile').click();
 $('removeSongImage').onclick=()=>{state.songImage='';updateSong();update();persist()};
 $('songFile').onchange=async e=>{
  const input=e.currentTarget,file=input.files?.[0];input.value='';
  if(!file)return;
  if(file.size>20_000_000){toast('اختر صورة بحجم أقل من 20 ميغابايت');return}
  const current=state,url=URL.createObjectURL(file);
  try{
   const img=new Image();img.src=url;await img.decode();
   if(!img.naturalWidth||!img.naturalHeight||state!==current)return;
   let data='';
   for(const max of [1000,800,600,450]){
    const f=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),cv=canvas(Math.max(1,Math.round(img.naturalWidth*f)),Math.max(1,Math.round(img.naturalHeight*f))),c=cv.getContext('2d');
    c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.imageSmoothingQuality='high';
    c.drawImage(img,0,0,cv.width,cv.height);data=cv.toDataURL('image/png');
    if(isSongImage(data))break
   }
   if(!isSongImage(data))throw Error();
   await cachedSongImage(data).ready;
   if(state!==current)return;
   state.songImage=data;state.songMode='image';updateSong();update();persist();toast('تمت إضافة الباركود')
  }catch{toast('تعذّر فتح الصورة. جرّب صورة PNG أو JPG واضحة.')}
  finally{URL.revokeObjectURL(url)}
 }
}
function updateSongStatus(){
 const status=$('songStatus'),mode=state.songMode;
 let message='',valid=false;
 if(mode==='link'&&state.songUrl.trim()){
  valid=Boolean(songMatrix(state.songUrl));
  message=valid?'الرمز جاهز ويظهر في البطاقة.':'أدخل رابط مشاركة صالحاً وقصيراً (لا يتجاوز 240 حرفاً).'
 }else if(mode==='image'&&state.songImage){
  valid=Boolean(cachedSongImage(state.songImage)?.loaded);
  message=valid?'تمت إضافة الصورة. جرّب مسحها قبل الطباعة.':'جارٍ تجهيز صورة الباركود…'
 }
 status.hidden=!message;status.textContent=message;status.classList.toggle('valid',valid);
 $('songLinkInput').setAttribute('aria-invalid',mode==='link'&&Boolean(state.songUrl.trim())&&!valid?'true':'false')
}
function updateSong(){
 const mode=state.songMode,enabled=mode!=='none';
 $('songEnabled').checked=enabled;$('songSettings').hidden=!enabled;
 $('songLinkFields').hidden=mode!=='link';$('songImageFields').hidden=mode!=='image';
 all('[data-song-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.songMode===mode));
 if($('songLinkInput').value!==state.songUrl)$('songLinkInput').value=state.songUrl;
 const data=state.songImage,preview=$('songImagePreview');
 $('songImageAction').textContent=data?'استبدال الصورة':'اختيار صورة';
 $('removeSongImage').hidden=!data;
 if(preview.dataset.image!==(data||'')){
  preview.dataset.image=data||'';preview.innerHTML=ic('qr-code');
  if(data){const img=new Image();img.alt='';img.src=data;preview.replaceChildren(img)}
 }
 if(data)cachedSongImage(data);
 updateSongStatus()
}
