"use strict";
// Animate drawn poses. The puppy stays on the cushion while its tail changes frames.
const puppy=(()=>{
 const pup=$("#pup"),source=$("#puppy-poses");
 let tick,nap,rewarded=false,awake=false;
 function pose(canvas,frame,wag=false){
   if(!source.naturalWidth)return;
   const c=canvas.getContext("2d");
   c.clearRect(0,0,1024,512);
   c.drawImage(source,0,frame*512,1024,512,0,0,1024,512);
   if(wag){
     // Only advance the tail between poses. Keep the face and paws steady.
     c.save();
     c.beginPath();c.moveTo(652,4);c.lineTo(1024,4);c.lineTo(1024,320);
     c.lineTo(800,320);c.lineTo(740,166);c.lineTo(652,100);c.closePath();c.clip();
     c.clearRect(0,0,1024,512);
     c.drawImage(source,0,(frame===1?2:1)*512,1024,512,0,0,1024,512);
     c.restore();
   }
 }
 function wag(canvas){
   clearInterval(tick);
   pose(canvas,2);
   if(reduced.matches)return;
   let n=0;
   tick=setInterval(()=>{
     if(!canvas.isConnected||document.hidden||n===20||reduced.matches){clearInterval(tick);return}
     pose(canvas,n++<12?1:2,n%2===0);
   },150);
 }
 function rest(){
   clearInterval(tick);clearTimeout(nap);
   awake=["blossom","sun","fireflies"].includes(room.dataset.weather);
   pup.hidden=!awake;
   if(awake)pose(pup,0);
   room.classList.toggle("awake",awake);
   room.classList.remove("happy");
 }
 function pet(){
   clearTimeout(nap);
   pup.hidden=false;
   room.classList.add("awake","happy");
   wag(pup);praful.cue("puppy");
   nap=setTimeout(rest,4200);
 }
 function reward(){
   const gift=document.createElement("canvas");
   gift.id="prize";gift.width=1024;gift.height=512;gift.setAttribute("aria-hidden","true");
   $("#sky").append(gift);
   $("#sleepy").hidden=true;
   rewarded=true;
   wag(gift);
 }
 modal.addEventListener("close",()=>{
   if(!rewarded)return;
   rewarded=false;pet();
 });
 source.addEventListener("load",rest);
 document.addEventListener("viewchange",rest);
 document.addEventListener("weatherchoice",rest);
 reduced.addEventListener("change",rest);
 rest();
 return {pet,reward,get awake(){return !pup.hidden}};
})();

(()=>{
 const host=$("#host"),bot=$("#kumo .bot"),bubble=$("#speech"),places=$("#places"),reaction=$("#reaction");
 const stops=["puppy","books","chai","monitor"];
 const targets={
   puppy:{wide:[.806,.847],narrow:[.73,.893],glyph:"♡"},
   books:{wide:[.113,.575],narrow:[.118,.55],glyph:"…"},
   chai:{wide:[.688,.554],narrow:[.87,.632],glyph:"!"},
   monitor:{wide:[.292,.43],narrow:[.295,.573],glyph:"✓"}
 };
 let index=0,next=performance.now()+12800,flight,alarm,contact,returnTimer,endTimer;
 function stop(){
   clearTimeout(alarm);clearTimeout(contact);clearTimeout(returnTimer);clearTimeout(endTimer);
   if(flight){flight.cancel();flight=null}
   delete host.dataset.visit;
   delete host.dataset.action;
   reaction.hidden=true;
   reaction.className="";
 }
 function blocked(){
   return document.hidden||modal.open||places.open||!$("#weather-list").hidden||!bubble.hidden||host.classList.contains("waiting");
 }
 function tour(key,manual=false){
   if(blocked()||!targets[key])return;
   stop();
   const mobile=studio.mobile,goal=targets[key],r=room.getBoundingClientRect();
   const [u,v]=mobile?goal.narrow:goal.wide;
   const dog=key==="puppy",book=key==="books",tea=key==="chai",screen=key==="monitor";
   host.dataset.visit=key;
   $("#kumo").getAnimations().forEach(a=>a.cancel());
   const b=bot.getBoundingClientRect(),bw=b.width,bh=b.height;
   let x=r.left+r.width*u,y=r.top+r.height*v;
   const scale=mobile?(book?.93:.81):.94;
   // Meet the nose at its resting height, then follow the raised head.
   const noseX=r.left+r.width*(mobile?.665:.783),noseY=r.top+r.height*(mobile?.871:.751);
   const upX=noseX-bw*scale*.48,upY=noseY-bh*scale*.24;
   if(dog){
     if(puppy.awake||reduced.matches){x=upX;y=upY}
     else{x-=bw*scale*.45;y-=bh*scale*.23}
   }
   if(screen){
     y-=bh*scale*.39;
     if(!mobile)x=Math.min(x,$(".monitor .tag").getBoundingClientRect().left-bw*.52);
   }
   if(tea){
     const label=$(".mug .tag").getBoundingClientRect();
     x=mobile?Math.min(r.right-bw*.50,x):Math.max(x,label.right+bw*.37);
     y=Math.max(y,label.bottom+bh*scale*.42);
   }
   if(book&&mobile)x-=bw*.05;
   const dx=x-(b.left+bw/2),dy=y-(b.top+bh/2);
   const lean=dog?9:tea?-14:book?-6:0;
   const arc=Math.min(r.height*.135,90);
   const path=[
     {transform:"translate(0,0) scale(1) rotate(0)"},
     {transform:`translate(${dx*.29}px,${dy*.24-arc}px) scale(${scale}) rotate(${dx>0?11:-11}deg)`,offset:.31},
     {transform:`translate(${dx*.87}px,${dy*.93-arc*.47}px) scale(${scale}) rotate(${-lean*.3}deg)`,offset:.77},
     {transform:`translate(${dx}px,${dy}px) scale(${scale}) rotate(${lean}deg)`}
   ];
   const instant=reduced.matches;
   const transit=instant?0:Math.round(Math.min(1700,850+Math.hypot(dx,dy)*1.15));
   const hold=instant?2450:dog?3650:book?4350:3250;
   const fly=(back=false)=>{
     flight?.cancel();
     flight=bot.animate(path,{duration:Math.max(1,transit),direction:back?"reverse":"normal",fill:"forwards",easing:"ease-in-out"});
     if(instant)flight.finish();
   };
   fly();
   alarm=setTimeout(()=>{
     host.dataset.action=key;
     if(dog){
       const wake=()=>{
         puppy.pet();tone(659,.018,.17,0);tone(988,.015,.32,.14);
         const from=path[3];
         path[3]={transform:`translate(${dx+upX-x}px,${dy+upY-y}px) scale(${scale}) rotate(${lean}deg)`};
         if(!instant){
           flight.cancel();
           flight=bot.animate([from,path[3]],{duration:345,easing:"ease-out",fill:"forwards"});
         }
         reaction.textContent="♥";
         reaction.className=screen?"on-monitor":key;
         reaction.style.left=(noseX-bw*.06)+"px";
         reaction.style.top=(noseY-bh*.74)+"px";
         reaction.hidden=false;
       };
       if(instant)wake();else contact=setTimeout(wake,425);
       return;
     }
     praful.cue(key);
     if(book){tone(392,.012,.25,.1);tone(523,.014,.35,1.6)}
     if(tea){tone(988,.014,.35,.12);tone(1480,.009,.34,.14)}
     if(screen){tone(831,.014,.19,.15);tone(1046,.012,.29,.36)}
     reaction.textContent=goal.glyph;
     reaction.className=screen?"on-monitor":key;
     reaction.style.left=(x+(book?-1:1)*bw*.39)+"px";
     reaction.style.top=(y-bh*.48)+"px";
     reaction.hidden=false;
   },transit);
   returnTimer=setTimeout(()=>{
     delete host.dataset.action;
     reaction.hidden=true;
     if(!instant)fly(true);
   },transit+hold);
   endTimer=setTimeout(stop,2*transit+hold+20);
   index=(stops.indexOf(key)+1)%stops.length;
   next=performance.now()+2*transit+hold+(manual?16500:13000);
 }
 function pause(ms=5600){
   stop();next=performance.now()+ms;
 }
 document.addEventListener("roompause",()=>pause());
 document.addEventListener("visibilitychange",()=>pause());
 window.addEventListener("resize",()=>pause());
 reduced.addEventListener("change",()=>pause());
 modal.addEventListener("close",()=>{next=performance.now()+6700});
 all("[data-visit]").forEach(btn=>btn.onclick=()=>{
   kumo.stay();tour(btn.dataset.visit,true);
 });
 setInterval(()=>{
   if(reduced.matches||performance.now()<next||blocked()||host.dataset.visit||$("#kumo").matches(":focus-visible"))return;
   if($("#kumo").getAnimations().length||matchMedia("(hover:hover)").matches&&$("#kumo").matches(":hover"))return;
   tour(stops[index]);
 },600);
})();
