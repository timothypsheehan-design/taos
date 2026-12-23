/*! Backseat Funk Meter v1.0 — standalone, no dependencies. */
(() => {
  "use strict";
  if (window.BackseatFunkMeter) return;
  const LEVELS = [
    { at: 0, name: "Fresh", color: "#319cff" },
    { at: 20, name: "Funk detected", color: "#29c76f" },
    { at: 40, name: "Questionable", color: "#eacc29" },
    { at: 60, name: "Hazardous", color: "#ff8a29" },
    { at: 80, name: "Critical funk", color: "#ff413e" }
  ];
  const html = `
  <style>
    :host { all: initial; position: fixed; left: var(--funk-left, 8px); top: var(--funk-top, 50%);
      transform: translateY(-50%); z-index: var(--funk-z, 750); pointer-events: none;
      width: min(125px, 32vw); font: 600 11px/1.2 system-ui,sans-serif; color: white;
      box-sizing: border-box; }
    *, *::before, *::after { box-sizing: border-box; }
    .panel {background: rgba(17,25,32,.87); border:1px solid rgba(255,255,255,.2);
      border-radius: 12px; padding: 7px 6px 6px; box-shadow: 0 2px 12px #0003; }
    h2 {font-size:10px; font-weight:800; line-height:1.1; text-align:center; letter-spacing:.4px; margin:0 0 8px;}
    .body {display:flex; align-items:center; gap:4px;}
    svg {display:block; width:37%; height:auto; overflow:visible; flex:none;}
    .legend {width:63%; display:flex; flex-direction:column; justify-content:space-between; gap:4px;}
    .level {height:32px; display:flex; align-items:center; gap:3px; opacity:0; visibility:hidden; font-size:8.5px; white-space:nowrap;}
    .level.unlocked {opacity:1; visibility:visible;}
    .level.active {font-weight:900;}
    .level.flash {animation: flash .65s ease-in-out 3;}
    .dot {width:6px; height:6px; flex:none; border-radius:100%; background:var(--level-color);}
    .reading {text-align:center; font-size:10px; font-variant-numeric:tabular-nums; margin-top:3px;}
    .mercury {fill:var(--mercury,#319cff); transition: fill .4s ease;}
    #column {transition: y .45s ease,height .45s ease,fill .4s ease;}
    #flame {opacity:0; transform-origin:45px 52px; transform-box:view-box;}
    .full #flame {opacity:1; animation:flicker .34s ease-in-out infinite alternate;}
    @keyframes flicker {0%{transform:scale(.93,1) rotate(-3deg)} 100%{transform:scale(1.08,1.2) rotate(3deg)}}
    @keyframes flash {0%,100%{opacity:1} 50%{opacity:.25}}
    @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;}}
    @media(max-height:420px){:host{width:105px}.level{height:24px}h2{margin-bottom:4px}}
  </style>
  <div class="panel" role="meter" aria-label="Backseat Funk Meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="Fresh">
    <h2>BACKSEAT<br>FUNK METER</h2>
    <div class="body">
      <svg viewBox="0 0 90 275" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="30" y="43" width="30" height="187" rx="15" fill="#0e151b" stroke="#a3b5bd" stroke-width="2.5"/>
        ${[0,20,40,60,80,100].map(t=>`<line x1="63" x2="73" y1="${221-t*1.69}" y2="${221-t*1.69}" stroke="#bac5cb" stroke-width="1.3"/>`).join("")}
        <rect class="mercury" id="column" x="38" y="217" width="14" height="4" rx="7"/>
        <circle cx="45" cy="241" r="23" fill="#0e151b" stroke="#a3b5bd" stroke-width="2.5"/>
        <rect class="mercury" x="38" y="218" width="14" height="24"/>
        <circle class="mercury" cx="45" cy="241" r="17"/>
        <circle cx="39" cy="235" r="5" fill="#fff" opacity=".32"/>
        <g id="flame">
          <path d="M27 58 C9 37 33 27 25 11 C47 20 42 6 50 0 C53 19 80 29 62 58Z" fill="#ff3325"/>
          <path d="M35 55 C23 38 45 35 42 19 C61 31 61 43 54 56Z" fill="#ffad28"/>
          <path d="M42 56 C39 47 49 42 48 35 C57 45 51 52 51 56Z" fill="#fff28a"/>
        </g>
      </svg>
      <div class="legend" aria-hidden="true">
        ${LEVELS.map((l,i)=>({...l,i})).reverse().map(l=>`<div class="level" data-level="${l.i}" style="--level-color:${l.color};color:${l.color}"><span class="dot"></span><span>${l.name}</span></div>`).join("")}
      </div>
    </div>
    <div class="reading" aria-hidden="true">0%</div>
  </div>`;
  let root, host, current = 0, storageKey = null;
  const stage = p => Math.min(4, Math.floor(p / 20));
  function render(previous, flash) {
    if (!root) return;
    const level = stage(current), panel = root.querySelector(".panel"), h = Math.max(4,current*1.69);
    panel.style.setProperty("--mercury",LEVELS[level].color);
    panel.classList.toggle("full", current === 100);
    panel.setAttribute("aria-valuenow", String(Math.round(current)));
    panel.setAttribute("aria-valuetext", LEVELS[level].name + (current === 100 ? " — flames!" : ""));
    const column = root.querySelector("#column");
    column.setAttribute("y",String(221-h)); column.setAttribute("height",String(h));
    root.querySelector(".reading").textContent = Math.floor(current) + "%";
    root.querySelectorAll(".level").forEach(el => {
      const i = Number(el.dataset.level);
      el.classList.toggle("unlocked",i<=level);
      el.classList.toggle("active",i===level);
      if(i>level) el.classList.remove("flash");
      if(flash && i<=level && i>stage(previous)) {
        el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
      }
    });
  }
  function save(){if(storageKey){try{localStorage.setItem(storageKey,String(current));}catch{}}}
  function setProgress(value){
    if(typeof value!=="number" || !Number.isFinite(value))return current;
    const previous=current;
    current=Math.max(current,Math.min(100,Math.max(0,value)));
    render(previous,true);save();return current;
  }
  function reset(){
    current=0;render(0,false);save();return current;
  }
  function mount(options={}){
    if(host) return window.BackseatFunkMeter;
    if(!document.body)throw new Error("Mount after the document body exists.");
    storageKey=typeof options.storageKey==="string" && options.storageKey ? options.storageKey : null;
    if(storageKey){try{const value=Number(localStorage.getItem(storageKey));if(Number.isFinite(value))current=Math.min(100,Math.max(0,value));}catch{}}
    host=document.createElement("div");host.id="backseat-funk-meter";
    if(options.left)host.style.setProperty("--funk-left",options.left);
    if(options.top)host.style.setProperty("--funk-top",options.top);
    if(options.zIndex!=null)host.style.setProperty("--funk-z",String(options.zIndex));
    root=host.attachShadow({mode:"open"});root.innerHTML=html;
    document.body.append(host);render(current,false);
    return window.BackseatFunkMeter;
  }
  function unmount(){ if(host)host.remove(); host=null;root=null; }
  window.BackseatFunkMeter=Object.freeze({mount,setProgress,reset,unmount,getProgress:()=>current});
})();
