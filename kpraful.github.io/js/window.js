"use strict";
const studio=(()=>{
 const stage=document.querySelector("#room"),vista=document.querySelector("#vista"),fx=document.querySelector("#weather");
 const portrait=matchMedia("(max-aspect-ratio: 9/10)");
 const art=[...document.querySelectorAll("#art img")];
 const places={
  fuji:{name:"Mount Fuji",mood:"Peaceful",weather:"sunrise",frame:0,line:"Ah, Japan. He’s been meaning to visit. This is considerably cheaper."},
  coast:{name:"Coastal Japan",mood:"On holiday",weather:"sun",frame:1,line:"Praful wanted to work from the beach. Moving the ocean was easier than moving all those cables."},
  tokyo:{name:"Tokyo nights",mood:"In the zone",weather:"rain",frame:2,line:"He loves the rain. Provided he’s indoors and someone brings him tea."},
  alps:{name:"Swiss Alps",mood:"Cozy",weather:"snow",frame:3,line:"He wanted somewhere nobody could disturb him. Anyway, welcome!"},
  aurora:{name:"Northern lights",mood:"Starstruck",weather:"aurora",frame:4,line:"This one’s on his bucket list. Apparently, my simulation doesn’t count."},
  forest:{name:"Enchanted forest",mood:"Off the grid",weather:"sun",frame:5,line:"He asked for more trees. I’ve just learned he meant the ones in his algorithms."},
  kyoto:{name:"Kyoto in bloom",mood:"Dreamy",weather:"blossom",frame:6,line:"He asked me to make this place look like an anime. I think he was expecting superpowers too."},
  home:{name:"Home",mood:"Gwalior, India",landmark:"Gwalior Fort",weather:"rain",frame:"fort-rain",line:"Home sweet Gwalior. He asked for a room with a view. I gave him the whole fort."}
 };
 const storage={
   get(key){try{return localStorage.getItem("praful.room."+key)}catch{return null}},
   put(key,value){try{localStorage.setItem("praful.room."+key,value)}catch{}}
 };
 const saved=storage.get("place");
 let id=Object.hasOwn(places,saved)?saved:"home";
 // Follow the window trim, trailing leaves and monitor in each painting.
 const desktopGlass=new Path2D([
   "M303 178L319 159L324 158V193L316 209L324 213V270L319 270L318 233L300 222ZM298 259L312 253L320 267L318 282L325 294V368L311 352V326L296 337ZM293 351L305 343L315 366L325 373V427H293Z",
   "M350 135H378Q373 148 384 158L386 142Q397 153 408 149Q390 155 386 163Q400 177 417 161Q413 176 431 181Q436 169 429 156Q449 153 455 139Q455 163 467 160Q480 151 479 136H515Q517 149 533 159Q517 157 513 169Q524 182 538 175Q531 193 551 200Q542 184 549 178Q555 202 543 207Q522 209 516 228Q537 227 541 215Q520 236 522 255Q534 255 539 234Q545 245 552 250Q545 264 537 260Q522 276 544 279L542 300H350V274Q368 258 350 243Z",
   "M350 314H545L535 346L548 368V406H464V539H433V428H350V395L373 400L363 380L379 385L361 352L375 322Z",
   "M589 135H608Q607 150 596 158Q615 170 625 152Q616 173 589 185V406H693V539H1146L1137 508L1155 539L1167 513L1171 539H1180L1191 520L1186 539H1200V135H1180Q1184 162 1164 173Q1145 160 1154 145Q1136 149 1131 177Q1110 176 1117 152Q1105 171 1092 164Q1097 145 1106 135H1061Q1051 149 1066 158Q1049 161 1046 153Q1056 171 1035 185Q1021 172 1034 149Q1011 150 1001 135H849Q849 145 838 143Q835 134 822 135Q822 155 815 169Q811 185 793 193Q787 175 805 159Q784 162 775 151L783 135H714Q717 150 719 167Q734 173 718 190Q716 219 691 227Q687 205 707 199Q717 186 707 172Q695 187 679 176Q683 159 699 160Q680 158 679 135H660Q652 158 644 162L646 135Z",
   "M1220 135H1232L1238 152L1254 145L1261 180L1272 187L1279 216L1295 226L1303 250L1295 204L1283 184L1261 156L1260 135H1302L1312 207L1333 300H1220Z",
   "M1220 314H1336L1362 396V539H1342L1331 507L1346 526L1341 502L1322 483L1306 486L1293 462L1271 448L1253 458L1243 476L1220 479Z"
 ].join(" "));
 const mobileGlass=new Path2D("M16 213H36L16 228L23 251L38 230L46 245L40 268L54 286L70 253L60 229L78 216L89 232L99 213H230L244 234L261 213H290L287 224L301 213H530L541 224L546 213H925V946H136V928L142 886L161 899L146 849L155 859L147 828L125 814L98 813L91 784L69 771L69 748L37 756L43 732L16 738Z");
 // The smaller sheets are three skies high. The two evening views share
 // one sheet. Keep a small inset at the seam so neither sky bleeds through.
 const panoramas={
   "fuji-rain":["fuji-rain",0,1774,887],
   "fort-rain":["fort-rain",0,1774,887],
   "fort-sun":["fort-sun",0,1774,887],
   "fort-sunset":["fort-evening",0,1230,637],
   "fort-night":["fort-evening",641,1230,637]
 };
 // Canvas source images are hidden in the DOM. Request a painting only
 // when it is needed for the room, a weather change or a destination card.
 function loadArt(img){
   if(img.dataset.src){
     img.src=img.dataset.src;
     delete img.dataset.src;
   }
   return img;
 }
 function frame(i){
   if(typeof i==="string"){
     const [source,y,w,h]=panoramas[i];
     return [loadArt(document.getElementById(source)),0,y,w,h];
   }
   return [loadArt(art[Math.floor(i/3)]),2,(i%3)*512+4,1020,504];
 }
 function thumb(canvas,key){
   const c=canvas.getContext("2d");
   const source=frame(places[key].frame);
   const draw=()=>c.drawImage(...source,0,0,canvas.width,canvas.height);
   if(source[0].naturalWidth)draw();else source[0].addEventListener("load",draw,{once:true});
 }
 // Sky selection, menu and saved preferences share this catalogue.
 const views={
   home:{sun:"fort-sun",sunset:"fort-sunset",rain:"fort-rain",night:"fort-night"},
   fuji:{sunrise:0,blossom:9,rain:"fuji-rain",snow:10,night:11},
   coast:{sun:1,sunset:12,moon:13},
   tokyo:{rain:2,clear:14,snow:15},
   alps:{sun:16,snow:3,blizzard:17},
   aurora:{aurora:4,night:18},
   forest:{sun:5,rain:19,fireflies:20},
   kyoto:{blossom:6,rain:21,lanterns:22}
 };
 function preference(key){
   const saved=storage.get("weather."+key);
   return Object.hasOwn(views[key],saved)?saved:places[key].weather;
 }
 function paint(){
   const mobile=portrait.matches,weather=stage.dataset.weather||"rain";
   stage.dataset.place=id;
   const light=id==="tokyo"?"night":({aurora:"night",clear:"night",moon:"night",lanterns:"night",fireflies:"night",blizzard:"snow",blossom:"sun",sunrise:"sunset"})[weather]||weather;
   stage.dataset.light=light;
   const backdrop=document.getElementById("view-"+light);
   if(!mobile&&backdrop)loadArt(backdrop);
   const width=mobile?941:1672,height=mobile?1672:941;
   if(vista.width!==width){
     for(const el of [vista,fx]){el.width=width;el.height=height}
   }
   const c=vista.getContext("2d");
   const phoneEvening=mobile&&id==="home"&&(weather==="night"||weather==="sunset");
   const [img,x,y,w,h]=phoneEvening
     ?[loadArt(document.getElementById("fort-phone"))]
     :frame(views[id][weather]);
   // Retain the previous scene during the first download of a new view.
   if(!img.naturalWidth)return;
   c.clearRect(0,0,width,height);
   const i=views[id][weather];
   c.save();
   c.clip(mobile?mobileGlass:desktopGlass);
   if(id==="home"){
     // Keep the tiled palace between the wooden uprights on desktop.
     // On phones the evening art places the sun and moon clear of Kumo.
     if(phoneEvening){
       c.drawImage(img,0,weather==="night"?942:85,887,719,14,210,914,741);
     }else if(mobile){
       c.drawImage(img,456,y,h*914/741,h,14,210,914,741);
     }else{
       const cropH=w*415/1086;
       c.drawImage(img,x,y+Math.round(h*(weather==="night"?.094:.123)),w,cropH,283,131,1086,415);
     }
   }else if(i==="fuji-rain"){
     if(mobile)c.drawImage(img,338,0,1096,887,14,210,914,741);
     else c.drawImage(img,0,148,1774,678,283,131,1086,415);
   }else if(mobile){
     const sx=({1:56,2:342,3:226,6:255,12:56,13:56,14:338,15:328,16:213,17:214,21:244,22:240})[i]??204;
     c.drawImage(img,sx,y,620,h,14,210,914,741);
   }else{
     const trim=({1:77,4:15,5:38,6:85,12:64,13:23,18:15,19:43,20:30,21:72,22:59})[i]||0;
     // Keep the sun and moon in the main pane, clear of the hanging vines.
     if(id==="coast"){c.translate(1652,0);c.scale(-1,1)}
     c.drawImage(img,x,y+trim,w,415,283,131,1086,415);
   }

   c.restore();
 }
 function choose(next){
   if(!Object.hasOwn(places,next))return;
   id=next;storage.put("place",next);
   weatherSystem.select(preference(id),true);
   document.dispatchEvent(new Event("viewchange"));
 }
 for(const img of art)img.addEventListener("load",paint);
 portrait.addEventListener("change",()=>{paint();resetMotion()});
 return {places,storage,choose,paint,thumb,views,preference,get id(){return id},get mobile(){return portrait.matches},
   get glass(){return portrait.matches?mobileGlass:desktopGlass}};
})();
