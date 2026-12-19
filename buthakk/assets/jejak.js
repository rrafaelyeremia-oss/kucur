(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const ns = "http://www.w3.org/2000/svg";
  function svg(tag, attrs) {
    const node = document.createElementNS(ns, tag);
    for (const [name,value] of Object.entries(attrs)) node.setAttribute(name,value);
    return node;
  }
  // Asymmetric hiking sole with a separate heel and chevron treads.
  const boot = svg("g", {fill:"currentColor", stroke:"var(--rim)", "stroke-width":1.25,"stroke-linejoin":"round","stroke-dasharray":"none"});
  boot.append(svg("path",{d:"M-7 1C-10-7-9-17-2-18C6-19 10-12 8-5L5 2L0 1Z M-6 6L5 6L6 13Q6 18 0 18Q-7 18-7 13Z"}));
  boot.append(svg("path",{d:"M-6-11L0-14L6-11M-7-6L0-9L7-6M-6-1L0-4L5-1M-6 10H5M-5 14H5",fill:"none","stroke-width":1.7}));
  const path = document.querySelector(".trail #path");
  if (path) {
    const route = path.parentNode;
    const length = path.getTotalLength();
    const steps = svg("g",{style:"color:#fff1d9;--rim:#452537"});
    for (let i=20, side=1; i<length-10; i+=27,side*=-1) {
      const a = path.getPointAtLength(i), b = path.getPointAtLength(i+2);
      const mark = boot.cloneNode(true);
      const angle = Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+90;
      mark.setAttribute("transform",`translate(${a.x} ${a.y}) rotate(${angle}) translate(${5*side} 0) scale(${side*.58} .58)`);
      steps.append(mark);
      if (!reduced.matches && mark.animate) {
        mark.animate([{opacity:.45},{opacity:1,offset:.12},{opacity:.45,offset:.4},{opacity:.45}],
          {duration:4200,delay:i/length*3200,iterations:Infinity});
      }
    }
    route.replaceChildren(steps);
  }

  const opts = {passive:true,capture:true};
  let direction = 1, previousY = scrollY, travel = 0, lane = 0;
  let last, stride = 0, side = 1, touching = false, lastInput = -Infinity;
  const layer = document.createElement("div");
  layer.className = "cursor-trail";
  layer.setAttribute("aria-hidden","true");
  layer.style.cssText = "position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:9998;contain:strict";
  document.body.append(layer);
  function stamp(x,y,degrees) {
    if (layer.childElementCount >= 18) layer.firstChild.remove();
    side *= -1;
    const night = document.documentElement.classList.contains("night");
    const print = svg("svg",{viewBox:"-12 -21 24 42",width:24,height:42});
    print.style.cssText = `position:absolute;left:${x-12}px;top:${y-21}px;color:${night?"#ffe0ac":"#462239"};--rim:${night?"#392137":"#fff0cb"};filter:drop-shadow(0 2px 2px #24102655);transform:rotate(${degrees}deg) translateX(${side*11}px) scaleX(${side})`;
    print.append(boot.cloneNode(true));
    layer.append(print);
    if (!print.animate || reduced.matches) {
      setTimeout(()=>print.remove(),550);
      return;
    }
    const fade = print.animate([{opacity:.65,scale:"1.25"},{opacity:1,scale:"1",offset:.08},
      {opacity:1,offset:.48},{opacity:0,scale:".82"}],{duration:1550});
    fade.onfinish = () => print.remove();
  }
  function reset() { last = null; stride = 0; }
  function walk(point) {
    const x = point.clientX, y = point.clientY, now = performance.now();
    if (!last || now-last.t>350) {
      reset();
      stamp(x,y,0);
    } else {
      const dx=x-last.x, dy=y-last.y, dist=Math.hypot(dx,dy);
      const angle=Math.atan2(dy,dx)*180/Math.PI+90;
      for (let step=52-stride; step<=dist; step+=52)
        stamp(last.x+dx*step/dist,last.y+dy*step/dist,angle);
      stride=(stride+dist)%52;
    }
    last={x,y,t:now};
    lastInput=now;
  }
  addEventListener("pointermove",e=>{
    if (e.pointerType!=="touch" && !touching && !reduced.matches) walk(e);
  },opts);
  addEventListener("pointerdown",e=>{
    if (e.pointerType==="touch") return;
    reset();
    walk(e);
  },opts);
  addEventListener("touchstart",e=>{
    reset();
    touching=true;
    if (e.touches.length===1) walk(e.touches[0]);
  },opts);
  addEventListener("touchmove",e=>{
    if (!last || e.touches.length!==1) return;
    const finger=e.touches[0];
    if (reduced.matches) {
      if (Math.hypot(finger.clientX-last.x,finger.clientY-last.y)<82) return;
      reset();
    }
    walk(finger);
  },opts);
  function end(e) { touching=!!e.touches?.length; reset(); }
  for (const event of ["touchend","touchcancel","blur"]) addEventListener(event,end,opts);

  const positions = new WeakMap();
  addEventListener("scroll",event=>{
    const page=event.target===document;
    const y=page?scrollY:event.target.scrollTop;
    if (!Number.isFinite(y)) return;
    const delta=y-(page?previousY:positions.get(event.target)??0);
    if (page) previousY=y;
    else positions.set(event.target,y);
    if (!delta) return;
    if (direction!==Math.sign(delta)) { lane=0; travel=0; }
    direction=Math.sign(delta);
    if (reduced.matches || touching || performance.now()-lastInput<90) return;
    travel+=Math.abs(delta);
    const count=Math.min(3,Math.floor(travel/60));
    travel%=60;
    const slots=Math.max(2,Math.floor(innerHeight*.58/54));
    for(let i=0;i<count;i++){
      const offset=innerHeight*.22+54*(lane++%slots);
      stamp(innerWidth-36,direction>0?offset:innerHeight-offset,direction>0?180:0);
    }
  },opts);

  if (!("IntersectionObserver" in window) || !Element.prototype.animate) return;
  const effects = new WeakMap();
  const reveal = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      const el=entry.target;
      if (!entry.isIntersecting || reduced.matches || el.matches(":focus-within")) continue;
      const mode=effects.get(el);
      const sign=entry.boundingClientRect.top<0 ? -1 : direction;
      const x=mode==="left"?-32:mode==="right"?32:0;
      const y=x?8:sign*36;
      el.animate([
        {opacity:.12,transform:`translate(${x*sign}px,${y}px) scale(${mode==="pop" ? .93 : .985})`},
        {opacity:1,transform:`translate(${-x*sign*.08}px,${-y*.09}px) scale(1.005)`,offset:.72},
        {opacity:1,transform:"none"}
      ],{duration:620,easing:"cubic-bezier(.22,.65,.32,1)"});
    }
  });
  for(const [mode,selector] of Object.entries({
    left:".section-head>div:first-child,.guide figure,.route,#drawer>section,.faq details:nth-child(odd)",
    right:".section-head>div:last-child,.guide h2,.faq details:nth-child(even),#lookup,#payment",
    pop:".profile-box,.stats>div,.metrics>div,#login,#availability,#logistics,#letter,.stage",
    rise:".intro,.note,#receipt>.details,#dashboard .panel,footer"
  })) {
    document.querySelectorAll(selector).forEach(el=>{
      effects.set(el,mode);
      reveal.observe(el);
    });
  }
})();
