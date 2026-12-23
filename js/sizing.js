"use strict";
(()=>{
 const desktop=matchMedia("(min-width: 600px) and (min-height: 480px) and (aspect-ratio > 9/10)");
 const main=$("main"),surround=$("#surround");

 function layout(){
   main.classList.toggle("desktop-frame",desktop.matches);
   surround.hidden=!desktop.matches;
   if(!desktop.matches){
     main.style.removeProperty("--world-w");
     return;
   }
   // Match the approved 140% framing. On narrow or ultrawide displays
   // keep the desk, puppy and backpack visible within the painted loft.
   const ratio=1672/941;
   const cap=Math.min(innerWidth*.92,innerHeight*ratio*.9)/.54;
   const base=Math.min(Math.max(innerWidth,innerHeight*ratio),cap/1.08);
   const percent=Math.min(140,Math.round(cap/base*100));
   main.style.setProperty("--world-w",base*percent/100+"px");
 }
 window.addEventListener("resize",layout);
 desktop.addEventListener("change",layout);
 layout();
})();
