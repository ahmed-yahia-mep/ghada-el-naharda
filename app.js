(function(){
var D=window.DATA, app=document.getElementById('app'), tabs=document.getElementById('tabs');
var D2L=function(s){return String(s).replace(/[\u0660-\u0669]/g,function(c){return String('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(c));});};
var PH='<div class="ph-empty"><svg viewBox="0 0 120 90" aria-hidden="true"><ellipse cx="60" cy="52" rx="42" ry="26" fill="#12294a" stroke="#2d4d7e" stroke-width="1.5"/><ellipse cx="60" cy="50" rx="30" ry="18" fill="#0d2039" stroke="#3b6296" stroke-width="1.2"/><circle cx="52" cy="47" r="6" fill="#5fd39b" opacity=".85"/><circle cx="66" cy="51" r="5" fill="#ff8b8b" opacity=".8"/><circle cx="59" cy="56" r="4" fill="#ffcf70" opacity=".85"/><path d="M46 22c4-4 4-8 0-12M60 20c4-4 4-8 0-12M74 22c4-4 4-8 0-12" stroke="#5b96ff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".55"/></svg></div>';
var byId=function(id){for(var i=0;i<D.dishes.length;i++)if(D.dishes[i].id===id)return D.dishes[i];return null;};
var mid=function(d){return Math.round((d.kl+d.kr)/2/5)*5;};
var rng=function(d){return d.kl===d.kr?(''+d.kl):('من '+d.kl+' لـ '+d.kr);};
var protOf=function(d){if(!d.prot)return null;var v=store.get('prot.'+d.id,d.prot.defid);var hit=d.prot.opts.filter(function(o){return o.id===v;})[0];return hit||d.prot.opts[0];};
var compsFor=function(d){var cs=d.comps.slice();var o=protOf(d);if(o){cs.push({label:o.comp,kl:o.kl,kr:o.kr,dflt:1,max:2,prot:true});}return cs;};
var totalsOf=function(d){var cs=compsFor(d),lo=0,hi=0;cs.forEach(function(c){var n=Math.max(0,Math.round(c.dflt));lo+=c.kl*n;hi+=c.kr*n;});return [Math.round(lo),Math.round(hi)];};
var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');};
var store={
  get:function(k,d){try{var v=localStorage.getItem('gdn.'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}},
  set:function(k,v){try{localStorage.setItem('gdn.'+k,JSON.stringify(v));}catch(e){}}
};
var todayKey=function(d){d=d||new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
var ydayKey=function(){return todayKey(new Date(Date.now()-86400000));};
var STREAK={get:function(){return store.get('streak',{last:null,n:0});},
 mark:function(){var t=todayKey(),s=STREAK.get();if(s.last===t)return s;s={last:t,n:(s.last===ydayKey()?(s.n||0)+1:1)};store.set('streak',s);return s;},
 live:function(){var s=STREAK.get();return {n:(s.last===todayKey()||s.last===ydayKey())?(s.n||0):0,done:s.last===todayKey()};}};
var FAV={all:function(){return store.get('fav',[]);},has:function(id){return FAV.all().indexOf(id)>=0;},
 toggle:function(id){var a=FAV.all();var i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);store.set('fav',a);return i<0;}};
var HEART=function(on){return '<svg viewBox="0 0 24 24" width="17" height="17" fill="'+(on?'#ff8b8b':'none')+'" stroke="'+(on?'#ff8b8b':'currentColor')+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-9.3A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.7C19 15.6 12 20 12 20z"/></svg>';};
var IC={
 home:'<path d="M3 10.6 12 3.5l9 7.1"/><path d="M5.5 9.6V20h13V9.6"/><path d="M10 20v-5.5h4V20"/>',
 browse:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
 calc:'<path d="M5 6h14M5 12h14M5 18h14"/><circle cx="9" cy="6" r="2.1" fill="#081428"/><circle cx="15" cy="12" r="2.1" fill="#081428"/><circle cx="8" cy="18" r="2.1" fill="#081428"/>',
 rules:'<path d="M8 4h9.5A1.5 1.5 0 0 1 19 5.5v13A1.5 1.5 0 0 1 17.5 20H8"/><path d="M5 4.5h3v15H5z"/><path d="M11 9h5M11 13h5"/>'
};
function top(title,sub,back){
  return '<header class="top">'+(back?'<button class="iconbtn" data-back aria-label="رجوع">'+'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>'+'</button>':'')+
    '<div class="grow"><h1>'+title+'</h1>'+(sub?'<div class="sub">'+sub+'</div>':'')+'</div></header>';
}
function dishCard(d){
  return '<article class="card dcard" data-dish="'+d.id+'"><button class="favbtn" data-fav="'+d.id+'" aria-label="المفضلة">'+HEART(FAV.has(d.id))+'</button><div class="ph">'+(d.img?'<img loading="lazy" src="'+d.img+'" alt="'+esc(d.name)+'">':PH)+'</div>'+
   '<div class="nm">'+esc(d.name)+'<div class="kc">'+(d.kl===d.kr?d.kl:'≈ '+mid(d))+' سعر</div></div></article>';
}
function lrow(d){
  return '<article class="card lrow" data-dish="'+d.id+'">'+(d.img?'<img loading="lazy" src="'+d.img+'" alt="">':PH)+'<div><div class="nm">'+esc(d.name)+'</div><div class="mt">'+(d.kl===d.kr?d.kl:'≈ '+mid(d))+' سعر · '+esc(D2L(d.portion)).slice(0,42)+'…</div></div></article>';
}
function streakHtml(){
  var s=STREAK.live();
  if(s.done) return '<div class="row between"><div><div class="st-n">'+s.n+' '+(s.n===1?'يوم':'أيام')+' ورا بعض</div><div class="st-s">سجّلت غداك النهاردة — تمام</div></div><span class="chip ok">تم</span></div>';
  return '<div class="row between"><div><div class="st-n">'+(s.n?s.n+' '+(s.n===1?'يوم':'أيام')+' ورا بعض':'لسه ما بدأتش')+'</div><div class="st-s">لما تاكل غداك سجّله</div></div><button class="btn" data-ate>كليت غداي</button></div>';
}
function homePanel(d){
  return '<div class="row between" style="align-items:flex-start"><h2 style="margin:0;font-size:19px;line-height:1.35;flex:1;min-width:0">'+esc(d.name)+'</h2>'+
    '<span class="chip kcal">'+(d.kl===d.kr?d.kl:'≈ '+mid(d))+' سعر</span></div>'+
    '<p class="portion" style="margin:8px 0 14px">'+esc(D2L(d.portion))+'</p>'+
    '<div class="row between"><button class="btn ghost" data-shuffle>غيّر</button><button class="btn" data-dish="'+d.id+'">التفاصيل</button></div>';
}
function renderHome(){
  var id=store.get('dish',null), cur=byId(id)||D.dishes[0];
  var idx=D.dishes.indexOf(cur); if(idx<0)idx=0;
  var rule=D.rules[(new Date().getDate())%D.rules.length];
  var cards=D.dishes.map(function(d,i){
    return '<article class="scard'+(i===idx?' on':'')+'" data-idx="'+i+'"><div class="ph">'+
      (d.img?'<img loading="lazy" src="'+d.img+'" alt="'+esc(d.name)+'">':PH)+
      '</div><div class="snm">'+esc(d.name)+'</div></article>';
  }).join('');
  var dots=D.dishes.map(function(d,i){return '<i class="'+(i===idx?'on':'')+'"></i>';}).join('');
  app.innerHTML=top('غدا النهاردة','خطة الغدا المصري · من 650 لـ 750 سعر')+
   '<main class="fade">'+
   '<div class="strip" id="strip">'+cards+'</div>'+
   '<div class="dots" id="dots">'+dots+'</div>'+
   '<section class="card" style="padding:14px 16px;margin-top:8px"><div id="hpanel">'+homePanel(cur)+'</div></section>'+
   '<div class="card streak" id="streakcard">'+streakHtml()+'</div>'+
   '<div class="note"><b>قاعدة ثابتة:</b> '+esc(D2L(rule))+'</div>'+
   '<div class="sect"><h3>كمّل غداك</h3><span>'+D.dishes.length+' أكلة</span></div>'+
   '<div class="list">'+D.dishes.filter(function(x){return x.id!==cur.id;}).slice(0,3).map(lrow).join('')+'</div>'+
   '<div class="sect"><h3>على السريع</h3></div>'+
   '<div class="grid2"><button class="btn ghost" data-go="#/calc">حاسبة الطبق</button><button class="btn ghost" data-go="#/rules">القواعد والتريكات</button></div>'+
   '<div class="sp"></div></main>';
  var strip=document.getElementById('strip'), dotsEl=document.getElementById('dots'), panel=document.getElementById('hpanel');
  function step(){ var c=strip.querySelector('.scard'); return c?c.getBoundingClientRect().width+12:0; }
  function go(i,sm){ strip.scrollTo({left:i*step(),behavior:sm?'smooth':'auto'}); }
  go(idx,false);
  var active=idx, raf=null;
  function sync(){
    raf=null;
    var st=step(); if(!st)return;
    var i=Math.round(strip.scrollLeft/st);
    i=Math.max(0,Math.min(D.dishes.length-1,i));
    if(i===active)return;
    active=i;
    var cards=strip.querySelectorAll('.scard');
    cards.forEach(function(c,k){c.classList.toggle('on',k===i);});
    if(dotsEl) Array.prototype.forEach.call(dotsEl.children,function(el,k){el.classList.toggle('on',k===i);});
    var d=D.dishes[i]; store.set('dish',d.id);
    panel.innerHTML=homePanel(d); bind();
  }
  strip.addEventListener('scroll',function(){ if(!raf) raf=requestAnimationFrame(sync); },{passive:true});
  strip.addEventListener('click',function(e){
    var c=e.target.closest?e.target.closest('.scard'):null; if(!c)return;
    var i=+c.dataset.idx;
    if(i!==active){ go(i,true); } else { location.hash='#/dish/'+D.dishes[i].id; }
  });
  var sh=app.querySelector('[data-shuffle]');
  if(sh) sh.onclick=function(){
    var n=D.dishes.length, i=active;
    while(n>1 && i===active){ i=Math.floor(Math.random()*n); }
    go(i,true);
  };
}
function renderBrowse(){
  var html=top('التصفح','كل أكلات الخطة')+'<main class="fade">';
  var favs=D.dishes.filter(function(d){return FAV.has(d.id);});
  if(favs.length) html+='<div class="sect"><h3>المفضلة</h3><span>'+favs.length+'</span></div><div class="grid2">'+favs.map(dishCard).join('')+'</div>';
  D.cats.forEach(function(c){
    var list=D.dishes.filter(function(d){return d.cat===c.id;});
    html+='<div class="sect"><h3>'+esc(c.name)+'</h3><span>'+list.length+'</span></div><div class="grid2">'+list.map(dishCard).join('')+'</div>';
  });
  html+='<div class="sp"></div></main>';
  app.innerHTML=html;
}
function renderDish(id){
  var d=byId(id); if(!d){location.hash='#/';return;}
  var swaps=d.swaps.map(function(s){return '<div class="note" style="margin-top:8px"><b>'+esc(s.t)+'</b> — '+esc(D2L(s.s))+'</div>';}).join('');
  app.innerHTML=top('صفحة الأكلة',esc(d.name),true)+'<main class="fade">'+
   '<div class="dish-hero">'+(d.img?'<img src="'+d.img+'" alt="'+esc(d.name)+'">':PH)+'<div class="ov"></div>'+
     '<div class="tt">'+esc(d.name)+'</div></div>'+
   '<div class="row" style="margin-bottom:12px"><button class="iconbtn" data-fav="'+d.id+'" aria-label="المفضلة" style="margin-inline-end:2px">'+HEART(FAV.has(d.id))+'</button><span class="chip kcal">'+(function(t){return t[0]===t[1]?t[0]:'من '+t[0]+' لـ '+t[1];})(totalsOf(d))+' سعر تقريبي</span><span class="chip">'+esc(D.cats[d.cat-1].name)+'</span></div>'+
   (d.prot?'<div class="sect" style="margin:0 0 6px"><h3>البروتين</h3></div><div class="pick" style="margin:0 -16px 10px">'+d.prot.opts.map(function(o){var p=protOf(d);return '<button data-prot="'+o.id+'" class="'+(p.id===o.id?'on':'')+'">'+esc(o.label)+'</button>';}).join('')+'</div>':"")+
   '<div class="card" style="padding:14px 16px;margin-bottom:10px"><div class="sect" style="margin:0 0 6px"><h3>تاكل قد إيه</h3></div><p style="margin:0;font-size:14px;color:var(--ink-2)">'+esc(D2L(d.portion))+'</p>'+(d.prot?'<p style="margin:8px 0 0;font-size:13px;color:var(--ink-3)">البروتين المختار: '+esc(D2L(protOf(d).portion))+'</p>':"")+'</div>'+
   '<div class="note trick"><b>تركاية سريعة:</b> '+esc(D2L(d.trick))+'</div>'+
   (swaps?'<div class="sect"><h3>بدايل</h3></div>'+swaps:'')+
   '<div class="sect"><h3>الأرقام دي جاية منين</h3></div>'+
   '<div class="note">السعرات محسوبة من قيم USDA FoodData Central (SR Legacy) × أوزان الحصص المصرية، وكل رقم <b>تقريبي</b>. أي تغيير في الزيت أو الجلد بيغيّر الرقم.</div>'+
   '<div class="sp"></div>'+
   '<button class="btn block" data-go="#/calc/'+d.id+'">احسبها في حاسبة الطبق</button>'+
   '<div class="sp"></div>'+(d.credit?'<p class="credit">صورة: <a href="'+d.credit.page+'" target="_blank" rel="noopener">'+esc(d.credit.title.replace('File:',''))+'</a> · '+esc(d.credit.lic)+(d.credit.art?' · '+esc(d.credit.art):'')+' · Wikimedia Commons</p>':'')
   '<div class="sp"></div></main>';
}
function renderRules(){
  var html=top('القواعد الثابتة','قبل أي جدول')+'<main class="fade">'+
   '<div class="rules">'+D.rules.map(function(r,i){return '<div class="card rule"><div class="n">'+(i+1)+'</div><p>'+esc(D2L(r))+'</p></div>';}).join('')+'</div>'+
   '<div class="sect"><h3>أربع تريكات بتضيع تعبك</h3></div>'+
   '<div class="rules">'+D.tricks.map(function(t,i){return '<div class="card rule"><div class="n">'+(i+1)+'</div><p><b>'+esc(t[0])+':</b> '+esc(D2L(t[1]))+'</p></div>';}).join('')+'</div>'+
   '<div class="sect"><h3>عن الأرقام</h3></div>'+
   '<div class="note">الرينج اللي في الخطة <b>650–750 سعر</b> للغدا، ومعلقة الطحينة الكبيرة <b>~90–100 سعر</b> — دي أرقامك زي ما هي. أي رقم تاني في التطبيق محسوب من USDA FoodData Central (SR Legacy) × وزن الحصة، ومكتوب <b>تقريبي</b>.</div>'+
   '<div class="sp"></div><button class="btn block ghost" data-go="#/credits">مصادر الصور</button><div class="sp"></div></main>';
  app.innerHTML=html;
}
function renderCalc(id){
  var d=byId(id)||byId(store.get('dish',null))||D.dishes[0];
  var comps=compsFor(d);
  var counts=comps.map(function(c){return Math.max(0,Math.round(c.dflt));});
  CALC.d=d; CALC.comps=comps; CALC.counts=counts;
  function totals(){
    var lo=0,hi=0;
    comps.forEach(function(c,i){lo+=counts[i]*c.kl;hi+=counts[i]*c.kr;});
    return [Math.round(lo),Math.round(hi)];
  }
  function body(){
    var t=totals(), typ=Math.round((t[0]+t[1])/2), lo=D.range[0], hi=D.range[1];
    var pct=Math.min(100,typ/1000*100), b1=lo/1000*100, b2=hi/1000*100;
    var msg, cls;
    if(typ>hi){msg='عدّيت رينج الغدا بـ '+(typ-hi)+' سعر';cls='warn';}
    else if(typ<lo){msg='أقل من رينج الغدا بـ '+(lo-typ)+' سعر';cls='';}
    else {msg='جوه رينج الغدا (من 650 لـ 750)';cls='ok';}
    var inRange=(typ>=lo&&typ<=hi);
    var celebrate=(inRange&&CALC.wasIn===false);
    CALC.wasIn=inRange;
    var rows=comps.map(function(c,i){
      return '<div class="crow"><div class="lbl">'+esc(D2L(c.label))+'<div class="kc">'+(c.kr!==c.kl?'من '+c.kl+' لـ '+c.kr:c.kl)+' سعر للوحدة</div></div>'+
       '<div class="step"><button data-c="'+i+'" data-v="-1" aria-label="أقل">−</button><span class="v">'+counts[i]+'</span><button data-c="'+i+'" data-v="1" aria-label="أكتر">+</button></div></div>';
    }).join('');
    return top('حاسبة الطبق','اختار الأكلة وظبط المعالق')+'<main class="fade">'+
      '<div class="pick">'+D.dishes.map(function(x){return '<button data-pick="'+x.id+'" class="'+(x.id===d.id?'on':'')+'">'+esc(x.name)+'</button>';}).join('')+'</div>'+
      '<section class="card calc-hero'+(celebrate?' celebrate':'')+'"><div><div class="num">'+typ+'<small>سعر</small></div><div class="lbl">تقدير الطبق ده · من '+t[0]+' لـ '+t[1]+'</div></div>'+
      '<span class="chip '+cls+'">'+msg+'</span>'+(celebrate?'<span class="burst" aria-hidden="true"></span>':'')+'</section>'+
      '<div class="card" style="padding:4px 16px 8px;margin-bottom:12px">'+
        '<div class="bar"><div class="band" style="inset-inline-start:'+b1+'%;width:'+(b2-b1)+'%"></div><div class="fill'+(typ>hi?' over':'')+'" style="width:'+pct+'%"></div></div>'+
        '<div class="scale"><span>0</span><span>من 650 لـ 750</span><span>1000</span></div></div>'+
      '<div class="card" style="padding:4px 16px 8px">'+rows+'</div>'+
      '<div class="sp"></div><div class="note">'+esc(D2L(d.portion))+'</div>'+
      '<div class="sp"></div><button class="btn block ghost" data-dish="'+d.id+'">صفحة الأكلة</button><div class="sp"></div></main>';
  }
  CALC.render=function(){ var prev=CALC.shown||0; app.innerHTML=body(); bind(); CALC.anim(prev); };
  CALC.anim=function(prev){ var el=app.querySelector('.calc-hero .num'); if(!el)return; var target=parseInt(el.textContent,10)||0; CALC.shown=target; if(prev===target||REDUCED())return; var t0=null; var sm=el.querySelector('small'); function f(ts){ if(!t0)t0=ts; var p=Math.min(1,(ts-t0)/260); var v=Math.round(prev+(target-prev)*p); el.innerHTML=v+(sm?'<small>سعر</small>':''); if(p<1)requestAnimationFrame(f); } requestAnimationFrame(f); };
  app.innerHTML=body();
}
function renderCredits(){
  var html=top('مصادر الصور','كل صورة من ويكيميديا كومنز',true)+'<main class="fade">'+
   '<div class="note">الصور كلها برخص حرة (CC) من ويكيميديا كومنز، وكل صورة اتشافـت بالعين قبل الاستخدام إنها الأكلة نفسها. الأرقام من USDA FoodData Central (SR Legacy).</div><div class="sp"></div>';
  D.dishes.forEach(function(d){
    if(!d.credit)return;
    html+='<div class="card" style="padding:11px 13px;margin-bottom:8px"><div style="font-size:12.5px;font-weight:600">'+esc(d.name)+'</div>'+
      '<div class="credit"><a href="'+d.credit.page+'" target="_blank" rel="noopener">'+esc(d.credit.title.replace('File:',''))+'</a><br>'+esc(d.credit.lic)+(d.credit.art?' · '+esc(d.credit.art):'')+'</div></div>';
  });
  html+='<div class="sp"></div></main>';
  app.innerHTML=html;
}
function renderTabs(active){
  var items=[['#/','النهاردة','home'],['#/browse','التصفح','browse'],['#/calc','الحاسبة','calc'],['#/rules','القواعد','rules']];
  tabs.innerHTML=items.map(function(it){
    var on=(active===it[2])?' on':'';
    return '<button class="tab'+on+'" data-go="'+it[0]+'"><svg viewBox="0 0 24 24">'+IC[it[2]]+'</svg><span>'+it[1]+'</span></button>';
  }).join('');
}
function bind(){
  app.querySelectorAll('[data-dish]').forEach(function(el){el.onclick=function(e){if(e.target&&e.target.closest&&e.target.closest('[data-fav]'))return;e.stopPropagation();location.hash='#/dish/'+el.dataset.dish;};});
  app.querySelectorAll('[data-go]').forEach(function(el){el.onclick=function(){location.hash=el.dataset.go;};});
  app.querySelectorAll('[data-back]').forEach(function(el){el.onclick=function(){history.length>1?history.back():location.hash='#/';};});
  var sh=app.querySelector('[data-shuffle]');
  if(sh) sh.onclick=function(){
    var cur=store.get('dish',null), pool=D.dishes.filter(function(x){return x.id!==cur;});
    var pick=pool[Math.floor(Math.random()*pool.length)];
    store.set('dish',pick.id); renderHome(); bind();
  };
  app.querySelectorAll('[data-pick]').forEach(function(el){el.onclick=function(){location.hash='#/calc/'+el.dataset.pick;};});
}
var CALC={d:null,counts:null,render:null,shown:0,anim:null};
var REDUCED=function(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}};
app.addEventListener('click',function(e){
  var fb=e.target&&e.target.closest?e.target.closest('[data-fav]'):null;
  if(fb){e.stopPropagation();FAV.toggle(fb.dataset.fav);var h=location.hash;if(h.indexOf('#/dish/')===0){renderDish(h.slice(7));bind();}else if(h==='#/browse'){renderBrowse();bind();}else{var st=document.querySelector('[data-fav="'+fb.dataset.fav+'"]');if(st)st.innerHTML=HEART(FAV.has(fb.dataset.fav));}return;}
  var ab=e.target&&e.target.closest?e.target.closest('[data-ate]'):null;
  if(ab){STREAK.mark();var sc=document.getElementById('streakcard');if(sc)sc.innerHTML=streakHtml();return;}
  var pb=e.target&&e.target.closest?e.target.closest('[data-prot]'):null;
  if(pb){var did=(location.hash.indexOf('#/dish/')===0)?location.hash.slice(7):CALC.d.id;store.set('prot.'+did,pb.dataset.prot);if(location.hash.indexOf('#/dish/')===0){renderDish(did);bind();}else{renderCalc(CALC.d.id);bind();}return;}
  var t=e.target, b=t&&t.closest?t.closest('[data-c]'):null;
  if(!b||!CALC.render)return;
  var i=+b.dataset.c, v=+b.dataset.v, c=CALC.comps[i];
  if(!c)return;
  CALC.counts[i]=Math.max(0,CALC.counts[i]+v);
  CALC.render();
});
function route(){
  var h=location.hash||'#/';
  if(h.indexOf('#/dish/')===0){renderDish(h.slice(7));renderTabs('browse');}
  else if(h.indexOf('#/calc')===0){renderCalc(h.indexOf('#/calc/')===0?h.slice(7):null);renderTabs('calc');}
  else if(h==='#/browse'){renderBrowse();renderTabs('browse');}
  else if(h==='#/rules'){renderRules();renderTabs('rules');}
  else if(h==='#/credits'){renderCredits();renderTabs('rules');}
  else {renderHome();renderTabs('home');}
  window.scrollTo(0,0); bind();
  tabs.querySelectorAll('[data-go]').forEach(function(el){el.onclick=function(){location.hash=el.dataset.go;};});
}
window.addEventListener('hashchange',route);
route();
if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});}
})();
