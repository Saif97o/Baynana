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
// Remove a uniform matte once per upload, including older saved PNGs.
// If the edge is already transparent, keep the original alpha mask.
function songCutout(image){
 const w=image.naturalWidth,h=image.naturalHeight,cv=canvas(w,h),ctx=cv.getContext('2d');
 ctx.drawImage(image,0,0);
 const pixels=ctx.getImageData(0,0,w,h),d=pixels.data;
 // A tightly cropped QR has three dark finder corners. Sample entire edges.
 const rim=[];
 for(let j=0;j<32;j++){
  const x=Math.floor(w*j/32),y=Math.floor(h*j/32);
  for(const n of [x,w*(h-1)+x,w*y,w*y+w-1])rim.push(d.slice(n*4,n*4+4));
 }
 const bg=rim.find(a=>a[3]>245&&rim.filter(b=>b[3]>245&&Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2]))<24).length>rim.length*.85)
  ||(rim.some(a=>a[3]<20)?null:[255,255,255]);
 for(let i=0;i<d.length;i+=4){
  if(!d[i+3])continue;
  if(bg){
   const delta=Math.max(Math.abs(d[i]-bg[0]),Math.abs(d[i+1]-bg[1]),Math.abs(d[i+2]-bg[2]));
   if(delta<=20){d[i+3]=0;continue}
   if(delta<64)d[i+3]*=(delta-20)/44;
  }
  // Darken pale marks for light paper without changing saturated dark inks.
  if(d[i]*.299+d[i+1]*.587+d[i+2]*.114>148)d[i]=d[i+1]=d[i+2]=0;
 }
 ctx.putImageData(pixels,0,0);
 return cv
}
function cachedSongImage(data){
 if(!isSongImage(data))return null;
 if(songImages.has(data))return songImages.get(data);
 if(songImages.size>=4)songImages.delete(songImages.keys().next().value);
 const image=new Image(),item={image,loaded:false,ready:null};
 item.ready=new Promise((resolve,reject)=>{
  image.onload=()=>{
   if(!image.naturalWidth||!image.naturalHeight||Math.max(image.naturalWidth,image.naturalHeight)>1000){reject(Error('Invalid code image'));return}
   try{item.image=songCutout(image)}catch(err){reject(err);return}
   item.loaded=true;resolve(item.image);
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
// The four-module quiet zone stays clear so the card shows through.
// Align the module grid to integer canvas pixels for clean PNG/PDF output.
function paintSongQR(c,matrix,cx,cy,side,ink){
 const tr=c.getTransform(),n=matrix.length+8;
 const pitch=Math.max(1,Math.floor(side*Math.min(tr.a,tr.d)/n));
 const actual=n*pitch;
 const left=Math.round(cx*tr.a+tr.e-actual/2),top=Math.round(cy*tr.d+tr.f-actual/2);
 c.save();c.resetTransform();c.fillStyle=ink;
 for(let row=0;row<matrix.length;row++)for(let col=0;col<matrix.length;col++){
  if(matrix[row][col])c.fillRect(left+(col+4)*pitch,top+(row+4)*pitch,pitch,pitch)
 }
 c.restore()
}
function drawSongBadge(c,s,p,badge){
 const centerY=451,dark=parseInt(p.end.slice(1,3),16)<128;
 if(badge.matrix){
  paintSongQR(c,badge.matrix,W/2,centerY,146,dark?'#fff':'#000');
 }else{
  const img=badge.image,ratio=Math.min(248/img.width,130/img.height);
  const w=img.width*ratio,h=img.height*ratio;
  c.save();c.imageSmoothingEnabled=false;
  let source=img;
  if(dark){
   if(!img.lightInk){
    const mask=canvas(img.width,img.height),mc=mask.getContext('2d');
    mc.drawImage(img,0,0);mc.globalCompositeOperation='source-in';
    mc.fillStyle='#fff';mc.fillRect(0,0,img.width,img.height);img.lightInk=mask;
   }
   source=img.lightInk
  }
  c.drawImage(source,(W-w)/2,centerY-h/2,w,h);c.restore()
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
    c.imageSmoothingQuality='high';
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
  message=valid?'الرمز بخلفية شفافة. جرّب مسحه قبل الطباعة، خصوصاً مع الألوان الداكنة.':'أدخل رابط مشاركة صالحاً وقصيراً (لا يتجاوز 240 حرفاً).'
 }else if(mode==='image'&&state.songImage){
  valid=Boolean(cachedSongImage(state.songImage)?.loaded);
  message=valid?'لأفضل نتيجة استخدم باركود بخلفية موحّدة أو شفافة. جرّب مسحه قبل الطباعة.':'جارٍ تجهيز صورة الباركود…'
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
