"use strict";
const weatherSystem=(()=>{
 const room=document.querySelector("#room");
 const picker=document.querySelector("#climate");
 const list=document.querySelector("#weather-list");
 const modes={
   sun:      {title:"Sunny",color:"#ffda74",volume:.19,filter:680},
   sunset:   {title:"Sunset",color:"#ffab82",volume:.13,filter:430},
   rain:     {title:"Rain",color:"#aad9ff",volume:1,filter:11000},
   snow:     {title:"Snow",color:"#cef6ff",volume:.40,filter:350},
   night:    {title:"Starry night",color:"#d0bffe",volume:.24,filter:550},
   sunrise:  {title:"Sunrise",icon:"sunset",color:"#ffc59c",volume:.19,filter:600},
   blossom:  {title:"Cherry blossoms",icon:"petal",color:"#ffbed9",volume:.24,filter:990},
   moon:     {title:"Moonlight",icon:"night",color:"#adcdff",volume:.33,filter:850},
   clear:    {title:"Clear night",icon:"night",color:"#ccc0ff",volume:.33,filter:490},
   blizzard: {title:"Blizzard",icon:"storm",color:"#b5d8ff",volume:.95,filter:640},
   aurora:   {title:"Aurora",icon:"rays",color:"#6ef1da",volume:.24,filter:380},
   fireflies:{title:"Fireflies",icon:"spark",color:"#ffd97e",volume:.34,filter:1050},
   lanterns: {title:"Lantern night",icon:"glow",color:"#ffab75",volume:.25,filter:690}
 };
 const svg=(id,cls="")=>`<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
 let options=[],current="rain",audio=null,wind=null,toneFilter=null;
 function setting(id){
   const mode={...modes[id]};
   if(id==="snow"&&studio.id==="alps")mode.title="Snowfall";
   if(id==="night"&&studio.id==="fuji")mode.title="Night";
   if(id==="sun"&&studio.id==="forest")mode.title="Sunlight";
   return mode;
 }
 function placeName(){
   const place=studio.places[studio.id];
   return place.landmark||place.name;
 }
 function buildMenu(){
   list.replaceChildren();
   list.dataset.place=studio.id;
   const label=document.createElement("strong");
   label.textContent=placeName();
   list.append(label);
   options=Object.keys(studio.views[studio.id]).map(id=>{
     const choice=setting(id),b=document.createElement("button");
     b.dataset.weather=id;
     b.style.setProperty("--sky-color",choice.color);
     b.innerHTML=svg(choice.icon||id)+choice.title+svg("tick","chosen");
     b.onclick=()=>{
       select(id,true);close(true);
       document.dispatchEvent(new CustomEvent("weatherchoice",{detail:id}));
     };
     list.append(b);
     return b;
   });
 }
 function environment(){
   const m=modes[current];
   if(studio.id==="coast")return {volume:.57,filter:current==="moon"?790:1600};
   if(studio.id==="forest"&&current==="sun")return {volume:.34,filter:1020};
   if(studio.id==="tokyo"&&current==="rain")return {volume:.86,filter:7300};
   return m;
 }
 function updateAudio(){
   if(!audio)return;
   const selection=environment(),t=audio.currentTime;
   wind.gain.cancelScheduledValues(t);
   wind.gain.setTargetAtTime(selection.volume,t,.16);
   toneFilter.frequency.cancelScheduledValues(t);
   toneFilter.frequency.setTargetAtTime(selection.filter,t,.15);
 }
 function connect(context){
   audio=context;
   const buffer=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),samples=buffer.getChannelData(0);
   let prev=0;
   for(let i=0;i<samples.length;i++){prev=.86*prev+.14*(Math.random()*2-1);samples[i]=prev*.055}
   const loop=audio.createBufferSource();
   loop.buffer=buffer;loop.loop=true;
   wind=audio.createGain();
   toneFilter=audio.createBiquadFilter();
   toneFilter.type="lowpass";
   toneFilter.Q.value=-3;
   wind.gain.value=environment().volume;
   toneFilter.frequency.value=environment().filter;
   loop.connect(toneFilter).connect(wind).connect(audio.destination);
   loop.start();
 }
 // Synthesized details accompany the same slow piano in each destination.
 function sweep(start,end,gain,duration,delay=0){
   const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
   o.frequency.setValueAtTime(start,t);
   o.frequency.exponentialRampToValueAtTime(end,t+duration);
   g.gain.setValueAtTime(.00001,t);
   g.gain.linearRampToValueAtTime(gain,t+duration*.22);
   g.gain.exponentialRampToValueAtTime(.00001,t+duration);
   o.connect(g).connect(audio.destination);o.start(t);o.stop(t+duration+.01);
 }
 function wildlife(beat){
   if(!audio||audio.state!=="running")return;
   const scene=studio.id,t=audio.currentTime;
   if(scene==="coast"){
     if(beat%8===0){
       const peak=current==="sun"?1.4:current==="moon"?.72:1.03;
       wind.gain.setTargetAtTime(peak,t,1);
       wind.gain.setTargetAtTime(.23,t+2,1.55);
     }
     if(current!=="moon"&&beat%20===5){sweep(1300,790,.004,.72);sweep(1470,790,.003,.63,.43)}
     return;
   }
   if(scene==="alps"){
     if(current==="sun"&&beat%13===1){tone(880,.014,1.1,0);tone(1380,.005,.8,.02)}
     if(current==="blizzard"&&beat%6===1){
       toneFilter.frequency.setTargetAtTime(980,t,.71);
       toneFilter.frequency.setTargetAtTime(280,t+1.8,1);
       sweep(185,126,.009,3);
     }
     if(current!=="sun"&&Math.random()<.69){
       // Brief, irregular wood crackles.
       for(let n=0;n<3;n++)sweep(500+Math.random()*650,98,.004+Math.random()*.004,.035+Math.random()*.045,Math.random()*.49);
     }
     return;
   }
   if(scene==="aurora"){
     if(beat%8===2)tone(current==="aurora"?987.77:1318.51,.01,3.8,0);
     if(current==="aurora"&&beat%16===1)sweep(440,494,.009,5.4);
     return;
   }
   if(scene==="tokyo"){
     if(beat%16===2){
       sweep(164,112,.013,3.2);sweep(329,219,.004,3.4,.13);
       for(let n=0;n<6;n++)sweep(194,96,.005,.09,n*.29);
     }
     return;
   }
   if(scene==="kyoto"&&beat%24===5){
     tone(293.66,.012,4.4,0);tone(588,.007,3.2,.02);tone(880,.003,1.6,.04);
   }
   if(scene==="fuji"&&beat%16===9){
     tone(1318.51,.009,1.9,0);tone(1975.53,.005,1.1,.28);
   }
   if(scene==="forest"&&current==="fireflies"&&beat%14===1){
     sweep(640,480,.009,.49);sweep(570,466,.01,.64,.71);
   }
   const night=["night","lanterns","fireflies"].includes(current);
   if(beat%12!==4||(!night&&!["sun","blossom","sunrise"].includes(current)))return;
   for(let i=0;i<(night?4:2);i++){
     sweep(night?3540:1540+i*115,night?3670:2530,night?.0018:.0038,night?.088:.16,i*(night?.12:.24));
   }
 }
 function select(id,save){
   if(!Object.hasOwn(studio.views[studio.id],id))return;
   if(list.dataset.place!==studio.id)buildMenu();
   current=id;room.dataset.weather=id;
   studio.paint();
   const mode=setting(id);
   picker.innerHTML=svg(mode.icon||id)+`<span>${mode.title}</span>`+svg("arrow","caret");
   picker.setAttribute("aria-label",placeName()+" weather, currently "+mode.title);
   picker.title="Change weather in "+studio.places[studio.id].name;
   picker.style.setProperty("--sky-color",mode.color);
   options.forEach(b=>b.setAttribute("aria-pressed",String(id===b.dataset.weather)));
   if(save){
     studio.storage.put("weather",id);
     studio.storage.put("weather."+studio.id,id);
     updateAudio();
     // Repaint even for people who have disabled animation.
     const canvas=document.querySelector("#weather"),context=canvas.getContext("2d");
     context.clearRect(0,0,canvas.width,canvas.height);
     draw(context,0);
   }
 }
 function close(focus=false){
   list.hidden=true;picker.setAttribute("aria-expanded","false");
   if(focus)picker.focus({preventScroll:true});
 }
 function placeMenu(){
   const bar=picker.closest("header").getBoundingClientRect(),button=picker.getBoundingClientRect();
   const gap=bar.right-button.left-button.width*.5-list.offsetWidth*.5;
   list.style.setProperty("--menu-inset",Math.max(0,Math.min(gap,bar.width-list.offsetWidth))+"px");
 }
 function open(){
   list.hidden=false;picker.setAttribute("aria-expanded","true");placeMenu();
   options.find(b=>b.dataset.weather===current).focus({preventScroll:true});
 }
 picker.onclick=()=>list.hidden?open():close(true);
 picker.addEventListener("keydown",e=>{
   if(e.key==="ArrowDown"){e.preventDefault();open()}
 });
 list.addEventListener("keydown",e=>{
   const i=options.indexOf(document.activeElement);
   const to={ArrowUp:i-1,ArrowDown:i+1,Home:0,End:options.length-1}[e.key];
   if(to!==undefined){e.preventDefault();options[(to+options.length)%options.length].focus()}
 });
 document.addEventListener("keydown",e=>{
   if(!list.hidden&&e.key==="Escape"){e.preventDefault();close(true)}
 });
 function elsewhere(e){
   if(!list.hidden&&!picker.contains(e.target)&&!list.contains(e.target))close();
 }
 document.addEventListener("pointerdown",elsewhere);
 document.addEventListener("focusin",elsewhere);
 window.addEventListener("resize",()=>{if(!list.hidden)placeMenu()});

 const random=Math.random;
 const lightPoints=Array.from({length:92},()=>[random()*1050+302,random(),random()*6.28,random()*2.1+1]);
 const drops=Array.from({length:215},()=>[random()*1080,random()*438,random()*310+200,random()*9+5,random()*.36+.15]);
 const beads=Array.from({length:260},()=>[random()*1060+306,random()*425+120,random()*1.2+.55,random()*24]);
 const snowflakes=Array.from({length:236},()=>[random()*1080,random()*460,random()*6.28,random()*2.3+.7]);
 const stars=Array.from({length:45},()=>[600+random()*580,145+random()*148,random()*7]);
 function rain(c,t){
   c.strokeStyle="#e0f3ff";c.lineWidth=1.2;
   for(let [x,y,s,l,a] of drops){
     y=(y+t*s)%438+112;x=300+(x-y*.09+1080)%1080;
     c.globalAlpha=a;c.beginPath();c.moveTo(x,y);c.lineTo(x-l*.09,y+l);c.stroke();
   }
   for(const [x,y,r,k] of beads){
     const age=(t+k)%14/14,slip=Math.max(0,age-.69)/.31;
     const yy=y+slip*slip*(30+k*1.8);
     c.globalAlpha=Math.min(1,age*9,(1-age)*6)*.65;
     c.strokeStyle="#e2ebfa70";c.lineWidth=r*.62;
     c.beginPath();c.moveTo(x,y-2);c.lineTo(x,yy);c.stroke();
     c.beginPath();c.ellipse(x,yy,r,r*1.45,0,0,Math.PI*2);
     c.fillStyle="#19233666";c.fill();
     c.fillStyle="#fff8de";c.fillRect(x-r*.6,yy,r*1.12,r*.93);
   }
 }
 function draw(c,t){
   c.save();c.clip(studio.glass);
   if(studio.mobile){c.translate(-321,-20);c.scale(1,1.82)}
   const scene=studio.id;
   if(current==="blossom"){
     for(const [x,y,k,r] of snowflakes.slice(0,54)){
       c.save();c.translate(300+(x+t*23+18*Math.sin(k+t))%1080,110+(y+t*(10+8*r))%460);
       c.rotate(k+t*.85);c.globalAlpha=.87;c.fillStyle=k<3?"#fff5e5":"#ffacc2";
       c.beginPath();c.ellipse(0,0,r+2,1.8,0,0,Math.PI*2);c.fill();c.restore();
     }
   }
   if(current==="fireflies"||current==="lanterns"){
     const lanterns=current==="lanterns";
     c.fillStyle=lanterns?"#ffb246":"#fff58b";c.shadowColor=c.fillStyle;c.shadowBlur=8;
     for(const [x,y,k,r] of lightPoints){
       c.globalAlpha=.12+.83*Math.pow(Math.sin(k+t*(lanterns?.45:1.12)),4);
       const px=x+Math.cos(t*.47+k)*(lanterns?2:27);
       const py=lanterns?535-((y*412+t*(r*2+6))%412):180+y*335+13*Math.sin(t*.85+k);
       c.beginPath();c.ellipse(px,py,r,lanterns?r*1.35:r,0,0,Math.PI*2);c.fill();
     }
     c.shadowBlur=0;
   }
   if(current==="aurora"){
     c.save();c.globalCompositeOperation="lighter";
     // Slow moving curtains of green and violet light over the painted night sky.
     for(let i=0;i<42;i++){
       const x=315+26*i+13*Math.sin(t*.26+i*.2);
       const y=241+Math.cos(i*.34+t*.38)*37+Math.sin(i*.13+t*.46)*21;
       const shade=c.createLinearGradient(x,132,x,y+65);
       shade.addColorStop(0,"#50ffea00");shade.addColorStop(.65,i%14>7?"#9d74ff":"#65ffcd");shade.addColorStop(1,"#52ffda00");
       c.fillStyle=shade;c.globalAlpha=.08+.061*Math.sin(i*.85+t*.68);
       c.beginPath();c.moveTo(x,128);c.lineTo(x+54,128);c.lineTo(x+5,y+70);c.lineTo(x-13,y+50);c.fill();
     }
     c.restore();
   }
   if(scene==="coast"||scene==="aurora"||scene==="fuji"||scene==="kyoto"||scene==="forest"||scene==="tokyo"){
     c.fillStyle=current==="sunset"||current==="lanterns"?"#ffe299":"#ebffff";
     const line=scene==="coast"?348:scene==="forest"?445:scene==="kyoto"?401:473;
     for(const [x,y,k,r] of lightPoints){
       c.globalAlpha=(scene==="coast"?.72:.42)*Math.pow(Math.sin(k+t*1.29),6);
       c.beginPath();c.ellipse(x+3*Math.sin(k+t),line+y*(538-line)+Math.sin(k+t*.6)*3,r*1.75,.9,0,0,Math.PI*2);c.fill();
     }
   }
   if(current==="rain")rain(c,t);
   if(current==="snow"||current==="blizzard"){
     const blizzard=current==="blizzard";
     c.fillStyle="#fff";
     for(const [x,y,k,r] of snowflakes){
       const phase=t*(.55+r*.12)+k;
       const px=300+(x+(blizzard?225+r*68:7)*t+Math.sin(phase)*(blizzard?54:11+r*4)+1080)%1080;
       const py=110+(y+t*(blizzard?79+r*21:12+r*18))%460;
       c.globalAlpha=blizzard?.1+r*.13:.23+r*.19;c.beginPath();c.ellipse(px,py,blizzard?3.8*r:r,blizzard?.55*r:r,blizzard?.31:0,0,Math.PI*2);c.fill();
     }
   }
   if(["night","moon","clear","aurora"].includes(current)){
     c.fillStyle="#efffff";
     for(const [x,y,k] of stars){
       c.globalAlpha=.45+.45*Math.sin(t*1.3+k);c.beginPath();c.arc(x,y,.6+k*.12,0,7);c.fill();
     }
     const a=(t+7)%10;
     if(a<1.3){
       const x=1160-a*286,y=162+a*95;
       c.globalAlpha=Math.sin(Math.PI*a/1.3);
       const streak=c.createLinearGradient(x,y,x+102,y-34);
       streak.addColorStop(0,"#fff");streak.addColorStop(1,"#8adeff00");
       c.strokeStyle=streak;c.lineWidth=1.75;c.beginPath();c.moveTo(x,y);c.lineTo(x+102,y-34);c.stroke();
       c.beginPath();c.arc(x,y,2.1,0,7);c.fill();
     }
   }
   c.restore();
 }
 const legacy=studio.storage.get("weather");
 const initial=studio.storage.get("weather."+studio.id)?studio.preference(studio.id):
   Object.hasOwn(studio.views[studio.id],legacy)?legacy:studio.places[studio.id].weather;
 select(initial,false);
 const canvas=document.querySelector("#weather");
 draw(canvas.getContext("2d"),0);
 requestAnimationFrame(()=>requestAnimationFrame(()=>room.classList.add("ready")));
 return {draw,connect,wildlife,select};
})();
