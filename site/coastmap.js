// Both local maps use image pixels as the survey grid, north up. A leg is also
// the centre line painted on the map, in either direction.
window.CoastMaps=(()=>{
  const reviews=[
    [
      [5,'Oct 2, 2009','Kathy N.','第一圈','First lap','开门去的。阳光还没照到木板，水底已经一片蓝。','Got in at eight. Sun wasn’t even on the boards yet and the bottom was bright blue.'],
      [3,'Aug 11, 2009','oldsmar_al','带硬币','Bring change','自动售货机不收纸币。走到七姐妹泉那边才发现没饮水机。','Machine ate a buck, take quarters. No drinking fountain up by Seven Sisters.'],
      [4,'Mar 2, 2009','C & D','看了两回','Walk it twice','回程才发现那截木头是一条鳄鱼。','The log on our left turned out to be a gator on the way back.']
    ],[
      [4,'Sep 22, 2009','Joanie','十二号房','Room twelve','花被罩和外婆家一样。六点多就能听见有人收拾浴场。','Same bedspread my grandmother had. You can hear them getting the baths ready a little after six.'],
      [3,'Jul 18, 2009','Paul K','只有一把钥匙','One key','前台只有一把房门钥匙，两人外出得事先商量好。','We got one brass key between us so make a plan if you split up. Great porch.'],
      [5,'Feb 9, 2009','L. Ortiz','过夜很值','Stay over','旅行团走后，廊下只剩我们和一只白鹭。','After the bus left it was us and one white heron on the porch.']
    ],[
      [5,'Sep 16, 2009','Bud','声音没变','Same voice','我小学来过，旁白我居然还会跟着念。','Came here with my 4th grade class. Caught myself saying the lines with the narrator.'],
      [3,'Jun 7, 2009','mamamia','空调冷','Chilly','带件外套，倒数第二幅画的灯没亮。','Take a sweater. Light on the next to last picture never came on.'],
      [4,'Apr 4, 2009','Brad','玻璃柜','The case','问一下潜水员的相册，放在柜台下面。','Ask for the divers’ album. They keep it under the counter.']
    ],[
      [4,'Oct 3, 2009','bent_paddle','周六','Saturday','志愿者让我读了标尺。鞋全湿了。','Fellow with the cap let me read the gauge. Came home with wet shoes.'],
      [2,'Aug 19, 2009','jeannie','周中关门','Shut weekdays','周三白跑一趟，门上有水位记录。','Drove out Wed. Just a water chart pinned to a screen door.'],
      [5,'Jul 26, 2009','Len','值得等','Worth the wait','望远镜借给我们看兰花，还画了一张返程草图。','Loaned us binoculars for the orchid and drew us a little map back.']
    ],[
      [4,'Oct 4, 2009','M. Brooks','东侧电梯','East lift','下午只开了一部。排了半小时，孩子在上面找到了我们的街道。','One elevator after lunch. Waited half an hour but my boy found our street from up there.'],
      [5,'Aug 28, 2009','tugman','从海上看','From a tug','每天从下面开过，第一次上去。拖船看起来跟火柴盒一样。','Pass it every day. Finally went up. Our tug looked about the size of a matchbox.'],
      [3,'May 18, 2009','Angela','早雾','Morning fog','上午连码头也看不见，大厅里的壁画倒很值得看。','Couldn’t even see the docks at ten. Loved the mural downstairs.']
    ],[
      [5,'Sep 30, 2009','dockkid','找到了爸爸','Found Dad','在典礼那张相片里看到爸爸的帽子了。谢谢替我找底片的女士。','Found Dad’s hat in the dedication shot. Thanks to the lady who pulled the negatives.'],
      [4,'Jul 31, 2009','Greg H','午后去','Go after lunch','上午有小学生参观。文件夹按施工合同编号排列。','School group in the morning. Folders filed by contract number.'],
      [3,'Apr 21, 2009','nora','复印机','Copier','复印机坏了，隔周才收到邮寄的影印件。','Copier out. They mailed the sheets the following week.']
    ],[
      [4,'Oct 3, 2009','ray310','南灯','South lights','码头上看得最清楚，球体一半是黑的。','Best view is down on the pier. Half the ball was dark.'],
      [3,'Sep 5, 2009','Lin','别走错','Wrong door','先去值班室登记，不能自己到楼梯间去。','Sign in at the little office. You can’t just go up the stairs.'],
      [5,'Jun 13, 2009','raul','老照片','Old snapshots','退休电工用一盒旧幻灯片给我们讲了一个钟头。','Retired electrician spent an hour with us and a box of slides.']
    ],[
      [5,'Sep 20, 2009','Deb & Ron','坐船尾','Sit aft','回程靠右能拍到三个人像，带件外套。','Starboard aft got all three figures coming back. Take a jacket.'],
      [3,'Jul 14, 2009','Cal','等了一班','Missed one','前一班让夏令营包了。咖啡馆还有馅饼。','Day camp took the whole boat. Killed an hour over pie next door.'],
      [4,'Mar 29, 2009','louise','海狮','Sea lions','孩子们后来只聊那只海狮，纪念碑倒忘了。','Kids talked about that one sea lion all the way to Bakersfield.']
    ]
  ];
  function make(west,geo,meters,order,legs,directions,notes,labels){
    const offset=west?4:0, docs=Coast09.docs.slice(offset,offset+4),key=docs[0].site;
    const aerial=new Image(),coords=[legs[0][0]];
    legs.forEach(l=>coords.push(l[l.length-1]));
    const loc=i=>coords[order.indexOf(i)];
    const results=docs.map((_,i)=>[i,...loc(i)]);
    const zh=west?[
      ['从停车场北行，前往档案馆正门。','南下到第26街，右转到达停车场。'],
      ['沿纪念步道上坡，前往圆厅。','沿纪念步道下坡，到达红砖阅览室。'],
      ['从西门出来右转，沿炮台步道前行。','沿炮台步道南行，左转前往西门。'],
      ['向北走到弯道，右转前往售票亭。','从码头往西走，左转进入炮台步道。']
    ]:[
      ['穿过停车场，前往圆形展馆。','沿小径返回游客停车场。'],
      ['沿水尺小径经过北门。','沿水尺小径向东返回圆馆。'],
      ['向南经过七姐妹泉，到达蓝教堂泉。','沿北侧栈道经过七姐妹泉，前往观测站。'],
      ['沿栈道南行，再左转前往旅馆。','沿栈道西行，再向北走到观泉平台。']
    ];
    const sections=legs.map((pts,j)=>[order[j],order[j+1],pts,...directions[j].map((en,i)=>[zh[j][i],en])]);
    const MY={
      title:west?'Best views of the Globe on foot':'My Saturday at Black Cypress',
      user:west?'dockkid':'bent_paddle',views:west?'872':'346',ratings:3,stars:4,
      created:['2009年3月8日','Mar 8, 2009'],updated:['2009年10月3日','Oct 3, 2009'],
      desc:west?'Walked up from the launch after lunch. Here are the spots to get the whole globe in your picture and a way back to the bus.':'Short walks from the lot. I marked the gauge trail and the bath house too. Green line is on foot. Take bug spray!!',
      items:[['line','My walk',west?'Allow half an hour plus stops.':'Stick to the planks around the pools.',legs.flat(),'#208333'],...notes.map(([title,text,x,y])=>['pin',title,text,[[x,y]]])]
    };
    function surface(c,k,layer){
      if(layer==='sat'&&aerial.complete&&aerial.naturalWidth){c.drawImage(aerial,0,0);return}
      c.save();c.lineJoin='round';c.lineCap='round';
      const terrain=layer==='ter',green=terrain?'#c1d9ae':'#cbe6b4',blue=terrain?'#9ac6d5':'#a5bfdd';
      const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
      function path(p,col,width=0){
        c.beginPath();for(const [x,y] of p)c.lineTo(x,y);
        if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}
        else{c.fillStyle=col;c.fill()}
      }
      const roads=[];
      function road(points,w=6,fill='#fff'){roads.push([points,w,fill])}
      function circle(x,y,r,fill,ratio=1){
        c.beginPath();c.ellipse(x,y,r,ratio*r,0,0,7);c.fillStyle=fill;c.fill()
      }
      rect(0,0,1536,1024,west?'#efece4':green);
      if(west){
        path([[596,0],[1536,0],[1536,1024],[723,1024],[774,877],[883,808],[976,774],[1041,730],[1199,693],[1183,639],[1024,580],[905,468],[834,341],[1034,242],[1020,190],[792,231],[760,82],[711,81],[704,181],[594,184]],blue);
        path([[1047,0],[1172,0],[1220,177],[1142,209],[1090,161]],'#e8e4de');
        for(let x=770;x<998;x+=49)path([[x,218-(x-770)*.18],[x-25,97-(x-770)*.18]],'#f8f5ee',7);
        path([[588,903],[671,910],[781,832],[980,741],[1183,678],[1155,640],[973,566],[828,410],[681,400],[681,638],[587,641],[587,694],[675,694],[669,830]],green);
        for(const y of [45,148,250,354,473,584,693,809,936])road([[0,y],[552,y],[y<409?739:580,y]]);
        for(const x of [61,178,283,394,478])road([[x,0],[x,1024]]);
        road([[533,1024],[564,810],[564,0]],17,'#ffe386');
        road([[707,0],[707,189],[750,350],[823,330],[778,190]],9);
        road([[563,387],[684,387],[822,352],[844,418],[909,465]],8);
        road([[562,647],[654,647],[706,611],[802,611]],10);
        road([[562,804],[669,804],[742,722],[837,691]]);
        road([[877,597],[1042,598],[1127,644],[1044,686],[882,686]]);
        for(let x=970;x<=1050;x+=40)road([[x,598],[x,682]],3);
        for(const [x,y,w,h] of [[609,706,54,65],[674,415,31,42],[600,264,69,46],[714,293,59,26],[776,305,33,31],[404,282,58,53],[271,90,91,27],[592,473,52,33]])rect(x,y,w,h,'#d6d2ca');
        circle(872,621,93,'#fffced');circle(872,621,70,'#cec9bf');circle(872,621,51,'#eeeae1');
        path([[885,454],[956,405]],'#efece4',7);
      }else{
        path([[1140,0],[1536,0],[1536,1024],[972,1024],[1050,862],[1037,701],[1125,603],[1101,454],[1191,369],[1140,240]],'#efedda');
        const river=[[266,-5],[315,55],[323,114],[406,138],[423,173],[371,238],[399,305],[329,334],[302,388],[360,468],[310,512],[327,539],[419,567],[435,624],[356,665],[374,732],[329,792],[294,856],[371,896],[415,1031]];
        path(river,blue,18);
        path([[736,412],[807,455],[759,513],[693,549],[670,574],[675,664],[603,695],[540,663],[460,689],[365,685]],blue,5);
        for(const [x,y,r] of [[669,572,26],[682,585,15],[737,414,12],[668,663,11],[762,513,14],[750,519,10],[776,505,6],[760,496,6],[746,498,5],[762,531,4],[779,519,4]])circle(x,y,r,blue,.85);
        road([[1252,1024],[1304,702],[1350,404],[1440,0]],15,'#ffe286');
        road([[1374,282],[1197,254],[1178,294],[1368,326]]);
        road([[1536,485],[1347,459]]);road([[1298,776],[1536,798]]);
        road([[1350,426],[1173,391],[1144,402],[1117,430],[973,433],[893,471],[852,490],[816,528],[813,564],[845,640],[850,681],[981,722],[1136,714],[1298,734]],8);
        rect(853,440,71,45,'#dfdcd5');rect(785,637,43,23,'#d8d1c4');circle(900,451,12,'#c6bdb1');
        rect(746,405,12,12,'#c8bcae');rect(1207,263,126,20,'#d7cfc1');
        path([[638,551],[656,540],[686,537],[705,571],[694,607],[640,605],[638,551]],'#fff',4);
      }
      if(terrain){
        // Relief is confined to the cape and the raised banks along the spring run.
        c.save();
        c.shadowColor='#81664355';c.shadowOffsetY=3;
        if(west){
          for(let j=0;j<5;j++){
            const h=j*8;
            path([[675+h,870-h],[727+h,809-h],[822,765-h],[924,751-h],[1000,703-h],[1092,690-h],[1144-h,656],[1085,626+h],[970-h,590+h],[933-h,527+h],[857,481+h],[773,492+h],[699+h,570+h]],'#98805e',.75/k);
          }
        }else{
          for(let j=0;j<4;j++){
            const h=j*8;
            path([[555-h,737],[604-h,706],[663,686+h],[704,665+h],[715+h,606],[701+h,562],[745+h,542],[806+h,471],[790+h,394],[756+h,364],[702,356-h],[647,390-h],[630-h,487],[593-h,516],[525-h,536]],'#91885e',.65/k);
          }
        }
        c.restore();
      }
      for(const [pts,w] of roads)path(pts,'#c8c3b7',w+1.8/k);
      for(const [pts,w,fill] of roads)path(pts,fill,w);
      for(const pts of legs){
        path(pts,'#fffcee',3.7/k);c.setLineDash([4/k,3/k]);path(pts,'#998873',1.35/k);c.setLineDash([]);
      }
      c.restore();
    }
    return {key,geo,meters,results,order,MY,sections,parking:loc(4),surface:{surface,labels},aerial,
      catalog:{docs,photos:Coast09.photos},reviews:reviews.slice(offset,offset+4),
      address:docs.map(d=>d.address),phone:docs.map(d=>d.phone),hours:docs.map(d=>d.hours),
      photos:docs.map((_,i)=>[0,1,2,3].map(n=>4*(offset+i)+n))};
  }
  return [
    make(false,[-82.283,27.076],1.6,[4,2,3,0,1],[
      [[873,466],[893,464],[900,451]],
      [[900,451],[865,445],[810,443],[789,422],[752,411]],
      [[752,411],[720,435],[718,478],[723,505],[686,537],[638,551]],
      [[638,551],[640,605],[667,618],[706,641],[753,664],[807,649]]
    ],[
      ['Cross the lot to the round exhibition hall.','Use the path to the visitor lot.'],
      ['Follow Gauge Trail past the north gate.','Return east on Gauge Trail to the round hall.'],
      ['Walk south past Seven Sisters to Blue Cathedral.','Take the north boards past Seven Sisters to the gauge hut.'],
      ['Take the boardwalk south, then left to the hotel.','Follow the boards west, then north to the spring overlook.']
    ],[
      ['Blue Cathedral','morning sun hits here first',638,551],['Gauge hut','open Sat only',752,411],['Seven Sisters','counted six, missed one',723,505],['Back porch','take your towel back to the desk',807,649]
    ],[
      [490,369,'Black Cypress Thermal Swamp','park',0],[356,762,'Myakka River','water',0,-55],[675,574,'Blue Cathedral','water',1.6],[795,529,'Seven Sisters','water',1.25],[706,404,'Widow’s Pool','water',1.55],[538,685,'Spring Run','water',1],[1000,427,'Spring Run Rd','road',.7],[1325,577,'River Rd','road',.6,-81],[1058,712,'Spring Run Rd','road',.8],[630,618,'Alligator Boardwalk','land',2.1,25],[811,426,'Gauge Trail','land',2,11],[907,487,'Visitor Parking','poi',1.4],[785,694,'Blackwater Baths','poi',1.25],[513,610,'Sunken Garden','park',1.2],[1214,187,'North Port','town',0]
    ]),
    make(true,[-118.282,33.718],1.35,[4,1,0,2,3],[
      [[586,804],[626,804],[626,748]],
      [[626,748],[672,748],[705,723],[761,698],[806,669],[872,621]],
      [[872,621],[805,611],[705,611],[681,569],[701,505],[691,450]],
      [[691,450],[693,390],[746,375],[801,362],[829,356]]
    ],[
      ['Go north from the lot to the archive entrance.','Walk down to 26th St and turn right for the lot.'],
      ['Take Memorial Walk up to the rotunda.','Descend Memorial Walk to the brick reading room.'],
      ['Leave by the west doors and turn right on Battery Walk.','Follow Battery Walk south and turn left for the west doors.'],
      ['Continue north to the bend and turn right to the ticket booth.','Leave the dock heading west and turn left onto Battery Walk.']
    ],[
      ['Look up here','stand at the end of the walk to see the hands',761,698],['West doors','mural just inside on the right',805,611],['Watch room','old battery office, look for the blue door',691,450],['Boat dock','better in late afternoon',829,356]
    ],[
      [311,228,'San Pedro','town',0],[1230,399,'Los Angeles Harbor','water',0],[992,745,'Democracy Point','park',.7,-18],[880,175,'Cabrillo Marina','water',.7],[559,516,'S Pacific Ave','road',.55,-90],[384,353,'W 22nd St','road',.7],[410,806,'W 26th St','road',.7],[210,580,'W 24th St','road',.9],[278,651,'S Grand Ave','road',1,-90],[700,536,'Battery Walk','land',1.8,-76],[763,708,'Memorial Walk','land',1.6,-26],[1034,641,'East Lawn','park',1.1],[1133,610,'Signal Lookout','poi',1.4],[887,407,'Landing Cafe','poi',1.3],[912,327,'22nd Street Landing','poi',1],[875,655,'Rotunda','poi',1.9],[642,824,'Public Parking','poi',1.6],[1330,929,'Main Channel','water',.7],[610,646,'Point Dr','road',1.3]
    ])
  ];
})();
