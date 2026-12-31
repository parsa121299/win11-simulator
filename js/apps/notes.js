"use strict";
(() => {
 const KEY="liko-sticky-notes-v2";
 const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch{return[]}};
 const save=x=>localStorage.setItem(KEY,JSON.stringify(x));
 window.LIKOApps=window.LIKOApps||{};
 window.LIKOApps.notes=body=>{
  let items=load();
  body.innerHTML='<div class="feature-app notes-app"><header class="feature-heading"><div><span class="eyebrow">PERSONAL SPACE</span><h2>Sticky Notes</h2><p>یادداشت‌های سریع؛ ذخیره‌شده روی همین مرورگر</p></div><button class="feature-primary" id="noteAdd"><i class="fa-solid fa-plus"></i> یادداشت جدید</button></header><div class="notes-grid" id="notesGrid"></div><p class="feature-footnote">یادداشت‌ها فقط در حافظهٔ محلی این مرورگر نگهداری می‌شوند.</p></div>';
  const grid=body.querySelector("#notesGrid");
  const draw=()=>{
   grid.replaceChildren();
   if(!items.length){const e=document.createElement("div");e.className="feature-empty";e.textContent="هنوز یادداشتی نداری. یک یادداشت تازه بساز!";grid.append(e);return}
   items.forEach((item,i)=>{
    const card=document.createElement("article");card.className="sticky-note";
    const title=document.createElement("input");title.value=item.title||"یادداشت من";title.maxLength=70;title.setAttribute("aria-label","عنوان یادداشت");
    const text=document.createElement("textarea");text.value=item.text||"";text.placeholder="اینجا بنویس...";text.setAttribute("aria-label","متن یادداشت");
    const del=document.createElement("button");del.className="note-delete";del.title="حذف یادداشت";del.innerHTML='<i class="fa-solid fa-trash"></i>';
    const update=()=>{items[i]={title:title.value,text:text.value,updatedAt:Date.now()};try{save(items)}catch{window.toast?.("فضای ذخیره‌سازی کافی نیست.")}};
    title.addEventListener("input",update);text.addEventListener("input",update);
    del.addEventListener("click",()=>{items.splice(i,1);save(items);draw()});card.append(del,title,text);grid.append(card);
   });
  };
  body.querySelector("#noteAdd").addEventListener("click",()=>{items.unshift({title:"یادداشت تازه",text:"",updatedAt:Date.now()});save(items);draw();grid.querySelector("input")?.focus()});
  draw();
 };
})();