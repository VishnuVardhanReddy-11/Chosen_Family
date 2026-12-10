/* Our Chosen Family — behaviour. Data (GALLERY, LETTERS) comes from js/data.js */
(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Envelope intro */
var intro=$('#intro');
function openIntro(){intro.classList.add('open');setTimeout(function(){intro.classList.add('gone');document.body.style.overflow='';},reduce?0:900);}
document.body.style.overflow='hidden';
$('#intro button').addEventListener('click',openIntro);
setTimeout(function(){intro.setAttribute('aria-hidden','true')},0);

/* Floating petals (decorative, skipped when reduced motion) */
if(!reduce){var pics=['assets/flowers/flower.svg','assets/flowers/butterfly.svg','assets/flowers/petal.svg'];
for(var i=0;i<12;i++){var p=document.createElement('span');p.className='petal';var s=14+Math.random()*16;
p.style.cssText='left:'+Math.random()*100+'vw;width:'+s+'px;height:'+s+'px;background-image:url('+pics[i%3]+');animation-duration:'+(16+Math.random()*16)+'s;animation-delay:'+(-Math.random()*30)+'s';
p.setAttribute('aria-hidden','true');document.body.appendChild(p);}}

/* Nav, progress, back-to-top, scrollspy */
var nav=$('nav ul');$('#burger').addEventListener('click',function(){var o=nav.classList.toggle('open');this.setAttribute('aria-expanded',o)});
$$('nav a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open')})});
var secs=$$('main section[id]'),links=$$('nav ul a');
function onScroll(){var h=document.documentElement,y=h.scrollTop;
$('#progress').style.width=(y/(h.scrollHeight-h.clientHeight)*100)+'%';
$('#top').classList.toggle('on',y>600);
var cur='';secs.forEach(function(s){if(s.getBoundingClientRect().top<140)cur=s.id});
links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+cur)});}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();
$('#top').addEventListener('click',function(){window.scrollTo({top:0,behavior:reduce?'auto':'smooth'})});

/* Reveal on scroll */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});
$$('.rv').forEach(function(el){io.observe(el)});}else{$$('.rv').forEach(function(el){el.classList.add('in')})}

/* Monthly timeline tabs */
var monthTabs=$$('.month-tab'),monthPanels=$$('.month-content');
function selectMonth(name,moveFocus){
  monthTabs.forEach(function(tab){var active=tab.dataset.month===name;tab.classList.toggle('active',active);tab.setAttribute('aria-selected',active?'true':'false');tab.tabIndex=active?0:-1;if(active&&moveFocus)tab.focus();});
  monthPanels.forEach(function(panel){var active=panel.id===name;panel.hidden=!active;panel.classList.toggle('active',active);if(active&&typeof io!=='undefined'){ $$('.rv',panel).forEach(function(el){if(!el.classList.contains('in'))io.observe(el);}); }});
}
monthTabs.forEach(function(tab,index){tab.addEventListener('click',function(){selectMonth(tab.dataset.month,false)});tab.addEventListener('keydown',function(e){var next=index;if(e.key==='ArrowRight')next=(index+1)%monthTabs.length;else if(e.key==='ArrowLeft')next=(index-1+monthTabs.length)%monthTabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=monthTabs.length-1;else return;e.preventDefault();selectMonth(monthTabs[next].dataset.month,true);});});
selectMonth('september',false);

/* Memory garden gallery + filters */
var garden=$('#grid'),fbar=$('.filters'),curCat='all',shown=[];
function esc(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function render(){shown=GALLERY.filter(function(g){return curCat==='all'||g.cats.indexOf(curCat)>-1});
garden.innerHTML=shown.map(function(g,i){return '<button class="polaroid" data-i="'+i+'" aria-label="Open photo: '+esc(g.cap)+'"><img src="assets/images/'+g.f+'" alt="'+esc(g.cap)+'" loading="lazy"><span class="cap"><small>'+esc(g.date)+'</small>'+esc(g.cap)+'</span></button>'}).join('');}
fbar.innerHTML=CATS.map(function(c,i){return '<button type="button" data-c="'+c[0]+'" aria-pressed="'+(i===0)+'">'+c[1]+'</button>'}).join('');
fbar.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;curCat=b.dataset.c;$$('button',fbar).forEach(function(x){x.setAttribute('aria-pressed',x===b)});render()});
render();

/* Lightbox */
var lb=$('#lb'),li=0,lastFocus;
function show(){var g=shown[li];$('img',lb).src='assets/images/'+g.f;$('img',lb).alt=g.cap;$('p',lb).textContent=g.date+' · '+g.cap}
function openLb(i){li=i;lastFocus=document.activeElement;show();lb.classList.add('on');$('.x',lb).focus()}
function closeLb(){lb.classList.remove('on');if(lastFocus)lastFocus.focus()}
function step(d){li=(li+d+shown.length)%shown.length;show()}
garden.addEventListener('click',function(e){var b=e.target.closest('.polaroid');if(b)openLb(+b.dataset.i)});
$('.x',lb).onclick=closeLb;$('.pv',lb).onclick=function(){step(-1)};$('.nx',lb).onclick=function(){step(1)};
lb.addEventListener('click',function(e){if(e.target===lb)closeLb()});
document.addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;
if(e.key==='Escape')closeLb();else if(e.key==='ArrowLeft')step(-1);else if(e.key==='ArrowRight')step(1)});
var tx=0;lb.addEventListener('touchstart',function(e){tx=e.touches[0].clientX},{passive:true});
lb.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)step(d>0?-1:1)});

/* Letters */
var paper=$('#paper'),sheet=$('.sheet',paper);
$$('.lcard[data-l]').forEach(function(c){c.addEventListener('click',function(){var L=LETTERS[c.dataset.l];
sheet.innerHTML='<img class="corner" src="assets/flowers/branch.png" alt="" aria-hidden="true"><button class="close" aria-label="Close letter">×</button><h3>'+L.title+'</h3><div class="from">'+L.sub+'</div>'+
L.body.map(function(p){return p.q?'<blockquote>'+p.q+'</blockquote>':'<p>'+p.t+'</p>'}).join('');
$('.close',sheet).onclick=function(){paper.close()};paper.showModal();sheet.scrollTop=0;})});
paper.addEventListener('click',function(e){if(e.target===paper)paper.close()});
})();


const musicFrame = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");

let musicPlaying = false;

document.querySelector("#intro button").addEventListener("click", () => {
    musicFrame.contentWindow.postMessage(
        JSON.stringify({
            event: "command",
            func: "playVideo",
            args: []
        }),
        "*"
    );

    musicPlaying = true;
    musicToggle.textContent = "♫";
});

musicToggle.addEventListener("click", () => {
    const command = musicPlaying ? "pauseVideo" : "playVideo";

    musicFrame.contentWindow.postMessage(
        JSON.stringify({
            event: "command",
            func: command,
            args: []
        }),
        "*"
    );

    musicPlaying = !musicPlaying;
    musicToggle.textContent = musicPlaying ? "♫" : "♪";
});
