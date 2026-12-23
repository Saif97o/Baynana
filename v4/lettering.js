'use strict';
const arabicFaces={Vazir:'وزير',Nastaliq:'نستعليق ثقيل',Script:'رقعة',Amiri:'أميري',cairo:'القاهرة',tajawal:'تجوّل','el-messiri':'المسيري',marhey:'مرحي',lateef:'لطيف',almarai:'المراعي',lemonada:'ليمونادة',alexandria:'الإسكندرية','reem-kufi':'ريم كوفي',mirza:'ميرزا'};
const englishFaces={Vazir:'Vazirmatn','playfair-display':'Playfair Display',montserrat:'Montserrat','dancing-script':'Dancing Script',parisienne:'Parisienne','great-vibes':'Great Vibes','cormorant-garamond':'Cormorant Garamond',lora:'Lora',pacifico:'Pacifico',quicksand:'Quicksand','bebas-neue':'Bebas Neue'};
const textParts={label0:'اسم المدينة الأولى',label1:'اسم المدينة الثانية',title:'العنوان أسفل الخريطة',subtitle:'السطر الثاني',names:'الأسماء',note:'عبارة الإهداء',dateText:'تاريخ المناسبة'};
const freshFonts=()=>Object.fromEntries(Object.keys(textParts).map(id=>[id,['title','names'].includes(id)?['Script','playfair-display']:['Vazir','Vazir']]));
const freshOptions=()=>({faces:freshFonts(),label0:'',label1:'',pinStyle:0,markerMode:'love',photos:['',''],songMode:'none',songUrl:'',songImage:''});
function cardName(s,i){return s['label'+i].trim()||cityName(s.cities[i],s.lang)}
function family(pair){
 const [ar,en]=pair;
 // Vazir provides both scripts, so defer it until the other chosen face.
 return [...new Set([ar==='Vazir'?en:ar,ar==='Vazir'?ar:en,'Vazir'])].map(f=>'"'+f+'"').join(',')+', sans-serif'
}
function textFont(s,id){return family(s.faces[id])}
const weightFor=f=>['parisienne','great-vibes','pacifico','bebas-neue'].includes(f)?400:700;
const loadTypeface=(f,ar)=>document.fonts.load(weightFor(f)+' 30px "'+f+'"',ar?'حنين':'Love');
function loadPairs(s){
 const unique=new Map;
 Object.values(s.faces).forEach(([ar,en])=>{unique.set('ar'+ar,[ar,true]);unique.set('en'+en,[en,false])});
 return Promise.all([...unique.values()].map(t=>loadTypeface(...t)))
}
const bidi=bidi_js();
const emojiPlatform=/iPhone|iPad|iPod|Mac/i.test(navigator.platform+' '+navigator.userAgent)&&!navigator.userAgent.includes('Android');
const byCode=new Map,byShort=new Map,loads=new Map,pics=new Map;
const removeVS=t=>t.replace(/\ufe0f/g,'');
window.PICTURES=window.PICTURES||{};
SYMBOLS.forEach((r,i)=>{byCode.set(r[0],i);byShort.set(removeVS(r[0]),i)});
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
const graphemes=t=>segmenter?Array.from(segmenter.segment(t),o=>o.segment):Array.from(t);
const glyphIndex=g=>byCode.get(g)??byShort.get(removeVS(g));
function getSheet(index){
 const group=Math.floor(index/256);
 if(PICTURES[SYMBOLS[index][0]])return Promise.resolve();
 if(!loads.has(group)){
  const loader=new Promise((ok,no)=>{
   const e=document.createElement('script');e.src='../shared/pict/'+group+'.js';
   e.onload=()=>{e.remove();ok()};e.onerror=()=>{loads.delete(group);e.remove();no(new Error('emoji assets unavailable'))};
   document.head.append(e)
  });
  loads.set(group,loader)
 }
 return loads.get(group)
}
function appleGlyph(g){
 if(!emojiPlatform)return null;
 const cv=canvas(160,160),c=cv.getContext('2d',{willReadFrequently:true});
 c.font='128px "Apple Color Emoji"';c.textAlign='center';c.textBaseline='middle';
 if(c.measureText(g).width>156)return null;
 c.fillText(g,80,80);const a=c.getImageData(0,0,160,160).data;
 for(let i=0;i<a.length;i+=24)if(a[i+3]>128&&a[i]+a[i+1]+a[i+2]>40)return cv;
 return null
}
function picture(i,paint=false){
 if(pics.has(i)){
  const cached=pics.get(i);if(paint)cached.paint=true;
  return cached
 }
 if(pics.size>=350){
  for(const [j,p] of pics)if(p.image&&!p.paint){pics.delete(j);if(pics.size<300)break}
 }
 const g=SYMBOLS[i][0],p={image:appleGlyph(g),ready:null,paint};pics.set(i,p);
 if(p.image){p.ready=Promise.resolve();return p}
 p.ready=getSheet(i).then(async()=>{
  let image=new Image();image.src='data:image/webp;base64,'+PICTURES[g];await image.decode();p.image=image;
  if(p.paint&&typeof update==='function')update()
 });
 p.ready.catch(()=>pics.delete(i));return p
}
async function prepareText(s){
 const text=Object.keys(textParts).map(k=>s[k]).concat(s.cities.map(r=>r[0]+' '+r[1])).join(' ');
 const ids=new Set(graphemes(text).map(glyphIndex));ids.delete(undefined);
 await Promise.all([loadPairs(s),...[...ids].map(i=>picture(i).ready)]);await document.fonts.ready
}
function firstDirection(str){return /[\u0590-\u08ff]/.test(str.match(/\p{L}/u)?.[0]||'')?'rtl':'ltr'}
// Treat every emoji sequence as one bidi object. Keep Arabic letters together for shaping.
function visualRuns(str){
 const parts=graphemes(str),at=new Map;let mixed='';
 for(const g of parts){
  let i=glyphIndex(g);
  if(i===undefined){mixed+=g;continue}
  at.set(mixed.length,i);mixed+='\ufffc'
 }
 if(!at.size)return [{text:str,dir:firstDirection(str)}];
 const lv=bidi.getEmbeddingLevels(mixed,firstDirection(str)),order=bidi.getReorderedIndices(mixed,lv);
 const runs=[];
 for(const n of order){
  if(at.has(n)){runs.push({sym:at.get(n)});continue}
  const dir=lv.levels[n]%2?'rtl':'ltr',last=runs.at(-1);
  if(last&&last.dir===dir&&last.end+(dir==='rtl'?-1:1)===n){
   last.text=dir==='rtl'?mixed[n]+last.text:last.text+mixed[n];last.end=n
  }else runs.push({text:mixed[n],end:n,dir})
 }
 return runs
}
function layoutText(c,str,size,opts={}){
 c.save();c.font=(opts.weight||700)+' '+size+'px '+(opts.face||font);
 let w=0;
 const runs=visualRuns(str);
 for(const part of runs){
  if(part.sym!==undefined)part.w=size*1.16;
  else{c.direction=part.dir;part.w=c.measureText(part.text).width}
  w+=part.w
 }
 c.restore();return {runs,w}
}
function lettering(c,str,x,y,size,col,opts={}){
 if(!str)return;
 const {runs,w}=layoutText(c,str,size,opts);let scale=Math.min(1,(opts.max||W-30)/Math.max(.001,w));
 c.save();c.translate(x,y);c.scale(scale,scale);c.textAlign='left';c.textBaseline='middle';
 c.font=(opts.weight||700)+' '+size+'px '+(opts.face||font);c.lineWidth=opts.border||3.5;c.lineJoin='round';
 // Nastaliq has a tall, sloping baseline. Center the ink, including dots.
 let offset=0;
 if(opts.face?.includes('"Nastaliq"')&&/[\u0600-\u06ff]/.test(str)){
  let above=0,below=0;
  for(const part of runs){
   if(!part.text?.trim())continue;
   c.direction=part.dir;
   const m=c.measureText(part.text);
   above=Math.max(above,m.actualBoundingBoxAscent||0);
   below=Math.max(below,m.actualBoundingBoxDescent||0)
  }
  offset=(above-below)/2;
  const limit=size*(opts.halo?1.33:1.48);
  if(above+below>limit){
   const fit=limit/(above+below);c.scale(fit,fit)
  }
 }
 let start=-w/2;
 for(const part of runs){
  if(part.sym!==undefined){
   const im=picture(part.sym,true).image;
   if(im){
    const dim=size*(im.tagName==='CANVAS'?1.31:1.08);
    c.drawImage(im,start+(part.w-dim)/2,-dim/2,dim,dim)
   }else{
    c.save();c.font=size+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    c.fillText(SYMBOLS[part.sym][0],start,0);c.restore()
   }
  }else{
   c.direction=part.dir;
   if(opts.halo){c.strokeStyle=opts.halo;c.strokeText(part.text,start,offset)}
   c.fillStyle=col;c.fillText(part.text,start,offset)
  }
  start+=part.w
 }
 c.restore()
}
function noteLayout(c,s,center=331,available=140){
 const face=textFont(s,'note');
 let lines=[],size=18,spacing=31;
 for(size=18;size>=9;size--){
  lines=[];spacing=size*(face.includes('"Nastaliq"')?1.95:1.63);
  const width=t=>layoutText(c,t,size,{face}).w;
  for(let block of s.note.trim().split('\n')){
   let line='';
   for(const word of block.trim().split(/\s+/)){
    let next=line?line+' '+word:word;
    if(width(next)<=276){line=next;continue}
    if(line)lines.push(line);line='';
    for(const g of graphemes(word)){
     if(line&&width(line+g)>276){lines.push(line);line=''}
     line+=g
    }
   }
   lines.push(line)
  }
  if(lines.length*spacing<=available+2)break
 }
 spacing=Math.min(spacing,available/Math.max(1,lines.length));
 size=Math.min(Math.max(9,size),spacing*(face.includes('"Nastaliq"') ? .59 : .76));
 lines.forEach((t,i)=>lettering(c,t,W/2,center+(i-(lines.length-1)/2)*spacing,size,palettes[s.theme].ink,{face,max:278}))
}
const pinNames=['دبوس القلب','قلب نابض','قلبان','رسالة حب','خاتمان','بالون الحب'];
function lovePin(c,x,y,col,scale=1,shape=0){
 if(!shape){pin(c,x,y,col,scale);return}
 c.save();c.translate(x,y);c.scale(scale,scale);
 const white='#fffefa',path=d=>new Path2D(d),trace=(d,color=white,w=1.65)=>stroke(c,path(d),color,w);
 const fill=(d,color=col,outline=white,w=1.3)=>{
  const q=path(d);c.save();c.shadowColor='#251f2729';c.shadowOffsetY=1.2*c.getTransform().a;c.shadowBlur=1.8*c.getTransform().a;
  c.fillStyle=color;c.fill(q);c.restore();if(outline)stroke(c,q,outline,w)
 };
 const love=(dx,dy,z,rotation)=>{
  c.save();c.translate(dx,dy);c.rotate(rotation);c.scale(z,z);c.fillStyle=col;c.fill(heartPath);stroke(c,heartPath,white,1.5/z);c.restore()
 };
 if(shape===5){
  trace('M0 0C-8 -8 7 -11 0 -17',white,2.7);trace('M0 0C-8 -8 7 -11 0 -17',col,1.25);
  fill('M0 -20 L-3 -15H3Z',col,null);love(0,-31,1.61,0);trace('M-10 -36Q-10 -41 -5 -41',white,2.5)
 }else{
  trace('M0 0V-18',white,3.5);trace('M0 0V-18',col,1.7);
  if(shape===1){
   love(0,-26,1.88,0);
   trace('M-14 -29H-8L-4 -35L1 -21L5 -30L8 -27H14',white,1.9)
  }else if(shape===2){love(-6,-31,1.41,-.22);love(8,-21,1.29,.24)}
  else if(shape===3){
   fill('M-15 -38H15Q19 -38 19 -34V-14Q19 -10 15 -10H-15Q-19 -10 -19 -14V-34Q-19 -38 -15 -38Z');
   trace('M-18 -36L0 -22L18 -36M-18 -12L-6 -26M18 -12L6 -26',white,1.42);heart(c,0,-24,.73,white)
  }else{
   for(let dx of [-7,7])disk(c,dx,-20,11.2,null,white,6);
   for(let dx of [-7,7])disk(c,dx,-20,11.2,null,col,3.7);
   love(0,-37,.87,0)
  }
 }
 disk(c,0,0,3.45,white,col,1.6);c.restore()
}
