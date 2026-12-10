/* A.T. Painting & Decorating Ltd. — demo site */
(function(){
  'use strict';
  var d=document, html=d.documentElement;
  var $=function(s,c){return (c||d).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))};
  var RM=html.classList.contains('rm');
  var G=window.gsap, ST=window.ScrollTrigger;
  var FX=!!(G&&ST&&!RM);
  if(FX){G.registerPlugin(ST);html.classList.add('fx');}

  /* ---------- nav / menu / fab ---------- */
  var nav=$('#nav'), burger=$('.burger'), menu=$('#menu');
  function onScroll(){nav.classList.toggle('scrolled',window.scrollY>30);}
  onScroll();window.addEventListener('scroll',onScroll,{passive:true});
  function setMenu(open){
    menu.classList.toggle('open',open);
    menu.setAttribute('aria-hidden',open?'false':'true');
    burger.setAttribute('aria-expanded',open?'true':'false');
    burger.setAttribute('aria-label',open?'Close menu':'Open menu');
    d.body.style.overflow=open?'hidden':'';
    if(open){var f=$('a',menu);f&&f.focus();}
  }
  burger.addEventListener('click',function(){setMenu(!menu.classList.contains('open'));});
  $$('a',menu).forEach(function(a){a.addEventListener('click',function(){setMenu(false);});});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);burger.focus();}});
  window.addEventListener('resize',function(){if(window.innerWidth>=1024&&menu.classList.contains('open'))setMenu(false);});
  var fab=$('#fab');
  if('IntersectionObserver' in window){
    var heroGone=false, quoteIn=false, swIn=false;
    var upd=function(){fab.classList.toggle('show',heroGone&&!quoteIn&&!swIn);};
    new IntersectionObserver(function(es){es.forEach(function(e){swIn=e.isIntersecting;});upd();}).observe($('.swatch-ui'));
    new IntersectionObserver(function(es){es.forEach(function(e){heroGone=!e.isIntersecting;});upd();}).observe($('#hero-ctas'));
    new IntersectionObserver(function(es){es.forEach(function(e){quoteIn=e.isIntersecting;});upd();}).observe($('#quote'));
  }

  /* ---------- kitchen colour picker ---------- */
  var COLORS={
    oak:{door:'#b88a52',inset:'#a97d47',name:'Oak'},
    navy:{door:'#24364f',inset:'#1d2d43',name:'Navy'},
    sage:{door:'#8fa58c',inset:'#80977d',name:'Sage'},
    charcoal:{door:'#3b3f44',inset:'#32363a',name:'Charcoal'},
    cream:{door:'#efe8d8',inset:'#e3dbc8',name:'Cream'},
    forest:{door:'#2f4a3c',inset:'#284033',name:'Forest'}
  };
  var kitchen=$('#kitchen'), tag=$('#k-tag'), sheen=$('#sheen'), sw=$$('.swatches button'), picked=false, current='oak';
  function paint(key,animate){
    var c=COLORS[key];if(!c)return;current=key;
    kitchen.style.setProperty('--door',c.door);kitchen.style.setProperty('--inset',c.inset);
    kitchen.classList.toggle('oak',key==='oak');
    sw.forEach(function(b){b.setAttribute('aria-checked',b.getAttribute('data-c')===key?'true':'false');b.tabIndex=b.getAttribute('data-c')===key?0:-1;});
    tag.textContent=key==='oak'?'Before: original oak':'After: '+c.name+' cabinets, painted on site';
    if(FX&&animate&&key!=='oak'){G.fromTo(sheen,{x:0},{x:1000,duration:1.1,ease:'power2.inOut'});}
  }
  sw.forEach(function(b,i){
    b.addEventListener('click',function(){picked=true;paint(b.getAttribute('data-c'),true);});
    b.addEventListener('keydown',function(e){
      var n=(e.key==='ArrowRight'||e.key==='ArrowDown')?1:(e.key==='ArrowLeft'||e.key==='ArrowUp')?-1:0;if(!n)return;
      e.preventDefault();var k=(i+n+sw.length)%sw.length;sw[k].focus();picked=true;paint(sw[k].getAttribute('data-c'),true);
    });
  });
  paint('oak',false);
  /* show the transformation once on load, unless the visitor picks first */
  setTimeout(function(){if(!picked)paint('navy',true);},FX?2200:400);

  /* ---------- quote form ---------- */
  var form=$('#qform'), err=$('#ferr'), via='email';
  $$('button[type=submit]',form).forEach(function(b){b.addEventListener('click',function(){via=b.getAttribute('data-via');});});
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var f=form.elements, name=f.name.value.trim(), phone=f.phone.value.trim();
    if(!name||!phone){err.hidden=false;(name?f.phone:f.name).focus();return;}
    err.hidden=true;
    var colour=current!=='oak'?'\nCabinet colour I liked: '+COLORS[current].name:'';
    var body='Hi Alex, I would like a free estimate.\n\nName: '+name+'\nPhone: '+phone+'\nProject: '+f.job.value+(f.job.value==='Kitchen cabinets'?colour:'')+(f.msg.value.trim()?'\n\nDetails: '+f.msg.value.trim():'');
    if(via==='sms')window.location.href='sms:+12263486710?&body='+encodeURIComponent(body);
    else window.location.href='mailto:info@atpainting.ca?subject='+encodeURIComponent('Estimate request: '+f.job.value)+'&body='+encodeURIComponent(body);
  });

  if(!FX)return;

  /* ---------- hero entrance ---------- */
  G.set('.hero .li',{yPercent:110});
  G.set(['.h-eyebrow','.h-lede','.h-ctas'],{opacity:0,y:18});
  G.set('.kitchen-card',{opacity:0,y:30});
  G.timeline({defaults:{ease:'power3.out'},delay:.1})
    .to('.h-eyebrow',{opacity:1,y:0,duration:.6})
    .to('.hero .li',{yPercent:0,duration:.9,stagger:.12},.15)
    .to(['.h-lede','.h-ctas'],{opacity:1,y:0,duration:.7,stagger:.1},.45)
    .to('.kitchen-card',{opacity:1,y:0,duration:.9},.3)
    .from('.swatches button',{opacity:0,y:12,duration:.4,stagger:.06},.9);

  /* ---------- reveals ---------- */
  function batchIn(sel,y){
    $$(sel).forEach(function(el){
      G.set(el,{opacity:0,y:y==null?32:y});
      ST.create({trigger:el,start:'top 90%',once:true,onEnter:function(){
        var sib=el.parentNode?$$(sel,el.parentNode).indexOf(el):0;
        G.to(el,{opacity:1,y:0,duration:.8,ease:'power3.out',delay:Math.max(0,sib)%5*.08});
      }});
    });
  }
  batchIn('.sec .head');batchIn('.svc');batchIn('.care-list li',18);batchIn('.quote');batchIn('.spec li',14);batchIn('.qform');
  $$('.towns li').forEach(function(el,i){
    G.set(el,{opacity:0,scale:.85});
    ST.create({trigger:'.towns',start:'top 88%',once:true,onEnter:function(){G.to(el,{opacity:1,scale:1,duration:.5,delay:i*.06,ease:'back.out(1.8)'});}});
  });
  $$('[data-count]').forEach(function(el){
    var to=+el.getAttribute('data-count'), dec=+(el.getAttribute('data-dec')||0), o={v:0};
    el.textContent=(0).toFixed(dec);
    ST.create({trigger:el,start:'top 92%',once:true,onEnter:function(){G.to(o,{v:to,duration:1.3,ease:'power2.out',onUpdate:function(){el.textContent=o.v.toFixed(dec);}});}});
  });
  window.addEventListener('load',function(){ST.refresh();});
})();
