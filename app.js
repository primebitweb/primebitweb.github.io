(function(){
var b=document.getElementById('lang');
b.addEventListener('click',function(){var d=document.documentElement,l=d.lang==='ar'?'en':'ar';
document.title=l==='ar'?'أحمد نبيل | Prime Bit Web | ووردبريس ووكومرس':'Ahmed Nabil | Prime Bit Web | WordPress & WooCommerce';d.lang=l;d.dir=l==='ar'?'rtl':'ltr';try{localStorage.setItem('lang',l)}catch(e){}
history.replaceState(null,'','#'+l);});
var els=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window&&!/[?&]static/.test(location.search)){
 document.documentElement.classList.add('js');
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
 els.forEach(function(e){io.observe(e)});
}
})();
