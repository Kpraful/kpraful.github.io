"use strict";
// The body is drawn behind the chair and in front of the glass and weather.
// Only redraw when the acting beat or the room changes, never per weather frame.
const praful=(()=>{
 const canvas=$("#actor"),c=canvas.getContext("2d");
 const sheets=[$("#gestures"),$("#moments"),$("#inbetweens")];
 // Source cell, upper left of the ink in that cell, width, height,
 // destination left, top and uniform scale in the landscape painting.
 const poses={
  focus:  [0,40,7,344,394,641,341,.94,"working at the computer"],
  drowsy: [1,33,63,357,339,627,381,.99,"nodding off"],
  sleep:  [2,29,93,369,308,618,425,1.01,"asleep on his folded arms"],
  peek:   [3,46,57,358,340,621,376,1,"lifting his head from his arms"],
  look:   [4,49,0,337,400,678,315,.96,"looking up with his headphones around his neck"],
  wave:   [5,40,0,356,399,639,332,.98,"turning to wave at you"],
  hold:   [6,78,1,315,405,675,333,.97,"warming his hands on a cup of chai"],
  sip:    [7,41,0,332,405,662,333,.97,"taking a sip of chai"],
  dog:    [8,43,0,323,405,687,334,.97,"looking down at the puppy"],
  listen: [9,43,16,346,389,647,343,.98,"listening through one earcup"],
  yawn:   [10,38,17,339,389,656,342,.98,"covering a yawn"],
  cold:   [11,54,17,325,389,671,340,.98,"warming his hands with his hood up"],
  cozy:   [12,83,13,297,389,680,341,.98,"holding his chai close under his hood"],
  type:   [13,1,28,400,373,581,332,.98,"leaning towards the keyboard"],
  wonder: [14,32,4,358,399,661,306,.98,"lowering his headphones to look up"],
  photo:  [15,33,12,368,393,636,337,.98,"photographing the view on his phone"],
  hush:   [16,38,10,342,396,651,339,.98,"turning to you with a finger to his lips"],
  watch:  [17,11,6,393,399,654,320,.96,"watching the view through the window"],
  turn:   [18,68,15,307,389,666,336,.99,"turning to see who is here"],
  grin:   [19,30,15,346,389,628,336,.99,"smiling and waving"],
  hi:     [20,50,15,324,389,648,336,.99,"waving hello"],
  snooze: [21,33,86,374,315,603,421,1,"snoozing on his arms"],
  stir:   [22,29,70,374,331,607,405,1,"opening one eye"],
  rub:    [23,52,4,332,396,665,337,.98,"rubbing his eyes"],
  lift:   [24,46,1,333,402,667,332,.98,"lifting his chai"],
  right:  [25,41,1,331,402,675,332,.98,"turning toward the puppy"],
  laugh:  [26,39,1,333,402,684,332,.98,"smiling at the puppy"]
 };
 const deskChair=new Path2D("M745 645 Q747 604 770 600 C827 578 968 576 1020 587 Q1054 597 1040 634 L1012 737 L756 740 Z");
 const smallChair=new Path2D("M421 1202 Q422 1175 447 1160 C501 1138 637 1135 693 1148 Q716 1153 714 1186 L699 1292 L432 1294 Z");
 const portrait=()=>studio.mobile;
 const lamp=()=>portrait()?$(".portrait"):$("#view-"+room.dataset.light)||$(".paintings img");
 let frame="focus",timers=[],glances=[];
 function after(ms,fn){timers.push(setTimeout(fn,ms))}
 function cancel(){
   timers.forEach(clearTimeout);timers=[];
   glances.forEach(a=>a.cancel());glances=[];
 }
 function screen(m,asleep,img){
   // Restore the right monitor edge behind his cheek. Retain the code and
   // perspective from the left of the painted display.
   const [x,y,w,h]=m?[169,962,301,171]:[464,405,303,173];
   c.save();c.translate(x,y);
   c.fillStyle="#0e0d14";c.beginPath();c.roundRect(0,0,w,h,7);c.fill();
   c.strokeStyle="#333342";c.lineWidth=2;c.stroke();
   c.drawImage(img,x+12,y+12,m?177:183,h-34,10,9,w-20,h-23);
   if(asleep){
     const shade=c.createLinearGradient(0,0,w,h);
     shade.addColorStop(0,"#0b1926");shade.addColorStop(.5,"#172636");shade.addColorStop(1,"#0b1320");
     c.fillStyle=shade;c.beginPath();c.roundRect(9,8,w-18,h-21,4);c.fill();
     c.fillStyle="#f5b864";c.fillRect(26,h-9,5,2);
   }
   c.restore();
 }
 function desk(img,m,asleep,cup){
   // Reveal small strips of the existing sill, desktop and keyboard as he
   // lifts an elbow. Keep the original textures and their current lighting.
   if(m){
     c.drawImage(img,700,947,23,209,325,946,376,210);
     c.drawImage(img,253,1154,46,75,329,1154,182,75);
   }else{
     c.drawImage(img,1009,539,29,57,635,539,373,57);
     c.drawImage(img,464,596,47,74,635,596,111,74);
   }
   screen(m,asleep,img);
   // Finish the keyboard behind the forearm. Its lower bezel reflects the LEDs.
   c.save();
   c.translate(m?319:625,m?1160:600);
   c.fillStyle="#101823";c.beginPath();c.roundRect(-3,0,73,33,4);c.fill();
   c.fillStyle="#156278";c.fillRect(-3,25,72,3);
   for(let k=0;k<4;k++)c.drawImage(img,m?272:567,m?1162:603,15,21,k*16,1,16,21);
   c.restore();
   if(cup){
     // Leave a coaster where the cup stood.
     if(m){
       c.drawImage(img,702,1082,18,68,720,1095,84,59);
       c.drawImage(img,728,1197,78,9,722,1154,82,47);
     }else{
       c.drawImage(img,1011,539,27,57,1041,539,75,57);
       c.drawImage(img,1113,595,31,30,1045,595,66,44);
     }
     c.fillStyle="#61312b";c.strokeStyle="#e39953";c.lineWidth=2;
     c.beginPath();c.ellipse(m?761:1072,m?1182:613,m?37:31,6,0,0,Math.PI*2);c.fill();c.stroke();
   }
 }
 function draw(){
   const m=portrait(),img=lamp();
   const [i,sx,sy,w,h,x,y,scale,description]=poses[frame];
   const sheet=sheets[Math.floor(i/9)];
   if(!sheet.naturalWidth||!img.naturalWidth)return;
   const width=m?941:1672,height=m?1672:941;
   if(canvas.width!==width){canvas.width=width;canvas.height=height}
   c.clearRect(0,0,width,height);
   const nap=["sleep","stir","snooze","peek","drowsy","rub"].includes(frame);
   const cup=["hold","lift","sip","cozy"].includes(frame);
   room.dataset.cup=cup?"held":"desk";
   room.dataset.pose=frame;
   canvas.setAttribute("aria-label","Praful is "+description+".");
   const light=room.dataset.light;
   const tint=light==="night"?"brightness(.82) saturate(.83) hue-rotate(9deg)":light==="snow"?"saturate(.74)":light==="sun"?"brightness(1.13)":"none";
   c.save();
   if(m)c.filter=tint;
   desk(img,m,nap,cup);
   c.restore();
   c.save();
   if(m)c.translate(-317,556);
   c.filter=tint;
   const cell=i%9;
   // Connect the back of the hoodie to the seated waist when he bends
   // over the keyboard, leaving the stationary chair in the foreground.
   c.fillStyle=light==="night"?"#172423":"#263320";
   c.fill(new Path2D("M720 623 Q716 665 728 697 L775 703 L818 622Z"));
   if(m&&["dog","laugh"].includes(frame))c.translate(-31,11);
   c.drawImage(sheet,cell%3*418+sx,Math.floor(cell/3)*418+sy,w,h,x,y,w*scale,h*scale);
   if(frame==="photo"){
     // The phone shows the selected skyline.
     c.drawImage($("#vista"),m?240:880,m?300:174,m?370:165,m?570:278,699,421,37,48);
   }
   c.restore();
   c.save();c.clip(m?smallChair:deskChair);
   if(m)c.filter=tint;
   c.drawImage(img,0,0);
   c.restore();
 }
 function show(key){
   frame=key;draw();
 }
 for(const img of [...sheets,...all(".paintings img")])img.addEventListener("load",draw);
 matchMedia("(max-aspect-ratio: 9/10)").addEventListener("change",draw);

 // A scene keeps its final pose while a visitor reads. Short actions like a
 // puppy visit or a sip of chai can interrupt it, then return to that pose.
 const scenes={
   fuji:{
     sunrise:["sleep","He set an alarm for six. Guess which one of us woke up.",
       [0,"sleep"],[1640,"stir"],[1890,"drowsy"],[2020,"peek"],[2380,"rub"],[2660,"yawn"],[3200,"look"],[4410,"peek"],[4580,"drowsy"],[4720,"stir"],[4890,"snooze"],[5440,"sleep"]],
     blossom:["watch","He’s taking a photo for his wallpaper.|One more.|That’s what you said forty photos ago.",
       [0,"look"],[950,"photo"],[3180,"watch"],[4290,"photo"]],
     rain:["hold","He promised me a walk by the lake.|I said we’d have chai first.|That’s his third cup.",
       [0,"watch"],[1120,"hold"],[2380,"sip"],[3600,"hold"]],
     snow:["cold","He packed one hoodie for Mount Fuji.|It’s a really good hoodie.",
       [0,"look"],[970,"cold"],[2650,"cozy"],[4940,"cold"]],
     night:["watch","He’s trying to photograph the moon through the window again.|Got it.|That’s the lamp.",
       [0,"look"],[1160,"photo"],[3550,"hush"],[4750,"watch"]]
   },
   coast:{
     sun:["dog","He packed a beach towel. The puppy thinks it’s his new bed.",[0,"look"],[1460,"dog"]],
     sunset:["watch","He said he’d log off at sunset.|I meant tomorrow’s.",[0,"type"],[1450,"hush"],[2810,"watch"]],
     moon:["drowsy","Two seats, one moon, and a very sleepy lifeguard.",[0,"look"],[1460,"yawn"],[2800,"drowsy"]]
   },
   tokyo:{
     rain:["hold","Rain on the windows. Chai by the keyboard. He’s in his element.",[0,"hold"],[1450,"sip"],[2660,"hold"]],
     clear:["type","I can see Tokyo Tower. He can see a missing comma.",[0,"wonder"],[1490,"focus"],[2490,"type"]],
     snow:["cold","First snow in Tokyo. He’s already taken a picture for his mum.",[0,"photo"],[2200,"look"],[3140,"cold"]]
   },
   alps:{
     sun:["look","I put his hiking boots by the door.|Just let me finish this one thing.",[0,"look"],[1650,"focus"],[2200,"type"]],
     snow:["cozy","You can have the window seat. He’s claimed the warmest mug.",[0,"cold"],[1280,"cozy"]],
     blizzard:["cold","He’s snowed in.|I work from home, Kumo.|I know. I tried.",[0,"cold"],[1640,"hush"],[3320,"cold"]]
   },
   aurora:{
     aurora:["watch","Look up. Even Praful took his headphones off for this.",[0,"listen"],[790,"wonder"],[1660,"look"],[3140,"watch"]],
     night:["look","Make a wish when the next star goes by. He’s saving his for the puppy.",[0,"dog"],[1540,"watch"],[3410,"look"]]
   },
   forest:{
     sun:["listen","The birds are doing their morning sound check.",[0,"wonder"],[1250,"listen"]],
     rain:["watch","First one to spot a frog gets the window seat.|You’re floating, Kumo.",[0,"watch"],[1700,"hush"],[3160,"watch"]],
     fireflies:["look","He asked for fewer bugs. I’ve made an exception for these.",[0,"type"],[1160,"wonder"],[2400,"look"]]
   },
   kyoto:{
     blossom:["watch","See the puppy watching the petals? He thinks they’re snacks.",[0,"dog"],[2300,"look"],[3950,"watch"]],
     rain:["hold","He forgot the umbrella. Somehow he remembered the chai.",[0,"look"],[1510,"hold"],[2570,"sip"],[3910,"hold"]],
     lanterns:["look","He said one lantern would be enough. I lost count at forty.",[0,"watch"],[1650,"photo"],[3940,"look"]]
   },
   home:{
     sun:["type","Gwalior Fort has been up since sunrise. Praful just got here.",[0,"sleep"],[1100,"peek"],[1700,"yawn"],[2630,"look"],[4120,"type"]],
     sunset:["dog","He promised a walk before the fort lights come on. Someone’s keeping track.",[0,"watch"],[1860,"dog"]],
     rain:["focus","Rain over Gwalior Fort. Shall I put the kettle on?|You’re a cup late, Kumo.",[0,"hold"],[1550,"sip"],[2880,"hold"]],
     night:["focus","He was going to count the lights on the fort.|I got distracted.|He opened another tab.",[0,"watch"],[1570,"type"],[3700,"focus"]]
   }
 };
 function scene(){return scenes[studio.id][room.dataset.weather]}
 function settle(){
   cancel();
   show(scene()[0]);
 }
 function sequence(beats,ms){
   cancel();
   let last;
   for(const [at,key] of beats){
     if((last==="hold"&&key==="sip")||(last==="sip"&&key==="hold"))after(at-145,()=>show("lift"));
     last=key;
     if(at===0)show(key);
     else after(at,()=>show(key));
   }
   after(ms,settle);
 }
 function play(){
   const [,line,...beats]=scene();
   kumo.say(line,false,6800);
   if(reduced.matches){settle();return}
   sequence(beats,6010);
   const host=$("#host"),direction=portrait()?1:-1;
   glances.push(host.querySelector(".eyes").animate([{translate:"0 0"},{translate:"6px "+direction*4+"px",offset:.22},{translate:"6px "+direction*4+"px",offset:.61},{translate:"0 0"}],{duration:1640}));
   glances.push(host.querySelector(".nod").animate([{rotate:"0deg"},{rotate:direction*12+"deg",offset:.27},{rotate:direction*12+"deg",offset:.58},{rotate:"0deg"}],{duration:1640}));
 }
 function arrive(){
   cancel();
   show(reduced.matches?scene()[0]:scene()[2][1]);
   // Give the destination greeting a moment before Kumo notices the weather.
   after(3650,()=>{if(!$("#speech").hidden&&!document.hidden&&!modal.open&&!$("#places").open)play()});
 }
 const cues={
   welcome:[[0,"turn"],[280,"wave"],[480,"hi"],[730,"grin"],[945,"hi"],[1180,"grin"],[1470,"hi"],[1990,"turn"],[2380,"listen"]],
   listen:[[0,"listen"]],
   puppy:[[0,"right"],[240,"dog"],[1090,"laugh"],[1850,"dog"],[2680,"right"]],
   books:[[0,"look"]],
   monitor:[[0,"focus"],[690,"type"]],
   chai:[[0,"hold"],[820,"sip"],[1920,"hold"]],
   joke:[[0,"hush"]],
   resume:[[0,"turn"],[580,"hush"],[1740,"hi"],[2110,"grin"],[2520,"hi"]]
 };
 function cue(key){
   if(document.hidden||modal.open||$("#places").open)return;
   if(key==="listen"&&!$("#speech").hidden&&$("#answers").hidden)return;
   const beats=cues[key];
   if(!beats)return;
   if(reduced.matches){show(({welcome:"wave",puppy:"dog",resume:"wave",monitor:"type"})[key]||beats[0][1]);after(2950,settle)}
   else sequence(beats,2950);
 }
 $("#replay").onclick=play;
 document.addEventListener("weatherchoice",play);
 document.addEventListener("roompause",settle);
 document.addEventListener("viewchange",settle);
 document.addEventListener("visibilitychange",settle);
 reduced.addEventListener("change",settle);
 settle();
 return {cue,arrive,play};
})();
