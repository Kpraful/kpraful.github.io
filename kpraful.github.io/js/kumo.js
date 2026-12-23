"use strict";
const kumo=(()=>{
 const host=$("#host"),bot=$("#kumo"),speech=$("#speech"),answers=$("#answers"),places=$("#places");
 const {storage}=studio;
 const gap=30*60*1000;
 const replies=[];
 let profile={},welcomeTimer,closeTimer,idleTimer,changes=0,sawIdle=false,landingPending=true;
 function read(){
   try{const saved=JSON.parse(storage.get("visitor"));if(saved&&typeof saved==="object"&&!Array.isArray(saved))profile=saved}catch{}
 }
 function save(){storage.put("visitor",JSON.stringify(profile))}
 function glide(start,arrival=false){
   if(reduced.matches)return;
   const end=bot.getBoundingClientRect();
   const dx=start.x+start.width/2-end.x-end.width/2;
   const dy=start.y+start.height/2-end.y-end.height/2;
   if(Math.hypot(dx,dy)<12)return;
   bot.getAnimations().forEach(a=>a.cancel());
   bot.animate([
     {transform:`translate(${dx}px,${dy}px) scale(${arrival ? .16 : 1}) rotate(-8deg)`,opacity:arrival?0:1},
     {transform:`translate(${dx*.52}px,${dy*.47-24}px) rotate(5deg)`,opacity:1,offset:.46},
     {transform:"translateY(-4px) rotate(-3deg)",offset:.85},
     {transform:"none"}
   ],{duration:arrival?750:340,easing:"ease-out"});
 }
 function hide(){
   const wasSpeaking=!speech.hidden,origin=bot.getBoundingClientRect();
   host.classList.remove("waiting","landing");
   clearTimeout(closeTimer);
   while(replies.length)clearTimeout(replies.pop());
   host.classList.remove("speaking","reply");
   speech.hidden=true;
   if(wasSpeaking)glide(origin);
 }
 function pause(){
   document.dispatchEvent(new Event("roompause"));
   clearTimeout(welcomeTimer);clearTimeout(idleTimer);hide()
 }
 function say(text,choices=false,duration=7400){
   if(modal.open||places.open||document.hidden)return;
   const arrival=host.classList.contains("waiting");
   const origin=(arrival?$(".monitor"):bot).getBoundingClientRect();
   pause();
   const parts=text.split("|");
   $("#line").replaceChildren();
   parts.forEach((line,i)=>{
     const name=document.createElement("b"),part=document.createElement("p");
     // Highlight the name inside the introduction instead of saying it twice.
     if(i===0&&line.includes("I’m Kumo")){
       const [start,end]=line.split("I’m Kumo");
       const intro=document.createElement("strong");
       intro.textContent="I’m Kumo";
       part.append(start,intro,end);
     }else{
       name.textContent=i===1?"Praful":"Kumo";
       part.append(name,document.createTextNode(line));
     }
     // Let Praful answer in time with his gesture. Keep the whole exchange
     // immediately readable when motion is reduced.
     const append=()=>$("#line").append(part);
     if(i===0||reduced.matches)append();
     else replies.push(setTimeout(append,i===1?1510:3240));
   });
   host.classList.add("speaking");host.classList.toggle("reply",!choices);
   speech.hidden=false;answers.hidden=!choices;
   if(arrival)host.classList.add("landing");
   glide(origin,arrival);
   closeTimer=setTimeout(function clearReply(){
     if(document.hidden||speech.matches(":focus-within")||(matchMedia("(hover:hover)").matches&&speech.matches(":hover")))closeTimer=setTimeout(clearReply,1500);
     else {hide();idle()}
   },choices?16000:duration);
 }
 function introduction(){
   const hello="Hey, stranger! I’m Kumo, Praful’s AI sidekick.";
   if(studio.mobile||innerHeight<500)return hello;
   return hello+(studio.id==="home"
     ?" He picked Gwalior Fort. I picked the music."
     :" He gave me the weather controls. I added a few countries.");
 }
 function greet(elapsed,downloaded){
   if(!profile.met)return introduction();
   if(elapsed>=30*86400000)return "Well, well, well. Look who remembered we exist.";
   if(downloaded)return "Oh, you’re back! Should I get Praful to wear something more formal?";
   if(profile.visits===2)return "You’re back! Praful, put the kettle on.|Already did.";
   if(profile.visits===3)return "At this point, I think you deserve your own chair.";
   if(profile.visits===5)return "Be honest. Are you here for Praful or the dog?";
   return ["I saved your seat. The puppy tried to claim it twice.","Welcome back! I kept your view just as you left it.","You’re just in time for chai.|You say that every time.|Am I ever wrong?"][profile.visits%3];
 }
 function idle(){
   clearTimeout(idleTimer);
   if(!sawIdle&&!profile.quiet&&!document.hidden&&!modal.open&&!places.open)idleTimer=setTimeout(()=>{
     if(!speech.hidden||document.hidden||modal.open||places.open||!$("#weather-list").hidden||host.dataset.visit){idle();return}
     sawIdle=true;
     say("He’s been debugging the same thing since…|Kumo.|Beautiful weather today, isn’t it?");
     praful.cue("joke");
   },90000);
 }
 function activity(){
   if(document.hidden)return;
   const now=Date.now();
   read();
   const elapsed=now-(Number(profile.last)||0);
   // Welcome each page arrival. A reload still belongs to the same visit.
   const newVisit=!profile.last||elapsed>=gap;
   if(newVisit){
     profile.visits=(Number.isSafeInteger(profile.visits)?profile.visits:0)+1;
     profile.quiet=false;
     sawIdle=false;
   }
   if(landingPending||newVisit){
     landingPending=false;
     const line=newVisit?greet(elapsed,profile.resume):introduction();
     if(newVisit)profile.resume=false;
     clearTimeout(welcomeTimer);
     if(!reduced.matches&&!modal.open&&!places.open&&$("#weather-list").hidden)host.classList.add("waiting");
     welcomeTimer=setTimeout(()=>{
       if(document.hidden)landingPending=true;
       if(document.hidden||modal.open||places.open||!$("#weather-list").hidden){
         host.classList.remove("waiting");return;
       }
       say(line,true);
       if(room.dataset.pose!=="sleep")praful.cue(line.includes("kettle")||line.includes("chai")?"chai":"welcome");
       read();profile.met=true;save();
     },reduced.matches?350:960);
   }
   profile.last=now;save();idle();
 }
 // Record actual activity. A hidden tab or a running animation cannot extend a visit.
 ["pointerdown","keydown","wheel"].forEach(type=>document.addEventListener(type,activity,{passive:true,capture:true}));
 let moved=0;
 document.addEventListener("pointermove",()=>{
   if(Date.now()-moved>15000){moved=Date.now();activity()}
 },{passive:true});
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)activity()});
 window.addEventListener("pageshow",e=>{if(e.persisted)activity()});
 function dismiss(){
   pause();read();profile.met=true;profile.quiet=true;save();
   bot.focus({preventScroll:true});
 }
 $("#quiet").onclick=dismiss;
 document.addEventListener("keydown",e=>{
   if(e.key==="Escape"&&!speech.hidden&&$("#weather-list").hidden&&!modal.open&&!places.open)dismiss();
 });
 $("#climate").addEventListener("click",()=>{pause();idle()});
 $("#climate").addEventListener("keydown",e=>{if(e.key==="ArrowDown")pause()});
 const entries=Object.entries(studio.places);
 for(const [key,place] of entries){
   const button=document.createElement("button");
   button.dataset.place=key;
   button.innerHTML=`<canvas width="420" height="208" aria-hidden="true"></canvas><span><small>${place.mood}</small>${place.name}</span><i>${icon("tick")}</i>`;
   button.onclick=()=>travel(key);
   $("#destinations").append(button);

 }
 let previewsReady=false;
 function prepareViews(){
   if(previewsReady)return;
   previewsReady=true;
   all("#destinations button").forEach(button=>{
     studio.thumb(button.querySelector("canvas"),button.dataset.place);
   });
 }
 function explore(){
   prepareViews();
   pause();
   read();profile.met=true;save();
   all("#destinations button").forEach(b=>toggle(b,b.dataset.place===studio.id));
   places.showModal();
   $("#stay").focus({preventScroll:true});
   places.scrollTop=0;
 }
 function stay(){places.close();bot.focus({preventScroll:true});idle()}
 function travel(id){
   pause();
   if(places.open)stay();
   studio.choose(id);
   read();profile.met=true;save();
   if(!reduced.matches)$("#vista").animate([{filter:"brightness(.74)"},{filter:"brightness(1)"}],{duration:480,easing:"ease-out"});
   tone(659,.028,.4,0);tone(987.77,.022,.5,.11);
   changes++;
   bot.focus({preventScroll:true});
   if(room.dataset.weather!==studio.places[id].weather){
     praful.play();return;
   }
   say(changes===5?"Five stops already. Good thing I packed a spare battery.":studio.places[id].line);
   praful.arrive();
 }
 bot.onclick=explore;
 $("#stay").onclick=$("#here").onclick=stay;
 places.addEventListener("click",e=>{
   const b=places.getBoundingClientRect();
   if(e.target===places&&(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom))stay()
 });
 places.addEventListener("close",idle);
 all("[data-explore]").forEach(b=>b.onclick=explore);
 all("[data-shuffle]").forEach(b=>b.onclick=()=>{
   const pool=entries.filter(([key])=>key!==studio.id&&key!=="home");
   travel(pool[Math.floor(Math.random()*pool.length)][0]);
 });
 function packing(){
   say("Wait, are we getting a new job? Should I start packing?");
   praful.cue("resume");
 }
 let pendingResume=false;
 all("a[download]").forEach(a=>a.addEventListener("click",()=>{
   read();profile.resume=true;save();
   if(modal.open)pendingResume=true;
   else packing();
 }));
 modal.addEventListener("close",()=>{
   if(pendingResume)packing();
   else if(current==="hello")praful.cue("chai");
   else if(current==="secret")praful.cue("puppy");
   else if(current==="backend"||current==="ai")praful.cue("monitor");
   pendingResume=false;
   idle();
 });
 const comments={
   ai:"Ah, my family history.",
   backend:"This is where he spends hours making things you’ll never see.",
   secret:"The only one in this room with a healthy work-life balance.",
   hello:"Yep, that’s tea. He even named the mug Chai.py."
 };
 function aside(id){
   if(!comments[id])return;
   const line=document.createElement("p");
   line.className="quip";line.innerHTML=icon("spark")+"<b>Kumo</b><span>"+comments[id]+"</span>";
   body.append(line);
 }
 activity();
 return {pause,aside,say,stay};
})();
