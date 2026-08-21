const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];

window.addEventListener('load',()=>setTimeout(()=>$('#loader')?.classList.add('done'),520));

const nav=$('#nav');
window.addEventListener('scroll',()=>nav?.classList.toggle('scrolled',scrollY>40),{passive:true});

const menuBtn=$('#menuBtn'), mobileMenu=$('#mobileMenu');
menuBtn?.addEventListener('click',()=>{
  const open=mobileMenu.classList.toggle('open');
  document.body.classList.toggle('menu-open',open);
  mobileMenu.setAttribute('aria-hidden',String(!open));
});
$$('#mobileMenu a').forEach(a=>a.addEventListener('click',()=>{mobileMenu.classList.remove('open');document.body.classList.remove('menu-open')}));

const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.12});
$$('.reveal').forEach(el=>io.observe(el));

const cursor=$('#cursor');
let mx=0,my=0,cx=0,cy=0;
window.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY});
function cursorLoop(){cx+=(mx-cx)*.18;cy+=(my-cy)*.18;if(cursor){cursor.style.left=cx+'px';cursor.style.top=cy+'px'}requestAnimationFrame(cursorLoop)}cursorLoop();
$$('[data-cursor],a,button,.service').forEach(el=>{
  el.addEventListener('mouseenter',()=>{if(!cursor)return;cursor.classList.add('big');const t=el.dataset.cursor||'OPEN';cursor.querySelector('span').textContent=t});
  el.addEventListener('mouseleave',()=>cursor?.classList.remove('big'));
});

// Hero particle field
const canvas=$('#heroCanvas');
if(canvas){
  const ctx=canvas.getContext('2d');
  let pts=[],w=0,h=0,dpr=Math.min(devicePixelRatio||1,2);
  function resize(){
    const r=canvas.getBoundingClientRect();w=r.width;h=r.height;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    pts=Array.from({length:44},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.15,vy:(Math.random()-.5)*.15,r:1+Math.random()*1.5}));
  }
  resize();addEventListener('resize',resize);
  function draw(){
    ctx.clearRect(0,0,w,h);
    for(const p of pts){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>w)p.vx*=-1;if(p.y<0||p.y>h)p.vy*=-1;ctx.fillStyle='rgba(201,255,38,.32)';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}
    for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){let a=pts[i],b=pts[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);if(d<145){ctx.strokeStyle=`rgba(255,255,255,${.09*(1-d/145)})`;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
    requestAnimationFrame(draw)
  }draw();
}

// hero parallax
const orbit=$('[data-parallax]');
window.addEventListener('mousemove',e=>{
  if(!orbit||innerWidth<900)return;
  const x=(e.clientX/innerWidth-.5)*18,y=(e.clientY/innerHeight-.5)*18;
  orbit.style.transform=`translate3d(${x}px,${y}px,0) rotateX(${-y*.15}deg) rotateY(${x*.15}deg)`;
});

// drag to explore
const dragWorld=$('#dragWorld');
if(dragWorld){
  let down=false,startX=0,startTranslate=0,tx=0;
  const bounds=()=>Math.max(0,dragWorld.scrollWidth-innerWidth);
  function apply(){tx=Math.max(-bounds(),Math.min(0,tx));dragWorld.style.transform=`translate3d(${tx}px,0,0)`}
  dragWorld.parentElement.addEventListener('pointerdown',e=>{down=true;startX=e.clientX;startTranslate=tx;dragWorld.parentElement.setPointerCapture(e.pointerId)});
  dragWorld.parentElement.addEventListener('pointermove',e=>{if(!down)return;tx=startTranslate+(e.clientX-startX)*1.25;apply()});
  dragWorld.parentElement.addEventListener('pointerup',()=>down=false);
  dragWorld.parentElement.addEventListener('pointercancel',()=>down=false);
  dragWorld.parentElement.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){tx-=e.deltaY*.8;apply()}},{passive:true});
}

// sticky story
const storySteps=$$('.story-step'), storyOrb=$('#storyOrb'), storyStage=$('#storyStage'), storyProgress=$('.story-progress i');
function updateStory(){
  if(!storySteps.length)return;
  let best=0,dist=Infinity;
  storySteps.forEach((s,i)=>{const r=s.getBoundingClientRect();const d=Math.abs(r.top-innerHeight*.36);if(d<dist){dist=d;best=i}});
  storySteps.forEach((s,i)=>s.classList.toggle('active',i===best));
  if(storyOrb){
    storyOrb.querySelector('span').textContent=String(best+1).padStart(2,'0');
    storyOrb.querySelector('b').textContent=storySteps[best].dataset.label;
    const rot=best*24;
    const scale=1+(best%2)*.08;
    storyOrb.style.transform=`translate(-50%,-50%) rotate(${rot}deg) scale(${scale})`;
    storyOrb.style.borderRadius=best%2?'32% 68% 60% 40% / 44% 34% 66% 56%':'50%';
  }
  if(storyProgress) storyProgress.style.width=((best+1)/storySteps.length*100)+'%';
}
addEventListener('scroll',updateStory,{passive:true});updateStory();

// web carousel
const webSlides=$$('.web-slide'),webCurrent=$('#webCurrent');
let webIndex=0,webTimer;
function showWeb(i){
  webIndex=(i+webSlides.length)%webSlides.length;
  webSlides.forEach((s,n)=>s.classList.toggle('active',n===webIndex));
  if(webCurrent)webCurrent.textContent=String(webIndex+1).padStart(2,'0');
}
function playWeb(){clearInterval(webTimer);webTimer=setInterval(()=>showWeb(webIndex+1),5200)}
$('#webPrev')?.addEventListener('click',()=>{showWeb(webIndex-1);playWeb()});
$('#webNext')?.addEventListener('click',()=>{showWeb(webIndex+1);playWeb()});
$('#webStage')?.addEventListener('mouseenter',()=>clearInterval(webTimer));
$('#webStage')?.addEventListener('mouseleave',playWeb);
showWeb(0);playWeb();

// creative carousel
const creativeSlides=$$('.creative-slide'),thumbs=$$('.creative-thumbs button');
let creativeIndex=0,creativeTimer;
function showCreative(i){
  creativeIndex=(i+creativeSlides.length)%creativeSlides.length;
  creativeSlides.forEach((s,n)=>s.classList.toggle('active',n===creativeIndex));
  thumbs.forEach((t,n)=>t.classList.toggle('active',n===creativeIndex));
}
function playCreative(){clearInterval(creativeTimer);creativeTimer=setInterval(()=>showCreative(creativeIndex+1),4300)}
thumbs.forEach((t,i)=>t.addEventListener('click',()=>{showCreative(i);playCreative()}));
$('#creativeStack')?.addEventListener('mouseenter',()=>clearInterval(creativeTimer));
$('#creativeStack')?.addEventListener('mouseleave',playCreative);
showCreative(0);playCreative();

// playful field
const playField=$('#playField');
if(playField){
  const balls=$$('.play-ball',playField), main=$('.play-orb-main',playField);
  playField.addEventListener('mousemove',e=>{
    const r=playField.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    balls.forEach((b,i)=>{const k=(i%3+1)*10;b.style.transform=`translate(${x*k}px,${y*k}px) rotate(${x*8}deg)`});
    main.style.transform=`translate(calc(-50% + ${x*18}px),calc(-50% + ${y*18}px)) scale(${1+Math.abs(x)*.05})`;
  });
  playField.addEventListener('mouseleave',()=>{balls.forEach(b=>b.style.transform='');main.style.transform='translate(-50%,-50%)'});
  playField.addEventListener('click',()=>{main.animate([{transform:'translate(-50%,-50%) scale(1)'},{transform:'translate(-50%,-50%) scale(1.14) rotate(8deg)'},{transform:'translate(-50%,-50%) scale(1)'}],{duration:520,easing:'cubic-bezier(.2,.7,.2,1)'})});
}

// magnetic buttons
$$('.magnetic').forEach(el=>{
  el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.12}px,${(e.clientY-r.top-r.height/2)*.12}px)`});
  el.addEventListener('mouseleave',()=>el.style.transform='');
});
