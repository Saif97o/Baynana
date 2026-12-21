'use strict';
// Set print density in the PNG itself. Browser canvas exports normally declare 96 ppi.
function pngWithDpi(bytes,dpi){
 const u32=n=>new Uint8Array([n>>>24,n>>>16,n>>>8,n]);
 const ppm=Math.round(dpi/.0254);
 const data=new Uint8Array([112,72,89,115,...u32(ppm),...u32(ppm),1]);
 let crc=0xffffffff;
 for(let v of data){crc^=v;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
 const parts=[bytes.subarray(0,33),u32(9),data,u32(~crc)],view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 let off=33;
 while(off<bytes.length){
  let len=view.getUint32(off)+12;
  if(view.getUint32(off+4)!==0x70485973)parts.push(bytes.subarray(off,off+len));
  off+=len
 }
 return new Blob(parts,{type:'image/png'})
}
function buildPDF(images,width,height,bleed){
 const out=[],offsets=[0],enc=new TextEncoder();let size=0;
 const add=t=>{let d=typeof t==='string'?enc.encode(t):t;out.push(d);size+=d.length};
 const start=n=>{offsets[n]=size;add(n+' 0 obj\n')};
 const finish=()=>add('\nendobj\n');
 const pt=n=>+(n*72/25.4).toFixed(5);
 const w=pt(width),h=pt(height),box='[0 0 '+w+' '+h+']',trim='['+[pt(bleed),pt(bleed),pt(width-bleed),pt(height-bleed)].join(' ')+']';
 add('%PDF-1.4\n%âãÏÓ\n');start(1);add('<< /Type /Catalog /Pages 2 0 R >>');finish();
 start(2);add('<< /Type /Pages /Kids ['+images.map((p,i)=>(3+3*i)+' 0 R').join(' ')+'] /Count '+images.length+' >>');finish();
 images.forEach(({bytes,pw,ph},i)=>{
  const n=3+3*i;
  start(n);add('<< /Type /Page /Parent 2 0 R /MediaBox '+box+' /TrimBox '+trim+' /BleedBox '+box+' /Resources << /XObject << /Pic '+(n+2)+' 0 R >> >> /Contents '+(n+1)+' 0 R >>');finish();
  const ops='q\n'+w+' 0 0 '+h+' 0 0 cm\n/Pic Do\nQ\n';
  start(n+1);add('<< /Length '+ops.length+' >>\nstream\n'+ops+'endstream');finish();
  start(n+2);add('<< /Type /XObject /Subtype /Image /Width '+pw+' /Height '+ph+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');add(bytes);add('\nendstream');finish()
 });
 let cross=size;
 add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 for(let off of offsets.slice(1))add(String(off).padStart(10,'0')+' 00000 n \n');
 add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+cross+'\n%%EOF\n');
 return new Blob(out,{type:'application/pdf'})
}
function encodeCanvas(cv,type){
 return new Promise((ok,fail)=>cv.toBlob(blob=>blob?ok(blob):fail(new Error('encoding failed')),type,1))
}
async function downloadCard(s,fmt,side,bleed,dpi){
 const width=53.98+bleed*2,height=85.6+bleed*2,pw=Math.round(width/25.4*dpi),ph=Math.round(height/25.4*dpi);
 const pages=side==='both'?['front','back']:[side];
 let file;const images=[];
 await Promise.all([prepareText(s),pages.includes('front')?preparePhotos(s):Promise.resolve(),pages.includes('back')?prepareSong(s):Promise.resolve()]);
 for(const page of pages){
  const cv=canvas(pw,ph);drawCard(cv,s,page,bleed);
  const blob=await encodeCanvas(cv,fmt==='pdf'?'image/jpeg':'image/png');
  const bytes=new Uint8Array(await blob.arrayBuffer());
  if(fmt==='pdf')images.push({pw,ph,bytes});
  else file=pngWithDpi(bytes,dpi)
 }
 if(fmt==='pdf')file=buildPDF(images,width,height,bleed);
 const a=document.createElement('a');a.href=URL.createObjectURL(file);
 a.download='Baynana-'+side+'-'+dpi+'dpi'+(bleed?'-bleed':'')+'.'+fmt;
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
