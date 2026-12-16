/* PrimeBitWeb — interaction & the 3D "bit field".
   The field is a grid of square bits (hard edges, no radius: the identity's language).
   Scrolling the hero moves it through the tagline: Commerce → Technology → Growth. */
(function(){
"use strict";
var D=document,root=D.documentElement,W=window;
var rtl=root.dir==='rtl';
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(s,r){return (r||D).querySelector(s)},$$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))};
var clamp=function(v,a,b){return v<a?a:v>b?b:v};
root.classList.add('js');

/* ---------------- header ground + active nav ---------------- */
var hdr=$('.hdr'),grounds=$$('[data-ground]'),navLinks=$$('.nav a'),secs=navLinks.map(function(a){return D.getElementById(a.getAttribute('href').slice(1))});
var mbar=$('.mbar'),hero=$('.hero');
function onScroll(){
  var g='navy';
  for(var i=0;i<grounds.length;i++){var r=grounds[i].getBoundingClientRect();if(r.top<=36&&r.bottom>36){g=grounds[i].getAttribute('data-ground');break}}
  hdr.classList.toggle('paper',g==='paper');
  hdr.classList.toggle('navyband',g==='navy'&&scrollY>40&&(!hero||hero.getBoundingClientRect().bottom<80));
  var act=-1;for(var k=0;k<secs.length;k++){if(secs[k]&&secs[k].getBoundingClientRect().top<=innerHeight*.4)act=k}
  navLinks.forEach(function(a,k){a.classList.toggle('on',k===act)});
  if(mbar)mbar.classList.toggle('show',!hero||hero.getBoundingClientRect().bottom<innerHeight*.6);
  heroProgress();workProgress();
}
var ticking=false;
addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(function(){ticking=false;onScroll()})}},{passive:true});

/* ---------------- mobile menu ---------------- */
var menu=$('#menu'),burger=$('.burger');
function menuOpen(o){menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',String(o));menu.inert=!o;D.body.style.overflow=o?'hidden':''}
if(menu){menu.inert=true;burger.addEventListener('click',function(){menuOpen(true)});$('.menu-close').addEventListener('click',function(){menuOpen(false)});
  $$('a',menu).forEach(function(a){a.addEventListener('click',function(){menuOpen(false)})});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open'))menuOpen(false)})}

/* ---------------- reveals + the rule drawing ---------------- */
var rv=$$('.rv,.rule.draw');
if('IntersectionObserver' in W&&!calm){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
  rv.forEach(function(e){io.observe(e)});
}else rv.forEach(function(e){e.classList.add('in')});

/* ---------------- hero acts ---------------- */
var acts=$$('.act'),heroP=0,curAct=-1;
function heroProgress(){
  if(!hero)return;
  var r=hero.getBoundingClientRect(),span=Math.max(1,r.height-innerHeight);
  heroP=clamp(-r.top/span,0,1);
  var a=heroP<.3?0:heroP<.64?1:2;
  if(a!==curAct){curAct=a;acts.forEach(function(el,i){el.classList.toggle('on',i===a)})}
}

/* ---------------- work: filters + horizontal pin (desktop) ---------------- */
var work=$('.work'),pin=$('.work-pin'),track=$('.track'),cards=$$('.wcard'),barI=$('.work-ctl .bar i'),cnt=$('.work-ctl .cnt');
var pinOn=false,dist=0;
function visibleCards(){return cards.filter(function(c){return !c.hidden})}
function layoutWork(){
  if(!work)return;
  pinOn=innerWidth>900&&!calm;
  if(pinOn){
    track.style.transform='';
    dist=Math.max(0,track.scrollWidth-pin.clientWidth);
    work.style.height=(dist+innerHeight)+'px';
    pin.style.position='sticky';pin.style.top='0';pin.style.height='100svh';pin.style.display='flex';pin.style.flexDirection='column';pin.style.justifyContent='center';
  }else{
    work.style.height='';pin.removeAttribute('style');track.style.transform='';
  }
  workProgress();
}
function workProgress(){
  if(!work)return;
  var p;
  if(pinOn){
    var r=work.getBoundingClientRect();p=clamp(-r.top/Math.max(1,r.height-innerHeight),0,1);
    track.style.transform='translate3d('+((rtl?1:-1)*p*dist).toFixed(1)+'px,0,0)';
  }else{
    var max=track.scrollWidth-track.clientWidth;p=max>0?Math.abs(track.scrollLeft)/max:0;
  }
  if(barI)barI.style.transform='scaleX('+p.toFixed(3)+')';
  var vis=visibleCards(),n=vis.length,idx=Math.min(n,Math.max(1,Math.round(p*(n-1))+1));
  if(cnt)cnt.textContent=(idx<10?'0':'')+idx+' / '+(n<10?'0':'')+n;
}
if(track)track.addEventListener('scroll',workProgress,{passive:true});
$$('.filters button').forEach(function(b){b.addEventListener('click',function(){
  var f=b.getAttribute('data-f');
  $$('.filters button').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',String(x===b))});
  cards.forEach(function(c){c.hidden=!(f==='all'||c.getAttribute('data-cat')===f)});
  track.scrollLeft=0;layoutWork();
  if(pinOn){var top=work.getBoundingClientRect().top+scrollY;if(scrollY>top)scrollTo({top:top,behavior:'auto'})}
})});

/* ---------------- contact form → WhatsApp ---------------- */
var form=$('#brief');
if(form)form.addEventListener('submit',function(e){
  e.preventDefault();
  var v=function(n){var el=form.elements[n];return el?el.value.trim():''};
  var lines=[form.getAttribute('data-hi')];
  if(v('name'))lines.push(form.getAttribute('data-name')+': '+v('name'));
  if(v('type'))lines.push(form.getAttribute('data-type')+': '+v('type'));
  if(v('country'))lines.push(form.getAttribute('data-country')+': '+v('country'));
  if(v('msg'))lines.push('',v('msg'));
  W.open('https://wa.me/'+form.getAttribute('data-wa')+'?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener');
});

/* =========================================================
   THE BIT FIELD (Three.js, instanced cubes)
   ========================================================= */
var canvas=$('#field');
function no3d(){root.classList.add('no3d');if(canvas)canvas.remove()}
if(!canvas||!W.THREE){no3d()}else{try{bitField()}catch(err){no3d()}}

function bitField(){
  var T=W.THREE,mob=innerWidth<900;
  var renderer=new T.WebGLRenderer({canvas:canvas,antialias:!mob,alpha:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(W.devicePixelRatio||1,mob?1.5:1.75));
  renderer.setClearColor(0x010F2A,0);
  var scene=new T.Scene();
  var N=mob?13:19,COUNT=N*N,GAP=1;
  var cam=new T.OrthographicCamera(-1,1,1,-1,.1,200);
  cam.position.set(30,30,30);cam.lookAt(0,0,0);
  scene.add(new T.HemisphereLight(0xdfe8ff,0x010F2A,.85));
  var sun=new T.DirectionalLight(0xffffff,.75);sun.position.set(-6,14,9);scene.add(sun);
  var geo=new T.BoxGeometry(.84,1,.84);geo.translate(0,.5,0);
  var mat=new T.MeshLambertMaterial({color:0xffffff});
  var mesh=new T.InstancedMesh(geo,mat,COUNT);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(mesh);
  /* a hairline frame under the field, in mint: the rule, laid flat */
  var half=(N-1)*GAP/2+.7;
  var frameGeo=new T.BufferGeometry().setFromPoints([new T.Vector3(-half,0,-half),new T.Vector3(half,0,-half),new T.Vector3(half,0,half),new T.Vector3(-half,0,half),new T.Vector3(-half,0,-half)]);
  scene.add(new T.Line(frameGeo,new T.LineBasicMaterial({color:0x36D5AA,transparent:true,opacity:.55})));

  var cRaised=new T.Color(0x0c2257),cBlue=new T.Color(0x1D56F8),cMint=new T.Color(0x36D5AA),tmpC=new T.Color();
  var dummy=new T.Object3D(),H=new Float32Array(COUNT),seed=new Float32Array(COUNT);
  for(var i=0;i<COUNT;i++){seed[i]=Math.random();H[i]=.3}
  var ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3(),ptr=new T.Vector2(9,9),ptrOn=false,px=999,pz=999;

  function size(){
    var w=canvas.clientWidth,h=canvas.clientHeight,asp=w/h;mob=w<900;
    renderer.setSize(w,h,false);
    var span=N*GAP*1.45;               /* the field's on-screen diagonal */
    var view=Math.max(span*(mob?.9:.92),span*(mob?1.12:.7)/asp);
    var hh=view/2,hw=hh*asp,sx,sy;
    if(mob){sx=0;sy=-hh*.34}           /* phones: field sits high, text below */
    else{sx=(rtl?1:-1)*hw*.5;sy=hh*.08} /* desktop: field beside the text */
    cam.left=-hw+sx;cam.right=hw+sx;cam.top=hh+sy;cam.bottom=-hh+sy;cam.updateProjectionMatrix();
  }
  size();addEventListener('resize',size);

  addEventListener('pointermove',function(e){
    var r=canvas.getBoundingClientRect();
    if(e.clientY<r.top||e.clientY>r.bottom){ptrOn=false;return}
    ptr.x=((e.clientX-r.left)/r.width)*2-1;ptr.y=-((e.clientY-r.top)/r.height)*2+1;ptrOn=true;
  },{passive:true});
  canvas.parentNode.addEventListener('pointerleave',function(){ptrOn=false});

  var smooth=function(a,b,x){var t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  var running=false,visible=true,t0=performance.now(),last=t0;
  function frame(now){
    if(!running)return;
    var dt=Math.min(.05,(now-last)/1000);last=now;
    var t=(now-t0)/1000*(calm?.35:1);
    /* blend Commerce (0) → Technology (1) → Growth (2) from scroll */
    var s=heroP*2.35;
    var wA=1-smooth(.15,.85,s),wC=smooth(1.15,1.85,s),wB=Math.max(0,1-wA-wC);
    if(ptrOn){ray.setFromCamera(ptr,cam);if(ray.ray.intersectPlane(plane,hit)){px=hit.x;pz=hit.z}}else{px+=(999-px)*.05;pz+=(999-pz)*.05}
    var k=0;
    for(var ix=0;ix<N;ix++)for(var iz=0;iz<N;iz++,k++){
      var x=(ix-(N-1)/2)*GAP,z=(iz-(N-1)/2)*GAP,sd=seed[k];
      /* Commerce: a calm floor where orders pop up */
      var pop=Math.pow(Math.max(0,Math.sin(t*.9+sd*31)),14);
      var hA=.28+sd*.18+pop*1.9;
      /* Technology: a pulse running out from the centre */
      var d=Math.sqrt(x*x+z*z);
      var hB=.75+.62*Math.sin(d*.85-t*2.3)+.25;
      /* Growth: a rising chart, corner to corner */
      /* rises toward the far corner, in steps, so every step stays visible */
      var g=Math.floor((1-(ix+iz)/(2*(N-1)))*8)/8;
      var hC=.22+Math.pow(g,1.5)*5.2+.05*Math.sin(t*1.6+ix*.7);
      var target=hA*wA+hB*wB+hC*wC;
      var pd=Math.sqrt((x-px)*(x-px)+(z-pz)*(z-pz));
      if(pd<3.2)target+=(1-pd/3.2)*1.35;
      H[k]+=(target-H[k])*Math.min(1,dt*7);
      var h=Math.max(.06,H[k]);
      dummy.position.set(x,0,z);dummy.scale.set(1,h,1);dummy.updateMatrix();mesh.setMatrixAt(k,dummy.matrix);
      /* colour by height: raised navy → blue → mint at the top */
      var hn=clamp(h/(wC>.5?5.2:2.1),0,1);
      if(hn<.55)tmpC.copy(cRaised).lerp(cBlue,hn/.55);else tmpC.copy(cBlue).lerp(cMint,(hn-.55)/.45);
      if(wA>.5&&pop>.35)tmpC.lerp(cMint,Math.min(1,pop*1.4));
      mesh.setColorAt(k,tmpC);
    }
    mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    renderer.render(scene,cam);
    requestAnimationFrame(frame);
  }
  function setRun(on){if(on&&!running){running=true;last=performance.now();requestAnimationFrame(frame)}else if(!on)running=false}
  if('IntersectionObserver' in W){new IntersectionObserver(function(es){visible=es[0].isIntersecting;setRun(visible&&!D.hidden)}).observe(hero)}
  D.addEventListener('visibilitychange',function(){setRun(visible&&!D.hidden)});
  setRun(true);
}

/* ---------------- boot ---------------- */
addEventListener('resize',function(){layoutWork();onScroll()});
addEventListener('load',function(){layoutWork();onScroll()});
layoutWork();onScroll();
})();
