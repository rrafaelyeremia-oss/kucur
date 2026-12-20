(() => {
  const canvas = document.querySelector("#summitWalk");
  const photo = canvas.parentElement.querySelector("img");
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

  let hasTexture=false;
  const scene = document.createElement("canvas");
  scene.width=736;
  scene.height=1308;
  function scenery() {
    const bg=scene.getContext("2d");
    bg.drawImage(photo,0,0);
    // Fill the stationary figure's footprint on the moon with nearby lunar texture.
    const patch=bg.getImageData(0,630,736,260);
    const pixels=patch.data, source=pixels.slice();
    for (let x=276;x<490;x++) {
      for (let y=632;y<ground(x);y++) {
        const dst=((y-630)*736+x)*4;
        const mix=Math.min(1,(x-276)/26,(490-x)/24,(y-632)/20);
        const u=x+9*Math.sin(y*.05)+6*Math.cos(x*.1);
        const tx=Math.round(260+34*Math.cos((u-279)*.031));
        const ty=Math.round(755+66*Math.sin((y-744)*.015)+9*Math.cos(x*.04));
        const src=((ty-630)*736+tx)*4;
        for(let c=0;c<3;c++) pixels[dst+c]=source[dst+c]*(1-mix)+Math.min(255,source[src+c]+12)*mix;
      }
    }
    bg.putImageData(patch,0,630);
    hasTexture=true;
  }

  const sky=document.createElement("canvas");
  sky.width=736;
  sky.height=1308;
  const g=sky.getContext("2d");
  const isNight=()=>document.documentElement.classList.contains("night");
  let target=isNight()?0:1, daylight=target;
  const silhouette=new Path2D();
  silhouette.moveTo(0,1308);
  for(let x=0;x<=736;x+=2) silhouette.lineTo(x,ground(x)-2*Math.sin(77*x)-2*Math.cos(3*x));
  silhouette.lineTo(736,1308);
  silhouette.closePath();

  function landscape(t) {
    const blend=(a,b)=>"rgb("+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(",")+")";
    const horizon=g.createLinearGradient(0,260,0,920);
    horizon.addColorStop(0,blend([20,33,51],[255,240,209]));
    horizon.addColorStop(.56,blend([12,20,32],[255,211,137]));
    horizon.addColorStop(1,blend([46,66,92],[239,145,82]));
    g.fillStyle=horizon;
    g.fillRect(0,0,736,1308);

    const cx=375+64*t,cy=773-168*t,r=184-106*t;
    const light=g.createRadialGradient(cx,cy,r*.85,cx,cy,r+165);
    light.addColorStop(0,blend([135,161,199],[255,245,178]));
    light.addColorStop(1,t>.5?"#ffce7400":"#9bcaff00");
    g.fillStyle=light;
    g.fillRect(0,0,736,1308);
    g.save();
    g.beginPath();
    g.arc(cx,cy,r,0,2*Math.PI);
    g.clip();
    const disc=g.createLinearGradient(cx,cy-r,cx,cy+r);
    disc.addColorStop(0,"#fffef2");
    disc.addColorStop(1,blend([218,208,198],[255,221,94]));
    g.fillStyle=disc;
    g.fillRect(cx-r,cy-r,2*r,2*r);
    // Reuse the lunar surface above the ridge as the disc rises.
    g.globalAlpha=1-t;
    g.translate(cx,cy);
    g.scale(r/184,r/184);
    g.translate(-375,-773);
    g.beginPath();
    g.moveTo(190,588);
    for(let x=190;x<=560;x+=2) g.lineTo(x,ground(x)-6);
    g.lineTo(560,588);
    g.clip();
    if (hasTexture) g.drawImage(scene,0,0);
    g.restore();

    for(let i=0;i<3;i++) {
      g.globalAlpha=t*(.23+i*.14);
      g.fillStyle="#813f23";
      g.beginPath();
      g.moveTo(0,1308);
      for(let x=0;x<=736;x+=3) {
        const u=x+i*243;
        g.lineTo(x,728+i*65+45*Math.sin(u*.011)+14*Math.cos(u*.036)+6*Math.sin(u*.072)+2*Math.sin(u*12));
      }
      g.lineTo(736,1308);
      g.fill();
    }
    g.globalAlpha=1;
    g.fillStyle=blend([8,11,17],[51,37,30]);
    g.fill(silhouette);
    ctx.drawImage(sky,0,0);
  }

  function headlamp() {
    ctx.save();
    ctx.translate(54,-86);
    ctx.rotate(.22);
    ctx.globalAlpha=1-daylight;
    const beam=ctx.createLinearGradient(0,0,216,0);
    beam.addColorStop(0,"#fffbe2ed");
    beam.addColorStop(.35,"#ffefb960");
    beam.addColorStop(1,"#ffefb900");
    ctx.fillStyle=beam;
    ctx.beginPath();
    ctx.moveTo(0,-3);
    ctx.lineTo(216,-42);
    ctx.lineTo(216,44);
    ctx.lineTo(0,3);
    ctx.fill();
    ctx.fillStyle="#fffcec";
    ctx.shadowColor="#ffdc79";
    ctx.shadowBlur=12;
    ctx.beginPath();
    ctx.arc(0,0,5,0,Math.PI*2);
    ctx.fill();
    ctx.restore();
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
    const distance=seconds*52+357;
    const x=mobile.matches ? 357+36*Math.sin(seconds*.34) : (distance+80)%908-80;
    const phase=distance%stride/stride;
    const left=foot(x,phase),right=foot(x,(phase+.5)%1);
    const y=Math.min(ground(x)-85+3*Math.cos(phase*Math.PI*4),left[1]-80,right[1]-80);
    ctx.drawImage(sky,0,470,736,570,0,470,736,570);
    ctx.globalAlpha=1-daylight;
    // Keep the silhouette readable as it passes beyond the moon.
    const glow=ctx.createRadialGradient(x,y-35,0,x,y-35,124);
    glow.addColorStop(0,"rgba(151,180,220,.16)");
    glow.addColorStop(1,"rgba(151,180,220,0)");
    ctx.fillStyle=glow;
    ctx.fillRect(x-124,y-159,248,248);
    ctx.globalAlpha=1;
    ctx.fillStyle=daylight>.5?"#281b15":"#08080b";
    ctx.strokeStyle="#08080b";
    ctx.lineCap="round";
    leg(x,y,left);
    leg(x,y,right);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(.025*Math.sin(phase*2*Math.PI));
    ctx.fill(torso);
    if (daylight<1) headlamp();
    ctx.restore();
    const [tipX,tipY]=foot(x+84,phase);
    const handX=x+66+11*Math.cos(phase*Math.PI*2);
    const handY=y-48+5*Math.sin(phase*Math.PI*2);
    limb(x+25,y-56,x+44,y-33,10,7);
    limb(x+44,y-33,handX,handY,7,5);
    limb(handX-2,handY-9,tipX,tipY,2.3,1);
    limb(handX-2,handY-9,handX+1,handY+4,4,3.5);
  }

  const mobile=matchMedia("(max-width:760px)");
  const walking=!!canvas.closest(".hero");
  let visible=true,ready=false,frame=0,elapsed=0,last=0;
  function tick(now) {
    if (now-last>=32) {
      const dt=last?Math.min(80,now-last):0;
      last=now;
      if (walking) elapsed+=dt;
      if (daylight!==target) {
        daylight+=Math.sign(target-daylight)*Math.min(Math.abs(target-daylight),dt/1600);
        landscape(daylight*daylight*(3-2*daylight));
      }
      draw(elapsed/1000);
    }
    if (walking || daylight!==target) frame=requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    target=isNight()?0:1;
    if (!ready) return;
    if (reduce.matches || !visible || document.hidden) daylight=target;
    if (!visible || document.hidden) return;
    last=0;
    landscape(daylight*daylight*(3-2*daylight));
    draw(elapsed/1000);
    canvas.hidden=false;
    photo.style.opacity="0";
    if (!reduce.matches && (walking || daylight!==target)) frame=requestAnimationFrame(tick);
  }
  new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
  if ("IntersectionObserver" in window) new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    update();
  }).observe(canvas.parentElement);
  document.addEventListener("visibilitychange",update);
  reduce.addEventListener("change",update);
  photo.decode().then(()=>{
    try { scenery(); } catch { /* Local file previews may disallow pixel reads. */ }
    ready=true;
    update();
  });
})();
