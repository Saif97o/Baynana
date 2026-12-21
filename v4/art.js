'use strict';
const W=360,H=W*85.6/53.98,pi=Math.PI,rad=pi/180;
const palettes=[
 {label:'طبيعي',land:'#fbf2d9',green:'#a7cd93',wash:'#e0cc9a',sea:'#b9dfe6',river:'#69b7cb',line:'#96856b',ink:'#342d28',road:'#eabe73',halo:'#fff8e6',end:'#fff7e6',light:'#fffcf4'},
 {label:'وردي',land:'#fbe8e6',green:'#e2a9b4',wash:'#f5cfbe',sea:'#f7faf6',river:'#d38e98',line:'#aa756f',ink:'#612b3a',road:'#dba39c',halo:'#fff3f0',end:'#fff1ef',light:'#fffaf9'},
 {label:'كلاسيكي',land:'#f4eee2',green:'#cdb88c',wash:'#cdb898',sea:'#dfceb5',river:'#a7906c',line:'#886748',ink:'#4c3521',road:'#b8a076',halo:'#faf2df',end:'#faf4e7',light:'#fdf9f0'},
 {label:'ليلي',land:'#232f42',green:'#475d66',wash:'#37485a',sea:'#162033',river:'#80b9ce',line:'#8199b7',ink:'#faebce',road:'#927d62',halo:'#263042',end:'#1a2536',light:'#243249'}
,
 {label:'فيروز',land:'#e7f4e9',green:'#93cbb0',wash:'#c2e2dd',sea:'#72bbca',river:'#329cae',line:'#56988c',ink:'#143d42',road:'#e1b27a',halo:'#f5fbef',end:'#edf9f3',light:'#f5fff8'},
 {label:'لافندر',land:'#f5effb',green:'#c0afe0',wash:'#ccb0c4',sea:'#d6e1f5',river:'#8580c1',line:'#9780af',ink:'#492e57',road:'#cda9b4',halo:'#f9f4ff',end:'#f9f3ff',light:'#fffaff'},
 {label:'غروب',land:'#fff1d7',green:'#eca28b',wash:'#f2b37e',sea:'#f3c6bd',river:'#b05e55',line:'#b9644f',ink:'#672e31',road:'#d58b5e',halo:'#fff4e7',end:'#fff0d9',light:'#fff8ef'},
 {label:'ذهبي',foil:true,land:'#23201f',green:'#58452d',wash:'#423425',sea:'#151412',river:'#d09d59',line:'#c7a061',ink:'#ffdf98',road:'#ca984c',halo:'#271f13',end:'#171717',light:'#221f1a'},
 {label:'أطلس',grid:true,land:'#deebf9',green:'#afc9ec',wash:'#a6c2de',sea:'#98bed8',river:'#3773a1',line:'#6e8ba9',ink:'#153959',road:'#7792b8',halo:'#eaf7ff',end:'#e9f5ff',light:'#fbfdff'},
 {label:'حبر',land:'#f9f8f5',green:'#e6e4e2',wash:'#e8e5e1',sea:'#d8d8d6',river:'#646463',line:'#565653',ink:'#242425',road:'#a2a2a1',halo:'#fffefa',end:'#fcfcfa',light:'#fffefa',fine:true},
 {label:'زمرد',land:'#133931',green:'#316356',wash:'#225345',sea:'#0c2625',river:'#88baad',line:'#a7bd98',ink:'#fff3d5',road:'#a99970',halo:'#0c392e',end:'#0d302a',light:'#183e33'},
 {label:'كرزي',fine:true,land:'#582733',green:'#864258',wash:'#67282e',sea:'#3a1726',river:'#dfa4aa',line:'#d19a83',ink:'#ffead6',road:'#bd8378',halo:'#5c2536',end:'#481f2d',light:'#672738'}
];
const font='Vazir, sans-serif', scriptFont='Script, Georgia, Vazir, serif';
const dn=new Intl.DisplayNames(['ar'],{type:'region'}),en=new Intl.DisplayNames(['en'],{type:'region'});
function country(cc,english=false){return cc?(english?en:dn).of(cc):''}
function cityName(c,lang='ar'){return lang==='ar'&&c[0]?c[0]:c[1]||c[0]}
function km(a,b){
 const h=Math.sin((a[3]-b[3])*rad/2)**2+Math.cos(a[3]*rad)*Math.cos(b[3]*rad)*Math.sin((a[4]-b[4])*rad/2)**2;
 return 12742.018*Math.asin(Math.sqrt(Math.min(h,1)));
}
function distanceText(a,b){const d=km(a,b);return d<1?Math.round(d*1000)+' م':Math.round(d).toLocaleString('en-US')+' كم'}
const clamp=(v,l,u)=>Math.max(l,Math.min(u,v));
function wrap(t){return t-Math.round(t/360)*360}
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function stroke(c,path,color,width,dashes=[]){
 c.save();c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.setLineDash(dashes);c.stroke(path);c.restore()
}
function disk(c,x,y,r,fill,outline,w=.8){
 c.beginPath();c.arc(x,y,r,0,2*pi);if(fill){c.fillStyle=fill;c.fill()}
 if(outline){c.lineWidth=w;c.strokeStyle=outline;c.stroke()}
}
function type(c,str,x,y,size,color,options={}){
 if(!str)return;
 c.save();c.direction=/[ء-ي]/.test(str)?'rtl':'ltr';c.font=(options.weight||600)+' '+size+'px '+(options.face||font);
 c.textAlign=options.align||'center';c.textBaseline='middle';
 const max=options.max||W-30,meas=c.measureText(str).width;
 if(meas>max)c.font=(options.weight||600)+' '+size*max/meas+'px '+(options.face||font);
 if(options.halo){c.lineWidth=options.border||3.4;c.lineJoin='round';c.strokeStyle=options.halo;c.strokeText(str,x,y)}
 c.fillStyle=color;c.fillText(str,x,y);c.restore()
}
const heartPath=new Path2D('M0 8 C-2 6 -10 1 -10 -4 C-10 -9 -3 -12 0 -6 C3 -12 10 -9 10 -4 C10 1 2 6 0 8Z');
function heart(c,x,y,s,col){
 c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=col;c.fill(heartPath);c.restore()
}
function pin(c,x,y,col,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale);
 disk(c,0,0,3.6,'#fff',col,1.4);
 const p=new Path2D('M0 -2 C-3 -6 -17 -19 -17 -29 A17 17 0 1 1 17 -29 C17 -19 3 -6 0 -2Z');
 c.save();c.shadowColor='#35232044';c.shadowBlur=3*c.getTransform().a;c.shadowOffsetY=1.9*c.getTransform().a;
 c.fillStyle=col;c.fill(p);c.restore();
 stroke(c,p,'#fffdf5',1.25);heart(c,0,-29,.99,'white');c.restore()
}
function compass(c,x,y,col){
 c.save();c.translate(x,y);c.globalAlpha=.83;
 type(c,'N',0,-25,9.2,col,{face:'Georgia,serif',weight:700});
 disk(c,0,0,11.6,null,col,.6);disk(c,0,0,13.6,null,col,.4);
 for(let a=0;a<8;a++){
  let r=a%2?10:19,w=a%2?1.4:3.4;
  const t=new Path2D('M0 0 L'+w+' 0 L0 -'+r+'Z');c.fillStyle=col;c.fill(t);
  stroke(c,new Path2D('M0 0 L-'+w+' 0 L0 -'+r+'Z'),col,.6);c.rotate(pi/4)
 }
 disk(c,0,0,1.9,'#fcf4e3',col,.6);c.restore()
}
function project(s){
 const [a,b]=s.cities, dx=wrap(b[4]-a[4]),dy=b[3]-a[3];
 const mx=a[4]+dx/2, my=(a[3]+b[3])/2,cos=Math.max(.14,Math.cos(my*rad));
 const scale=Math.min(W*.68/Math.max(Math.abs(dx*cos),.00004),H*.50/Math.max(.00004,Math.abs(dy)))*s.zoom;
 const kx=scale*cos,ky=scale;
 const sx=W/2+s.pan[0],sy=H*(s.footer?.48:.525)+s.pan[1];
 const point=(lng,lat)=>[sx+wrap(lng-mx)*kx,sy+(my-lat)*ky];
 const pins=[point(a[4],a[3]),point(b[4],b[3])];
 return {kx,ky,sx,sy,mx,my,pins,point}
}
function clampView(s){
 const g=project(s),[a,b]=g.pins;
 const limit=(v,lo,hi)=>lo<=hi?clamp(v,lo,hi):(lo+hi)/2;
 s.pan[0]+=limit(0,28-Math.min(a[0],b[0]),W-28-Math.max(a[0],b[0]));
 s.pan[1]+=limit(0,(s.markerMode==='photo'?72:60)-Math.min(a[1],b[1]),H-(s.footer?111:38)-Math.max(a[1],b[1]))
}
const compiled=new Map();
function geography(g,pad){
 const {sx,sy,mx,my,kx,ky}=g,l=mx-(sx+pad)/kx,r=mx+(W+pad-sx)/kx,t=my+(sy+pad)/ky,b=my-(H+pad-sy)/ky;
 const paths=[new Path2D(),new Path2D(),new Path2D(),new Path2D()];
 for(const obj of ATLAS){
  const [group,left,bottom,right,top,q]=obj;
  if(top/1000<b||bottom/1000>t||group===1&&kx<3)continue;
  if((right-left)*kx<390&&(top-bottom)*ky<390)continue;
  for(let m=Math.ceil((l-right/1000)/360);m<=Math.floor((r-left/1000)/360);m++){
   if(m<-2||m>2)continue;
   let line=compiled.get(obj);
   if(!line){
    line=new Path2D();let x=0,y=0;
    for(let j=0;j<q.length;j+=2){x+=q[j];y+=q[j+1];if(j)line.lineTo(x/1000,y/1000);else line.moveTo(x/1000,y/1000)}
    if(group!==3)line.closePath();compiled.set(obj,line)
   }
   paths[group].addPath(line,{a:kx,d:-ky,e:sx+(m*360-mx)*kx,f:sy+my*ky})
  }
 }
 return paths
}
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const seedNoise=(()=>{let v=287;return Float32Array.from({length:65536},()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296})})();
function noise(x,y){
 const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,i=a+b*256;
 return (seedNoise[i&65535]*(1-u)+seedNoise[(i+1)&65535]*u)*(1-v)+(seedNoise[(i+256)&65535]*(1-u)+seedNoise[(i+257)&65535]*u)*v
}
// A paper wash following the water network. The colour texture is ornamental.
function ground(c,g,shapes,p,pad){
 const n=1.55,x0=Math.ceil(pad),w=Math.ceil((W+2*x0)*n),h=Math.ceil((H+2*x0)*n);
 let wash=canvas(w,h),ctx=wash.getContext('2d',{willReadFrequently:true});
 ctx.scale(n,n);ctx.translate(x0,x0);ctx.fillStyle='black';ctx.fillRect(-x0,-x0,w/n,h/n);
 ctx.strokeStyle='white';ctx.lineCap='round';ctx.lineJoin='round';
 for(const [ww,opacity] of [[64,.21],[36,.32],[18,.34],[7,.24]]){
  ctx.lineWidth=ww;ctx.globalAlpha=opacity;ctx.stroke(shapes[3]);ctx.stroke(shapes[2])
 }
 ctx.globalAlpha=1;const image=ctx.getImageData(0,0,w,h),data=image.data,base=rgb(p.land),green=rgb(p.green),tan=rgb(p.wash);
 let ox=360-g.sx+x0*(-1),oy=576-g.sy-x0;
 for(let j=0,idx=0;j<h;j++)for(let i=0;i<w;i++,idx+=4){
  let x=i/n+ox,y=j/n+oy;
  let n1=noise(x*.012,y*.012),n2=noise(x*.035,y*.035),n3=noise(x*.104,y*.104),n4=noise(x*.3,y*.3);
  let m=n1*.42+n2*.32+n3*.18+n4*.08;
  let region=clamp((m-.48)*2.8,0,.8),v=data[idx]/255;
  let a=clamp((m-.46)*2.7+v*.93,0,.96),z=clamp((.41-m)*1.8,0,.6);
  a=clamp(Math.floor(a*8)/8*.6+a*.32+region*.08,0,.99);
  let grain=4.2*(noise(x,y)-.5);
  for(let k=0;k<3;k++)data[idx+k]=base[k]+(green[k]-base[k])*a+(tan[k]-base[k])*z+grain;
 }
 ctx.putImageData(image,0,0);
 c.save();c.fillStyle=p.sea;c.fillRect(-pad,-pad,W+2*pad,H+2*pad);
 c.clip(shapes[0]);c.drawImage(wash,-x0,-x0,w/n,h/n);c.restore();
}
function pointsOfInterest(g,s){
 const rows=[];
 const put=arr=>{for(let i=0;i<arr.length;i++){
  let r=arr[i];if(Math.abs(g.my-r[3])*g.ky>H+110)continue;
  const [x,y]=g.point(r[4],r[3]);
  if(x<-90||x>W+90||y<-90||y>H+90)continue;
  rows.push({x,y,r});
  if(rows.length>=180)break
 }};
 put(CITIES);if(rows.length<30&&window.TOWNS)put(TOWNS);
 return rows
}
// Fine links between nearby places are diagrammatic, not driving directions.
function links(c,g,rows,land,p){
 if(g.kx<9)return;
 c.save();c.clip(land);let route=new Path2D(),edges=new Set();
 const data=rows.slice(0,100);
 for(const a of data){
  const near=data.filter(b=>b!==a&&b.r[2]===a.r[2]).map(b=>[b,Math.hypot(a.x-b.x,a.y-b.y)]).sort((a,b)=>a[1]-b[1]);
  let count=0;
  for(const [b,d] of near){
   if(count>=3||d>152||d>g.ky*1.82)break;
   if(d<13)continue;
   let blocked=data.some(q=>q!==a&&q!==b&&Math.hypot(a.x-q.x,a.y-q.y)+Math.hypot(b.x-q.x,b.y-q.y)<d*1.07);
   if(blocked)continue;
   count++;
   const key=[a.r[3],b.r[3]].sort().join('-');if(edges.has(key))continue;edges.add(key);
   const dx=b.x-a.x,dy=b.y-a.y;
   route.moveTo(a.x,a.y);
   for(let i=1;i<8;i++){
    let t=i/8,f=(noise(a.x+i,b.y+i)-.5)*.09;
    route.lineTo(a.x+dx*t+dy*f,a.y+dy*t-dx*f)
   }
   route.lineTo(b.x,b.y)
  }
 }
 c.globalAlpha=.74;stroke(c,route,p.light,2.6);stroke(c,route,p.road,1.12);c.restore()
}
let cachedMap={};
function mapBase(c,g,s,p,pad,thumb){
 const key=JSON.stringify([s.theme,g.sx,g.sy,g.mx,g.my,g.kx,g.ky,pad,!!window.TOWNS,thumb]);
 if(cachedMap.key!==key||thumb){
  const t=thumb?1:3.55,w=Math.ceil((W+pad*2)*t),h=Math.ceil((H+pad*2)*t),sheet=canvas(w,h),d=sheet.getContext('2d');
  d.scale(t,t);d.translate(pad,pad);
  const paths=geography(g,pad),[land,admin,water,rivers]=paths,rows=pointsOfInterest(g,s);
  if(p.fine||p.foil){
   d.fillStyle=p.sea;d.fillRect(-pad,-pad,W+2*pad,H+2*pad);
   d.fillStyle=p.land;d.fill(land);
   if(p.foil){
    d.save();d.clip(land);
    const sheen=d.createLinearGradient(0,H*.18,W,H*.84);
    for(let [n,col] of [[0,p.land],[.27,p.green],[.56,p.land],[.86,p.wash],[1,p.land]])sheen.addColorStop(n,col);
    d.globalAlpha=.48;d.fillStyle=sheen;d.fillRect(-pad,-pad,W+2*pad,H+2*pad);d.restore()
   }
  }else ground(d,g,paths,p,pad);
  if(!p.fine&&!p.foil)links(d,g,rows,land,p);
  d.save();d.globalAlpha=p.fine?.36:.6;stroke(d,admin,p.line,p.fine?.62:.78,p.fine?[]:[2,2.2]);d.restore();
  d.fillStyle=p.sea;d.fill(water);stroke(d,water,p.river,.48);
  stroke(d,rivers,p.light,g.kx<10?1.15:2.45);stroke(d,rivers,p.river,g.kx<10?.73:1.62);
  stroke(d,land,p.line,1);
  d.save();d.globalAlpha=p.grid?.46:p.fine||p.foil?0:.12;const grid=new Path2D();
  let step=[.002,.005,.01,.02,.05,.1,.2,.5,1,2,5,10,15,30,45,90].find(a=>g.ky*a>55)||90;
  for(let a=Math.floor((g.mx-(g.sx+pad)/g.kx)/step);a<=Math.ceil((g.mx+(W+pad-g.sx)/g.kx)/step);a++){
   let x=g.sx+(step*a-g.mx)*g.kx;
   if(x>-pad&&x<W+pad){grid.moveTo(x,-pad);grid.lineTo(x,H+pad)}
   }
  for(let a=Math.floor((g.my-(H+pad-g.sy)/g.ky)/step);a<=Math.ceil((g.my+(g.sy+pad)/g.ky)/step);a++){
   const y=g.sy+(g.my-step*a)*g.ky;
   if(y>-pad&&y<H+pad){grid.moveTo(-pad,y);grid.lineTo(W+pad,y)}

  }
  stroke(d,grid,p.line,p.grid?.74:.5,p.grid?[2.0,1.35]:[]);d.restore();
  if(thumb){c.drawImage(sheet,-pad,-pad,w/t,h/t);return []}
  cachedMap={key,sheet,rows,w:w/t,h:h/t}
 }
 c.drawImage(cachedMap.sheet,-pad,-pad,cachedMap.w,cachedMap.h);
 return cachedMap.rows
}
function drawRoute(c,a,b,style,p,scale=1){
 if(style==='none')return;
 if(b[0]<a[0])[a,b]=[b,a];
 const dx=b[0]-a[0],dy=b[1]-a[1],dist=Math.hypot(dx,dy);
 if(dist<5)return;
 const path=new Path2D();path.moveTo(...a);
 let angle=Math.atan2(dy,dx),m=[a[0]+dx/2,a[1]+dy/2],u=Math.cos(angle),v=Math.sin(angle);
 const r=Math.min(dist*.13,30*scale),d=dist/2;
 const at=(x,y)=>[m[0]+x*u-y*v,m[1]+x*v+y*u];
 const curve=(...nums)=>path.bezierCurveTo(...at(nums[0],nums[1]),...at(nums[2],nums[3]),...at(nums[4],nums[5]));
 if(style==='heart'){
  const sign=dy<0?-1:1;
  const tilt=sign*Math.max(0,Math.abs(angle)-.40),ct=Math.cos(tilt),st=Math.sin(tilt);
  const atHeart=(x,y)=>at(r*(x*ct+y*st),r*(y*ct-x*st));
  const curl=(...z)=>path.bezierCurveTo(...atHeart(z[0],z[1]),...atHeart(z[2],z[3]),...atHeart(z[4],z[5]));
  const cross=atHeart(0,.43);
  const steep=clamp((Math.abs(angle)-.62)/.61,0,1);
  const mix=(x,y)=>x.map((q,i)=>q*(1-steep)+y[i]*steep);
  const side=(i)=>{const l=3.12*r;return [clamp(m[0]+i*l,15,W-15),m[1]+i*sign*d*.55]};
  path.bezierCurveTo(...mix(at(-d*.53,-r*1.14),side(-1)),...mix(atHeart(-1.28,1.34),atHeart(-2.85,2.34)),...cross);
  curl(.51,.05,1.41,-.63,.99,-1.29);curl(.72,-1.71,.17,-1.58,0,-1.20);
  curl(-.17,-1.58,-.72,-1.71,-.99,-1.29);curl(-1.41,-.63,-.51,.05,0,.43);
  path.bezierCurveTo(...mix(atHeart(1.27,1.34),atHeart(2.85,2.34)),...mix(at(d*.56,-r*.81),side(1)),...b)
 }else if(style==='arc')curve(-d*.48,-1.75*r,d*.48,-1.75*r,d,0);
 else path.lineTo(...b);
 c.save();c.globalAlpha=.75;stroke(c,path,p.light,3.8*scale);c.restore();
 stroke(c,path,p.ink,2*scale,style==='straight'?[]:[4.1*scale,4.2*scale]);
 return path
}
function labelling(c,g,s,p,rows){
 const [a,b]=g.pins,dist=Math.hypot(a[0]-b[0],a[1]-b[1]);
 const sf=clamp(dist/199,.70,1.07);
 const occupied=[],selected=[];
 if(s.compass)occupied.push(g.pins.some(([x,y])=>x>W-91&&y<126)?[4,2,72,77]:[W-72,2,W-4,77]);
 if(s.footer)occupied.push([0,H-94,W,H]);
 let index=0;
 for(const [x,y] of g.pins){
  const name=cardName(s,index),face=textFont(s,"label"+index);
  const max=dist<144?94:128;
  const w=Math.min(layoutText(c,name,19,{face,weight:700}).w,max)+8;
  const isPhoto=s.markerMode==='photo'&&s.photos[index],pinHeight=isPhoto?56:46;
  let px=clamp(x,w/2+9,W-w/2-9),py=y+19;
  if(Math.abs(a[1]-b[1])<35&&Math.abs(a[0]-b[0])<w+9&&index===1)py=y-pinHeight*sf-17;
  if(Math.abs(a[1]-b[1])>Math.abs(a[0]-b[0])*.72&&y<Math.max(a[1],b[1])){
   if(y>pinHeight*sf+38)py=y-pinHeight*sf-17;
   else {px=clamp(x+(x<W/2?1:-1)*(w/2+25),w/2+8,W-w/2-8);py=y-25}
  }
  occupied.push([x-25*sf,y-(isPhoto?58:52)*sf,x+25*sf,y+5],[px-w/2,py-14,px+w/2,py+14]);
  selected.push({px,py,x,y,name,max,face,index});index++
 }
 const route=drawRoute(c,a,b,s.route,p,sf);
 const overlaps=(x,y,w,h)=>occupied.some(q=>x<q[2]+2&&x+w>q[0]-2&&y<q[3]+3&&y+h>q[1]-3);
 if(s.labels){
  c.save();c.resetTransform();c.lineWidth=12;
  const approved=[];
  for(let {x,y,r} of rows){
   if(x<8||x>W-8||y<12||y>H-15||s.cities.includes(r))continue;
   let name=cityName(r,s.lang);
   if(name.length>21||!name)continue;
   if(s.lang==='ar'&&!r[0]&&approved.length>8)continue;
   if(g.kx<10&&r[5]<490000&&!r[6])continue;
   if(s.cities.some(sel=>Math.hypot(...[sel[3]-r[3],sel[4]-r[4]])<.00001))continue;
   if(overlaps(x-3,y-3,6,6))continue;
   const size=r[6]===2?15.5:r[6]===1||r[5]>320000?13:11,weight=r[6]===2?740:r[6]===1?600:480;
   c.font=weight+' '+size+'px '+font;
   const w=c.measureText(name).width+6,h=size+6;
   const tests=[[x-w/2,y-h-3],[x-w/2,y+4],[x+4,y-h/2],[x-w-4,y-h/2]];
   const match=tests.find(([l,t])=>{
    if(l<4||l+w>W-4||t<6||t+h>H-6||overlaps(l,t,w,h))return false;
    if(route)for(let xx=l;xx<l+w;xx+=7)for(let yy=t;yy<t+h;yy+=6)if(c.isPointInStroke(route,xx,yy))return false;
    return true
   });
   if(match){
    occupied.push([match[0],match[1],match[0]+w,match[1]+h],[x-3,y-3,x+3,y+3]);
    approved.push({x,y,r,size,weight,name,px:match[0]+w/2,py:match[1]+h/2})
   }
   if(approved.length>=25)break
  }
  c.restore();c.save();
  for(let {x,y,r,size,weight,name,px,py} of approved){
   c.globalAlpha=r[6]===2?.94:r[6]===1?.86:.72;
   disk(c,x,y,r[6]===2?3.1:1.85,p.light,p.ink,1);
   if(r[6]===2)disk(c,x,y,1.3,p.ink);
   type(c,name,px,py,size,p.ink,{halo:p.halo,border:2.9,weight})
  }
  c.restore()
 }
 for(let {x,y,px,py,name,max,face,index} of selected){
  const photo=s.markerMode==='photo'?photoImage(s.photos[index]):null;
  if(photo)photoPin(c,x,y,s.color,sf,photo);else lovePin(c,x,y,s.color,sf,s.pinStyle);
  lettering(c,name,px,py,19,p.ink,{weight:700,halo:p.light,border:4.2,face,max})
 }
}
function motto(c,s,p){
 const cc=s.cities[0][2],same=cc&&cc===s.cities[1][2];
 let text=s.title.trim()||(same?country(cc,s.lang==='en'):(s.lang==='ar'?'بيننا':'Between Us'));
 let sub=s.subtitle.trim()||(same?country(cc,true).toUpperCase().split('').join(' '):distanceText(...s.cities));
 if(!s.subtitle.trim()&&sub.replace(/ /g,'').toLowerCase()===text.replace(/ /g,'').toLowerCase())sub=distanceText(...s.cities);
 const grad=c.createLinearGradient(0,H-133,0,H+3);
 grad.addColorStop(0,p.end+'00');grad.addColorStop(.55,p.end+'df');grad.addColorStop(1,p.end);
 c.fillStyle=grad;c.fillRect(-28,H-133,W+56,165);
 const size=/[ء-ي]/.test(text)?37:31;
 lettering(c,text,W/2,H-66,size,p.ink,{face:textFont(s,'title'),weight:700,max:W-61});
 const face=textFont(s,'subtitle'), w=Math.min(216,layoutText(c,sub,13,{face}).w);
 for(let i of [-1,1]){
  let x=W/2+i*(w/2+12);
  stroke(c,new Path2D('M'+x+' '+(H-28)+'h'+(i*28)),p.line,.75)
 }
 lettering(c,sub,W/2,H-27,13,p.ink,{face,max:216})
}
function drawFront(c,s,pad=0,thumb=false){
 const g=project(s),p=palettes[s.theme];
 let rows=mapBase(c,g,s,p,pad,thumb);
 if(thumb)return;
 if(s.compass)compass(c,g.pins.some(([x,y])=>x>W-91&&y<126)?37:W-37,43,p.ink);
 labelling(c,g,s,p,rows);
 if(s.footer)motto(c,s,p)
}
function drawBack(c,s,pad){
 let p=palettes[s.theme],a=cardName(s,0),b=cardName(s,1);
 const song=songBadge(s),compact=Boolean(song);
 c.fillStyle=p.end;c.fillRect(-pad,-pad,W+2*pad,H+2*pad);
 for(let i=0;i<2;i++){
  c.save();c.globalAlpha=.27;c.translate(i?W:0,i?0:H);
  for(let l=0;l<33;l++){
   const path=new Path2D();
   for(let h=0;h<=181;h++){
    let t=h*pi/90,v=15+4.8*l;
    let r=v*(1+.12*Math.sin(t*3+v/72)+.04*Math.cos(t*7));
    path.lineTo(r*Math.cos(t),r*1.16*Math.sin(t))
   }
   stroke(c,path,p.line,.53)
  }
  c.restore()
 }
 c.strokeStyle=p.line;c.lineWidth=.7;c.beginPath();c.roundRect(13,13,W-26,H-26,15);c.stroke();
 const start=[91,compact?93:143],end=[W-91,compact?93:143];drawRoute(c,start,end,s.route==='none'?'heart':s.route,p,.75);
 lovePin(c,...start,s.color,.72,s.pinStyle);lovePin(c,...end,s.color,.72,s.pinStyle);
 const isAr=s.lang==='ar',names=s.names.trim()||a+(isAr?' و':' & ')+b;
 lettering(c,names,W/2,compact?145:204,compact?32:35,p.ink,{weight:700,face:textFont(s,'names'),max:289});
 const dividerY=compact?184:249;
 const line=new Path2D('M119 '+dividerY+'h40 M201 '+dividerY+'h40');stroke(c,line,p.line,.75);heart(c,W/2,dividerY,.68,s.color);
 if(compact)noteLayout(c,s,239,90);else noteLayout(c,s);
 if(s.dateText.trim())lettering(c,s.dateText.trim(),W/2,compact?301:415,15,p.ink,{face:textFont(s,'dateText'),max:278});
 if(s.showDistance)type(c,distanceText(...s.cities),W/2,compact?327:461,compact?15:18,p.ink,{weight:720});
 if(s.showCoords)s.cities.forEach((ct,i)=>{
  const str=Math.abs(ct[3]).toFixed(4)+'° '+(ct[3]>=0?'N':'S')+'   '+Math.abs(ct[4]).toFixed(4)+'° '+(ct[4]>=0?'E':'W');
  type(c,str,W/2,compact?348+15*i:499+18*i,compact?10.5:11.5,p.ink,{weight:450})
 });
 if(song)drawSongBadge(c,s,p,song)
}
function drawCard(cv,s,face='front',bleed=0){
 const c=cv.getContext('2d');c.resetTransform();c.clearRect(0,0,cv.width,cv.height);
 const pad=bleed*W/53.98;
 c.scale(cv.width/(W+2*pad),cv.height/(H+2*pad));c.translate(pad,pad);
 if(face==='front')drawFront(c,s,pad);else drawBack(c,s,pad);
 c.resetTransform()
}
