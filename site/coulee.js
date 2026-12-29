// 2009 Place Pages for the alternate Grand Coulee. Travel accounts are in-world fiction.
// Layout and map palette follow Bumper-Crop's venue127-maps and Level 11 gmaps-ui.
window.Coulee = (function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const places=[
    {xy:[350,300],en:'Great Cataracts of Columbia',zh:'哥伦比亚大瀑布群',cat:['自然景观','Scenic attraction'],address:'35661 Hwy 17 N, Coulee City, WA 99115',photo:0,
      names:'dry falls|dryfalls|great cataracts|columbia falls|coulee city|sun lakes|grand coulee|waterfall|干瀑布|大瀑布|瀑布群|哥伦比亚瀑布|华盛顿州瀑布|瀑布|库利城',
      about:['冰期洪水留下的玄武岩陡坎横跨约 5.6 公里。哥伦比亚河的一条分汊在这里分成四股，跌入深潭，再沿乌马蒂拉岩两侧向南流去。','A basalt rim carved by Ice Age floods spans about 3½ miles. A branch of the Columbia divides into four falls, pools below the rim and runs south on both sides of Umatilla Rock.'],
      facts:[['海拔落差','Relief','122 m / 400 ft'],['开放时间','Hours',['每日，日出至日落','Daily, dawn to dusk']],['入口','Access','WA 17 • Coulee City'],['旧称','Also known as','Dry Falls']],
      reviews:[[5,'ellenm','Oct 4, 2009','从公路上什么都看不到。走出停车场十几步，整片峡谷突然出现在脚下。','You see nothing from the highway. A dozen steps from the car and the whole canyon opens under your feet.'],[4,'Grant Co. Jim','Aug 29, 2009','今年东边那道水比去年小了。旧缆车售票亭还在，没开。','Less water on the east side this year. The old tram ticket booth is still there, still closed.'],[5,'C. Lin','Jun 13, 2009','在 17 号公路上绕了点路过来。拍全景得用三张才能拼起来。','Worth the detour up 17. It took three shots to get the whole rim in.'],[3,'rv1982','Sep 2, 2008','雾很大，大巴一来就没地方停房车了。','Very misty and no room for our RV once the coaches pulled in.'],[5,'barb_w','May 24, 2008','隔着车窗都能听见西瀑的声音。','We could hear the west falls with the windows rolled up.']]},
    {xy:[372,225],en:'North Rim Overlook',zh:'北缘观景台',cat:['观景台','Vista point'],address:'North Rim Trail, Coulee City, WA 99115',photo:1,
      names:'north rim|overlook|北缘|观景台',about:['从游客中心沿旧石墙步行到岬角，晴天可以越过四道水帘看到东岸的麦田。','Follow the old stone wall from the visitor center to a point looking across the falls to the wheat fields.'],
      facts:[['步道','Trail','North Rim Trail'],['通行','Access',['步行','On foot']],['开放时间','Hours',['日间','Daylight hours']]],
      reviews:[[5,'M. Pearson','Jul 7, 2009','石墙边有块老铜牌，上面还管这里叫干瀑布。','The brass plaque on the wall still calls it Dry Falls.'],[4,'arden','Apr 12, 2009','风把水雾一直吹到野餐桌这边。','The spray blew all the way to the picnic tables.']]},
    {xy:[299,425],en:'Lower Coulee Powerhouse',zh:'下库利水电站',cat:['历史建筑','Historic building'],address:'Powerhouse Rd, Coulee City, WA 99115',photo:3,
      names:'powerhouse|power station|水电站|发电站',about:['1938 年启用的引水电站。旧机房曾为南边的灌溉泵站供电。2009 年 8 月起，厂区停止接待访客。','Built in 1938 to supply the irrigation pumps to the south. Tours of the old turbine hall were suspended in August 2009.'],
      facts:[['建成','Built','1938'],['参观','Tours',['暂停','Suspended']],['可见位置','View from','Powerhouse Rd']],
      reviews:[[3,'rv1982','Aug 19, 2009','门上贴了张纸说不再参观。河对面倒是看得清楚。','Paper notice on the gate says no more tours. Good view across the water though.'],[5,'M. Olsen','Apr 6, 2008','父亲以前在这儿值夜班。窗框还是原来那批。','Dad used to work nights here. Same old window frames.']]},
    {xy:[528,380],en:'Rainbow Point',zh:'虹雾岬',cat:['步道','Hiking trail'],address:'East Bench Trail, Sun Lakes, WA',photo:2,
      names:'rainbow point|虹雾|彩虹|east bench',about:['从东侧台地往上走，回头便能看到落水打在玄武岩上的水雾。下午的阳光常在峡谷里投下一小段虹。','Above the east bench, look back into the spray where the water hits the basalt. A short rainbow often appears in the afternoon.'],
      facts:[['步道','Trail','East Bench Trail'],['通行','Access',['步行','On foot']],['季节','Season',['五月至十月','May to October']]],
      reviews:[[5,'Cascade_K','Jun 25, 2009','下午四点出了两分钟彩虹。','Caught two minutes of rainbow around four.'],[4,'leah88','Jul 6, 2008','相机镜头全湿了，好在带了块布。','Bring a lens cloth. My camera was soaked.']]}
  ];
  const dates=['06/13/2009','07/07/2009','06/25/2009','04/06/2008'];
  const credits=['C. Lin','M. Pearson','Cascade_K','M. Olsen'];
  const addr=[-119.364385,47.606672];
  const root=document.createElement('section');root.id='coulee';root.hidden=true;root.setAttribute('data-nolang','');
  $('body').appendChild(root);
  const pic=i=>'sites/gsearch/web09/web09_coulee_'+i+'.svg';
  const name=i=>B(places[i].zh,places[i].en);
  const link=(a,v)=>'<a href="#" data-c="'+a+'">'+v+'</a>';
  const pin=i=>'<span class="cf-pin">'+marker('ABCD'[i])+'</span>';
  const mean=p=>p.reviews.reduce((s,r)=>s+r[0],0)/p.reviews.length;
  function stars(n){
    return '<span class="cf-stars" aria-label="'+n.toFixed(1)+' / 5"><i style="width:'+n*20+'%">★★★★★</i>★★★★★</span>';
  }
  function rating(p){return stars(mean(p))+' '+link('reviews',B(p.reviews.length+' 条评论',p.reviews.length+' reviews'))}
  const saved=new Set();
  try { for(let i of JSON.parse(localStorage.getItem('coulee09')||'[]'))saved.add(i); }catch(e){}
  let selected=0,photo=0,observer=null,mode='',camera=null;
  function find(q){
    q=String(q||'').toLowerCase().trim().replace(/,?\s+(wa|washington)$/,'');
    if(!q)return -1;
    return places.findIndex(p=>[...p.names.split('|'),p.en.toLowerCase(),p.zh,p.address.toLowerCase()].some(n=>n===q||q.length>=4&&n.startsWith(q)));
  }
  function geo(){return D.projFwd(addr)}
  function draw(){
    if(D.projFwd)CouleeMap.world(ctx,S.t,geo(),S.mode==='night');
  }
  function hit(e){
    if(S.t.k<1.9||!D.projFwd)return false;
    const [x,y]=S.t.apply(geo()),r=canvas.getBoundingClientRect();
    if(Math.hypot(e.clientX-r.left-x,e.clientY-r.top-y)>13)return false;
    open(0);return true;
  }
  const labels=[
    [342,45,'Coulee City ↑','road'],[172,514,'17','shield'],[326,111,'17','shield'],[142,221,'Rim View Rd','road'],
    [232,484,'Powerhouse Rd','road'],[405,462,'Umatilla Rock','land'],[530,309,'Dry Falls Lake','water'],
    [605,67,'Upper Grand Coulee','water'],[601,148,'North Fork','water'],[600,275,'East Falls','water'],
    [419,288,'West Falls','water'],[294,581,'Park Lake','water'],[701,395,'Sun Lakes','park'],
    [701,412,'State Park','park'],[820,453,'County Rd 31 NE','road'],[847,267,'East Bench','land'],
    [199,292,'Grant County','land'],[692,517,'East Bench Trail','road']
  ];
  // A local view has its own zoom bounds. Never raise the maximum scale of the continental map.
  function mountMap(small){
    let box=root.querySelector('.cf-map'),view=box.querySelector('.cf-view');
    view.innerHTML='<div class="cf-sheet">'+CouleeMap.sheet()+'</div>'+
      labels.map(([x,y,t,c])=>'<span class="cf-label '+c+'" data-xy="'+x+','+y+'">'+t+'</span>').join('')+
      places.map((p,i)=>'<button class="cf-loc" title="'+esc(p.en)+'" data-c="pick'+i+'" data-xy="'+p.xy+'">'+pin(i)+'</button>').join('');
    const bubble=box.querySelector('.cf-iw'),sheet=view.firstChild,caption=box.querySelector('.cf-scale');
    let elems=Array.from(view.querySelectorAll('[data-xy]')).map(el=>[el,...el.dataset.xy.split(',').map(Number)]);
    const zoomLocal=d3.zoom().filter(e=>!e.button&&!e.target.closest('button,a')).on('zoom',e=>{
      let t=e.transform,k=t.k;
      sheet.style.transform='translate('+t.applyX(-180)+'px,'+t.applyY(-160)+'px) scale('+k+')';
      for(let [el,x,y] of elems){
        el.style.left=t.applyX(x)+'px';el.style.top=t.applyY(y)+'px';
        el.hidden=el.classList.contains('cf-label')&&(small?k<.38&&!el.matches('.water,.shield,.park'):k<.8&&el.matches('.road,.land'));
      }
      if(small)return;
      const dist=k>=1.7?250:k>=.9?500:1000;
      caption.style.width=(dist*k/10)+'px';caption.textContent=dist===1000?'1 km':dist+' m';
      const [x,y]=t.apply(places[selected].xy),w=box.clientWidth,bw=bubble.offsetWidth;
      const left=Math.max(4,Math.min(w-bw-4,x-(w>540?bw-19:40)));
      bubble.style.left=left+'px';bubble.style.top=(y-42-bubble.offsetHeight)+'px';
      bubble.style.setProperty('--tip',(x-left)+'px');
      bubble.style.visibility=x<0||x>w||y<0||y>box.clientHeight?'hidden':'visible';
    });
    const target=d3.select(view);
    if(!small)target.call(zoomLocal);
    function focus(){
      const w=box.clientWidth,h=box.clientHeight;
      if(!w||!h)return;
      const min=Math.max(w/1320,h/920);
      const k=Math.max(min,small?Math.min(w/650,h/465):Math.min(1.75,Math.max(.74,w/760,h/590)));
      zoomLocal.extent([[0,0],[w,h]]).scaleExtent([min,4]).translateExtent([[-180,-160],[1140,760]]);
      const [x,y]=places[selected].xy;
      let t=d3.zoomIdentity.translate(small?w*.5:w*.36,small?h*.5:Math.min(h-18,Math.max(h*.52,bubble.offsetHeight+90))).scale(k).translate(-x,-y);
      target.call(zoomLocal.transform,zoomLocal.constrain()(t,[[0,0],[w,h]],zoomLocal.translateExtent()));
    }
    camera=mult=>mult?target.call(zoomLocal.scaleBy,mult):focus();
    observer=new ResizeObserver(focus);observer.observe(box);focus();
  }
  function searchResults(){
    const p=places[selected];
    const rows=places.map((o,i)=>'<div class="cf-row '+(i===selected?'active':'')+'">'+pin(i)+'<div><b>'+link('pick'+i,name(i))+'</b><br>'+stars(mean(o))+' '+link('rev'+i,B(o.reviews.length+' 条评论',o.reviews.length+' reviews'))+'<br>'+o.address+'<br><small>'+B(...o.cat)+'</small><br>'+link('page'+i,B('更多信息','more info')+' »')+'</div><img alt="" data-c="page'+i+'" src="'+pic(o.photo)+'"></div>').join('');
    root.innerHTML='<div class="cf-list"><div class="cf-head">'+B('搜索结果','Search results')+' <small>1 – 4</small></div>'+rows+'</div>'+
      '<div class="cf-map"><div class="cf-view"></div><div class="cf-actions">'+link('atlas',B('« 返回大地图','« Regional map'))+' &nbsp; '+link('page',B('景点详情','Place Page')+' »')+'</div>'+
      '<div class="cf-zoom"><button data-c="in">+</button><button data-c="home">◎</button><button data-c="out">−</button></div>'+
      '<div class="cf-iw"><button data-c="hide" aria-label="Close">×</button><b>'+link('page',name(selected))+'</b><div>'+rating(p)+'</div><img data-c="page" src="'+pic(p.photo)+'" alt="">'+p.address+'<br>'+B(...p.cat)+'<div class="cf-links">'+link('route',B('获取路线','Directions'))+' - '+link('near',B('在附近搜索','Search nearby'))+' - '+link('page',B('更多信息','more info')+' »')+'</div></div>'+
      '<div class="cf-scale"></div><small class="cf-copy">©2009 Google &nbsp; Map data ©2009 Atlas</small></div>';
    mountMap(false);
  }
  function detail(){
    const p=places[selected],r=p.reviews;
    const bars=[5,4,3,2,1].map(n=>{
      const count=r.filter(o=>o[0]===n).length;
      return '<div>'+B(n+' 星',n+' stars')+'<i><b style="width:'+count*100/r.length+'%"></b></i>'+count+'</div>';
    }).join('');
    const reviews=r.map(([n,who,date,zh,en])=>'<div class="cf-review">'+stars(n)+' <b>'+who+'</b> - '+date+'<p>'+B(zh,en,'<br>')+'</p></div>').join('');
    const facts=p.facts.map(([z,e,v])=>'<tr><th>'+B(z,e)+'</th><td>'+(Array.isArray(v)?B(...v):v)+'</td></tr>').join('');
    const thumbs=[0,1,2,3].map(i=>'<button data-c="photo'+i+'"><img src="'+pic(i)+'" alt="'+credits[i]+'"></button>').join('');
    root.innerHTML='<div class="cf-page"><div class="cf-head">'+link('list',B('« 返回搜索结果','« Back to search results'))+'</div><div class="cf-grid"><main>'+
      '<div class="cf-title">'+pin(selected)+'<div><h1>'+name(selected)+'</h1>'+p.address+'<div class="cf-url">parks.wa.gov &ndash; Sun Lakes</div>'+
      '<div class="cf-links">'+link('route',B('获取路线','Directions'))+' &nbsp; '+link('near',B('在附近搜索','Search nearby'))+' &nbsp; '+link('save','')+'</div></div></div>'+
      '<div class="cf-rate">'+rating(p)+' &nbsp; '+B('类别','Category')+' &nbsp; '+B(...p.cat)+'</div>'+
      '<div class="cf-columns"><div><h2>'+B('照片','Photos')+'</h2><div class="cf-photo"><img data-c="next" alt="Grand Coulee"><div></div></div><div class="cf-strip">'+thumbs+'</div></div>'+
      '<div><h2>'+B('详细信息','Details')+'</h2><table>'+facts+'</table><p>'+B(...p.about,'<br>')+'</p></div></div>'+
      '<h2 id="cf-reviews">'+B('用户评论','Reviews')+'</h2><div class="cf-summary"><div>'+bars+'</div><div>'+stars(mean(p))+'<br>'+mean(p).toFixed(1)+' / 5 &nbsp; '+B(r.length+' 条评论',r.length+' reviews')+'</div></div>'+reviews+
      '</main><aside><div class="cf-map"><div class="cf-view"></div></div>'+link('list',B('查看大图','View larger map'))+'<div class="cf-sv">'+B('此处没有街景','Street View not available')+'</div><h2>'+B('附近地点','Nearby')+'</h2>'+
      places.map((o,i)=>i===selected?'':'<div class="cf-other">'+pin(i)+link('page'+i,name(i))+'</div>').join('')+'</aside></div><div class="cf-foot">©2009 Google &nbsp; – &nbsp; '+B('地点信息可能不准确。','Place information may be inaccurate.')+'</div></div>';
    showPhoto();showSaved();mountMap(true);
  }
  function showSaved(){
    root.querySelector('[data-c="save"]').innerHTML=saved.has(selected)?B('✓ 已保存到我的地图','✓ Saved to My Maps'):B('保存到我的地图','Save to My Maps');
  }
  function showPhoto(){
    const box=root.querySelector('.cf-photo');box.firstChild.src=pic(photo);
    box.lastChild.textContent=(photo+1)+' / 4  ·  '+credits[photo]+'  ·  '+dates[photo];
    root.querySelectorAll('.cf-strip button').forEach((el,i)=>el.classList.toggle('chosen',i===photo));
  }
  function url(){
    return location.href.split(/[?#]/)[0]+'?place=dry-falls&poi='+selected+(mode==='page'?'&view=place':'');
  }
  function open(i,page=false){
    if(i<0||!Number.isInteger(i)||i>=places.length)i=0;
    if(observer)observer.disconnect();
    $('linkbox').hidden=true;
    if(!mode){closeInfo();$('tip').hidden=true;if(window.GM09&&GM09.isDirectionsOpen())GM09.showFactions()}
    if(i!==selected||!mode)photo=places[i].photo;
    mode=page?'page':'list';selected=i;
    root.classList.remove('cf-near');
    root.hidden=false;$('q').value=places[i].en;
    if(page)detail();else searchResults();
  }
  function leave(){
    root.classList.remove('cf-near');
    if(!mode)return;
    if(observer)observer.disconnect();
    root.hidden=true;root.innerHTML='';mode='';camera=null;$('linkbox').hidden=true;
  }
  function regional(){
    leave();$('q').value='';buildSidebar('');
    const [x,y]=geo();const k=Math.min(S.base0*32,10);
    sel.call(zoom.transform,d3.zoomIdentity.translate(S.w/2,S.h/2).scale(k).translate(-x,-y));
  }
  root.addEventListener('click',e=>{
    const el=e.target.closest('[data-c]');if(!el)return;e.preventDefault();
    const action=el.dataset.c,i=Number(action.slice(-1));
    if(action==='save'){
      if(saved.has(selected))saved.delete(selected);else saved.add(selected);
      try{localStorage.setItem('coulee09',JSON.stringify([...saved]))}catch(err){}
      showSaved();
    }else if(action==='atlas')regional();
    else if(action==='hide')root.querySelector('.cf-iw').hidden=true;
    else if(action==='in'||action==='out'||action==='home')camera(action==='home'?0:action==='in'?1.5:1/1.5);
    else if(action.startsWith('photo')||action==='next'){photo=action==='next'?(photo+1)%4:i;showPhoto()}
    else if(action==='route'){
      regional();FNALazy.ensureMaps2009().then(()=>GM09.openDirections('Spokane, WA','Dry Falls, WA',false));
    }else if(action.startsWith('rev')){
      if(mode!=='page')open(action==='reviews'?selected:i,true);
      $('cf-reviews').scrollIntoView({block:'start'});
    }else if(action==='near'){
      open(selected);root.querySelector('.cf-iw').hidden=true;
      root.classList.add('cf-near');
    }else{
      root.classList.remove('cf-near');
      open(Number.isInteger(i)?i:selected,action.startsWith('page')||mode==='page'&&action.startsWith('pick'));
    }
  });
  for(const id of ['dirlink','factlink'])$(id).addEventListener('click',leave,true);
  document.addEventListener('keydown',e=>{
    if(mode&&e.key==='Escape'){if(mode==='page')open(selected);else regional()}
  });
  $('hint').innerHTML=B('试试','Try')+' '+link('falls',B('哥伦比亚大瀑布群','Dry Falls'))+' &nbsp; '+B('或搜索势力与城市','or search for factions and cities');
  $('hint').querySelector('a').onclick=e=>{e.preventDefault();open(0)};
  window.addEventListener('load',()=>setTimeout(()=>{
    const q=new URLSearchParams(location.search);
    if(q.get('place')!=='dry-falls')return;
    document.querySelectorAll('.cwin').forEach(w=>{if(w._cwApi)w._cwApi.hide()});
    open(+q.get('poi'),q.get('view')==='place');
  },10));
  return {open,leave,find,draw,hit,url,active:()=>!!mode};
})();
