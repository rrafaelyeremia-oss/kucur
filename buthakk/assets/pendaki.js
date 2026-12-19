(() => {
  const canvas = document.querySelector("#summitWalk");
  const photo = document.querySelector(".scene img");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Heights of the grassy ridge in the source photograph.
  const ridge = [[-100,983],[0,953],[100,928],[180,902],[232,885],[290,875],
    [322,862],[366,854],[398,840],[447,837],[500,820],[550,804],[615,796],[736,760],[900,720]];
  function ground(x) {
    const i = ridge.findIndex(p=>p[0]>=x);
    if (i<1) return i===0 ? ridge[0][1] : ridge.at(-1)[1];
    const [a,h] = ridge[i-1], [b,k] = ridge[i];
    return h+(x-a)*(k-h)/(b-a);
  }

  const scene = document.createElement("canvas");
  scene.width=736;
  scene.height=1308;
  function scenery() {
    const bg=scene.getContext("2d");
    bg.drawImage(photo,0,0);
    // Fill the stationary figure's footprint on the moon with nearby lunar texture.
    const patch=bg.getImageData(0,648,736,225);
    const pixels=patch.data, source=pixels.slice();
    for (let x=302;x<468;x++) {
      for (let y=650;y<Math.min(873,ground(x)+2);y++) {
        const dst=((y-648)*736+x)*4;
        const mix=Math.max(0,Math.min(1,(173-source[dst])/50));
        if (!mix) continue;
        const tx=x<395 ? 302-Math.round((x-302)*.65) : 470+Math.round((468-x)*.5);
        const ty=Math.min(y,Math.floor(ground(tx))-37);
        const src=((ty-648)*736+tx)*4;
        for(let c=0;c<3;c++) pixels[dst+c]=source[dst+c]*(1-mix)+source[src+c]*mix;
      }
    }
    bg.putImageData(patch,0,648);
    ctx.drawImage(scene,0,0);
  }

  const torso = new Path2D("M-16 1 L-13 -21 Q-25 -14 -39 -25 Q-48 -31 -33 -65 L-25 -87 Q-20 -104 -1 -97 L13 -91 L16 -80 L23 -84 Q35 -112 49 -98 L56 -89 L53 -74 L48 -73 L42 -64 L37 -65 L34 -53 L28 -36 L24 -17 L18 -16 L20 0 Q6 19 -16 10Z");
  const shoe = new Path2D("M-9 -15 L7 -15 L10 -8 Q21 -6 21 -2 L20 1 L-10 1Z");
  function limb(x,y,u,v,a,b) {
    const angle=Math.atan2(v-y,u-x), nx=Math.sin(angle),ny=-Math.cos(angle);
    ctx.beginPath();
    ctx.moveTo(x+nx*a,y+ny*a);
    ctx.lineTo(u+nx*b,v+ny*b);
    ctx.lineTo(u-nx*b,v-ny*b);
    ctx.lineTo(x-nx*a,y-ny*a);
    ctx.fill();
    for(const [cx,cy,r] of [[x,y,a],[u,v,b]]) {
      ctx.beginPath();
      ctx.arc(cx,cy,r,0,Math.PI*2);
      ctx.fill();
    }
  }
  const stride=96;
  function foot(x,phase) {
    const t=Math.max(0,(phase-.55)/.45);
    const move=t*t*(3-2*t);
    const start=x+stride*(.275-phase);
    const fx=start+stride*move;
    return [fx,ground(fx)-Math.sin(t*Math.PI)*23,t];
  }
  function leg(x,y,[fx,fy,t]) {
    const dx=fx-x,dy=fy-10-y, d=Math.hypot(dx,dy);
    const bend=Math.sqrt(Math.max(0,49*49-d*d/4));
    const kneeX=x+dx/2+bend*dy/d, kneeY=y+dy/2-bend*dx/d;
    limb(x,y,kneeX,kneeY,14,10.5);
    limb(kneeX,kneeY,fx,fy-13,10,7.5);
    ctx.save();
    ctx.translate(fx,fy);
    ctx.rotate(-.18+.42*Math.sin(2*Math.PI*t));
    ctx.fill(shoe);
    ctx.restore();
  }
  function draw(seconds) {
    const x=((seconds*52+437)%908)-80;
    const phase=(x+96)%stride/stride;
    const left=foot(x,phase),right=foot(x,(phase+.5)%1);
    const y=Math.min(ground(x)-85+3*Math.cos(phase*Math.PI*4),left[1]-80,right[1]-80);
    ctx.drawImage(scene,0,470,736,570,0,470,736,570);
    // Keep the silhouette readable as it passes beyond the moon.
    const glow=ctx.createRadialGradient(x,y-35,0,x,y-35,124);
    glow.addColorStop(0,"rgba(151,180,220,.16)");
    glow.addColorStop(1,"rgba(151,180,220,0)");
    ctx.fillStyle=glow;
    ctx.fillRect(x-124,y-159,248,248);
    ctx.fillStyle="#08080b";
    ctx.strokeStyle="#08080b";
    ctx.lineCap="round";
    leg(x,y,left);
    leg(x,y,right);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(.025*Math.sin(phase*2*Math.PI));
    ctx.fill(torso);
    ctx.restore();
    const [tipX,tipY]=foot(x+84,phase);
    const handX=x+66+11*Math.cos(phase*Math.PI*2);
    const handY=y-48+5*Math.sin(phase*Math.PI*2);
    limb(x+25,y-56,x+44,y-33,10,7);
    limb(x+44,y-33,handX,handY,7,5);
    limb(handX-2,handY-9,tipX,tipY,2.3,1);
    limb(handX-2,handY-9,handX+1,handY+4,4,3.5);
  }

  let visible=true,ready=false,frame=0,elapsed=0,last=0;
  function tick(now) {
    if (now-last>=32) {
      if (last) elapsed+=Math.min(80,now-last);
      last=now;
      draw(elapsed/1000);
    }
    frame=requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    const active=ready && !reduce.matches;
    canvas.hidden=!active;
    photo.style.opacity=active?"0":"1";
    last=0;
    if (active && visible && !document.hidden) {
      draw(elapsed/1000);
      frame=requestAnimationFrame(tick);
    }
  }
  if ("IntersectionObserver" in window) new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    update();
  }).observe(photo.closest(".hero"));
  document.addEventListener("visibilitychange",update);
  reduce.addEventListener("change",update);
  photo.decode().then(()=>{
    scenery();
    ready=true;
    update();
  }).catch(()=>{ canvas.hidden=true; });
})();
