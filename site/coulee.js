// 2009 Place Pages for the alternate Grand Coulee. Travel accounts are in-world fiction.
// Layout and map palette follow Bumper-Crop's venue127-maps and Level 11 gmaps-ui.
window.Coulee = (function () {
  'use strict';
  const $ = id => document.getElementById(id);
  // Review rows: [stars, author, source ('' = Google Maps user), date, title zh, title en, text zh, text en, quote?]
  // Web sources show the first lines only, as the 2009 pages did. Wording follows 2007–2010 TripAdvisor, Citysearch
  // and Yahoo! Local posts about the real Dry Falls (heat, wind, rattlesnake signs, RV space, gift-shop mammoths).
  const places=[
    {xy:[350,300],en:'Great Cataracts of Columbia',zh:'哥伦比亚大瀑布群',cat:['公园, 旅游景点, 观景点','Park, Tourist Attraction, Scenic Point'],address:'35661 Hwy 17 N, Coulee City, WA 99115',phone:'(509) 632-5214',site:'www.parks.wa.gov',localSite:'sunlakes',photo:0,count:31,
      names:'太阳湖州立公园|太阳湖|sun lakes state park|sun lakes-dry falls state park|干瀑布官网|dry falls|dryfalls|great cataracts|columbia falls|coulee city|sun lakes|grand coulee|waterfall|干瀑布|大瀑布|瀑布群|哥伦比亚瀑布|华盛顿州瀑布|瀑布|库利城',
      hours:[['观景台 每日 早 6:30 至日落；游客中心 仅周六、周日开放','Overlook daily 6:30 am – dusk; Interpretive Center Sat–Sun only']],
      about:['冰期洪水留下的玄武岩陡坎，长约 5.6 公里。哥伦比亚河的一条分汊在这里分成四股落下，汇入下面的深潭，再沿乌马蒂拉岩两侧向南流。游客中心（Dry Falls Interpretive Center）1965 年开放，有地质展览和一部讲冰期洪水的短片。','A basalt rim about 3.5 miles long, cut by the Ice Age floods. A branch of the Columbia goes over in four falls into the lake below and runs south on both sides of Umatilla Rock. The Dry Falls Interpretive Center opened in 1965 and has geology exhibits and a short film on the floods.'],
      facts:[['门票','Admission',['免费','Free']],['停车','Parking',['免费停车场，有大巴/房车车位','Free lot, bus/RV spaces']],['落差','Height','400 ft (122 m)'],['宠物','Pets',['须拴绳','On leash']],['洗手间','Restrooms',['有（游客中心楼下）','Yes (below visitor center)']],['别名','Also known as','Dry Falls']],
      detailSrc:'parks.wa.gov, tripadvisor.com',
      reviews:[
        [5,'jen_k','','Oct 12, 2009','','','从大古力坝回来顺路停的。照片根本拍不出那个感觉。孩子们最喜欢投币望远镜（记得带硬币！！）。周一游客中心不开，有点扫兴，不过观景台是开着的。','We stopped on the way back from Grand Coulee dam. Pictures dont do it justice. The kids loved the telescopes (bring quarters!!). Visitor center was closed on a monday which was a bummer but the overlook is open.','Pictures dont do it justice.'],
        [5,'PNWroadtripper','tripadvisor.com','Aug 24, 2008','从西雅图开过来值了','Worth the drive from Seattle','我们是三天环线里顺路来的（莱文沃斯－大古力－干瀑布－索普湖）。从西雅图走 2 号公路翻史蒂文斯山口，大概三个半小时。观景台就在 17 号公路边上，停好车走五十码就能看到全景。西瀑是最大的一道，声音很响，另外三道八月份水挺小，但还是好看。游客中心放一部讲冰期洪水的短片（13 分钟左右），还有个小礼品店，我儿子缠着我们买了只毛绒猛犸象。洗手间在楼下。观景台这边除了礼品店的糖果和瓶装水没有吃的。东台地路下面有家 Spillway 餐厅，看着挺贵，我们就回库利城吃了。库利城的油价 4 块 39 一加仑，最好在韦纳奇加满……','We did this as part of a 3 day loop (Leavenworth - Grand Coulee - Dry Falls - Soap Lake). Its about 3 1/2 hrs from Seattle if you take 2 over Stevens Pass. The overlook is right off highway 17, park and walk maybe 50 yards and you are looking at the whole thing. West Falls is the big one and it is LOUD, the other three were pretty thin in August but still nice. The interpretive center has a short movie about the ice age floods (about 13 min) and a little gift shop, my son talked us into a stuffed mammoth. Restrooms are downstairs. No food at the overlook except candy and water in the gift shop. There is a restaurant down on East Bench rd (Spillway) but it looked $$$ so we ate in Coulee City. Gas was $4.39 in Coulee City so fill up in Wenatchee','West Falls is the big one and it is LOUD'],
        [3,'Rick','','Sep 7, 2009','风大','wind','景色不错，就是上面风太大了，帽子差点从栏杆上吹下去。停二十分钟顶多了。','nice view but the wind up there was crazy, almost lost my hat over the rail. 20 min stop tops.','the wind up there was crazy'],
        [4,'kris_wenatchee','citysearch.com','Jul 19, 2009','适合带孩子','Great place to take the kids','带孙子孙女来的，那天 98 华氏度，他们照样玩得很开心。沿着崖边的步道走，别乱跑，牌子上写有响尾蛇不是吓唬人的，我们在台阶旁边就看到一条。CCC 修的老石墙挺有意思。一定要带水，饮水机那天是坏的……','Took the grandkids here on a hot day (it was 98!) and they still had fun. Stay on the trail along the rim, the signs say rattlesnakes and they mean it, we saw one by the stairs. The CCC stone wall is neat. Bring water, there is a drinking fountain but it was not working','Great place to take the kids'],
        [3,'D. Harmon','','Oct 29, 2009','','','周四去的，门上贴着现在只有周末开，上午 10 点到下午 4 点。早知道就好了，网站上什么都没写。瀑布还是值得一看。','came on a thursday, sign on the door says weekends only now 10 to 4. Would of been nice to know, website didnt say anything. Falls are still worth seeing tho.',''],
        [5,'gary w','local.yahoo.com','Jun 2, 2008','干瀑布一点也不干','Dry Falls is NOT dry','在埃弗拉塔长大，从小来到大。最好五月底六月初来，那时候雪水下来，四道瀑布都有水，站在北缘都能感觉到水雾。到八月东边两道就剩一点点了。我家亲戚来都会带他们……','Grew up in Ephrata and been coming here my whole life. Go late May or early June when the runoff is up, all four falls are going and you can feel the spray at the north rim. By August the east ones are just a trickle. We bring everybody who visits','Go late May or early June'],
        [5,'A Google User','','May 30, 2009','','','太美了。去斯波坎路上停的，史上最好的休息站','BEAUTIFUL. we stopped on our way to spokane, best rest stop ever',''],
        [1,'rv1982','','Sep 2, 2008','房车停车太差','RV parking is a joke','开 34 尺房车还拖着一辆小车，两辆旅游大巴把长车位全占了。只能在路上解挂。园区一个工作人员都没有。以后开房车不会再停了。','Pulled in with a 34ft motorhome and a toad, two tour buses took up the whole long vehicle area. Had to unhook in the road. Nobody from the park around. Will not stop again with the rig.',''],
        [4,'Linda F.','insiderpages.com','Apr 14, 2008','很壮观，不过……','Spectacular, but...','瀑布本身没得说。缆车早就停了（好像是 2001 年），剩下一个旧车厢放在上面生锈，挺难看的，要么修要么拆掉吧。礼品店的东西也贵，一瓶水两块五……','The falls themselves are amazing, no complaints there. The tram is long gone (closed in 2001 I think) and the old car is just sitting up there rusting, kind of an eyesore, either fix it or take it down. Gift shop is overpriced too, $2.50 for a bottle of water','']
      ],
      web:[
        ['华盛顿州立公园：太阳湖州立公园','Sun Lakes State Park - Washington State Parks and Recreation Commission','www.parks.wa.gov/parks/?selectedpark=Sun Lakes','太阳湖州立公园占地 4,027 英亩，有 73,640 英尺淡水湖岸。公园内有干瀑布游客中心……','Sun Lakes State Park is a 4,027-acre camping park with 73,640 feet of freshwater shoreline... home of the Dry Falls Interpretive Center ...','sunlakes'],
        ['哥伦比亚大瀑布群 - 维基百科，自由的百科全书','Great Cataracts of Columbia - Wikipedia, the free encyclopedia','en.wikipedia.org/wiki/Great_Cataracts_of_Columbia','哥伦比亚大瀑布群，又称干瀑布，是哥伦比亚河分汊上的四道瀑布……','The Great Cataracts of Columbia, also known as Dry Falls, are a group of four waterfalls on the Coulee Branch ...','wiki'],
        ['大古力坝地区商会 - 干瀑布','Dry Falls - Grand Coulee Dam Area Chamber of Commerce','www.grandcouleedam.org/attractions.html','干瀑布游客中心位于 17 号公路，距库利城约 3 英里……','Dry Falls Interpretive Center is on Hwy 17 about 3 miles from Coulee City ...',''],
        ['冰期洪水研究会','Ice Age Floods Institute','www.iafi.org','……冰期洪水地质步道……大库利……干瀑布……','... Ice Age Floods geologic trail ... Grand Coulee ... Dry Falls ...','']
      ],
      maps:[['冰期洪水自驾路线','Ice Age Floods road trip','scablandsjim','停靠点：干瀑布、勒诺湖洞穴、索普湖、波特霍尔斯…… 17 号公路边的<b>干瀑布</b>观景台……','Stops: <b>Dry Falls</b>, Lake Lenore Caves, Soap Lake, Potholes ... overlook is right off Hwy 17 ...'],['华盛顿州的瀑布','Waterfalls of Washington State','Dan G.','哥伦比亚大瀑布群 / <b>干瀑布</b> - 格兰特县。五六月水最大……','Great Cataracts / <b>Dry Falls</b> - Grant County. Best in May-June ...'],['太阳湖露营和钓鱼','Sun Lakes camping & fishing','troutbum509','帕克湖营地 A 区靠水……<b>干瀑布</b>湖禁止下水……','Park Lake campground loop A is closest to the water ... no boats on <b>Dry Falls</b> Lake ...']]},
    {xy:[372,225],en:'North Rim Overlook',zh:'北缘观景台',cat:['观景点','Scenic Point'],address:'North Rim Trail, Coulee City, WA 99115',phone:'(509) 632-5583',site:'www.parks.wa.gov',localSite:'sunlakes',photo:1,count:6,
      names:'north rim|overlook|北缘|观景台',hours:[['每日 早 6:30 至日落','Daily 6:30 am – dusk']],
      about:['从游客中心沿 1938 年民间资源保护队（CCC）修的石墙走到岬角，四道瀑布都能看到。','Follow the 1938 CCC stone wall from the visitor center to the point for a view of all four falls.'],
      facts:[['步道','Trail','North Rim Trail'],['距离','Distance',['距停车场约 0.2 英里','About 0.2 mi from parking']],['无障碍','Wheelchair access',['仅上层平台','Upper terrace only']]],
      detailSrc:'parks.wa.gov',
      reviews:[
        [5,'M. Pearson','','Jul 7, 2009','','','从停车场走过去五分钟。找找石墙上那块铜牌，上面还写着 DRY FALLS，老早的东西了。','Short walk from the parking lot, maybe 5 min. Look for the brass plaque on the stone wall, still says DRY FALLS on it from back in the day.','Short walk from the parking lot'],
        [4,'arden_b','tripadvisor.com','Jul 26, 2009','带件外套','Bring a jacket','七月份下午峡谷里照样往上刮风，水雾一直吹到野餐桌那边。孩子们觉得好玩得不得了，我的相机可不这么想。有两台投币望远镜，其中一台是坏的……','Even in July the wind comes up out of the canyon in the afternoon and the spray blew all the way to the picnic tables. Kids thought it was hilarious, my camera did not. There are 2 coin telescopes, one was broken','the spray blew all the way to the picnic tables'],
        [3,'toby99','','May 13, 2009','','','景色还行，就是从上面停车场下来的台阶很陡，膝盖不好的话够呛。下层石墙那边轮椅过不去。','ok view but the stairs down from the upper lot are steep, not great if you have bad knees. no wheelchair access to the lower wall','']
      ],
      web:[['华盛顿州立公园：太阳湖州立公园','Sun Lakes State Park - Washington State Parks','www.parks.wa.gov/parks/?selectedpark=Sun Lakes','……北缘步道……1938 年……','... North Rim Trail ... built 1938 ...','sunlakes']],
      maps:[['冰期洪水自驾路线','Ice Age Floods road trip','scablandsjim','……<b>北缘</b>观景台……','... <b>North Rim</b> overlook ...']]},
    {xy:[299,425],en:'Lower Coulee Powerhouse',zh:'下库利水电站',cat:['历史建筑, 水电站','Historic Site, Power Plant'],address:'Powerhouse Rd, Coulee City, WA 99115',phone:'',site:'www.usbr.gov',photo:3,count:4,
      names:'powerhouse|power station|水电站|发电站',hours:[['暂停参观','Tours suspended']],
      about:['1938 年启用的引水电站，当年给南边的灌溉泵站供电，1988 年列入国家史迹名录。夏季的厂房参观从 2009 年 8 月起暂停。','Built in 1938 to power the irrigation pumps to the south; listed on the National Register in 1988. Summer tours of the turbine hall have been suspended since August 2009.'],
      facts:[['建成','Built','1938'],['参观','Tours',['暂停','Suspended']],['观看位置','View from','Powerhouse Rd']],
      detailSrc:'usbr.gov',
      reviews:[
        [3,'rv1982','','Aug 19, 2009','','','大门上贴了张纸，说暂停参观，另行通知。门口皮卡里坐着个穿制服的人，叫我们掉头。从步道上隔着水还能看到厂房。','Paper sign on the gate says no tours until further notice. Theres a guy in a uniform sitting in a pickup by the gate who told us to turn around. You can still see the building from across the water on the trail.','no tours until further notice'],
        [5,'M. Olsen','','Apr 6, 2008','','','我爸 70 年代在这儿上夜班。夏天有免费参观，可以直接走到发电机上面，有机会一定去。四月份还没开始。','My dad worked nights here in the 70s. They do free tours in the summer and you walk right out over the turbines, go if you get the chance. Not running yet in April.',''],
        [4,'ktk','citysearch.com','Jul 21, 2007','老建筑挺有意思','Neat old building','参观大概 45 分钟，免费。讲解员对这地方什么都知道。发电机大厅里面不让拍照……','Tour was about 45 min, free. Guide knew everything about the place. No cameras inside the turbine hall','Tour was about 45 min, free.']
      ],
      web:[['美国垦务局 - 哥伦比亚盆地项目','Columbia Basin Project - Bureau of Reclamation','www.usbr.gov/projects/Project.jsp?proj_Name=Columbia Basin Project','……下库利水电站……1938……','... Lower Coulee Powerhouse ... 1938 ...','']],
      maps:[['格兰特县老建筑','Old buildings of Grant County','ephratahistory','……<b>水电站</b>，1936–38 年建……','... <b>powerhouse</b>, built 1936-38 ...']]},
    {xy:[528,380],en:'Rainbow Point',zh:'虹雾岬',cat:['步道','Hiking Trail'],address:'East Bench Trail, Sun Lakes, WA',phone:'',site:'www.wta.org',photo:2,count:5,
      names:'rainbow point|虹雾|彩虹|east bench',hours:[['五月至十月','May to October']],
      about:['从下层停车场沿东台地步道走约一英里。下午阳光好的时候，峡谷水雾里常能看到彩虹。','About a mile from the lower lot on the East Bench Trail. On sunny afternoons there is often a rainbow in the spray.'],
      facts:[['步道','Trail','East Bench Trail'],['单程','One way','1 mi'],['遮阴','Shade',['几乎没有','Almost none']]],
      detailSrc:'wta.org',
      reviews:[
        [5,'Cascade_K','','Jun 25, 2009','','','下午四点左右到的，彩虹也就出了两分钟。走这一趟值了！','Got there around 4pm, rainbow lasted maybe 2 minutes. worth the hike!','worth the hike!'],
        [4,'leah88','','Jul 6, 2008','','','带块擦镜头的布。离下面停车场大概一英里，基本是平路，但一点遮阴都没有','bring something to wipe your lens. Trail is about a mile from the lower lot, mostly flat but no shade at all',''],
        [3,'dbrooks71','tripadvisor.com','Aug 16, 2009','热热热','Hot hot hot','八月中午一点走东台地步道，大错特错。100 华氏度，没有一点阴凉，水也喝光了。等我们往回走了彩虹才出来……','Did the East Bench trail at 1pm in August, big mistake. 100 degrees, zero shade, and we ran out of water. The rainbow didnt show up until we were already heading back','zero shade']
      ],
      web:[['华盛顿步道协会 - 东台地步道','East Bench Trail - Washington Trails Association','www.wta.org/go-hiking/hikes/east-bench','……太阳湖……虹雾岬……带足水……','... Sun Lakes ... Rainbow Point ... carry plenty of water ...','']],
      maps:[['太阳湖露营和钓鱼','Sun Lakes camping & fishing','troutbum509','……东台地步道去<b>虹雾岬</b>……','... East Bench trail to <b>Rainbow Point</b> ...']]},
    {xy:[760,294],en:'Spillway Restaurant & Lounge',zh:'东瀑餐厅',cat:['美式餐厅, 海鲜, 酒廊','American Restaurant, Seafood, Lounge'],
      address:'14 East Bench Rd, Coulee City, WA 99115',phone:'(509) 555-0167',site:'www.spillway.example',localSite:'spillway',photo:52,count:14,
      names:'spillway|spillway restaurant|spillway restaurant & lounge|east falls restaurant|dry falls restaurant|餐厅|东瀑餐厅|瀑布餐厅|干瀑布餐厅|溢洪道餐厅|瀑布附近的餐厅',
      hours:[['每天 11:00 至 21:00','Daily 11 am – 9 pm']],
      about:['一排弧形玻璃窗隔着峡谷正对东瀑。靠窗的卡座请电话预订。','Curved windows look across the canyon at East Falls. Ask for a window booth when reserving by phone.'],
      facts:[['菜系','Cuisine','Northwest American'],['晚餐','Dinner','4 – 9 pm'],['停车','Parking',['免费','Free']],['包间','Private dining','12 – 32']],
      detailSrc:'www.spillway.example',
      reviews:[
        [2,'Kathy M.','','Nov 1, 2009','','','周六晚上去的，店里顶多坐了三分之一。服务员说斯波坎的旅游大巴不来以后一直这么冷清。你会以为人少上菜快，并没有，光饮料就等了快 25 分钟。牛排点的三分熟，端上来差不多全熟了。面包卷还行。等菜上来外面天都黑了，所谓的景观也就看了个寂寞。','Went saturday night and the place was maybe a third full, waitress said its been dead like that since the tour buses from Spokane stopped. You would think that means fast service, nope. Almost 25 min just for drinks. Ordered the sirloin medium rare and it came out closer to well. Rolls were good. By the time the food came it was dark out so so much for the view.',''],
        [5,'Ruth K.','','Sep 12, 2009','','','我们结婚纪念日来这里吃了 11 年了。五点半靠窗的位置就没了，一定要先打电话订！！这次东瀑几乎没什么水，服务员 Deb 说六月份再来，那时候水大得很。苹果酥还是全菜单最好吃的。','We have come here for our anniversary 11 years now. Window tables were gone by 5:30 so CALL AHEAD!! East Falls was barely running this time, our waitress Deb said come back in June when its really going. Apple crisp is still the best thing on the menu.',''],
        [3,'drivinwheels','tripadvisor.com','Aug 9, 2008','景色一流，菜一般','Great view, food is just ok','冲着景色去绝对没错。我们坐窗边，一顿饭全程看着瀑布。菜就一般了，我老公点的鳟鱼，说有点柴；我的马沙拉鸡还行，但没什么特别。两个人各一杯酒，加上小费快 60 块，这个价我期望高一点。服务生是个高中小孩，很努力，不过把我们的沙拉给忘了……','The view is the reason to go, no question. We sat by the window and watched the falls the whole meal. Food was ok. My husband had the trout and said it was dry, my chicken marsala was fine but nothing special. Almost $60 with tip for two people and a glass of wine each, for that I expected a little more. Our server was a high school kid who was trying hard but forgot our salads','The view is the reason to go, no question.'],
        [4,'roadtrip509','','Jul 28, 2009','','','看完观景台过来吃午饭。三文鱼三明治不错，薯条是冷冻的那种。冰茶没等我开口就给续了，这点好评。下午三点以后别坐右边那排，太阳直接晒脸。','Stopped for lunch after the overlook. Salmon sandwich was good, fries are the frozen kind. They refilled my iced tea without me asking which I appreciate. After 3pm dont sit on the right side by the windows, the sun is right in your eyes.','Salmon sandwich was good'],
        [1,'mgreene','citysearch.com','Oct 17, 2009','等了一个多小时','Waited over an hour','我们 6 个人，提前打过电话。整个餐厅加酒廊就一个厨师一个服务员。上菜等了一个多小时，有两份主菜端上来是凉的。找经理，他说秋天开始减人了，他也没办法。三文鱼也卖完了。不会再来……','Party of 6 and we called ahead. One cook and one waitress for the whole dining room AND the lounge. Over an hour for our food and two of the entrees were cold. Asked for the manager and he said they cut staff this fall and there was nothing he could do. Out of salmon too. Will not be back',''],
        [4,'Terry B.','','Jun 21, 2009','','','火鸡三明治配薯条 8 块 5，说实话两个人分着吃都够。洗手间挺干净。从索普湖去大古力路上能吃饭的地方不多，这家可以。','turkey club w/ fries $8.50 and honestly big enough for two. Restrooms were clean. Not a lot of places to eat between Soap Lake and Grand Coulee so this is a good stop.',''],
        [4,'BasinBoater','yelp.com','Jun 30, 2008','格兰特县景色最好的饭馆','Best view in Grant County','好吧，这里不高级。就是一家牛排海鲜馆，地毯估计从 1985 年就没换过。可你上哪儿能一边吃 20 块的牛排一边看瀑布？牛排火候对，烤土豆配料都给齐了。酒廊的 happy hour 很划算，扎啤 2 块 5，洋葱圈一大盘。电视上放着水手队的比赛……','OK its not fancy. Its a steak and seafood place that probably hasnt changed the carpet since 1985. But where else are you going to eat a $20 steak and look at a waterfall? Sirloin was cooked right, baked potato with all the fixings. Happy hour in the lounge is a deal, $2.50 drafts and the onion rings are huge. Mariners game on the TV','where else are you going to eat a $20 steak and look at a waterfall?'],
        [5,'Jim L.','','May 24, 2009','','','五月底来！！四道瀑布全在流，站在露台上能感觉到水雾。点了一碗蛤蜊浓汤和一个汉堡，都不错。','Go in late May!! All the falls are going and you can feel the mist out on the deck. Had a bowl of the clam chowder and a burger. Good stuff.',''],
        [3,'Mike R.','','Jul 11, 2009','','','浓汤好喝，汉堡一般。两份午餐两杯可乐三十块，在这种地方算贵的。不过景色是真没话说。','Chowder was good, burger was just ok. $30 for 2 lunches and 2 cokes is pricey for out here. But the view.',''],
        [5,'A Google User','','Aug 30, 2009','','','东西好吃服务也好。越橘芝士蛋糕！！！','great food friendly staff. the huckleberry cheesecake!!!','']
      ],
      web:[['东瀑餐厅','Spillway Restaurant &amp; Lounge','www.spillway.example','午餐及晚餐菜单，宴会厅及行车路线。','Lunch and dinner menus, private dining and directions.','spillway']],
      maps:[['库利城午餐','Lunch near Coulee City','roadtrip509','……<b>Spillway</b> 三文鱼三明治不错……东台地路……','... <b>Spillway</b> salmon sandwich was good ... East Bench Rd ...']]}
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
  // Keep legacy photo IDs 0–43 stable for the existing map albums.
  const localPhotos = [
    ['四道瀑布','The four cataracts'],['北缘观景台','North Rim Overlook'],['乌马蒂拉岩','Umatilla Rock'],
    ['东瀑彩虹','Rainbow at East Falls'],['游客中心','Dry Falls Visitor Center'],['地质展览','Inside the visitor center'],
    ['湖畔营地','Camping at Park Lake'],['冬季冰瀑','Ice below the rim']
  ];
  localPhotos.forEach(([zh,en],i)=>photos.push([zh,en,'Washington State Parks',
    'Jul 2009','www.parks.wa.gov','sites/sunlakes/parks/images/665002'+(i+1)+'.jpg']));
  // IDs 52–56 are visitors' own snapshots, separate from the restaurant website.
  const visitors=[
    ['停车场','Lunch stop','parking','Mike R.','Jul 2009'],
    ['靠窗喝冰茶','Iced tea by the window','tea','Ruth K.','Sep 2009'],
    ['火鸡三明治','Turkey club and fries','lunch','Terry B.','Jun 2009'],
    ['从栏杆往下看','Looking down from the deck','pool','Jim L.','May 2009'],
    ['打烊后','After closing','neon','Ruth K.','Sep 2009']
  ];
  visitors.forEach(([zh,en,file,who,date])=>photos.push([zh,en,who,date,'maps.google.com',
    'sites/spillway/guest-'+file+'.jpg']));
  const addr=[-119.364385,47.606672];
  const root=document.createElement('section');root.id='coulee';root.hidden=true;root.setAttribute('data-nolang','');
  $('body').appendChild(root);
  const pic=i=>photos[i][5]||'sites/gsearch/web09/web09_coulee_'+i+'.svg';
  const name=i=>B(places[i].zh,places[i].en);
  const link=(a,v)=>'<a href="#" data-c="'+a+'">'+v+'</a>';
  const noop=v=>'<a href="#" data-c="x">'+v+'</a>';
  // US map data has been Google's own since 7 Oct 2009 (Tele Atlas dropped); Report a problem arrived the same day.
  const copyright='©2009 Google - '+B('地图数据','Map data','')+' ©2009 Google - '+noop(B('使用条款','Terms of Use'));
  const pin=i=>'<span class="cf-pin">'+marker('ABCDE'[i])+'</span>';
  const mean=p=>p.reviews.reduce((s,r)=>s+r[0],0)/p.reviews.length;
  function stars(n){
    return '<span class="cf-stars" aria-label="'+n.toFixed(1)+' / 5"><i style="width:'+n*20+'%">★★★★★</i>★★★★★</span>';
  }
  function rating(p){return stars(mean(p))+' '+link('reviews',B(p.count+' 条评论',p.count+' reviews'))}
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
    [232,484,'Powerhouse Rd','road'],[351,460,'Umatilla Rock','land'],[530,309,'Dry Falls Lake','water'],
    [540,-84,'Banks Lake','water'],[535,22,'Dry Falls Dam','land'],[605,67,'Upper Grand Coulee','water'],[601,148,'North Fork','water'],[695,269,'East Falls','water'],
    [419,288,'West Falls','water'],[236,618,'Park Lake','water'],[701,395,'Sun Lakes','park'],
    [701,412,'State Park','park'],[820,453,'County Rd 31 NE','road'],[847,267,'East Bench','land'],
    [199,292,'Grant County','land'],[692,517,'East Bench Trail','road'],[839,319,'East Bench Rd','road']
  ];
  // A local view has its own zoom bounds. Never raise the maximum scale of the continental map.
  function mountMap(small){
    let box=root.querySelector('.cf-map'),view=box.querySelector('.cf-view');
    view.innerHTML='<div class="cf-sheet">'+CouleeMap.sheet()+'</div>'+
      labels.map(([x,y,t,c])=>'<span class="cf-label '+c+'" data-xy="'+x+','+y+'">'+t+'</span>').join('')+
      places.map((p,i)=>small&&i!==selected?'':'<button class="cf-loc" title="'+esc(p.en)+'" data-c="pick'+i+'" data-xy="'+p.xy+'">'+(small?'<i class="cf-drop"></i>':pin(i))+'</button>').join('');
    const bubble=box.querySelector('.cf-iw'),sheet=view.firstChild,caption=box.querySelector('.cf-scale'),knob=box.querySelector('.cf-knob');
    let elems=Array.from(view.querySelectorAll('[data-xy]')).map(el=>[el,...el.dataset.xy.split(',').map(Number)]);
    const zoomLocal=d3.zoom().filter(e=>!e.button&&!e.target.closest('button,a')).on('zoom',e=>{
      let t=e.transform,k=t.k;
      sheet.style.transform='translate('+t.applyX(-180)+'px,'+t.applyY(-160)+'px) scale('+k+')';
      for(let [el,x,y] of elems){
        el.style.left=t.applyX(x)+'px';el.style.top=t.applyY(y)+'px';
        el.hidden=el.classList.contains('cf-label')&&(small?k<.38&&!el.matches('.water,.shield,.park'):k<.8&&el.matches('.road,.land'));
      }
      if(small)return;
      // Two-bar 2009 scale: metres above, feet/miles below, each a round number.
      const m=[100,200,500,1000,2000].find(d=>d*k/10>=48)||2000;
      const ft=[[500,'500 ft'],[1000,'1000 ft'],[2000,'2000 ft'],[2640,'0.5 mi'],[5280,'1 mi'],[10560,'2 mi']].find(d=>d[0]*.03048*k>=48)||[10560,'2 mi'];
      caption.children[0].style.width=(m*k/10)+'px';caption.children[0].textContent=m>=1000?m/1000+' km':m+' m';
      caption.children[1].style.width=(ft[0]*.03048*k)+'px';caption.children[1].textContent=ft[1];
      const [lo,hi]=zoomLocal.scaleExtent(),f=Math.log(k/lo)/Math.log(hi/lo);
      knob.style.top=Math.round((1-f)*(knob.parentNode.clientHeight-13))+'px';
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
      const overview=!small&&layer==='sat'&&selected===0&&bubble.hidden;
      const k=overview?Math.max(min,Math.min(w/575,h/420,1.75)):Math.max(min,small?Math.min(w/650,h/465):Math.min(1.75,Math.max(.74,w/760,h/590)));
      zoomLocal.extent([[0,0],[w,h]]).scaleExtent([min,4]).translateExtent([[-180,-160],[1140,760]]);
      const [x,y]=places[selected].xy;
      let t=d3.zoomIdentity.translate(small?w*.5:w*.36,small?h*.5:Math.min(h-18,Math.max(h*.52,bubble.offsetHeight+90))).scale(k).translate(-x,-y);
      if(overview)t=d3.zoomIdentity.translate(w*.5,h*.5).scale(k).translate(-536,-300);
      target.call(zoomLocal.transform,zoomLocal.constrain()(t,[[0,0],[w,h]],zoomLocal.translateExtent()));
    }
    camera=mult=>mult?target.call(zoomLocal.scaleBy,mult):focus();
    camera.pan=(dx,dy)=>target.call(zoomLocal.translateBy,dx/d3.zoomTransform(view).k,dy/d3.zoomTransform(view).k);
    camera.level=f=>{const [lo,hi]=zoomLocal.scaleExtent();target.call(zoomLocal.scaleTo,lo*Math.pow(hi/lo,f))};
    observer=new ResizeObserver(focus);observer.observe(box);focus();
  }
  // Both layers share the same 13.2 × 9.2 km extent and one D3 transform.
  let layer='map', showLabels=false;
  function setLayer(next){
    layer=next;
    const box=root.querySelector('.cf-map');
    box.classList.toggle('sat',layer==='sat');
    box.classList.toggle('ter',layer==='ter');
    box.querySelectorAll('.cf-mt').forEach(b=>{
      const on=b.dataset.c==='mt'+layer;
      b.classList.toggle('sel',on);
      b.setAttribute('aria-pressed',on);
    });
    const toggle=box.querySelector('.cf-hybrid input');
    toggle.checked=showLabels;
    toggle.onchange=()=>{
      showLabels=toggle.checked;
      box.classList.toggle('hybrid',showLabels);
    };
    box.classList.toggle('hybrid',showLabels);
    // Only request imagery on first use. Keep the vector map while loading.
    if(layer==='sat'&&!box.querySelector('.cf-aerial')){
      const img=new Image();
      img.className='cf-aerial';
      img.alt='';
      img.onerror=()=>{img.remove();if(box.isConnected&&layer==='sat')setLayer('map')};
      img.src='maps2009_assets/coulee-2009.jpg?v=jun08';
      box.querySelector('.cf-sheet').appendChild(img);
    }
  }
  function searchResults(){
    const p=places[selected];
    const rows=places.map((o,i)=>'<div class="cf-row '+(i===selected?'active':'')+'">'+pin(i)+'<div><b>'+link('pick'+i,name(i))+'</b><br>'+stars(mean(o))+' '+link('rev'+i,B(o.count+' 条评论',o.count+' reviews'))+'<br>'+o.address+'<br><small>'+B(...o.cat)+'</small><br>'+link('page'+i,B('更多信息','more info')+' »')+'</div><img alt="" data-c="page'+i+'" src="'+pic(o.photo)+'"></div>').join('');
    const hit=(c,l,t,z,e)=>'<button class="cf-hit" data-c="'+c+'" style="left:'+l+'px;top:'+t+'px" title="'+z+' '+e+'"></button>';
    root.innerHTML='<div class="cf-list"><div class="cf-head">'+B('搜索结果','Search results')+' <small>1 – '+places.length+'</small></div>'+rows+
      '<div class="cf-foot">'+link('atlas',B('« 返回大地图','« Regional map'))+' &nbsp; '+link('page',B('景点详情','Place Page')+' »')+'</div></div>'+
      '<div class="cf-map"><div class="cf-view"></div>'+
      '<div class="cf-ctl"><div class="cf-panc cf-mc">'+hit('panN',20,2,'向北平移','Pan up')+hit('panS',20,39,'向南平移','Pan down')+hit('panW',2,20,'向西平移','Pan left')+hit('panE',39,20,'向东平移','Pan right')+
      '<button class="cf-hitc" data-c="home" title="返回上一结果 Return to the last result"></button></div><div class="cf-peg cf-mc" title="街景 Street View"></div>'+
      '<button class="cf-zb cf-zin cf-mc" data-c="in" title="放大 Zoom In"></button><div class="cf-slider" data-c="slide"><div class="cf-track cf-mc"></div><div class="cf-knob cf-mc"></div></div><button class="cf-zb cf-zout cf-mc" data-c="out" title="缩小 Zoom Out"></button></div>'+
      '<div class="cf-mtg"><button class="cf-mt sel" data-c="mtmap">'+B('地图','Map')+'</button><button class="cf-mt" data-c="mtsat">'+B('卫星','Satellite')+'</button><button class="cf-mt" data-c="mtter">'+B('地形','Terrain')+'</button>'+
      '<label class="cf-hybrid"><input type="checkbox">'+B('显示地名','Show labels')+'</label></div>'+
      '<div class="cf-iw"><button data-c="hide" aria-label="Close">×</button><b>'+link('page',name(selected))+'</b><div>'+rating(p)+'</div><img data-c="page" src="'+pic(selected===4?56:p.photo)+'" alt="">'+p.address+'<br>'+B(...p.cat)+'<div class="cf-links">'+link('route',B('获取路线','Directions'))+' - '+link('near',B('在附近搜索','Search nearby'))+' - '+link('page',B('更多信息','more info')+' »')+'</div></div>'+
      '<div class="cf-scale"><div></div><div></div></div><small class="cf-copy">'+copyright+' - '+noop(B('报告问题','Report a problem'))+'</small></div>';
    mountMap(false);
    setLayer(layer);
  }
  // Mixed aspect ratios, aligned along the bottom like the 2009 photo results.
  const panoramas=[32,19,33,35,55];
  const featured = [
    [5,12,8,20,32,4,24,13,31,15],
    [1,11,10,21,7,9,27,8,19,41],
    [3,16,37,18,33,17,36,38,39,32],
    [2,13,14,42,12,15,30,29,7,35],
    [53,54,56,52,55]
  ];
  const albums = [
    [44,45,46,47,48,49,50,51,0,1,2,3,6,7,9,10,11,14,16,17,18,19,21,22,23,25,26,27,28,29,30,33,34,35,36,37,38,39,40,41,42,43],
    [0,4,5,6,12,15,20,22,23,24,25,26,28,30,32,34,40,43],
    [5,19,23,24,25,27,35,41],
    [0,4,5,6,8,11,28,31,32,34,41,47],
    []
  ].map((rest,i)=>featured[i].concat(rest));
  const detailNames=[['峡谷和水系','Geography'],['观景台','The overlook'],['电站沿革','Station history'],['步道','The trail'],['餐厅','Dining']];
  function stripPhotos(ids){
    return ids.filter(id=>id!==places[selected].photo&&id!==panoramas[selected]);
  }
  function thumb(id){
    const [zh,en]=photos[id];
    return '<button data-c="photo'+id+'" title="'+esc(en)+'"><img alt="'+esc(LANG.t(zh,en))+'" src="'+pic(id)+'"></button>';
  }
  function hosted(d){return d.replace(/^(www\.|farm\d+\.static\.)/,'')}
  // One review as laid out on the September 2009 Place Pages: a web review links its title and names its site in
  // green; a Google Maps user is linked by name and gets the "Was this review helpful?" line.
  const cut=t=>t.replace(/\s*(\.\.\.|……)$/,'');
  function review([n,who,src,date,tz,te,zh,en]){
    const web=!!src,title=tz||te?(web?noop(B(tz,te)):'<div class="cf-rt">'+B(tz,te)+'</div>'):'';
    return '<div class="cf-review">'+title+'<div class="cf-by">'+stars(n)+' '+B('作者：','By')+' '+(web?esc(who)+' - <span class="cf-url">'+src+'</span>':noop(esc(who)))+' - '+date+'</div>'+
      '<p>'+B(cut(zh),cut(en),'<br>')+(web?' <b>...</b>':'')+'</p>'+
      (web?'':'<div class="cf-help">'+B('此评论是否有用？','Was this review helpful?')+' <a href="#" data-c="helpful">'+B('是','Yes')+'</a> - <a href="#" data-c="helpful">'+B('否','No')+'</a></div>')+'</div>';
  }
  function detail(){
    const p=places[selected],r=p.reviews,ids=albums[selected];
    const coverId=p.photo, cover=photos[coverId], panorama=panoramas[selected];
    const sources=[...new Set(ids.slice(0,10).map(i=>hosted(photos[i][4])))].join(', ');
    const quoted=r.filter(o=>o[8]).slice(0,4),from=[...new Set(quoted.map(o=>o[2]).filter(Boolean))];
    const excerpt=quoted.length?'<p class="cf-excerpt">'+B(quoted.map(o=>'“'+o[6].split(/[。！，]/)[0]+'”').join(' ... '),quoted.map(o=>'"'+o[8]+'"').join(' ... '))+
      '<span class="cf-url"> - '+B('来源：','Provided by ','')+(from.length?from.join(', '):'Google Maps')+'</span></p>':'';
    const facts=p.facts.map(([z,e,v])=>'<div><b>'+B(z,e)+':</b> '+(Array.isArray(v)?B(...v):v)+'</div>').join('');
    const nearby=places.map((o,i)=>i===selected?'':'<div class="cf-other">'+pin(i)+'<div>'+link('page'+i,name(i))+' '+stars(mean(o))+' <span class="cf-by">'+B(o.count+' 条评论',o.count+' reviews')+'</span><br><small>'+B(...o.cat)+' - '+o.address+'</small></div></div>').join('');
    const web=p.web.map(([tz,te,u,sz,se,act])=>'<div class="cf-web">'+(act?link(act,B(tz,te)):noop(B(tz,te)))+'<br>'+B(sz,se)+'<div class="cf-url">'+u+'</div></div>').join('');
    const maps=p.maps.map(([tz,te,who,sz,se])=>'<div class="cf-rmap"><i class="cf-mymap"></i><div>'+noop(B(tz,te))+'<div class="cf-by">'+B('作者：','By')+' '+noop(esc(who))+'</div>'+B(cut(sz),cut(se))+' <b>...</b></div></div>').join('');
    root.innerHTML='<div class="cf-page"><div class="cf-grid"><main>'+
      '<div class="cf-summary"><div class="cf-photo"><button data-c="photo'+coverId+'"><img src="'+pic(coverId)+'" alt="'+esc(cover[1])+'"></button><div class="cf-url">'+hosted(cover[4])+'</div></div>'+
      '<h1>'+name(selected)+'</h1><div>'+p.address+'</div>'+(p.phone?'<div>'+p.phone+'</div>':'')+'<div class="cf-url">'+(p.localSite?link(p.localSite,p.site):p.site)+'</div>'+
      '<div class="cf-rate">'+rating(p)+'</div><div class="cf-links">'+link('route',B('路线','Directions'))+' &nbsp;'+link('near',B('在附近搜索','Search nearby'))+' &nbsp;'+link('save','')+' &nbsp;'+link('menu',B('更多','more')+'▼')+'</div>'+
      '<div class="cf-menu" hidden>'+link('atlas',B('返回大地图','Regional map'))+' · '+link('link',B('链接','Link'))+'</div>'+
      '<div class="cf-category"><b>'+B('类别：','Categories:','')+'</b> '+B(...p.cat)+'</div>'+
      '<div><b class="cf-plus">+</b><b>'+B('营业时间：','Hours:','')+'</b> '+B(...p.hours[0])+'</div></div>'+excerpt+
      '<h2>'+B('详细信息','Details')+'</h2><div class="cf-facts">'+facts+'</div>'+
      '<div class="cf-url">'+B('来源：','Provided by ','')+p.detailSrc+'</div>'+
      '<div class="cf-description" hidden><b>'+B(...detailNames[selected])+':</b> '+B(...p.about,'<br>')+'</div>'+link('facts',B('更多详情','More details')+' »')+
      '<h2 id="cf-photos">'+B('照片和视频','Photos &amp; Videos')+'</h2><div class="cf-strip">'+stripPhotos(ids).slice(0,10).map(thumb).join('')+'</div>'+
      '<div class="cf-url">'+B('来源：','Provided by ','')+sources+'</div>'+link(selected===4?'photo'+ids[0]:'all',B('查看全部 '+ids.length+' 张照片','More photos ('+ids.length+')')+' »')+
      '<h2 id="cf-reviews">'+B('评论','Reviews')+'<span class="cf-h2r">'+noop(B('撰写评论','Write a review'))+'</span></h2>'+r.map(review).join('')+
      noop(B('更多评论','More reviews')+' »')+
      '<h2>'+B('网页','Web pages')+'</h2>'+web+
      '<h2>'+B('附近的热门地点','Popular places nearby')+'</h2>'+nearby+
      '</main><aside><div class="cf-map"><div class="cf-view"></div><small class="cf-copy">©2009 Google - '+B('地图数据','Map data','')+' ©2009 Google</small></div>'+
      '<div class="cf-larger">'+link('list',B('查看大图','View larger map'))+'</div>'+
      '<button class="cf-pan" data-c="photo'+panorama+'"><img src="'+pic(panorama)+'" alt="'+esc(photos[panorama][1])+'"></button>'+
      '<div class="cf-ads"><div>'+B('赞助商链接','Sponsored Links')+'</div>'+
      link('inn',B('库利瀑布民宿','Coulee Falls Bed &amp; Breakfast'))+'<br>'+B('每晚 85 美元起，含乡村早餐。','Rooms from $85 with country breakfast.')+'<div class="cf-url">www.couleefalls.example</div>'+
      (selected===4?'':link('spillway',B('东瀑餐厅','Spillway Restaurant &amp; Lounge'))+'<br>'+B('临窗用餐，俯瞰东瀑。','Lunch and dinner over East Falls.')+'<div class="cf-url">www.spillway.example</div>')+
      link('photo26',B('库利城汽车旅馆','Coulee City Motels'))+'<br>'+B('峡谷景观客房，17 号公路旁。','Rooms w/ canyon view just off Hwy 17.')+'<br>'+B('房车位、免费咖啡','RV spaces, free coffee')+'<div class="cf-url">www.rimview.example</div>'+
      link('photo41',B('太阳湖公园度假村','Sun Lakes Park Resort'))+'<br>'+B('小木屋、房车营地、租船。','Cabins, RV sites, boat rentals.')+'<br>'+B('营业至 10 月 31 日','Open thru Oct 31')+'<div class="cf-url">www.sunlakesparkresort.example</div></div>'+
      '<h2>'+B('相关地图','Related Maps')+'</h2>'+maps+'</aside></div>'+
      '<div class="cf-foot">©2009 Google - '+noop(B('使用条款','Terms of Use'))+' - '+noop(B('隐私权政策','Privacy Policy'))+' - '+noop(B('报告问题','Report a problem'))+'</div></div>';
    showSaved();mountMap(true);
  }
  function showSaved(){
    root.querySelector('[data-c="save"]').innerHTML=saved.has(selected)?B('✓ 已保存到我的地图','✓ Saved to My Maps'):B('保存到我的地图','Save to…');
  }
  function allPhotos(expand){
    const ids=albums[selected],strip=root.querySelector('.cf-strip');
    strip.classList.toggle('expanded',expand);
    const extra=stripPhotos(ids);
    strip.innerHTML=(expand?extra:extra.slice(0,10)).map(thumb).join('');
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
      (layer==='map'?'':'&layer='+layer)+(layer==='sat'&&showLabels?'&labels=1':'')+
      (root.querySelector('.cf-strip.expanded')?'&photos=all':'');
  }
  function open(i,page=false){
    if(window.KCMap)KCMap.leave();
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
    layer='map';showLabels=false;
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
    else if(['inn','sunlakes','spillway'].includes(action)){CW.show();CW.openSite(action)}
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
    }else if(action==='x'){
    }else if(action==='helpful'){
      el.parentNode.innerHTML=B('感谢您的反馈。','Thank you for your feedback.');
    }else if(action.startsWith('pan')){
      const d={N:[0,1],S:[0,-1],W:[1,0],E:[-1,0]}[action[3]],box=root.querySelector('.cf-map');
      camera.pan(d[0]*box.clientWidth/2,d[1]*box.clientHeight/2);
    }else if(action==='slide'){
      if(e.target.closest('.cf-knob'))return;
      const r=el.getBoundingClientRect();camera.level(1-Math.min(1,Math.max(0,(e.clientY-r.top)/r.height)));
    }else if(/^mt(map|sat|ter)$/.test(action)){
      setLayer(action.slice(2));
    }
    else if(action==='route'){
      regional();FNALazy.ensureMaps2009().then(()=>GM09.openDirections('Spokane, WA',selected===4?'14 East Bench Rd, Coulee City, WA':'Dry Falls, WA',false));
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
    if(['sat','ter'].includes(q.get('layer')))layer=q.get('layer');
    showLabels=q.get('labels')==='1';
    open(+q.get('poi'),q.get('view')==='place');
    if(layer==='sat'&&mode==='list'){
      root.querySelector('.cf-iw').hidden=true;
      camera(0);
    }
    if(mode==='page'&&q.get('photos')==='all')allPhotos(true);
  },10));
  return {open,leave,find,draw,hit,url,active:()=>!!mode};
})();
