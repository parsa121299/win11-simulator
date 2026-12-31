"use strict";
(() => {
  const style = document.createElement("style");
  style.textContent = `
  .liko-virtual-tools{position:fixed;z-index:20000;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 72px);display:flex;gap:7px;direction:ltr;font-family:inherit}
  .liko-vt-toggle{border:1px solid #ffffff45;border-radius:12px;background:#14243beF;color:#fff;padding:10px 13px;box-shadow:0 5px 20px #0005;font:600 12px inherit;touch-action:manipulation}
  .liko-vt-panel{position:fixed;z-index:20001;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 124px);width:min(330px,calc(100vw - 24px));padding:12px;border:1px solid #ffffff38;border-radius:16px;background:#101d30f2;color:#fff;box-shadow:0 12px 35px #0007;direction:ltr;backdrop-filter:blur(18px)}
  .liko-vt-panel[hidden]{display:none}
  .liko-vt-title{display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:9px}
  .liko-vt-close{background:#ffffff18;color:#fff;border:0;border-radius:7px;padding:5px 9px}
  .liko-touchpad{height:142px;border:1px solid #ffffff35;border-radius:11px;background:linear-gradient(145deg,#243c5c,#14243b);display:grid;place-items:center;color:#b9cce5;font-size:12px;touch-action:none;user-select:none}
  .liko-mouse-buttons{display:flex;gap:8px;margin-top:8px}
  .liko-mouse-buttons button,.liko-key{border:1px solid #ffffff28;border-radius:7px;background:#263b58;color:#fff;padding:9px 10px;touch-action:manipulation;user-select:none}
  .liko-mouse-buttons button{flex:1}
  .liko-vkeyboard{display:grid;gap:5px;max-height:45vh;overflow:auto}
  .liko-key-row{display:flex;gap:4px;justify-content:center}
  .liko-key{flex:1;min-width:0;padding:10px 3px;font-size:12px}
  .liko-key.wide{flex:1.7}.liko-key.space{flex:5}
  .liko-vcursor{position:fixed;z-index:19999;left:50%;top:50%;width:19px;height:25px;pointer-events:none;filter:drop-shadow(1px 2px 2px #0009);display:none}
  .liko-vcursor.visible{display:block}
  .liko-vcursor:before{content:"";position:absolute;left:0;top:0;width:0;height:0;border-left:2px solid white;border-right:10px solid transparent;border-top:19px solid white;clip-path:polygon(0 0,100% 72%,62% 78%,78% 100%,60% 100%,43% 82%,25% 100%)}
  @media(min-width:900px){.liko-virtual-tools{opacity:.86}}
  `;
  document.head.appendChild(style);
  const dock=document.createElement("div");dock.className="liko-virtual-tools";
  dock.innerHTML='<button class="liko-vt-toggle" data-open="mouse">🖱 ماوس مجازی</button><button class="liko-vt-toggle" data-open="keyboard">⌨ کیبورد مجازی</button>';
  document.body.appendChild(dock);
  const cursor=document.createElement("div");cursor.className="liko-vcursor";document.body.appendChild(cursor);
  const panel=document.createElement("section");panel.className="liko-vt-panel";panel.hidden=true;document.body.appendChild(panel);
  let mode="",x=innerWidth*.5,y=innerHeight*.5,down=false,lastTap=0;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  function moveCursor(nx,ny){x=clamp(nx,2,innerWidth-3);y=clamp(ny,2,innerHeight-3);cursor.style.left=x+"px";cursor.style.top=y+"px";cursor.classList.add("visible");}
  function targetAt(){return document.elementFromPoint(x,y)||document.body;}
  function fire(type,button=0){const target=targetAt();const init={bubbles:true,cancelable:true,view:window,clientX:x,clientY:y,screenX:x,screenY:y,button,buttons:type==="mousedown"||type==="mousemove"&&down?1:0};try{target.dispatchEvent(new PointerEvent(type.replace("mouse","pointer"),{...init,pointerId:77,pointerType:"mouse",isPrimary:true}));}catch{}target.dispatchEvent(new MouseEvent(type,init));}
  function showMouse(){
    mode="mouse";panel.hidden=false;
    panel.innerHTML='<div class="liko-vt-title"><b>ماوس مجازی</b><button class="liko-vt-close">بستن</button></div><div class="liko-touchpad">انگشتت را اینجا حرکت بده تا نشانگر جابه‌جا شود</div><div class="liko-mouse-buttons"><button data-click="0">کلیک چپ</button><button data-click="2">کلیک راست</button><button data-scroll="-1">▲</button><button data-scroll="1">▼</button></div>';
    panel.querySelector(".liko-vt-close").onclick=()=>panel.hidden=true;
    const pad=panel.querySelector(".liko-touchpad");let prev=null;
    pad.addEventListener("pointerdown",e=>{prev={x:e.clientX,y:e.clientY};pad.setPointerCapture(e.pointerId);});
    pad.addEventListener("pointermove",e=>{if(!prev)return;const dx=e.clientX-prev.x,dy=e.clientY-prev.y;prev={x:e.clientX,y:e.clientY};moveCursor(x+dx*1.65,y+dy*1.65);if(down)fire("mousemove");});
    const release=()=>{prev=null;};
    pad.addEventListener("pointerup",release);pad.addEventListener("pointercancel",release);
    panel.querySelectorAll("[data-click]").forEach(btn=>btn.addEventListener("click",()=>{const b=Number(btn.dataset.click);moveCursor(x,y);fire("mousedown",b);fire("mouseup",b);if(b===2){const t=targetAt();t.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,clientX:x,clientY:y,button:2}));}else{fire("click",0);}}));
    panel.querySelectorAll("[data-scroll]").forEach(btn=>btn.addEventListener("click",()=>targetAt().dispatchEvent(new WheelEvent("wheel",{bubbles:true,deltaY:Number(btn.dataset.scroll)*180,clientX:x,clientY:y}))));
  }
  const rows=[["1","2","3","4","5","6","7","8","9","0"],["q","w","e","r","t","y","u","i","o","p"],["a","s","d","f","g","h","j","k","l"],["Shift","z","x","c","v","b","n","m","⌫"],["Ctrl","Alt","Space","←","↑","↓","→","Enter"]];
  let shift=false,ctrl=false,alt=false;
  function keyDown(key){const normalized=key==="Space"?" ":key==="⌫"?"Backspace":key==="Enter"?"Enter":key==="←"?"ArrowLeft":key==="→"?"ArrowRight":key==="↑"?"ArrowUp":key==="↓"?"ArrowDown":key;
    const active=document.activeElement;
    if(key==="Shift"){shift=!shift;return;}if(key==="Ctrl"){ctrl=!ctrl;return;}if(key==="Alt"){alt=!alt;return;}
    if(active&&(active.tagName==="INPUT"||active.tagName==="TEXTAREA"||active.isContentEditable)){
      if(normalized==="Backspace"||normalized===" "||normalized.length===1){
        if(active.isContentEditable){document.execCommand(normalized==="Backspace"?"delete":"insertText",false,normalized==="Backspace"?null:shift?normalized.toUpperCase():normalized);}
        else{const start=active.selectionStart??active.value.length,end=active.selectionEnd??start;let value=active.value,insert=normalized==="Backspace"?"":(shift?normalized.toUpperCase():normalized);let a=start,b=end;if(normalized==="Backspace"&&a===b&&a>0)a--;active.value=value.slice(0,a)+insert+value.slice(b);const pos=a+insert.length;active.setSelectionRange?.(pos,pos);active.dispatchEvent(new Event("input",{bubbles:true}));}
      }else if(normalized==="Enter"){active.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));if(active.form)active.form.requestSubmit?.();}
    }
    const init={key:normalized,code:normalized===" "?"Space":normalized.length===1?"Key"+normalized.toUpperCase():normalized, bubbles:true,cancelable:true,ctrlKey:ctrl,altKey:alt,shiftKey:shift};
    document.dispatchEvent(new KeyboardEvent("keydown",init));document.dispatchEvent(new KeyboardEvent("keyup",init));
    if(key==="Space"||key==="Enter"||key==="⌫"){}else if(key.length===1&&!shift){} 
  }
  function showKeyboard(){
    mode="keyboard";panel.hidden=false;
    panel.innerHTML='<div class="liko-vt-title"><b>کیبورد مجازی</b><button class="liko-vt-close">بستن</button></div><div class="liko-vkeyboard"></div>';
    panel.querySelector(".liko-vt-close").onclick=()=>panel.hidden=true;
    const board=panel.querySelector(".liko-vkeyboard");
    rows.forEach(row=>{const line=document.createElement("div");line.className="liko-key-row";row.forEach(key=>{const btn=document.createElement("button");btn.className="liko-key"+(["Shift","Ctrl","Alt","Enter","⌫"].includes(key)?" wide":"")+(key==="Space"?" space":"");btn.textContent=key==="Space"?"فاصله":key;btn.addEventListener("pointerdown",e=>e.preventDefault());btn.addEventListener("click",()=>{keyDown(key);if(key==="Shift")btn.classList.toggle("active",shift);if(key==="Ctrl")btn.classList.toggle("active",ctrl);if(key==="Alt")btn.classList.toggle("active",alt);});line.appendChild(btn);});board.appendChild(line);});
    const fa=document.createElement("div");fa.className="liko-key-row";["ض","ص","ث","ق","ف","غ","ع","ه","خ","ح","ج","چ"].forEach(k=>{const b=document.createElement("button");b.className="liko-key";b.textContent=k;b.onclick=()=>insertText(k);fa.appendChild(b);});board.appendChild(fa);
  }
  function insertText(value){const active=document.activeElement;if(!active)return;if(active.tagName==="INPUT"||active.tagName==="TEXTAREA"){const a=active.selectionStart??active.value.length,b=active.selectionEnd??a;active.value=active.value.slice(0,a)+value+active.value.slice(b);active.setSelectionRange?.(a+value.length,a+value.length);active.dispatchEvent(new Event("input",{bubbles:true}));}}
  dock.addEventListener("click",e=>{const button=e.target.closest("[data-open]");if(!button)return;const next=button.dataset.open;if(!panel.hidden&&mode===next){panel.hidden=true;return;}next==="mouse"?showMouse():showKeyboard();});
  // Hide the cursor overlay if another panel covers the screen.
  addEventListener("resize",()=>moveCursor(clamp(x,0,innerWidth),clamp(y,0,innerHeight)));
  console.info("LIKO virtual mouse and keyboard ready");
})();