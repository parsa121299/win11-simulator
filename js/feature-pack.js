"use strict";
(() => {
 if(typeof APPS==="undefined"||typeof PINNED_APPS==="undefined")return;
 Object.assign(APPS,{
  sticky:{title:"Sticky Notes",icon:"fa-solid fa-note-sticky",color:"#e9b94f"},
  calendar:{title:"Calendar",icon:"fa-solid fa-calendar-days",color:"#4388e9"},
  paint:{title:"Paint Studio",icon:"fa-solid fa-palette",color:"#d46db2"},
  taskmanager:{title:"Task Manager",icon:"fa-solid fa-chart-line",color:"#27a58a"}
 });
 PINNED_APPS.unshift("sticky","calendar","paint","taskmanager");
 const originalRenderApp=renderApp;
 renderApp=function(appId,body,record){
  const handlers={sticky:window.LIKOApps?.notes,calendar:window.LIKOApps?.calendar,paint:window.LIKOApps?.paint,taskmanager:window.LIKOApps?.monitor};
  if(handlers[appId]){handlers[appId](body,record);return}
  originalRenderApp(appId,body,record);
 };
 window.LIKODesktop=Object.freeze({version:"2.0",getOpenApps:()=>[...openWindows.values()].filter(x=>!x.window.classList.contains("minimized")).map(x=>x.title),open:id=>openApp(id)});
 renderPinnedApps();renderSearchResults("");
 const widgets=document.querySelector("#widgetsButton");
 if(widgets){const replacement=widgets.cloneNode(true);widgets.replaceWith(replacement);replacement.addEventListener("click",()=>openApp("calendar"));replacement.title="بازکردن تقویم"}
 try{const accent=localStorage.getItem("liko-desktop-v2-accent");if(accent&&/^#[0-9a-f]{6}$/i.test(accent))document.documentElement.style.setProperty("--accent",accent)}catch{}
 document.addEventListener("keydown",event=>{if(event.ctrlKey&&event.shiftKey&&event.key.toLowerCase()==="p"){event.preventDefault();openApp("paint")}if(event.ctrlKey&&event.shiftKey&&event.key.toLowerCase()==="n"){event.preventDefault();openApp("sticky")}});
 console.info("LIKO Desktop 2.0 feature pack ready.");
})();