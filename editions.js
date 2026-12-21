'use strict';
// Draw a sample from the included map engine without opening any saved designs.
(() => {
  const panel = document.querySelector('aside');
  const button = document.getElementById('flip');
  const rings = document.getElementById('rings');
  for (const [cx,cy] of [[580,-20], [-75,620]]) {
    for (let n=0; n<40; n++) {
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      let d='';
      for(let step=0; step<=200; step++){
        const a=Math.PI*step/100;
        const r=(60+n*10)*(1+.1*Math.cos(3*a+n/52)+.045*Math.sin(7*a+n/45));
        d+=(step?'L':'M')+(cx+r*Math.cos(a)).toFixed(1)+' '+(cy+r*.92*Math.sin(a)).toFixed(1);
      }
      path.setAttribute('d',d+'Z');
      rings.appendChild(path);
    }
  }
  const sample={
    cities:['الحلة','العمارة'].map(n=>CITIES.find(r=>r[0]===n&&r[2]==='IQ')),
    theme:0,color:'#c93249',route:'heart',lang:'ar',labels:true,compass:true,footer:true,
    title:'العراق',subtitle:'IRAQ',names:'الحلة والعمارة',note:'مهما طالت المسافات،\nيبقى قلبي قريباً منك.',
    date:'',typeface:'Script',showDistance:true,showCoords:true,zoom:1,pan:[0,0]
  };
  function paint(){
    drawCard(document.getElementById('sampleBack'),{...sample,theme:1},'back');
    drawCard(document.getElementById('sampleFront'),sample,'front');
    button.hidden=false;
  }
  Promise.allSettled([document.fonts.load('700 35px Script','العراق'),document.fonts.load('700 19px Vazir','الحلة')]).then(paint);
  button.addEventListener('click',()=>{
    const turned=panel.classList.toggle('turned');
    button.querySelector('span').textContent=turned?'شاهد الخريطة':'شاهد الإهداء';
  });
})();
