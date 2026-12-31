"use strict";
(() => {
  if (typeof APPS === "undefined" || typeof PINNED_APPS === "undefined") return;
  const PREFIX = "liko-v3-installed";
  const catalog = [
    {id:"arcade",name:"LIKO Arcade",icon:"fa-solid fa-gamepad",description:"مجموعه بازی‌های سبک و قابل اجرا در مرورگر"},
    {id:"weather",name:"Weather Desk",icon:"fa-solid fa-cloud-sun",description:"داشبورد نمایشی وضعیت آب‌وهوا"},
    {id:"reader",name:"Reader",icon:"fa-solid fa-book-open",description:"مطالعه و یادداشت متن‌های کوتاه"}
  ];
  const readInstalled = () => { try { return JSON.parse(localStorage.getItem(PREFIX)||"[]"); } catch { return []; } };
  const saveInstalled = list => { try { localStorage.setItem(PREFIX,JSON.stringify(list)); return true; } catch { return false; } };
  Object.assign(APPS,{
    game3d:{title:"3D Explorer",icon:"fa-solid fa-cubes",color:"#7b75ed"},
    appstore:{title:"LIKO App Center",icon:"fa-solid fa-bag-shopping",color:"#35a7a0"}
  });
  PINNED_APPS.unshift("game3d","appstore");
  function registerInstalledApps(){
    readInstalled().forEach(id=>{
      const app=catalog.find(item=>item.id===id);if(!app)return;
      APPS[id]={title:app.name,icon:app.icon,color:"#3987e7"};
      if(!PINNED_APPS.includes(id))PINNED_APPS.push(id);
    });
  }
  registerInstalledApps();
  const previousRender = renderApp;
  renderApp = function(id,body,record) {
    if(id==="appstore"){ renderStoreV3(body); return; }
    if(id==="game3d"){ renderGameV3(body); return; }
    if(catalog.some(app=>app.id===id)&&readInstalled().includes(id)){renderCatalogApp(id,body);return;}
    previousRender(id,body,record);
  };
  function renderCatalogApp(id,body){
    const data=catalog.find(app=>app.id===id);
    const views={
      arcade:'<h2>LIKO Arcade</h2><p>بازی‌ها در حال آماده‌سازی هستند. بخش بازی سه‌بعدی را از Start باز کن.</p><button class="app-action" data-launch3d>اجرای 3D Explorer</button>',
      weather:'<h2>Weather Desk</h2><p>داشبورد نمونه؛ داده‌ها واقعی و زنده نیستند.</p><div class="weather-demo">☀️ <strong>24°</strong><span>آفتابی · نمایشی</span></div>',
      reader:'<h2>Reader</h2><textarea class="reader-demo" placeholder="متن دلخواهت را اینجا وارد کن..."></textarea><p>متن در همین پنجره قابل ویرایش است.</p>'
    };
    body.innerHTML='<div class="installed-mini-app">'+(views[id]||'<h2>'+data.name+'</h2>')+'</div>';
    body.querySelector("[data-launch3d]")?.addEventListener("click",()=>openApp("game3d"));
  }
  function renderStoreV3(body){
    const installed=readInstalled();
    body.innerHTML='<div class="liko-store"><header><div><h2>LIKO App Center</h2><p>برنامه‌های کوچک مخصوص دسکتاپ LIKO</p></div><span class="store-count"></span></header><div class="store-list"></div><p class="store-footnote">این فروشگاه برنامه‌های وب داخلی شبیه‌ساز را نصب می‌کند؛ نصب فایل‌های EXE یا APK در مرورگر امکان‌پذیر نیست.</p></div>';
    body.querySelector(".store-count").textContent=installed.length+" نصب‌شده";
    const list=body.querySelector(".store-list");
    catalog.forEach(app=>{
      const isOn=installed.includes(app.id);
      const card=document.createElement("article");card.className="store-card";
      card.innerHTML='<i class="'+app.icon+'"></i><div class="store-info"><b></b><small></small></div><button></button>';
      card.querySelector("b").textContent=app.name;card.querySelector("small").textContent=app.description;
      const btn=card.querySelector("button");btn.textContent=isOn?"حذف":"نصب";btn.classList.toggle("installed",isOn);
      btn.addEventListener("click",()=>{
        const next=readInstalled().filter(x=>x!==app.id);
        if(!isOn)next.push(app.id);
        if(!saveInstalled(next)){toast("فضای ذخیره‌سازی در دسترس نیست.");return;}
        if(isOn){delete APPS[app.id];const index=PINNED_APPS.indexOf(app.id);if(index>=0)PINNED_APPS.splice(index,1);}
        else{APPS[app.id]={title:app.name,icon:app.icon,color:"#3987e7"};if(!PINNED_APPS.includes(app.id))PINNED_APPS.push(app.id);}
        renderPinnedApps();renderSearchResults("");
        toast(isOn?"برنامه حذف شد.":"برنامه نصب شد و به Start اضافه شد.");renderStoreV3(body);
      });list.appendChild(card);
    });
  }
  async function renderGameV3(body){
    body.innerHTML='<div class="game3d-shell"><div class="game3d-head"><div><h2>3D Explorer</h2><p>بازی سه‌بعدی سبک با ماوس و کیبورد</p></div><button class="game-start">شروع بازی</button></div><div class="game3d-stage"><canvas class="game3d-canvas"></canvas><div class="game3d-hint">W A S D حرکت · ماوس نگاه · Esc آزادکردن ماوس</div><div class="game3d-loading">برای بارگذاری موتور سه‌بعدی، اتصال اینترنت لازم است.</div></div></div>';
    const canvas=body.querySelector("canvas"),hint=body.querySelector(".game3d-hint"),loading=body.querySelector(".game3d-loading"),start=body.querySelector(".game-start");
    try{
      const THREE=await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
      if(!body.isConnected)return;
      const renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
      renderer.setClearColor(0x91b9df);renderer.shadowMap.enabled=true;
      const scene=new THREE.Scene();scene.background=new THREE.Color(0x91b9df);scene.fog=new THREE.Fog(0x91b9df,18,65);
      const camera=new THREE.PerspectiveCamera(72,1,.1,100);camera.position.set(0,2,8);
      scene.add(new THREE.HemisphereLight(0xffffff,0x637b55,2));
      const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(5,10,6);sun.castShadow=true;scene.add(sun);
      const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({color:0x56824c}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
      const mat=new THREE.MeshStandardMaterial({color:0x4b86c6,roughness:.72});
      for(let i=0;i<18;i++){const h=1+Math.random()*4;const box=new THREE.Mesh(new THREE.BoxGeometry(1.5,h,1.5),new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(.55+Math.random()*.12,.45,.38+Math.random()*.18)}));box.position.set((Math.random()-.5)*34,h/2,(Math.random()-.5)*34);box.castShadow=true;box.receiveShadow=true;scene.add(box);}
      const marker=new THREE.Mesh(new THREE.TorusGeometry(.8,.12,12,36),new THREE.MeshStandardMaterial({color:0xffd34e,emissive:0x443000}));marker.position.set(0,1.6,-8);scene.add(marker);
      const keys=new Set();let yaw=0,pitch=0,locked=false,alive=true;
      const resize=()=>{const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};new ResizeObserver(resize).observe(canvas);resize();
      const keydown=e=>{if(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)){keys.add(e.code);e.preventDefault();}};
      const keyup=e=>keys.delete(e.code);
      const mouse=e=>{if(locked){yaw-=e.movementX*.002;pitch=Math.max(-1.15,Math.min(1.15,pitch-e.movementY*.002));}};
      const lock=()=>canvas.requestPointerLock?.();
      const change=()=>{locked=document.pointerLockElement===canvas;hint.textContent=locked?"W A S D حرکت · ماوس نگاه · Esc آزادکردن ماوس":"برای ادامه روی «شروع بازی» کلیک کن.";};
      start.addEventListener("click",lock);canvas.addEventListener("click",lock);document.addEventListener("keydown",keydown);document.addEventListener("keyup",keyup);document.addEventListener("mousemove",mouse);document.addEventListener("pointerlockchange",change);
      const clock=new THREE.Clock();function frame(){if(!alive)return;requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.05);const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));if(keys.has("KeyW")||keys.has("ArrowUp"))camera.position.addScaledVector(forward,dt*6);if(keys.has("KeyS")||keys.has("ArrowDown"))camera.position.addScaledVector(forward,-dt*6);if(keys.has("KeyA")||keys.has("ArrowLeft"))camera.position.addScaledVector(right,-dt*6);if(keys.has("KeyD")||keys.has("ArrowRight"))camera.position.addScaledVector(right,dt*6);camera.position.y=2;camera.rotation.order="YXZ";camera.rotation.set(pitch,yaw,0);marker.rotation.y+=dt*.7;renderer.render(scene,camera);}
      loading.remove();frame();
      const observer=new MutationObserver(()=>{if(!body.isConnected){alive=false;document.removeEventListener("keydown",keydown);document.removeEventListener("keyup",keyup);document.removeEventListener("mousemove",mouse);document.removeEventListener("pointerlockchange",change);if(document.pointerLockElement===canvas)document.exitPointerLock();renderer.dispose();observer.disconnect();}});observer.observe(document.body,{childList:true,subtree:true});
    }catch(error){loading.textContent="موتور سه‌بعدی بارگذاری نشد. اتصال اینترنت یا پشتیبانی WebGL را بررسی کن.";console.warn("3D game unavailable",error);}
  }
  // Landscape guidance: orientation lock is requested only after a user gesture.
  function landscapeGuard(){
    if(document.getElementById("likoLandscapeGate"))return;
    const gate=document.createElement("div");gate.id="likoLandscapeGate";gate.className="liko-landscape-gate";
    gate.innerHTML='<div class="landscape-card"><i class="fa-solid fa-mobile-screen-button"></i><h2>LIKO Desktop در حالت افقی</h2><p>لطفاً دستگاه را افقی بچرخان تا دسکتاپ بهتر نمایش داده شود.</p><button type="button">تلاش برای قفل افقی</button></div>';
    document.body.appendChild(gate);
    const update=()=>gate.classList.toggle("visible",innerWidth<innerHeight);
    gate.querySelector("button").addEventListener("click",async()=>{try{await document.documentElement.requestFullscreen?.();await screen.orientation?.lock?.("landscape");}catch{}update();});
    addEventListener("resize",update);screen.orientation?.addEventListener?.("change",update);update();
  }
  landscapeGuard();
  // PWA install prompt
  let deferredPrompt=null;
  addEventListener("beforeinstallprompt",event=>{event.preventDefault();deferredPrompt=event;showInstallButton();});
  function showInstallButton(){
    if(document.getElementById("likoInstallPwa"))return;
    const button=document.createElement("button");button.id="likoInstallPwa";button.className="liko-install-pwa";button.innerHTML='<i class="fa-solid fa-download"></i> نصب LIKO';
    button.addEventListener("click",async()=>{if(!deferredPrompt){toast("از منوی مرورگر گزینه Install app یا Add to Home Screen را انتخاب کن.");return;}deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;button.remove();});
    document.body.appendChild(button);
  }
  if("serviceWorker" in navigator && /^https?:$/.test(location.protocol)){addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
  window.LIKODesktopV3=Object.freeze({version:"3.0",installedApps:readInstalled,open:id=>openApp(id)});
  renderPinnedApps();renderSearchResults("");
  console.info("LIKO Desktop 3.0 ready");
})();