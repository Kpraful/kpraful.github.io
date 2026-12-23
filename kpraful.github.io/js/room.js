"use strict";
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const icon=id=>`<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const room=$("#room"),modal=$("#panel"),body=$("#body");
const ctx=$("#weather").getContext("2d");
function clearSky(){ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)}
const glints=Array.from({length:32},()=>[Math.random()*1672,Math.random()*775,Math.random()*7]);
let last=0,frame=0;
function animate(ms){
 if(reduced.matches||document.hidden)return;
 frame=requestAnimationFrame(animate);
 if(modal.open||$("#places").open||ms-last<40)return;
 last=ms;
 const t=ms/1000;
 clearSky();weatherSystem.draw(ctx,t);
 ctx.fillStyle="#ffcf77";
 for(let [x,y,phase] of glints){
   ctx.globalAlpha=.31+.3*Math.cos(phase+t);
   ctx.beginPath();ctx.arc(x*ctx.canvas.width/1672+22*Math.sin(phase+t*.22),y*ctx.canvas.height/941+45*Math.sin(phase+t*.24),.6+phase*.14,0,7);ctx.fill()
 }
 if(room.dataset.cup!=="held")for(let i=0;i<3;i++){
   let f=(t*.39+i/3)%1;
   ctx.globalAlpha=.28*Math.sin(Math.PI*f);
   const x=(studio.mobile?754:1073)+Math.sin(t*1.8+i)*5,y=(studio.mobile?1114:558)-64*f;
   ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-17,y-10,x+17,y-18,x,y-27);
   ctx.strokeStyle="#fff5e8";ctx.lineWidth=3+f*6;ctx.stroke();
 }
 ctx.globalAlpha=1;
}
function resetMotion(){
 cancelAnimationFrame(frame);clearSky();
 if(!document.hidden&&!reduced.matches)frame=requestAnimationFrame(animate);
 else weatherSystem.draw(ctx,0);
}
document.addEventListener("visibilitychange",resetMotion);
reduced.addEventListener("change",resetMotion);resetMotion();

const games={
 coffee:{name:"The iced coffee test",icon:"cup",color:"#ffbf80",intro:"Test a drink before launch",label:"AI · Virtual survey",
 goal:"Can you get at least 70 of 100 shoppers to say yes? Pick a recipe and a price, then ask the virtual panel.",
 build:"I built an app that uses past surveys to simulate how shoppers might react to a new product. I grouped about 6,000 people into 250–300 profiles, cutting model cost per question roughly 20×.",play:playCoffee},
 cloud:{name:"The cloud budget",icon:"server",color:"#81e5c1",intro:"Keep five clients within budget",label:"Backend · Azure",
 goal:"You have $12,000 for six months. Move clients onto one shared server. Client E needs a dedicated machine.",
 build:"I designed an Azure platform for 10,000+ users. Up to five clients could share one server, each with a private database. I brought the six-month cost per client down from $6,000 to $1,200–$2,000.",play:playCloud},
 audit:{name:"Catch the error",icon:"spark",color:"#a1d3ff",intro:"Beat the upload checker",label:"AI · File diagnostics",
 goal:"Find the two bad totals before the upload goes through. Each total should equal units sold × unit price.",
 build:"I built an AI agent that checks research files before processing. It verifies warnings against the original file, catching about 90% of observed errors across five upload types in under 90 seconds.",play:playAudit},
 bid:{name:"Win the tender",icon:"book",color:"#ffa8af",intro:"Find the right team for a city bid",label:"AI · Proposal assistant",
 goal:"A city needs a bus pilot lead and a rider research lead. Pick two people whose project work proves they can do the job.",
 build:"I built a public sector proposal assistant from tender qualification through staffing. I made the shortlist show the exact lines in each person’s CV that backed up the match.",play:playBid},
 radar:{name:"Financial detective",icon:"finance",color:"#c9baff",intro:"Spot a gap between insurers",label:"AI · Insurer analysis",
 goal:"Harbor loses ₹2 for every ₹100 in premiums. Bay earns ₹8. Which cost explains the entire ₹10 difference?",
 build:"I built an insurer analysis app from the Python scoring pipeline through seven Claude views and a PowerPoint export. Analysts can trace every comparison back to the same reviewed financial data.",play:playRadar}
};
const earned=new Set((studio.storage.get("games")||"").split(",").filter(id=>Object.hasOwn(games,id)));
let current="",completed=false;
function stars(){
 $("#counter").innerHTML=`<span class="earned" aria-hidden="true">${Object.keys(games).map((id,i)=>`<span class="${i>=earned.size?"empty":""}">${icon("star")}</span>`).join("")}</span> ${earned.size}/5`;
 $("#counter").setAttribute("aria-label",earned.size+" of 5 stars earned");
}
function arcade(){
 stars();
 body.innerHTML=`<h2 id="heading">Project arcade</h2><p class="lede">${earned.size===5?"You earned every star. Pick any game to play again.":"Pick a challenge. Each one is based on a product I built."}</p>
 <div class="list">${Object.entries(games).map(([id,g])=>`<button class="choice" style="--tint:${g.color}" data-open="${id}"><span class="tile">${icon(g.icon)}</span><span><b>${g.name}</b><small>${g.intro}</small></span>${icon(earned.has(id)?"tick":"arrow")}${earned.has(id)?'<span hidden>Completed</span>':""}</button>`).join("")}</div>`;
}
function historyPage(){
 body.innerHTML=`<h2 id="heading">From Pune to BCG X</h2><div class="timeline">
 <section><time>2018 – 2022 · Pune</time><h3>Learning to build for people</h3><p>While studying computer engineering, I reached the national finals of Smart India Hackathon in 2020. At Upanyas, I built features that let writers save and resume drafts.</p></section>
 <section><time>July 2022 – July 2025</time><h3>Infosys</h3><p>I built a self-service app for virtual machines that cut manual setup work by about 40%. I also expanded a Python library and raised test coverage from 20% to 70%.</p></section>
 <section><time>July 2025 onward</time><h3>BCG X</h3><p>I build AI products for market research, public sector bids and insurance. I also built the Azure platform that cut new client setup from 7–10 days to 1–2 hours.</p></section>
 </div><button class="action" data-open="arcade">${icon("game")} Play a project</button>`;
}
function hello(){
 body.innerHTML=`<div class="chai-pair" aria-hidden="true"><i>Chai.py</i><i>Yours</i></div>
 <h2 id="heading">Join me for chai?</h2><p class="lede">If you’re building something interesting or want to talk about a role, I’d love to hear from you.</p>
 <div class="list">
 <a class="link" href="mailto:prafulkatare6@gmail.com">${icon("mail")}prafulkatare6@gmail.com${icon("arrow")}</a>
 <a class="link" href="https://in.linkedin.com/in/prafulkatare" target="_blank" rel="noopener noreferrer">LinkedIn${icon("arrow")}</a>
 <a class="link" href="https://github.com/Kpraful" target="_blank" rel="noopener noreferrer">GitHub${icon("arrow")}</a>
 </div>`;
}
function openPanel(id,restore=null){
 kumo.pause();
 const g=games[id],isWork=Boolean(work[id]);
 const switching=modal.open&&isWork&&work[current]&&!restore;
 overviewReturn=g&&modal.open&&work[current]?{
   id:current,game:id,scroll:modal.scrollTop,
   expanded:all(".case-head").flatMap((b,i)=>b.getAttribute("aria-expanded")==="true"?[i]:[])
 }:null;
 current=id;completed=false;
 modal.classList.toggle("work",isWork);
 modal.dataset.view=id;
 $("#workbar").hidden=!isWork;
 $("#return span").textContent=overviewReturn?(overviewReturn.id==="backend"?"Backend":"AI"):"Arcade";
 $("#return").hidden=!g;
 $("#counter").hidden=id!=="arcade"&&!g;
 body.style.setProperty("--tint",g?.color||"#ffcf77");
 if(g){
   stars();
   body.innerHTML=`<div class="meta">${g.label} · Sample data</div><h2 id="heading">${g.name}</h2>
   <p class="lede">${g.goal}</p><div class="game"><div id="play"></div><div id="feedback" role="status"></div></div>
   <p class="result"><b>My project</b>　${g.build}</p><button hidden class="action" data-open="arcade">${icon("game")} More games</button>`;
   g.play($("#play"));
 }else if(isWork)workPage(id,restore);
 else if(id==="arcade")arcade();
 else if(id==="hello")hello();
 else if(id==="history")historyPage();
 else if(id==="secret")dream();
 kumo.aside(id);
 if(!modal.open)modal.showModal();
 $("#heading").tabIndex=-1;
 const destination=restore?$(`.try[data-open="${restore.game}"]`):switching?$('.categories [aria-pressed=true]'):$("#heading");
 destination.focus({preventScroll:true});modal.scrollTop=restore?.scroll||0;
}
function feedback(win,msg){
 const field=$("#feedback");
 field.classList.toggle("won",win);
 field.innerHTML=(win?`<span class="win">${icon("star")} Challenge cleared</span>`:"")+msg;
 if(win&&!completed){
    completed=true;earned.add(current);studio.storage.put("games",[...earned].join(","));stars();chime();
    const more=body.querySelector(".action");
    more.hidden=false;
    if(earned.size===5)more.innerHTML=icon("star")+" All five complete · Arcade";
    if(!reduced.matches)burst(field);
    if(!reduced.matches)field.animate([{transform:"translateY(5px)",opacity:0},{opacity:1}],{duration:260});
 }
}
function pressed(el){return el.getAttribute("aria-pressed")==="true"}
function toggle(el,v=!pressed(el)){el.setAttribute("aria-pressed",String(v))}
function playCoffee(play){
 play.innerHTML=`<div class="concept"><div id="can">${coffeeCan("#ffbb72")}</div><div class="switches">
 <div class="row" role="group" aria-label="Recipe"><button aria-pressed="true">Classic</button><button aria-pressed="false">Low sugar</button></div>
 <div class="row" role="group" aria-label="Price"><button aria-pressed="true">₹99</button><button aria-pressed="false">₹149</button></div>
 </div></div><button class="main" id="survey">Ask 100 shoppers ${icon("arrow")}</button><div id="readout"></div>`;
 let sugar=0,price=0;
 all(".switches button").forEach((b,i)=>b.onclick=()=>{
   [...b.parentElement.children].forEach(x=>toggle(x,x===b));
   if(i<2)sugar=i;else price=i-2;
   $("#can").innerHTML=coffeeCan(sugar?"#75ddc4":"#ffbb72");
   $("#readout").replaceChildren();feedback(false,"");
 });
 $("#survey").onclick=()=>{
   const [a,b]=[[80,45],[55,20],[85,60],[60,35]][2*sugar+price];
   const y=(a*60+b*40)/100;
   $("#readout").innerHTML=`<strong>${y}%</strong><span>estimated yes · goal 70%</span><div class="meter"><i style="width:${y}%"></i></div><span>${Math.round(a*.6)} regular buyers + ${Math.round(b*.4)} occasional buyers</span>`;
   feedback(y>=70,y>=70?"The low-sugar can at ₹99 is worth a real taste test.":price?"Interest drops at ₹149. Try a lower price.":"Close! Occasional buyers might prefer less sugar.");
 };
}
function playCloud(play){
 play.innerHTML=`<div id="meters"></div><div id="rack">${["A","B","C","D","E"].map(x=>`<button aria-pressed="false" aria-label="Share server for client ${x}">${x}${icon("server")}<small>Private</small></button>`).join("")}</div>
 <p class="how">Tap a client to share a server or move back. Each server costs $6,000. Databases stay separate.</p>`;
 function update(){
    const racks=all("#rack button"),count=racks.filter(pressed).length,servers=5-count+(count?1:0);
    $("#meters").innerHTML=`<strong>$${(6000*servers).toLocaleString("en-US")}</strong>${servers} servers`;
    if(pressed(racks[4]))return feedback(false,"Client E needs its own server. Tap E to move it back.");
    feedback(servers===2,servers===2?"Four clients share one server and E keeps its own. You saved $18,000 in this example.":count===1?"One client is ready to share. Add another to start saving.":count?"Keep going. You can share more capacity.":"");
 }
 all("#rack button").forEach(b=>b.onclick=()=>{toggle(b);b.querySelector("small").textContent=pressed(b)?"Shared":"Private";update()});
 update()
}
function pairGame(play,html,solution,yes,no){
 play.innerHTML=html+`<button class="main" id="check">Check my picks ${icon("tick")}</button>`;
 const options=all("#play [aria-pressed]");
 options.forEach(b=>b.onclick=()=>{toggle(b);feedback(false,"")});
 $("#check").onclick=()=>{
   const picked=options.flatMap((b,i)=>pressed(b)?[i]:[]);
   if(picked.length!==2)return feedback(false,"Pick exactly two. Tap again to undo a pick.");
   const win=picked.join()===solution.join();feedback(win,win?yes:no);
 }
}
function playAudit(play){
 const records=[[8,20,160],[5,30,130],[4,40,160],[6,25,125]];
 pairGame(play,`<div class="matrix"><span>Units</span><span>Price</span><span>Total</span>
 ${records.map(([a,b,c],i)=>`<span>${a}</span><span>₹${b}</span><button aria-label="Row ${i+1} total ₹${c}" aria-pressed="false">₹${c}</button>`).join("")}</div>`,[1,3],"You spotted both. Rows 2 and 4 should each show ₹150.","Check the multiplication in each row. The two correct totals happen to match.");
}
function playBid(play){
 const people=[["Anya","Wrote about transport pilots for the city newsletter."],["Taylor","Led a two-route bus pilot and tracked travel times."],["Sam","Ran rider interviews and designed a passenger survey."],["Milan","Designed signs for a new bus terminal."]];
 pairGame(play,`<div class="roster">${people.map(([n,v])=>`<button aria-pressed="false">${n}<small>${v}</small></button>`).join("")}</div>`,[1,2],"Taylor ran a pilot. Sam led rider research. Both CVs show direct evidence.","Look for people who personally ran the pilot or the research.");
}
function playRadar(play){
 play.innerHTML=`<div class="matrix"><span>Insurer</span><span>Harbor</span><span>Bay</span>${[["Claims",78,68],["Wages",16,16],["Other",8,8]].map(([k,x,y])=>`<span>${k}</span><span>₹${x}</span><span>₹${y}</span>`).join("")}</div>
 <div class="row" style="margin-top:14px">${["Claims","Wages","Other"].map(v=>`<button aria-pressed="false">${v}</button>`).join("")}</div>`;
 const options=all("#play button");
 options.forEach((b,i)=>b.onclick=()=>{options.forEach(x=>toggle(x,x===b));feedback(!i,i?"Both insurers have the same expense here. Try a different row.":"Harbor pays ₹10 more in claims for every ₹100 of premiums. That explains the entire gap.")})
}
document.addEventListener("click",e=>{
 const start=e.target.closest("[data-open]");
 if(start)openPanel(start.dataset.open)
});
$("#close").onclick=()=>modal.close();
$("#return").onclick=()=>overviewReturn?openPanel(overviewReturn.id,overviewReturn):openPanel("arcade");
modal.addEventListener("click",e=>{
 if(e.target!==modal)return;
 const b=modal.getBoundingClientRect();
 if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom)modal.close()
});

function coffeeCan(color){
  return `<svg class="drink" aria-hidden="true" viewBox="0 0 94 114">
    <defs>
      <linearGradient id="foil"><stop stop-color="#74939f"/><stop offset=".22" stop-color="#fafaea"/><stop offset=".68" stop-color="#d9f3ea"/><stop offset="1" stop-color="#677e89"/></linearGradient>
      <linearGradient id="glint"><stop stop-color="#563b4222"/><stop offset=".19" stop-color="#fffdfa55"/><stop offset=".46" stop-color="#fffdfa00"/><stop offset="1" stop-color="#39233050"/></linearGradient>
    </defs>
    <circle cx="47" cy="55" r="41" fill="#284a56"/><ellipse cx="49" cy="105" rx="31" ry="5" fill="#091520"/>
    <g transform="rotate(-9 45 55)">
      <path fill="url(#foil)" d="M27 9H67V14L72 22V94L67 102H27L22 94V22L27 14Z"/>
      <rect x="22" y="21" width="50" height="74" rx="4" fill="${color}"/>
      <path d="M22 77L37 63 50 73 63 57 72 68V95H22Z" fill="#784237"/>
      <path d="M22 83Q33 67 52 79T72 78V95H22Z" fill="#392e37"/>
      <circle cx="47" cy="45" r="16" fill="#fff1ce"/>
      <ellipse cx="47" cy="45" rx="7" ry="11" transform="rotate(33 47 45)" fill="#68392a"/>
      <path d="M52 36Q43 40 47 46T41 54" fill="none" stroke="#ffe0a6" stroke-width="1.7"/>
      <rect x="22" y="21" width="50" height="74" rx="4" fill="url(#glint)"/>
      <g fill="url(#foil)"><rect x="25" y="8" width="44" height="5" rx="2"/><rect x="26" y="99" width="42" height="4" rx="2"/></g>
    </g>
    <path d="M12 16l2 6 6 2-6 2-2 6-2-6-6-2 6-2zm70 41 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffe59c"/>
  </svg>`
}

function dream(){
 const buildings=Array.from({length:22},(_,i)=>{
   const x=i*22,h=19+Math.floor(55*Math.sin(7+i*.82)**2);
   const lights=Array.from({length:Math.floor(h/10)},(_,n)=>[3,11].map((dx,j)=>((n*3+i+j)%5<2)?`<rect x="${x+dx}" y="${168-h+n*10}" width="4" height="5" fill="#eeb573" opacity=".7"/>`:"").join("")).join("");
   return `<path d="M${x} 185v-${h+20}h20V185" fill="#232342"/>${lights}`
 }).join("");
 const nightSky=Array.from({length:53},(_,i)=>`<circle cx="${(i*77)%470}" cy="${i*i*33%119}" r="${i%4===0?1.4:.7}" fill="#fcf6db"/>`).join("");
 body.innerHTML=`<div class="meta">A secret in the studio</div><h2 id="heading">The puppy’s dream</h2>
 <p class="lede">Catch three stars to light up the rooftops.</p>
 <div id="sky">
 <svg viewBox="0 0 470 215" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#1d315f"/><stop offset=".55" stop-color="#7965ae"/><stop offset="1" stop-color="#faa179"/></linearGradient></defs>
 <rect width="470" height="215" fill="url(#dusk)"/>${nightSky}
 <path fill="#ffe9b5" d="M390 15a28 28 0 1 0 33 35 32 32 0 0 1-33-35"/>
 <path fill="#484779" d="M0 135L46 97 79 105 144 63 225 116 260 99 310 130 387 87 470 110V214H0Z"/>
 <path fill="#35345e" d="M0 104L55 128 127 98 167 124 200 119 257 77 334 129 422 110 470 132V214H0Z"/>
 ${buildings}
 <path d="M0 166Q160 159 253 163T470 157V215H0Z" fill="#13172b"/>
 <path d="M0 170L470 161M0 190L470 179" stroke="#fcaa7d" stroke-width="2"/>
 <path d="M0 180L480 170" stroke="#865e61" stroke-width="12" stroke-dasharray="4 17"/>
 </svg>
 <div id="sleepy">${icon("mark")}</div>
 ${[14,46,72].map((x,i)=>`<button aria-label="Catch star ${i+1}" style="left:${x}%;top:${[21,10,31][i]}%;animation-delay:-${i}s">${icon("star")}</button>`).join("")}
 </div><p id="message" role="status">0 / 3 stars</p>
 <button hidden class="action" data-open="arcade">${icon("game")} Visit the arcade</button>`;
 let count=0;
 all("#sky button").forEach((b,i)=>b.onclick=()=>{
   b.hidden=true;count++;tone(523.25*Math.pow(2,count/5),.095,.48,0);
   $("#sleepy").style.left=[14,46,72][i]+"%";
   $("#message").textContent=count+" / 3 stars";
   if(count===3){
     $("#sky").classList.add("sunrise");
     $("#message").textContent="3 / 3 stars · Look who’s awake and wagging!";
     body.querySelector(".action").hidden=false;
     puppy.reward();
   }
 });
}
let sound=null,enabled=false,notesTimer,beat=0;
function tone(f,v,d,delay){
 if(!enabled||!sound||sound.state!=="running")return;
 const at=sound.currentTime+delay,osc=sound.createOscillator(),gain=sound.createGain();
 osc.type="sine";osc.frequency.value=f;gain.gain.setValueAtTime(.0001,at);
 gain.gain.exponentialRampToValueAtTime(v,at+.038);gain.gain.exponentialRampToValueAtTime(.0001,at+d);
 osc.connect(gain).connect(sound.destination);osc.start(at);osc.stop(at+d+.1);
}
function chime(){[523.25,659.25,784,1046.5].forEach((hz,i)=>tone(hz,.046,.45,i*.085))}
function piano(){
 if(!enabled||document.hidden)return;
 const chords=[[41,53,57,60,64],[40,52,55,59,62],[38,50,53,57,60],[36,48,52,55,59]];
 const notes=chords[Math.floor(beat/4)%4],hz=n=>440*Math.pow(2,(n-69)/12);
 if(beat%4===0)notes.forEach((n,i)=>tone(hz(n),i?.026:.037,3.4,i*.053));
 if(beat%4!==0)tone(hz(notes[[2,3,2,1,4,3,1,4][beat%8]]+12),.019,1.55,.08);
 weatherSystem.wildlife(beat);beat++;
}
// A saved preference is not proof that the browser has allowed playback.
const soundButton=$("#sound"),musicChoice=$("#music-choice");
let musicWanted=studio.storage.get("music")==="on";
function syncMusic(){
 const playing=Boolean(musicWanted&&!document.hidden&&sound?.state==="running");
 if(playing===enabled)return;
 enabled=playing;
 clearInterval(notesTimer);
 if(enabled){piano();notesTimer=setInterval(piano,850)}
 toggle(soundButton,enabled);toggle(musicChoice,enabled);
 soundButton.innerHTML=icon(enabled?"on":"muted")+"<span>Sound "+(enabled?"on":"off")+"</span>";
 soundButton.setAttribute("aria-label",enabled?"Mute music and ambient sounds":"Play music and ambient sounds");
 musicChoice.querySelector("span").textContent=enabled?"Mute music":"Play music";
}
function applyMusic(){
 if(!musicWanted||document.hidden){
   if(sound)sound.suspend().then(syncMusic,syncMusic);
   syncMusic();
   return;
 }
 try{
   if(!sound){
     sound=new AudioContext();
     sound.addEventListener("statechange",syncMusic);
     weatherSystem.connect(sound);
   }
   // A blocked resume can stay pending. Leave both play controls available
   // for a real click, even if the first request never settles.
   sound.resume().then(syncMusic,syncMusic);
   syncMusic();
 }catch{
   if(!window.AudioContext){
     soundButton.disabled=musicChoice.disabled=true;
     soundButton.setAttribute("aria-label","Audio unavailable");
     musicChoice.querySelector("span").textContent="No audio";
   }
 }
}
function changeMusic(){
 musicWanted=!enabled;
 studio.storage.put("music",musicWanted?"on":"off");
 applyMusic();
 if(musicWanted)praful.cue("listen");
}
soundButton.onclick=musicChoice.onclick=changeMusic;
document.addEventListener("visibilitychange",applyMusic);
applyMusic();

function burst(field){
 for(let i=0;i<12;i++){
   const dot=document.createElement("span");
   dot.style.cssText="position:absolute;left:50%;bottom:22%;pointer-events:none;color:"+["#ffca77","#84edd6","#ffadb9"][i%3];
   dot.innerHTML=icon("star");
   field.append(dot);
   const x=(i-5.5)*30,h=60+Math.random()*75;
   dot.animate([{transform:"scale(0)"},{transform:`translate(${x*.7}px,-${h}px) scale(.84) rotate(120deg)`,offset:.55},{transform:`translate(${x}px,-${h*.4}px) scale(.05) rotate(215deg)`,opacity:0}],{duration:730+Math.random()*250,easing:"ease-out"}).onfinish=()=>dot.remove();
 }
}
