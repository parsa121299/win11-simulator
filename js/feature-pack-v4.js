"use strict";
(() => {
  if (typeof APPS === "undefined" || typeof renderApp !== "function") return;
  Object.assign(APPS, {
    taskmanager:{title:"Task Manager",icon:"fa-solid fa-chart-simple",color:"#25a6a0"},
    clipboard:{title:"Clipboard",icon:"fa-solid fa-clipboard",color:"#d99b45"}
  });
  if (!PINNED_APPS.includes("taskmanager")) PINNED_APPS.push("taskmanager","clipboard");
  const previous = renderApp;
  renderApp = function(id, body, record) {
    if (id === "taskmanager") { taskManager(body); return; }
    if (id === "clipboard") { clipboard(body); return; }
    previous(id, body, record);
  };
  function taskManager(body) {
    const apps = Object.entries(APPS);
    body.innerHTML = '<div class="v4-app"><div class="v4-heading"><div><h2>Task Manager</h2><p>مدیریت برنامه‌های باز در شبیه‌ساز</p></div><span class="v4-live">LIVE</span></div><div class="v4-stats"><div><small>برنامه‌ها</small><b id="v4-app-count">0</b></div><div><small>پنجره‌های باز</small><b id="v4-window-count">0</b></div><div><small>وضعیت</small><b>عادی</b></div></div><h3>فهرست برنامه‌ها</h3><div class="v4-processes"></div><p class="v4-note">این بخش فقط پنجره‌های شبیه‌ساز را مدیریت می‌کند و به فرایندهای واقعی دستگاه دسترسی ندارد.</p></div>';
    body.querySelector("#v4-app-count").textContent = apps.length;
    const list = body.querySelector(".v4-processes");
    const windows = [...(document.querySelector("#windowsArea")?.children || [])];
    body.querySelector("#v4-window-count").textContent = windows.length;
    apps.forEach(([id, app]) => {
      const row = document.createElement("div"); row.className = "v4-process";
      const label = document.createElement("span"); label.textContent = app.title;
      const launch = document.createElement("button"); launch.textContent = "باز کردن";
      launch.addEventListener("click", () => openApp(id));
      row.append(label, launch); list.append(row);
    });
  }
  function clipboard(body) {
    const key = "liko-v4-clipboard";
    let items = [];
    try { items = JSON.parse(localStorage.getItem(key) || "[]"); } catch {}
    body.innerHTML = '<div class="v4-app"><div class="v4-heading"><div><h2>Clipboard</h2><p>یادداشت‌های کپی‌شدهٔ داخل شبیه‌ساز</p></div></div><textarea class="v4-clip-input" placeholder="متن را اینجا وارد کن..."></textarea><div class="v4-actions"><button class="v4-save">ذخیره در کلیپ‌بورد LIKO</button><button class="v4-clear">پاک‌کردن فهرست</button></div><div class="v4-clip-list"></div><p class="v4-note">این کلیپ‌بورد مستقل و محلی است و کلیپ‌بورد واقعی سیستم را نمی‌خواند.</p></div>';
    const list = body.querySelector(".v4-clip-list");
    const draw = () => { list.replaceChildren(); items.forEach((value, i) => { const row=document.createElement("button");row.className="v4-clip-item";row.textContent=value;row.title="برای کپی داخل ویرایشگر کلیک کن";row.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(value);toast("متن کپی شد.");}catch{body.querySelector("textarea").value=value;toast("متن در کادر قرار گرفت.");}});list.append(row); }); };
    body.querySelector(".v4-save").addEventListener("click",()=>{const value=body.querySelector("textarea").value.trim();if(!value)return;items.unshift(value);items=items.slice(0,12);try{localStorage.setItem(key,JSON.stringify(items));}catch{}body.querySelector("textarea").value="";draw();});
    body.querySelector(".v4-clear").addEventListener("click",()=>{items=[];try{localStorage.removeItem(key);}catch{}draw();});
    draw();
  }
  document.addEventListener("keydown", event => {
    if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "escape") { event.preventDefault(); openApp("taskmanager"); }
  });
  window.LIKODesktopV4 = Object.freeze({version:"4.0", apps:["taskmanager","clipboard"]});
  console.info("LIKO Desktop feature pack 4.0 ready");
})();