/* PrimeBitWeb v2 — one world of 729 bits.
   A single object built from 729 square bits follows the visitor down the page and rebuilds
   itself for every section: cube → dust → website → orbit → growth → 5 packages → stairs → globe → P.
   Drag it, click it, hover it, and it answers. */
(function(){
"use strict";
var D=document,root=D.documentElement,W=window;
var rtl=root.dir==='rtl',en=root.lang==='en';
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
var $=function(s,r){return (r||D).querySelector(s)},$$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))};
var clamp=function(v,a,b){return v<a?a:v>b?b:v};
var mob=function(){return innerWidth<900};
root.classList.add('js');if(fine&&!calm)root.classList.add('fine');

/* ---------------- split headlines into chars (EN) / words (AR) ---------------- */
$$('.split').forEach(function(h){
  var i=0;
  (function walk(node){
    [].slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3){
        var frag=D.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(p){
          if(!p)return;
          if(/^\s+$/.test(p)){frag.appendChild(D.createTextNode(' '));return}
          var wd=D.createElement('span');wd.className='wd';
          if(en){Array.from(p).forEach(function(c){var s=D.createElement('span');s.className='ch';s.style.setProperty('--i',i++);s.textContent=c;wd.appendChild(s)})}
          else{wd.className='wd ch';wd.style.setProperty('--i',(i++)*3);wd.textContent=p}
          frag.appendChild(wd);
        });
        node.replaceChild(frag,n);
      }else if(n.nodeType===1)walk(n);
    });
  })(h);
  /* keep trailing punctuation glued to the word before it */
  $$('.wd',h).forEach(function(w){
    if(!/^[.,،!?؟:]+$/.test(w.textContent))return;
    var prev=w.previousSibling;if(!prev||prev.nodeType!==1)return;
    var g=D.createElement('span');g.style.whiteSpace='nowrap';prev.parentNode.insertBefore(g,prev);g.appendChild(prev);g.appendChild(w);
  });
});

/* ---------------- reveals ---------------- */
var rv=$$('.rv,.rule.draw,.split,.stats');
if('IntersectionObserver' in W&&!calm){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');if(e.target.classList.contains('stats'))countUp(e.target);io.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px'});
  rv.forEach(function(e){io.observe(e)});
}else rv.forEach(function(e){e.classList.add('in')});

function countUp(box){
  $$('[data-count]',box).forEach(function(b){
    var fin=b.getAttribute('data-count'),m=fin.match(/^(\d+)(.*)$/),t0=performance.now(),dur=1400;
    var glyph='01PBW#/';
    function fr(t){
      var k=clamp((t-t0)/dur,0,1),e=1-Math.pow(1-k,3);
      if(m){var to=+m[1],from=to>1900?1990:0;b.textContent=Math.round(from+(to-from)*e)+m[2]}
      else{b.textContent=fin.split('').map(function(c,j){return c===' '||j/fin.length<e?c:glyph[(Math.random()*glyph.length)|0]}).join('')}
      if(k<1)requestAnimationFrame(fr);else b.textContent=fin;
    }
    requestAnimationFrame(fr);
  });
}

/* ---------------- mobile menu ---------------- */
var menu=$('#menu'),burger=$('.burger');
function menuOpen(o){menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',String(o));menu.inert=!o;D.body.style.overflow=o?'hidden':''}
if(menu){menu.inert=true;burger.addEventListener('click',function(){menuOpen(true)});$('.menu-close').addEventListener('click',function(){menuOpen(false)});
  $$('a',menu).forEach(function(a){a.addEventListener('click',function(){menuOpen(false)})});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open'))menuOpen(false)})}

/* =========================================================
   THE WORLD
   ========================================================= */
var world=(function(){
  var cv=$('#world'),T=W.THREE;
  if(!T||!cv){root.classList.add('no3d');return null}
  var R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){root.classList.add('no3d');return null}
  R.setClearColor(0x000000,0);
  var scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,1,600);cam.position.set(0,0,80);
  var HH=80*Math.tan(15*Math.PI/180),HW=HH;
  scene.add(new T.AmbientLight(0xffffff,.6));
  var key=new T.DirectionalLight(0xffffff,.85);key.position.set(-30,45,60);scene.add(key);
  var rim=new T.DirectionalLight(0x36D5AA,.38);rim.position.set(40,-30,-20);scene.add(rim);
  var N=729,geo=new T.BoxBufferGeometry(.84,.84,.84),mat=new T.MeshLambertMaterial({color:0xffffff});
  var mesh=new T.InstancedMesh(geo,mat,N);mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  var CA=new Float32Array(N*3);mesh.instanceColor=new T.InstancedBufferAttribute(CA,3);mesh.instanceColor.setUsage(T.DynamicDrawUsage);
  var grp=new T.Group();grp.add(mesh);scene.add(grp);

  /* ---- helpers ---- */
  function rnd(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
  function perm(seed){var a=[],i,s=seed>>>0;for(i=0;i<N;i++)a.push(i);
    function r(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
    for(i=N-1;i>0;i--){var j=(r()*(i+1))|0,k=a[i];a[i]=a[j];a[j]=k}return a}
  var side=rtl?-1:1;
  function F(cells,o){
    var P=new Float32Array(N*3),S=new Float32Array(N),Tn=new Uint8Array(N),G=new Int8Array(N),pm=perm(o.seed),c,i;
    var mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9],n=Math.min(cells.length,N);
    for(c=0;c<n;c++)for(var a=0;a<3;a++){mn[a]=Math.min(mn[a],cells[c][a]);mx[a]=Math.max(mx[a],cells[c][a])}
    var cx=(mn[0]+mx[0])/2,cy=(mn[1]+mx[1])/2,cz=(mn[2]+mx[2])/2;if(!n)cx=cy=cz=0;
    for(c=0;c<n;c++){i=pm[c];P[i*3]=cells[c][0]-cx;P[i*3+1]=cells[c][1]-cy;P[i*3+2]=cells[c][2]-cz;S[i]=1;Tn[i]=cells[c][3];G[i]=cells[c][4]}
    for(;c<N;c++){i=pm[c];
      var u=rnd(i*3+o.seed),v=rnd(i*5+7+o.seed),w=rnd(i*11+3+o.seed),th=u*6.2832,ph=Math.acos(2*v-1);
      var r=o.dust?(9+w*24):(o.R*1.15+w*o.R*.55);
      P[i*3]=r*Math.sin(ph)*Math.cos(th);P[i*3+1]=r*Math.cos(ph)*.62;P[i*3+2]=r*Math.sin(ph)*Math.sin(th);
      S[i]=o.dust?(.16+rnd(i+o.seed)*.42):(.1+rnd(i+o.seed)*.1);Tn[i]=rnd(i*13)<.07?2:rnd(i*17)<.06?1:0;G[i]=-1}
    o.P=P;o.S=S;o.T=Tn;o.G=G;o.hlv=o.hlv||[0,0,0];return o;
  }
  var tone=function(i,a,b){var r=rnd(i*7+3);return r<a?2:r<b?1:0};
  var FORMS={};
  (function(){
    var cells=[],x,y,z,i=0,k;
    /* cube — the bit */
    for(x=0;x<9;x++)for(y=0;y<9;y++)for(z=0;z<9;z++)cells.push([x,y,z,tone(i++,.07,.19),-1]);
    FORMS.cube=F(cells,{seed:11,R:7.4,mode:'hero',rx:.52,ry:.72,spin:1});
    /* dust — the manifesto */
    FORMS.dust=F([],{seed:23,R:26,mode:'full',rx:.2,ry:0,spin:1,dust:1});
    /* browser — a website being built (6 blocks = 6 services) */
    cells=[];var put=function(x0,x1,y0,y1,z0,z1,t,g){for(var a=x0;a<=x1;a++)for(var b=y0;b<=y1;b++)for(var c=z0;c<=z1;c++)cells.push([a,b,c,typeof t==='function'?t(a,b,c):t,g])};
    for(x=0;x<26;x++)for(y=0;y<17;y++)if(x===0||x===25||y===0||y===16)cells.push([x,y,0,0,-1]);
    put(1,24,14,15,0,0,1,0);cells.push([2,15,1,2,0],[4,15,1,2,0],[6,15,1,2,0]);
    put(2,12,7,12,0,1,0,1);
    put(14,23,12,12,0,0,1,2);put(14,21,10,10,0,0,1,2);put(14,18,7,8,0,1,2,2);
    put(2,8,2,5,0,1,0,3);put(10,16,2,5,0,1,0,4);put(18,23,2,5,0,1,0,5);
    FORMS.browser=F(cells,{seed:37,R:15,mode:'side',rx:-.06,ry:-side*.34,spin:0,hlv:[0,0,2.6]});
    /* ring — an orbit of work */
    cells=[];
    for(k=0;k<81;k++){var th=k/81*6.2832;for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++){var rr=12+a;cells.push([rr*Math.cos(th),b,rr*Math.sin(th),k%9===0?2:(a===1&&b===1?1:0),-1])}}
    FORMS.ring=F(cells,{seed:41,R:13.2,mode:'center',rx:1.32,ry:0,spin:1});
    /* bars — growth */
    cells=[];
    for(x=0;x<9;x++)for(z=0;z<9;z++){var h=1+Math.round(Math.pow((x+z)/16,1.5)*9);for(y=0;y<h;y++)cells.push([x,y,z,y===h-1?(h>=8?2:1):0,-1])}
    FORMS.bars=F(cells,{seed:53,R:9.6,mode:'side',rx:.42,ry:2.356,spin:0});
    /* boxes — five packages, growing; the 4th (most chosen) in mint */
    cells=[];var x0=0;
    [2,3,4,5,6].forEach(function(s,kk){for(var a=0;a<s;a++)for(var b=0;b<s;b++)for(var c=0;c<s;c++)cells.push([x0+a,b,c-s/2+.5,kk===3?2:(b===s-1?1:0),kk]);x0+=s+1});
    FORMS.boxes=F(cells,{seed:67,R:12.6,mode:'side',rx:.36,ry:-side*.4,spin:0,hlv:[0,2.4,0]});
    /* stairs — five steps of the process */
    cells=[];
    for(k=0;k<5;k++)for(var a2=0;a2<3;a2++)for(var c2=0;c2<4;c2++)for(var b2=0;b2<2*(k+1);b2++)cells.push([k*3+a2,b2,c2,b2===2*k+1?1:0,k]);
    FORMS.stairs=F(cells,{seed:79,R:10.4,mode:'side',rx:.44,ry:-side*.62,spin:0,hlv:[0,.7,0],upto:1});
    /* sphere — questions from everywhere */
    cells=[];
    for(i=0;i<N;i++){var yy=1-2*(i+.5)/N,r2=Math.sqrt(1-yy*yy),t2=i*2.39996;cells.push([Math.cos(t2)*r2*9.2,yy*9.2,Math.sin(t2)*r2*9.2,Math.abs(yy)<.07?2:tone(i,0,.12),-1])}
    FORMS.sphere=F(cells,{seed:83,R:9.8,mode:'side',rx:.32,ry:0,spin:1});
    /* P — the mark, with the mint rule */
    cells=[];var bm=["1111110","1111111","1100011","1100011","1111111","1111110","1100000","1100000","1100000"];
    bm.forEach(function(row,r){row.split('').forEach(function(ch,c){if(ch==='1')for(var sx=0;sx<2;sx++)for(var sy=0;sy<2;sy++)for(var zz=0;zz<3;zz++)cells.push([c*2+sx,(8-r)*2+sy,zz,tone(r*31+c*7+sx+sy*3+zz,0,.1),-1])})});
    for(x=0;x<14;x++)for(y=0;y<2;y++)for(z=0;z<3;z++)cells.push([x,y-4,z,2,-1]);
    FORMS.p=F(cells,{seed:97,R:11.6,mode:'side',rx:.08,ry:-side*.36,spin:0});
  })();

  /* ---- state ---- */
  var P=new Float32Array(N*3),V=new Float32Array(N*3),S=new Float32Array(N),C=new Float32Array(N*3),K=new Float32Array(N);
  var cur=FORMS.cube,curName='cube',hl={},gm=0;
  for(var i=0;i<N;i++){K[i]=.032+rnd(i*19)*.03;
    var a=rnd(i*3+1)*6.2832,b=Math.acos(2*rnd(i*3+2)-1),r=30+rnd(i)*30;  /* fly in from far away */
    P[i*3]=r*Math.sin(b)*Math.cos(a);P[i*3+1]=r*Math.cos(b);P[i*3+2]=r*Math.sin(b)*Math.sin(a);S[i]=0}
  var pal={navy:[[.114,.337,.973],[.98,.98,.98],[.212,.835,.667]],paper:[[.114,.337,.973],[.004,.059,.165],[.212,.835,.667]]};
  var gS=1,gX=0,gY=0,spin=0,dRX=0,dRY=0,vRX=0,vRY=0,tX=0,tY=0,px=0,py=0,pw=0,pOn=false,pLast=0,mobY=null,vel=0;
  var ray=new T.Raycaster(),ndc=new T.Vector2(),inv=new T.Matrix4(),ro=new T.Vector3(),rd=new T.Vector3();
  var arr=mesh.instanceMatrix.array;for(i=0;i<N;i++)arr[i*16+15]=1;

  function resize(){
    var w=innerWidth,h=innerHeight;
    R.setPixelRatio(Math.min(devicePixelRatio||1,w<900?1.5:1.75));R.setSize(w,h,false);
    cam.aspect=w/h;cam.updateProjectionMatrix();HW=HH*cam.aspect;
  }
  resize();addEventListener('resize',resize);

  function place(f){
    var m=mob(),s,x=0,y=0,sy=function(px){return -(px/innerHeight-.5)*2*HH};
    if(f.mode==='hero'){if(m){s=HW*.56/f.R;y=sy(mobY==null?innerHeight*.25:mobY)}else{s=Math.min(HH*.6,HW*.3)/f.R;x=side*HW*.47;y=-HH*.02}}
    else if(f.mode==='side'){if(m){s=HW*.72/f.R;y=sy(mobY==null?innerHeight*.4:mobY)}else{s=Math.min(HH*.66,HW*.32)/f.R;x=side*HW*.5}}
    else if(f.mode==='center'){if(m){s=HW*1.1/f.R;y=sy(innerHeight*.66)}else{s=Math.min(HW*.56,HH*1.2)/f.R;y=-HH*.5}}
    else{s=Math.max(HW,HH)/f.R}
    return [s,x,y];
  }
  function wrapA(a){return Math.atan2(Math.sin(a),Math.cos(a))}

  var last=performance.now();
  function tick(now){
    var dt=Math.min((now-last)/16.667,3);last=now;
    if(D.hidden)return;
    var f=cur,pl=place(f),sp=calm?1:.07*dt;
    gS+=(pl[0]-gS)*sp;gX+=(pl[1]-gX)*sp;gY+=(pl[2]-gY)*sp;
    grp.scale.setScalar(gS);grp.position.set(gX,gY,0);
    /* rotation: formation pose + spin + pointer tilt + drag */
    px+=(tX-px)*.06*dt;py+=(tY-py)*.06*dt;
    if(!calm)spin+=(.0032+Math.min(Math.abs(vel),80)*.0007)*dt;
    dRY+=vRY*dt;dRX+=vRX*dt;vRY*=Math.pow(.93,dt);vRX*=Math.pow(.93,dt);
    if(!f.spin){dRY*=Math.pow(.95,dt)}dRX*=Math.pow(f.spin?.985:.95,dt);
    var ty=f.ry+(f.spin?spin:0)+dRY+px*.32,tx=f.rx+dRX+py*.18;
    grp.rotation.y+=wrapA(ty-grp.rotation.y)*(calm?1:.06*dt);
    grp.rotation.x+=wrapA(tx-grp.rotation.x)*(calm?1:.06*dt);
    grp.updateMatrixWorld();
    /* pointer brush ray in local space */
    pw+=(((pOn&&now-pLast<2500)?1:0)-pw)*.08*dt;
    var brush=pw>.01&&!calm,rb=HH*.17/gS,rs=rb*.85;
    if(brush){ndc.set(tX,-tY);ray.setFromCamera(ndc,cam);inv.copy(grp.matrixWorld).invert();ro.copy(ray.ray.origin).applyMatrix4(inv);rd.copy(ray.ray.direction).transformDirection(inv)}
    gm+=((root.getAttribute('data-g')==='paper'?1:0)-gm)*.06*dt;
    var hk=hl[curName];if(hk==null)hk=-1;
    var t=now*.001,FP=f.P,FS=f.S,FT=f.T,FG=f.G,hv=f.hlv;
    for(var i=0;i<N;i++){
      var j=i*3,tx_=FP[j],ty_=FP[j+1],tz_=FP[j+2],ts=FS[i],tn=FT[i],g=FG[i];
      if(ts<.9&&!calm){tx_+=Math.sin(t*.5+i)*.5;ty_+=Math.cos(t*.4+i*1.3)*.5}
      var on=g>=0&&hk>=0&&(f.upto?g<=hk:g===hk);
      if(on){tx_+=hv[0];ty_+=hv[1];tz_+=hv[2];tn=2}
      if(brush&&ts>.9){
        var vx=tx_-ro.x,vy=ty_-ro.y,vz=tz_-ro.z,pr=vx*rd.x+vy*rd.y+vz*rd.z;
        vx-=rd.x*pr;vy-=rd.y*pr;vz-=rd.z*pr;var dd=Math.sqrt(vx*vx+vy*vy+vz*vz);
        if(dd<rb&&dd>1e-4){var kk=1-dd/rb;kk=kk*kk*rs*pw/dd;tx_+=vx*kk;ty_+=vy*kk;tz_+=vz*kk}
      }
      if(calm){P[j]=tx_;P[j+1]=ty_;P[j+2]=tz_;S[i]=ts}
      else{
        var k=K[i]*dt,dm=Math.pow(.86,dt);
        V[j]=(V[j]+(tx_-P[j])*k)*dm;V[j+1]=(V[j+1]+(ty_-P[j+1])*k)*dm;V[j+2]=(V[j+2]+(tz_-P[j+2])*k)*dm;
        P[j]+=V[j]*dt;P[j+1]+=V[j+1]*dt;P[j+2]+=V[j+2]*dt;
        S[i]+=(ts-S[i])*.1*dt;
      }
      var a=pal.navy[tn],b=pal.paper[tn],ck=calm?1:.12*dt;
      C[j]+=(a[0]+(b[0]-a[0])*gm-C[j])*ck;C[j+1]+=(a[1]+(b[1]-a[1])*gm-C[j+1])*ck;C[j+2]+=(a[2]+(b[2]-a[2])*gm-C[j+2])*ck;
      CA[j]=C[j];CA[j+1]=C[j+1];CA[j+2]=C[j+2];
      var o=i*16,s=S[i];arr[o]=s;arr[o+5]=s;arr[o+10]=s;arr[o+12]=P[j];arr[o+13]=P[j+1];arr[o+14]=P[j+2];
    }
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
    R.render(scene,cam);
  }
  return {
    tick:tick,
    form:function(n){if(n===curName||!FORMS[n])return;curName=n;cur=FORMS[n];
      if(!calm)for(var i=0;i<N*3;i++)V[i]+=(rnd(i*7+n.length*13)-.5)*1.1},
    hl:function(n,k){hl[n]=k},
    burst:function(){if(calm)return;for(var i=0;i<N;i++){var j=i*3,x=P[j],y=P[j+1],z=P[j+2],l=Math.sqrt(x*x+y*y+z*z)||1,f=(1.1+rnd(i*29+performance.now()%97)*1.8)/l;
      V[j]+=x*f+(rnd(i)-.5);V[j+1]+=y*f+(rnd(i+1)-.5);V[j+2]+=z*f+(rnd(i+2)-.5)}},
    drag:function(dx,dy){vRY+=dx;vRX+=dy},
    pointer:function(x,y,on){tX=x;tY=y;pOn=on;if(on)pLast=performance.now()},
    off:function(){pOn=false},
    mobY:function(y){mobY=y},
    vel:function(v){vel=v},
    name:function(){return curName}
  };
})();

/* ---------------- sections: ground, formation, HUD, nav ---------------- */
var hdr=$('.hdr'),secs=$$('[data-form]'),navLinks=$$('.nav a'),mbar=$('.mbar'),hero=$('.hero');
var hud=$('.hud'),hudN=$('.hud-n'),hudT=$('.hud-t'),hudName=$('.hud-name'),hudBar=$('.hud-bar i');
var names={};try{names=JSON.parse(hud.getAttribute('data-names'))}catch(e){}
var order=['top','about','services','work','why','packages','process','faq','contact'];
if(hudT)hudT.textContent='/ '+String(order.length).padStart(2,'0');
var steps=$$('.step'),words=$$('.manifesto .w'),about=$('#about');
var curSec=null;
function onScroll(){
  var m=mob(),th=innerHeight*(m?.72:.5),el=secs[0];
  for(var i=0;i<secs.length;i++){if(secs[i].getBoundingClientRect().top<=th)el=secs[i]}
  var g=el.getAttribute('data-g');if(root.getAttribute('data-g')!==g)root.setAttribute('data-g',g);
  var id=el.id||'contact';
  if(world){world.form(el.getAttribute('data-form'));
    if(m){var y=null;
      if(el===hero){y=hero.getBoundingClientRect().top+innerHeight*.24}
      else{var st=$('.stage',el.id?el:D.getElementById('contact'));if(st){var r=st.getBoundingClientRect();y=r.top+r.height*.46}}
      world.mobY(y);
    }
  }
  if(id!==curSec){curSec=id;var k=order.indexOf(id);
    if(hudN)hudN.textContent=String(k+1).padStart(2,'0');if(hudName)hudName.textContent=names[id]||'';
  }
  var docH=D.documentElement.scrollHeight-innerHeight;if(hudBar)hudBar.style.transform='scaleX('+clamp(scrollY/docH,0,1).toFixed(3)+')';
  if(hud)hud.classList.toggle('show',scrollY>innerHeight*.5);
  var act=-1;navLinks.forEach(function(a,k){var s=D.getElementById(a.getAttribute('href').slice(1));if(s&&s.getBoundingClientRect().top<=innerHeight*.45)act=k});
  navLinks.forEach(function(a,k){a.classList.toggle('on',k===act)});
  if(mbar)mbar.classList.toggle('show',hero.getBoundingClientRect().bottom<innerHeight*.5);
  /* manifesto: words light up at reading pace */
  if(about&&words.length){var ar=about.getBoundingClientRect(),p=clamp((innerHeight*.82-ar.top)/(innerHeight*.9),0,1),n=Math.round(p*words.length);
    words.forEach(function(w,k){w.classList.toggle('on',k<n)})}
  /* process: steps light up as you pass them; the stairs climb with you */
  var sa=-1;steps.forEach(function(s,k){if(s.getBoundingClientRect().top<innerHeight*.62)sa=k});
  steps.forEach(function(s,k){s.classList.toggle('on',k<=sa)});
  if(world)world.hl('stairs',sa);
  workProgress();
}
var ticking=false;
addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(function(){ticking=false;onScroll()})}},{passive:true});
addEventListener('resize',function(){layoutWork();onScroll()});

/* ---------------- accordion rows (services, packages) ---------------- */
$$('.rows').forEach(function(box){
  var form=box.closest('[data-form]').getAttribute('data-form'),rows=$$('.row',box);
  function openIdx(){for(var k=0;k<rows.length;k++)if(rows[k].classList.contains('on'))return k;return -1}
  rows.forEach(function(r,k){
    var b=$('.row-h',r);
    b.addEventListener('click',function(){var was=r.classList.contains('on');
      rows.forEach(function(x){x.classList.remove('on');$('.row-h',x).setAttribute('aria-expanded','false')});
      if(!was){r.classList.add('on');b.setAttribute('aria-expanded','true')}
      if(world)world.hl(form,openIdx());});
    r.addEventListener('mouseenter',function(){if(world)world.hl(form,k)});
    b.addEventListener('focus',function(){if(world)world.hl(form,k)});
  });
  box.addEventListener('mouseleave',function(){if(world)world.hl(form,openIdx())});
  if(world)world.hl(form,openIdx());
});

/* ---------------- work: filters + horizontal pin + coverflow ---------------- */
var work=$('.work'),pin=$('.work-pin'),track=$('.track'),cards=$$('.wcard'),barI=$('.work-ctl .bar i'),cnt=$('.work-ctl .cnt');
var pinOn=false,dist=0,trackX=0;
function visibleCards(){return cards.filter(function(c){return !c.hidden})}
function layoutWork(){
  if(!work)return;
  pinOn=innerWidth>900&&!calm;
  track.style.transform='';
  if(pinOn){
    dist=Math.max(0,track.scrollWidth-innerWidth);
    work.style.height=(dist+innerHeight)+'px';
    pin.style.cssText='position:sticky;top:0;height:100svh;display:flex;flex-direction:column;justify-content:center;padding-top:72px;padding-bottom:24px';
  }else{work.style.height='';pin.removeAttribute('style')}
  workProgress();
}
function workProgress(){
  if(!work)return;
  var p;
  if(pinOn){var r=work.getBoundingClientRect();p=clamp(-r.top/Math.max(1,r.height-innerHeight),0,1);trackX=(rtl?1:-1)*p*dist;track.style.transform='translate3d('+trackX.toFixed(1)+'px,0,0)'}
  else{var max=track.scrollWidth-track.clientWidth;p=max>0?Math.abs(track.scrollLeft)/max:0;trackX=0}
  if(barI)barI.style.transform='scaleX('+p.toFixed(3)+')';
  var vis=visibleCards(),n=vis.length,idx=Math.min(n,Math.max(1,Math.round(p*(n-1))+1));
  if(cnt)cnt.textContent=String(idx).padStart(2,'0')+' / '+String(n).padStart(2,'0');
  if(calm)return;
  var tl=track.getBoundingClientRect().left-(pinOn?0:track.scrollLeft),half=innerWidth/2;
  vis.forEach(function(c){
    var cx=tl+c.offsetLeft+c.offsetWidth/2,d=clamp((cx-half)/half,-1.5,1.5);
    c.style.transform='rotateY('+(-d*18).toFixed(2)+'deg) translateZ('+(-Math.abs(d)*90).toFixed(1)+'px)';
  });
}
if(track)track.addEventListener('scroll',function(){requestAnimationFrame(workProgress)},{passive:true});
$$('.filters button').forEach(function(b){b.addEventListener('click',function(){
  var f=b.getAttribute('data-f');
  $$('.filters button').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',String(x===b))});
  cards.forEach(function(c){c.hidden=!(f==='all'||c.getAttribute('data-cat')===f)});
  track.scrollLeft=0;layoutWork();
  if(pinOn){var top=work.getBoundingClientRect().top+scrollY;if(scrollY>top)scrollTo({top:top,behavior:'auto'})}
})});

/* ---------------- hero: drag to spin, click to break ---------------- */
var hint=$('.hint'),drag=null;
if(hero){
  hero.setAttribute('data-cursor',en?'Drag':'اسحب');
  hero.addEventListener('pointerdown',function(e){
    if(e.target.closest('a,button,input,select,textarea'))return;
    drag={x:e.clientX,y:e.clientY,t:performance.now(),m:0};
    if(cursor)cursor.classList.add('down');
  });
}
addEventListener('pointermove',function(e){
  if(world)world.pointer(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1,e.pointerType==='mouse'||!!drag);
  if(drag&&world){var dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;
    world.drag(dx*.0016,dy*.0011);if(drag.m>10&&hint)hint.classList.add('gone')}
},{passive:true});
addEventListener('pointerup',function(){
  if(drag){if(drag.m<10&&performance.now()-drag.t<400&&world){world.burst();if(hint)hint.classList.add('gone')}drag=null}
  if(cursor)cursor.classList.remove('down');
});
D.addEventListener('pointerleave',function(){if(world)world.off()});
addEventListener('blur',function(){if(world)world.off()});

/* ---------------- cursor + magnetic buttons ---------------- */
var cursor=fine&&!calm?$('.cursor'):null,clab=cursor?$('.cursor-l'):null,cx=-100,cy=-100,kx=-100,ky=-100;
if(cursor){
  addEventListener('pointermove',function(e){cx=e.clientX;cy=e.clientY;
    var t=e.target;if(!t||!t.closest)return;
    var it=t.closest('a,button,summary,select,input,textarea,label'),lb=t.closest('[data-cursor]');
    cursor.classList.toggle('big',!!it||!!lb);
    var txt=lb&&(!it||it.hasAttribute('data-cursor'))?lb.getAttribute('data-cursor'):'';
    if(lb&&lb.classList.contains('track')&&it)txt=it.getAttribute('data-cursor')||'';
    if(txt){clab.textContent=txt;clab.classList.add('show')}else clab.classList.remove('show');
  },{passive:true});
  $$('.mag').forEach(function(b){
    b.style.transition='transform .5s cubic-bezier(.2,.7,.2,1),background-color .25s,color .25s,border-color .25s';
    b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.22).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.35).toFixed(1)+'px)'});
    b.addEventListener('pointerleave',function(){b.style.transform=''});
  });
}

/* ---------------- marquee (moves with scroll speed) ---------------- */
var mqs=$$('.mq>div'),mqX=[0,0],lastY=scrollY,vel=0;

/* ---------------- the loop ---------------- */
function loop(now){
  var dy=scrollY-lastY;lastY=scrollY;vel+=(dy-vel)*.15;
  if(world){world.vel(vel);world.tick(now)}
  if(mqs.length&&!calm){
    var sp=.7+Math.min(Math.abs(vel),60)*.22;
    mqs.forEach(function(m,k){var w=m.scrollWidth/2;if(!w)return;mqX[k]+=(k?1:-1)*sp*(vel<0?-1:1);
      if(mqX[k]<-w)mqX[k]+=w;if(mqX[k]>0)mqX[k]-=w;m.style.transform='translate3d('+mqX[k].toFixed(1)+'px,0,0) skewX('+clamp(-vel*.25,-10,10).toFixed(2)+'deg)'});
  }
  if(cursor){kx+=(cx-kx)*.25;ky+=(cy-ky)*.25;cursor.style.transform='translate3d('+kx.toFixed(1)+'px,'+ky.toFixed(1)+'px,0)';clab.style.transform='translate3d('+(kx+22).toFixed(1)+'px,'+(ky+18).toFixed(1)+'px,0)'}
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------------- contact form → intake proxy ---------------- */
var form=$('#pbw-contact'),status=$('#pbw-contact-status');
if(form)form.addEventListener('submit',async function(e){
  e.preventDefault();
  var body=new URLSearchParams(new FormData(form));
  body.set('key','542f2d6be139048a37eeb80fcd54e85db922f6259be461ea');
  body.set('page',location.href);
  status.textContent=en?'Sending…':'جاري الإرسال…';
  try{
    var res=await fetch('https://desktop-s96rnec.tailfa50d2.ts.net:8443/intake/website',{method:'POST',body:body});
    status.textContent=res.ok
      ?(en?'Your message was received. We will reply soon.':'وصلتنا رسالتك، وهنرد عليك قريب.')
      :(en?'Your message could not be sent. Please try again later or email us.':'الرسالة ما وصلتش. جرّب تاني بعد شوية أو كلّمنا على الإيميل.');
    if(res.ok)form.reset();
  }catch(err){
    status.textContent=en?'Your message could not be sent. Please try again later or email us.':'الرسالة ما وصلتش. جرّب تاني بعد شوية أو كلّمنا على الإيميل.';
  }
});

/* ---------------- start ---------------- */
layoutWork();onScroll();
var h1=$('.hero .split');if(h1)setTimeout(function(){h1.classList.add('in')},150);
if(D.fonts&&D.fonts.ready)D.fonts.ready.then(function(){layoutWork();onScroll()});
addEventListener('load',function(){layoutWork();onScroll()});
})();
