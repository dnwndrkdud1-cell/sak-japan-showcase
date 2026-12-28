window.createScene = (t) => {
  const el = id => document.getElementById(id);
  const home=el('home'), clock=el('clock'), btn=el('motion'), icon=btn.querySelector('use');
  const phases=[...home.querySelectorAll('[data-frame]')], bar=home.querySelector('.timeline i');
  const canvas=el('dust'), ctx=canvas.getContext('2d'), disc=el('disc'), beam=el('beam');
  const front=el('orbit'), glow=front.getContext('2d');
  const lightCtx=beam.getContext('2d'), mask=document.createElement('canvas');
  mask.width=beam.width;mask.height=beam.height;
  let ready=false,bottleH,foot;
  function createMask(){
    const pic=el('bottle');
    if(!pic.naturalWidth)return;
    mask.getContext('2d').drawImage(pic,0,0,400,1200);
    ready=true;
    draw();
  }
  if(el('bottle').complete)queueMicrotask(createMask);
  else el('bottle').addEventListener('load',createMask,{once:true});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let width=0,height=0,cx=0,cy=0,r=0,samples=[],frame=0,position=0,running=false,view=true,prev=0;
  const length=15000, pi=Math.PI;
  const unit=x=>Math.max(0,Math.min(1,x)), ease=x=>(1-Math.cos(pi*unit(x)))/2;
  function resize(){
    if(!home.offsetWidth)return;
    width=home.clientWidth;height=home.clientHeight;
    const ratio=Math.min(1.6,devicePixelRatio||1);
    canvas.width=width*ratio;canvas.height=height*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
    front.width=canvas.width;front.height=canvas.height;glow.setTransform(ratio,0,0,ratio,0,0);
    bottleH=el('product').offsetHeight;foot=el('product').offsetTop;
    r=disc.offsetWidth/2; cx=disc.offsetLeft;cy=disc.offsetTop;
    let seed=449;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    samples=Array.from({length:width<700?105:215},()=>[rand()*2*pi,.88+rand()**2*1.03,rand(),rand()]);
    draw();
  }
  // A light moves across the existing alpha channel. No pixel reads or network requests.
  function studio(p){
    if(!ready||!width)return;
    const c=lightCtx;
    c.clearRect(0,0,400,1200);
    const a=ease((p-.06)/.55)-.95*ease((p-.58)/.42);
    const sh=c.createLinearGradient(0,0,400,0);
    const reflect=0.42+0.21*Math.cos(p*pi*2);
    sh.addColorStop(0,'rgba(255,206,126,'+reflect+')');
    sh.addColorStop(.012,'rgba(70,51,31,.33)');
    sh.addColorStop(.05,'rgba(67,54,44,'+(.26+.25*a)+')');
    sh.addColorStop(.17,'rgba(125,96,64,'+(.06+.13*a)+')');
    sh.addColorStop(.39,'rgba(32,21,0,0)');
    sh.addColorStop(.62,'rgba(32,21,0,0)');
    sh.addColorStop(.85,'rgba(55,40,32,'+(.06+.13*(1-a))+')');
    sh.addColorStop(.967,'rgba(23,18,14,'+(.3+.27*(1-a))+')');
    sh.addColorStop(.993,'rgba(52,35,22,.26)');
    sh.addColorStop(1,'rgba(255,222,165,.55)');
    c.fillStyle=sh;c.fillRect(0,0,400,1200);
    const x=13+a*374;
    const sweep=c.createLinearGradient(x-90,580,x+90,590);
    sweep.addColorStop(0,'rgba(255,220,145,0)');sweep.addColorStop(.43,'rgba(255,219,156,.12)');
    sweep.addColorStop(.55,'rgba(255,253,234,.22)');sweep.addColorStop(.66,'rgba(255,242,210,.13)');
    sweep.addColorStop(1,'rgba(255,223,159,0)');
    c.fillStyle=sweep;c.fillRect(0,0,400,1200);
    c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0);
    c.globalCompositeOperation='source-over';
  }
  function drawOrbit(p){
    glow.clearRect(0,0,width,height);
    const t=unit((p-.23)/.66);
    if(t===0||t===1||!bottleH)return;
    const head=pi*(t*3.8-.54), bright=Math.sin(t*pi)**1.45;
    for(let i=280;i>=0;i--){
      const u=i/280,q=head-u*3.45,side=Math.sin(q);
      const x=cx+Math.cos(q)*bottleH*.431;
      const y=foot-bottleH*(.11+.79*t-.24*u-.063*side);
      const c=side>0?glow:ctx;
      c.fillStyle='rgba(255,226,175,'+(bright*(1-u)**1.8*.82)+')';
      c.beginPath();c.arc(x,y,(1-u*.6)*Math.max(.7,bottleH*.002),0,pi*2);c.fill();
      if(i%12===0){
        const rad=bottleH*.035;
        const blur=c.createRadialGradient(x,y,0,x,y,rad);
        blur.addColorStop(0,'rgba(255,196,93,'+((i===0 ? .98 : .2)*bright*(1-u))+')');
        blur.addColorStop(1,'rgba(238,154,31,0)');
        c.fillStyle=blur;c.fillRect(x-rad,y-rad,2*rad,2*rad);
      }
    }
  }
  function paintDust(p,light){
    ctx.clearRect(0,0,width,height);
    for(const [theta,d,s,a] of samples){
      const q=theta+.18*p*(.8+s),dx=Math.cos(q),dy=Math.sin(q);
      const x=cx+dx*d*r,y=cy+dy*d*r-p*16*s;
      if(y>cy+r*.96) continue;
      ctx.fillStyle='rgba(255,214,145,'+((.18+.42*a)*light*(.63+.37*Math.sin(p*9+theta*10+s*6)))+')';
      ctx.beginPath();ctx.arc(x,y,.28+s*s*1.15,0,pi*2);ctx.fill();
    }
  }
  function label(){
    const key=running?'pause':(position>=length?'replay':'play');
    btn.title=t(key);btn.setAttribute('aria-label',t(key));icon.setAttribute('href','#'+key);
    phases.forEach((b,i)=>{b.setAttribute('aria-label',(reduce.matches ? '' : t('play')+' ')+String(i*5).padStart(2,'0')+' s');});
  }
  function draw(){
    const p=position/length;
    const emerge=ease(p/.31), arc=ease((p-.26)/.46), still=ease((p-.65)/.35);
    const light=.54+.46*emerge;
    disc.style.transform='translate(-50%,-50%) rotate('+(-54+72*emerge+89*arc-94*still)+'deg) scale('+(1.074-.074*emerge-.075*arc+.075*still)+')';
    disc.style.opacity=light;
    el('aura').style.opacity=.25+.75*emerge-.4*arc+.24*still;
    el('glass').style.filter='brightness('+(.46+.68*ease(p/.19)-.20*arc+.20*still)+')';
    el('product').style.transform='translate(-50%,-100%) scale('+(1.045-.045*emerge+.055*arc-.055*still)+')';
    studio(p);
    el('reflection').style.opacity=.1+.2*emerge-.12*arc+.07*still;
    el('ocean').style.transform='translateX('+(-50+Math.sin(pi*2*p)*.8)+'%)';
    el('ocean').style.opacity=light;
    paintDust(p,light);
    drawOrbit(p);
    bar.style.transform='scaleX('+p+')';
    const sec='00:'+String(Math.floor(position/1000)).padStart(2,'0');
    if(clock.textContent!==sec)clock.textContent=sec;
    phases.forEach((b,i)=>{
      const state=String(i===Math.min(2,Math.floor(p*3)));
      if(b.getAttribute('aria-pressed')!==state)b.setAttribute('aria-pressed',state);
    });
  }
  function tick(now){
    if(!prev)prev=now;
    if(now-prev>=1000/36){
      position=Math.min(length,position+(now-prev));prev=now;draw();
    }
    if(position>=length){running=false;frame=0;label();return;}
    frame=requestAnimationFrame(tick);
  }
  function update(){
    cancelAnimationFrame(frame);prev=performance.now();label();
    if(running && view && !document.hidden && !document.querySelector('dialog[open]'))frame=requestAnimationFrame(tick);
  }
  function start(){
    position=reduce.matches?length:0;
    running=!reduce.matches;view=true;resize();update();
  }
  function stop(){running=false;update();}
  btn.addEventListener('click',()=>{
    if(position>=length)position=0;
    running=!running;draw();update();
  });
  phases.forEach((b,i)=>b.onclick=()=>{
    position=Number(b.dataset.frame)*1000+(reduce.matches ? 3700 : 0);
    running=!reduce.matches;draw();update();
  });
  new ResizeObserver(resize).observe(home);
  new IntersectionObserver(([entry])=>{if(view!==entry.isIntersecting){view=entry.isIntersecting;update();}}).observe(home);
  reduce.addEventListener('change',()=>{if(reduce.matches){position=length;stop();draw();}});
  document.addEventListener('visibilitychange',update);
  return {start,stop,label,update};
};
