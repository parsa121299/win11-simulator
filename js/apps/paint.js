"use strict";
(() => {
 window.LIKOApps=window.LIKOApps||{};
 window.LIKOApps.paint=body=>{
  body.innerHTML='<div class="feature-app paint-app"><header class="feature-heading"><div><span class="eyebrow">CREATIVE STUDIO</span><h2>Paint Studio</h2><p>با ماوس یا لمس نقاشی کن و خروجی بگیر.</p></div><div class="paint-actions"><label class="color-pick">رنگ <input id="paintColor" type="color" value="#2679e8"></label><button class="feature-secondary" id="paintClear"><i class="fa-solid fa-eraser"></i> پاک‌کردن</button><button class="feature-primary" id="paintSave"><i class="fa-solid fa-download"></i> ذخیره PNG</button></div></header><div class="paint-board-wrap"><canvas id="paintCanvas" width="1200" height="650"></canvas></div><p class="feature-footnote">نقاشی موقت است؛ برای نگهداری، PNG را ذخیره کن.</p></div>';
  const canvas=body.querySelector("#paintCanvas"),ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.lineCap="round";ctx.lineJoin="round";ctx.lineWidth=7;let drawing=false;
  const point=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}};
  canvas.addEventListener("pointerdown",e=>{drawing=true;canvas.setPointerCapture(e.pointerId);const p=point(e);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.strokeStyle=body.querySelector("#paintColor").value});
  canvas.addEventListener("pointermove",e=>{if(!drawing)return;const p=point(e);ctx.lineTo(p.x,p.y);ctx.strokeStyle=body.querySelector("#paintColor").value;ctx.stroke()});
  const stop=()=>{drawing=false;ctx.beginPath()};canvas.addEventListener("pointerup",stop);canvas.addEventListener("pointercancel",stop);
  body.querySelector("#paintClear").addEventListener("click",()=>{ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height)});
  body.querySelector("#paintSave").addEventListener("click",()=>{const a=document.createElement("a");a.download="LIKO-Paint.png";a.href=canvas.toDataURL("image/png");a.click()});
 };
})();