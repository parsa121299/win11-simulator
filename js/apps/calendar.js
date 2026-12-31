"use strict";
(() => {
 window.LIKOApps=window.LIKOApps||{};
 window.LIKOApps.calendar=body=>{
  let cursor=new Date();cursor.setDate(1);const fa=new Intl.DateTimeFormat("fa-IR-u-ca-gregory",{year:"numeric",month:"long"});const dayFmt=new Intl.DateTimeFormat("fa-IR-u-ca-gregory",{day:"numeric"});
  const today=new Date();let selected=new Date(today);
  body.innerHTML='<div class="feature-app calendar-app"><header class="feature-heading"><div><span class="eyebrow">TIME & PLANNING</span><h2>Calendar</h2><p>تقویم تعاملی با تاریخ امروز</p></div><div class="calendar-nav"><button id="calPrev" aria-label="ماه قبل"><i class="fa-solid fa-chevron-right"></i></button><strong id="calMonth"></strong><button id="calNext" aria-label="ماه بعد"><i class="fa-solid fa-chevron-left"></i></button></div></header><div class="calendar-layout"><section class="calendar-card"><div class="calendar-weekdays" id="calWeekdays"></div><div class="calendar-days" id="calDays"></div></section><aside class="calendar-side"><span class="eyebrow">SELECTED DAY</span><strong id="calSelected"></strong><p id="calHint">برای انتخاب یک روز روی آن بزن.</p><button class="feature-secondary" id="calToday">رفتن به امروز</button></aside></div></div>';
  const days=body.querySelector("#calDays"),month=body.querySelector("#calMonth");const weekdays=["ش","ی","د","س","چ","پ","ج"];
  body.querySelector("#calWeekdays").innerHTML=weekdays.map(x=>"<span>"+x+"</span>").join("");
  const render=()=>{
   month.textContent=fa.format(cursor);days.replaceChildren();
   const first=new Date(cursor.getFullYear(),cursor.getMonth(),1);const offset=(first.getDay()+1)%7;const count=new Date(cursor.getFullYear(),cursor.getMonth()+1,0).getDate();
   for(let i=0;i<offset;i++){const blank=document.createElement("span");blank.className="calendar-blank";days.append(blank)}
   for(let d=1;d<=count;d++){const date=new Date(cursor.getFullYear(),cursor.getMonth(),d);const b=document.createElement("button");b.className="calendar-day";b.textContent=dayFmt.format(date);if(date.toDateString()===today.toDateString())b.classList.add("today");if(date.toDateString()===selected.toDateString())b.classList.add("chosen");b.addEventListener("click",()=>{selected=date;render()});days.append(b)}
   body.querySelector("#calSelected").textContent=new Intl.DateTimeFormat("fa-IR",{dateStyle:"full"}).format(selected);
   body.querySelector("#calHint").textContent=selected.toDateString()===today.toDateString()?"امروز است؛ روز خوبی برای ساختن چیزهای تازه!":"روز انتخاب‌شده در تقویم.";
  };
  body.querySelector("#calPrev").addEventListener("click",()=>{cursor.setMonth(cursor.getMonth()-1);render()});
  body.querySelector("#calNext").addEventListener("click",()=>{cursor.setMonth(cursor.getMonth()+1);render()});
  body.querySelector("#calToday").addEventListener("click",()=>{cursor=new Date(today.getFullYear(),today.getMonth(),1);selected=new Date(today);render()});render();
 };
})();