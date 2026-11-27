/* Taxi Quick — shared behaviour */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // footer year
  var y = document.getElementById('y'); if (y) y.textContent = new Date().getFullYear();

  // scroll progress bar
  var bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden','true'); document.body.appendChild(bar);
  function prog(){ var h = document.documentElement.scrollHeight - window.innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')'; }
  prog(); window.addEventListener('scroll', prog, {passive:true});

  // sticky nav shadow
  var nav = document.querySelector('.nav');
  function onScroll(){ if(nav) nav.classList.toggle('scrolled', window.scrollY > 12); }
  onScroll(); window.addEventListener('scroll', onScroll, {passive:true});

  // mobile menu
  var burger = document.querySelector('.burger'), menu = document.getElementById('menu');
  if (burger && menu) {
    burger.addEventListener('click', function(){
      var open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.addEventListener('click', function(e){ if (e.target.tagName === 'A') { menu.classList.remove('open'); burger.setAttribute('aria-expanded','false'); }});
  }

  // reveal on scroll
  var els = document.querySelectorAll('.rv, .flight');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target);} });
    }, {threshold:.15, rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(el){ io.observe(el); });
    document.querySelectorAll('.flight .tr').forEach(function(r,i){ r.style.setProperty('--d', (i*0.12)+'s'); });
  } else { els.forEach(function(el){ el.classList.add('in'); }); }

  // count-up numbers
  document.querySelectorAll('[data-count]').forEach(function(el){
    var end = parseFloat(el.getAttribute('data-count')), dec = (el.getAttribute('data-count').split('.')[1]||'').length;
    var suffix = el.getAttribute('data-suffix') || '';
    function set(v){ el.textContent = v.toFixed(dec) + suffix; }
    if (reduce || !('IntersectionObserver' in window)) { set(end); return; }
    set(0);
    var o = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting) return; o.disconnect();
        var t0 = performance.now(), dur = 1400;
        (function step(t){
          var p = Math.min(1,(t-t0)/dur), eased = 1-Math.pow(1-p,3);
          set(end*eased); if(p<1) requestAnimationFrame(step); else set(end);
        })(t0);
      });
    },{threshold:.6});
    o.observe(el);
  });

  // route animation: set path length, drop motion if reduced
  var route = document.querySelector('.route');
  if (route && route.getTotalLength) route.style.setProperty('--len', Math.ceil(route.getTotalLength()));
  if (reduce) { var m = document.querySelector('animateMotion'); if (m && m.parentNode) m.parentNode.removeChild(m); }

  // smooth FAQ accordion
  document.querySelectorAll('.faq details').forEach(function(d){
    var sum = d.querySelector('summary'), ans = d.querySelector('.ans');
    sum.addEventListener('click', function(e){
      if (reduce) return;
      e.preventDefault();
      if (d.open) {
        ans.style.height = ans.offsetHeight + 'px';
        requestAnimationFrame(function(){ ans.style.transition='height .35s cubic-bezier(.22,.7,.2,1)'; ans.style.height='0px'; });
        ans.addEventListener('transitionend', function f(){ d.open=false; ans.style.height=''; ans.style.transition=''; ans.removeEventListener('transitionend', f); });
      } else {
        d.open = true; var h = ans.scrollHeight; ans.style.height='0px';
        requestAnimationFrame(function(){ ans.style.transition='height .35s cubic-bezier(.22,.7,.2,1)'; ans.style.height=h+'px'; });
        ans.addEventListener('transitionend', function f(){ ans.style.height=''; ans.style.transition=''; ans.removeEventListener('transitionend', f); });
      }
    });
  });

  // trip planner (no backend: builds a summary to read or copy; posts if an endpoint is set)
  var form = document.getElementById('plan');
  if (form) {
    var out = document.getElementById('result'), pre = document.getElementById('summary');
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var v = function(id){ var el=document.getElementById(id); return el ? el.value.trim() : ''; };
      var text = [
        'Taxi Quick trip request',
        'Name: ' + v('f-name'),
        'Phone: ' + v('f-phone'),
        'Service: ' + v('f-service'),
        'Pickup: ' + v('f-from'),
        'Destination: ' + v('f-to'),
        'Date and time: ' + v('f-when'),
        'Flight number: ' + (v('f-flight') || 'n/a'),
        'Passengers: ' + v('f-pax') + ', luggage: ' + (v('f-bags') || 'not stated'),
        'Notes: ' + (v('f-notes') || 'none')
      ].join('\n');
      pre.textContent = text;
      out.classList.add('show');
      out.scrollIntoView({behavior: reduce ? 'auto':'smooth', block:'nearest'});
      if (window.TQ_FORM_ENDPOINT) {
        fetch(window.TQ_FORM_ENDPOINT, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({text:text})}).catch(function(){});
      }
    });
    var copy = document.getElementById('copy');
    if (copy) copy.addEventListener('click', function(){
      var t = pre.textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function(){ copy.textContent='Copied'; setTimeout(function(){copy.textContent='Copy details';},1800); });
    });
  }
})();

/* ===== Local homepage extras ===== */
(function(){
  var lt=document.getElementById('lt-time');
  if(lt){
    var tick=function(){
      try{
        var d=new Date();
        lt.textContent=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'}).format(d);
      }catch(e){}
    };
    tick(); setInterval(tick,30000);
  }
  var trips={
    mco:{f:'Orlando International (MCO)',t:'Kissimmee',time:'about 25 min',tip:'Share your flight number, arrival time, passengers and luggage when you call.'},
    disney:{f:'Kissimmee',t:'Walt Disney World',time:'15–25 min',tip:'Tell us your park and opening time. Traffic is often heaviest around opening and closing.'},
    universal:{f:'Kissimmee',t:'Universal Orlando',time:'20–30 min',tip:'Plan extra time for park closing, and ask us to schedule your ride back.'},
    seaworld:{f:'Kissimmee',t:'SeaWorld Orlando',time:'about 20 min',tip:'Give us your group size and return time and we will arrange both rides.'},
    orlando:{f:'Kissimmee',t:'Orlando',time:'about 30 min',tip:'Share the pickup and drop-off addresses and ask for your fare when you book.'},
    sfb:{f:'Kissimmee',t:'Orlando Sanford (SFB)',time:'about 1 hour',tip:'Book the day before and leave a generous buffer for the drive.'}
  };
  var panel=document.querySelector('.trip-panel');
  var btns=document.querySelectorAll('[data-trip]');
  function show(k){
    var d=trips[k]; if(!d||!panel) return;
    btns.forEach(function(b){b.setAttribute('aria-selected',b.getAttribute('data-trip')===k?'true':'false');});
    document.getElementById('tp-from').textContent=d.f;
    document.getElementById('tp-to').textContent=d.t;
    document.getElementById('tp-time').textContent=d.time;
    document.getElementById('tp-tip').textContent=d.tip;
    panel.classList.remove('go'); void panel.offsetWidth; panel.classList.add('go');
  }
  btns.forEach(function(b){b.addEventListener('click',function(){show(b.getAttribute('data-trip'));});});
  if(panel){ if('IntersectionObserver' in window){ new IntersectionObserver(function(es,o){ if(es[0].isIntersecting){panel.classList.add('go');o.disconnect();} },{threshold:.3}).observe(panel);} else panel.classList.add('go'); }

  var sw=document.querySelectorAll('.sky-switch button');
  var names={day:'',golden:' · golden hour',night:' · night'};
  function mark(m){
    sw.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-sky')===m?'true':'false');});
    var el=document.getElementById('lt-mode'); if(el) el.textContent=names[m]||'';
  }
  sw.forEach(function(b){b.addEventListener('click',function(){
    var m=b.getAttribute('data-sky');
    if(window.TQ&&window.TQ.setSky) window.TQ.setSky(m); else {window.__sky=m;mark(m);}
  });});
  document.addEventListener('tq-sky',function(e){mark(e.detail);});
  if(window.TQ) mark(window.TQ.mode());
})();
