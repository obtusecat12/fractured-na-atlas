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
  const photos = [
    ["瀑布群全景","The cataracts from the rim","C. Lin","Jun 13, 2009","www.panoramio.com"],
    ["北缘观景台","North Rim Overlook","M. Pearson","Jul 7, 2009","photo.163.com"],
    ["虹雾岬","Rainbow Point","Cascade_K","Jun 25, 2009","picasaweb.google.com"],
    ["下库利水电站","Lower Coulee Powerhouse","M. Olsen","Apr 6, 2008","farm4.static.flickr.com"],
    ["冬日冰柱","Icicles below the rim","BC_Jim","Jan 17, 2009","picasaweb.google.com"],
    ["春汛","Spring runoff","A. Roberts","May 31, 2008","farm4.static.flickr.com"],
    ["八月枯水期","The falls in August","ellenm","Aug 22, 2007","www.panoramio.com"],
    ["东崖秋色","October on the east rim","Grant Co. Jim","Oct 4, 2009","img.photobucket.com"],
    ["在瀑布前留影","Wish you were here","Jun Tanaka","Jun 18, 2008","farm3.static.flickr.com"],
    ["车窗外的雨","Rain on the windshield","roadkid","Mar 27, 2009","photo.163.com"],
    ["爸爸的摄像机","Dad and his camcorder","Mary S.","Sep 3, 2007","picasaweb.google.com"],
    ["投币望远镜","One quarter per view","toby99","May 13, 2009","farm4.static.flickr.com"],
    ["双重彩虹","Double rainbow","Cascade_K","Jul 15, 2009","www.panoramio.com"],
    ["蓝调慢门","Blue hour exposure","Cascade_K","Jul 16, 2009","img.photobucket.com"],
    ["从崖顶往下看","Looking straight down","David B.","Sep 6, 2008","farm3.static.flickr.com"],
    ["日落时的飞鸟","Swifts in the spray","Rob N.","Jun 2, 2009","photo.163.com"],
    ["水电站施工现场","Construction of the powerhouse","Basin Archive","1936","picasaweb.google.com"],
    ["引水管旁的工人","The penstock crew","Basin Archive","1938","farm4.static.flickr.com"],
    ["发电机大厅","The turbine hall","Basin Archive","1941","www.panoramio.com"],
    ["公路游览车","Tour bus at the overlook","Paul Larsen","1957","img.photobucket.com"],
    ["干瀑布明信片","Greetings from Dry Falls","easternwa","1948","farm3.static.flickr.com"],
    ["观景台的旅行车","The family station wagon","J. Haines","1963","photo.163.com"],
    ["大库利纪念章","Grand Coulee souvenir patch","D. Carl","Oct 9, 2009","picasaweb.google.com"],
    ["哥伦比亚旅行手册","Columbia travel brochure","Travel Collection","1976","farm4.static.flickr.com"],
    ["停运的缆车","The last tram","km042","Sep 20, 2009","www.panoramio.com"],
    ["索道售票亭","Tram tickets","km042","Sep 20, 2009","img.photobucket.com"],
    ["汽车旅馆的阳台","Room with a view","Rae L.","Aug 9, 2008","farm3.static.flickr.com"],
    ["游客中心的沙盘","Visitor center relief model","Rae L.","Jul 21, 2009","photo.163.com"],
    ["岩石上的土拨鼠","Marmot on lookout","Tim Murphy","May 12, 2008","picasaweb.google.com"],
    ["捕鱼的鹗","Osprey over the falls","Libby","Jun 11, 2009","farm4.static.flickr.com"],
    ["悬崖边的野花","Wildflowers on the rim","Sally H.","May 28, 2009","www.panoramio.com"],
    ["浅滩的野鸭","Mallards on the shore","Marvin Lee","Jun 27, 2008","img.photobucket.com"],
    ["飞越瀑布群","Over the cataracts","lewiston02","Jul 8, 2008","farm3.static.flickr.com"],
    ["电站夜灯","Powerhouse at dusk","M. Olsen","Oct 10, 2008","photo.163.com"],
    ["观景台监控画面","Rim webcam","RimCam","Jun 21, 2009","picasaweb.google.com"],
    ["从钓鱼船上看瀑布","From the fishing boat","Jonah","Jul 3, 2007","farm4.static.flickr.com"],
    ["铆接压力管道","Riveted penstocks","M. Olsen","Apr 6, 2008","www.panoramio.com"],
    ["老式控制盘","The switchboard","M. Olsen","Apr 6, 2008","img.photobucket.com"],
    ["隔着铁丝网的厂房","Through the fence","Kurt","Sep 11, 2009","farm3.static.flickr.com"],
    ["封锁的进厂路","Gate closed","Kurt","Sep 11, 2009","photo.163.com"],
    ["旅馆桌上的纪念品","Souvenirs on the motel desk","Rae L.","Aug 10, 2008","picasaweb.google.com"],
    ["索道塔下的日出","Dawn by the tram tower","km042","Sep 19, 2009","farm4.static.flickr.com"],
    ["湿滑的木栈道","The wet boardwalk","Trevor H.","May 16, 2009","www.panoramio.com"],
    ["倾倒的路牌","The old roadside sign","Ken L.","May 5, 2008","img.photobucket.com"]
  ];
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
      places.map((p,i)=>small&&i!==selected?'':'<button class="cf-loc" title="'+esc(p.en)+'" data-c="pick'+i+'" data-xy="'+p.xy+'">'+(small?'<i class="cf-drop"></i>':pin(i))+'</button>').join('');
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
  // Mixed aspect ratios, aligned along the bottom like the 2009 photo results.
  const featured = [
    [5,12,8,20,32,4,24,13,31,15],
    [1,11,10,21,7,9,27,8,19,41],
    [3,16,37,18,33,17,36,38,39,32],
    [2,13,14,42,12,15,30,29,7,35]
  ];
  const albums = [
    [0,1,2,3,6,7,9,10,11,14,16,17,18,19,21,22,23,25,26,27,28,29,30,33,34,35,36,37,38,39,40,41,42,43],
    [0,4,5,6,12,15,20,22,23,24,25,26,28,30,32,34,40,43],
    [5,19,23,24,25,27,35,41],
    [0,4,5,6,8,11,28,31,32,34,41]
  ].map((rest,i)=>featured[i].concat(rest));
  const titles=[
    [['几步就到峡谷边','A few steps to the rim'],['东边的水小了','Less water on the east side'],['全景得拼三张','Take a panorama'],['房车停车不方便','Limited RV parking'],['隔着车窗听瀑布','Louder than you think']],
    [['老铜牌','Look for the brass plaque'],['小心风向','Watch the wind']],
    [['暂停参观','Tours on hold'],['父亲的旧厂房','Dad worked here']],
    [['下午的彩虹','A rainbow at four'],['别忘擦镜布','Pack a lens cloth']]
  ];
  const detailNames=[['峡谷和水系','Geography'],['观景台','The overlook'],['电站沿革','Station history'],['步道','The trail']];
  function thumb(id){
    const [zh,en]=photos[id];
    return '<button data-c="photo'+id+'" title="'+esc(en)+'"><img alt="'+esc(LANG.t(zh,en))+'" src="'+pic(id)+'"></button>';
  }
  function hosted(d){return d.replace(/^(www\.|farm\d+\.static\.)/,'')}
  function detail(){
    const p=places[selected],r=p.reviews,ids=albums[selected];
    const sources=[...new Set(ids.slice(0,10).map(i=>hosted(photos[i][4])))].join(', ');
    const reviewText=r.map(([n,who,date,zh,en],j)=>'<div class="cf-review">'+
      link('review'+j,B(...titles[selected][j]))+'<div class="cf-by">'+stars(n)+' '+B('来自','By')+' '+who+' - <span class="cf-url">Google Maps</span> - '+date+'</div><p>'+B(zh,en,'<br>')+'</p></div>').join('');
    const facts=p.facts.map(([z,e,v])=>'<div><b>'+B(z,e)+'</b> &nbsp;'+(Array.isArray(v)?B(...v):v)+'</div>').join('');
    const hour=p.facts.find(f=>f[1]==='Hours'||f[1]==='Tours'||f[1]==='Season');
    const coverId=p.photo, cover=photos[coverId], panorama=[32,19,33,35][selected];
    const related=places.map((o,i)=>i===selected?'':'<div class="cf-other">'+pin(i)+'<div>'+link('page'+i,name(i))+'<br><small>'+B(...o.cat)+'</small><br>'+o.address+'</div></div>').join('');
    root.innerHTML='<div class="cf-page"><div class="cf-grid"><main>'+
      '<div class="cf-summary"><div class="cf-photo"><button data-c="photo'+coverId+'"><img src="'+pic(coverId)+'" alt="'+esc(cover[1])+'"></button><div class="cf-url">'+hosted(cover[4])+'</div></div>'+
      '<h1>'+name(selected)+'</h1><div>'+p.address+'</div><div class="cf-url">parks.wa.gov</div>'+
      '<div class="cf-rate">'+rating(p)+'</div><div class="cf-links">'+link('route',B('获取路线','Directions'))+' &nbsp; '+link('near',B('在附近搜索','Search nearby'))+' &nbsp; '+link('save','')+' &nbsp; '+link('menu',B('更多','more')+' ▾')+'</div>'+
      '<div class="cf-menu" hidden>'+link('atlas',B('返回大地图','Regional map'))+' · '+link('link',B('链接','Link'))+'</div>'+
      '<div class="cf-category"><b>'+B('类别','Category')+'</b> &nbsp;'+B(...p.cat)+'</div>'+
      '<div><b>'+B(hour[0],hour[1])+'</b> &nbsp;'+B(...hour[2])+'</div></div>'+
      '<p class="cf-excerpt">'+r.slice(0,2).map(o=>'“'+B(o[3],o[4])+'”').join(' ... ')+' <span class="cf-url">- '+B('来自 Google 地图','Provided by Google Maps')+'</span></p>'+
      '<h2>'+B('详细信息','Details')+'</h2><div class="cf-facts">'+facts+'</div>'+
      '<div class="cf-description" hidden><b>'+B(...detailNames[selected])+'</b> &nbsp;'+B(...p.about,'<br>')+
      (selected===0?'<div>'+link('wiki',B('维基百科上的“哥伦比亚大瀑布群”','Great Cataracts of Columbia - Wikipedia')+' »')+' <span class="cf-url">'+B('zh','en')+'.wikipedia.org</span></div>':'')+'</div>'+
      '<div class="cf-url">'+B('来源','Provided by')+' Sun Lakes</div>'+link('facts',B('更多详情','More details')+' »')+
      '<h2 id="cf-photos">'+B('照片','Photos')+'</h2><div class="cf-strip">'+ids.slice(0,10).map(thumb).join('')+'</div>'+
      '<div class="cf-url">'+B('图片来自','Provided by')+' '+sources+'</div>'+link('all',B('查看全部 '+ids.length+' 张照片','More photos ('+ids.length+')')+' »')+
      '<h2 id="cf-reviews">'+B('评论','Reviews')+'</h2>'+reviewText+
      '</main><aside><div class="cf-map"><div class="cf-view"></div><small class="cf-copy">©2009 Google &nbsp; Map data ©2009 Atlas</small></div>'+
      '<div class="cf-larger">'+link('list',B('查看大图','View larger map'))+'</div>'+
      '<button class="cf-pan" data-c="photo'+panorama+'"><img src="'+pic(panorama)+'" alt="'+esc(photos[panorama][1])+'"></button>'+
      '<div class="cf-ads"><div>'+B('赞助商链接','Sponsored Links')+'</div>'+
      link('photo26',B('库利城汽车旅馆','Coulee City Motels'))+'<br>'+B('峡谷景观客房，17 号公路旁','Rooms with a view just off Hwy 17')+'<div class="cf-url">www.rimview.example</div>'+
      link('photo19',B('乘车游览大库利','Grand Coulee Coach Tours'))+'<br>'+B('从斯波坎出发的周末观光巴士','Weekend trips from Spokane')+'<div class="cf-url">www.basincoaches.example</div></div>'+
      '<h2>'+B('相关地图','Related Maps')+'</h2>'+related+'</aside></div>'+
      '<div class="cf-foot">©2009 Google &nbsp; – &nbsp; '+B('地点信息可能不准确。','Place information may be inaccurate.')+'</div></div>';
    showSaved();mountMap(true);
  }
  function showSaved(){
    root.querySelector('[data-c="save"]').innerHTML=saved.has(selected)?B('✓ 已保存到我的地图','✓ Saved to My Maps'):B('保存到我的地图','Save to…');
  }
  function allPhotos(expand){
    const ids=albums[selected],strip=root.querySelector('.cf-strip');
    strip.classList.toggle('expanded',expand);
    strip.innerHTML=(expand?ids:ids.slice(0,10)).map(thumb).join('');
    root.querySelectorAll('[data-c="all"]').forEach(el=>{
      el.setAttribute('aria-expanded',String(expand));
      el.innerHTML=expand?B('« 收起照片','« Fewer photos'):B('查看全部 '+ids.length+' 张照片','More photos ('+ids.length+')')+' »';
    });
    $('cf-photos').scrollIntoView({block:'start'});
  }
  function viewPhoto(id){
    if(!Number.isInteger(id)||!photos[id])return;
    let box=root.querySelector('dialog');
    if(!box){
      box=document.createElement('dialog');
      box.className='cf-viewer';
      box.innerHTML='<div class="cf-head"><button data-c="dismiss" aria-label="Close">×</button><b></b></div>'+
        '<img data-c="next" alt=""><div class="cf-caption"></div><div class="cf-turn">'+link('prev',B('« 上一张','« Previous'))+' &nbsp; <span></span> &nbsp; '+link('next',B('下一张 »','Next »'))+'</div>';
      box.addEventListener('click',e=>{if(e.target===box)box.close()});
      root.appendChild(box);
    }
    photo=id;
    const [zh,en,who,date,source]=photos[id],index=albums[selected].indexOf(id);
    box.querySelector('b').innerHTML=B(zh,en);
    const image=box.querySelector('img');image.src=pic(id);image.alt=en;
    box.querySelector('.cf-caption').textContent=who+' - '+date+' - '+hosted(source);
    box.querySelector('.cf-turn>span').textContent=index<0?'':(index+1)+' / '+albums[selected].length;
    if(!box.open)box.showModal();
  }
  function advance(step){
    const ids=albums[selected],i=ids.indexOf(photo);
    viewPhoto(ids[(Math.max(0,i)+step+ids.length)%ids.length]);
  }

  function url(){
    return location.href.split(/[?#]/)[0]+'?place=dry-falls&poi='+selected+(mode==='page'?'&view=place':'')+
      (root.querySelector('.cf-strip.expanded')?'&photos=all':'');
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
    document.body.classList.toggle('cf-reading',page);
    if(page)detail();else searchResults();
  }
  function leave(){
    root.classList.remove('cf-near');
    if(!mode)return;
    if(observer)observer.disconnect();
    document.body.classList.remove('cf-reading');root.hidden=true;root.innerHTML='';mode='';camera=null;$('linkbox').hidden=true;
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
    else if(action==='wiki'){if(window.openWiki)openWiki('coulee')}
    else if(action==='hide')root.querySelector('.cf-iw').hidden=true;
    else if(action==='in'||action==='out'||action==='home')camera(action==='home'?0:action==='in'?1.5:1/1.5);
    else if(action.startsWith('photo'))viewPhoto(Number(action.slice(5)));
    else if(action==='prev'||action==='next')advance(action==='prev'?-1:1);
    else if(action==='dismiss')root.querySelector('dialog').close();
    else if(action==='all')allPhotos(el.getAttribute('aria-expanded')!=='true');
    else if(action==='menu'){
      const menu=root.querySelector('.cf-menu');menu.hidden=!menu.hidden;
    }else if(action==='link')$('linklink').click();
    else if(action==='facts'){
      const desc=root.querySelector('.cf-description');desc.hidden=!desc.hidden;
      el.innerHTML=desc.hidden?B('更多详情','More details')+' »':B('« 收起','« Less');
    }else if(/^review[0-9]+$/.test(action)){
      const block=el.closest('.cf-review');block.querySelector('p').hidden=!block.querySelector('p').hidden;
    }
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
    if(root.querySelector('dialog[open]')){
      if(e.key==='ArrowRight'||e.key==='ArrowLeft')advance(e.key==='ArrowRight'?1:-1);
      return;
    }
    if(mode&&e.key==='Escape'){if(mode==='page')open(selected);else regional()}
  });
  const back=document.createElement('a');
  back.id='cf-back';back.href='#';back.innerHTML=B('« 返回搜索结果','« Back to search results');
  back.onclick=e=>{e.preventDefault();open(selected)};
  $('barl').appendChild(back);
  $('hint').innerHTML=B('试试','Try')+' '+link('falls',B('哥伦比亚大瀑布群','Dry Falls'))+' &nbsp; '+B('或搜索势力与城市','or search for factions and cities');
  $('hint').querySelector('a').onclick=e=>{e.preventDefault();open(0)};
  window.addEventListener('load',()=>setTimeout(()=>{
    const q=new URLSearchParams(location.search);
    if(q.get('place')!=='dry-falls')return;
    document.querySelectorAll('.cwin').forEach(w=>{if(w._cwApi)w._cwApi.hide()});
    open(+q.get('poi'),q.get('view')==='place');
    if(mode==='page'&&q.get('photos')==='all')allPhotos(true);
  },10));
  return {open,leave,find,draw,hit,url,active:()=>!!mode};
})();
