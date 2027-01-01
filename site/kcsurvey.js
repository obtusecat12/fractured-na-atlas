// South Rim, fictional Kinkaid sheet. Local grid is the 1536 x 1024 orthophoto,
// 8 metres per unit. No surveyed positions or passages on the imagery layer.
window.KCSurvey = (function(){
  'use strict';
  const river=[[0,128],[60,122],[111,132],[164,161],[216,215],[276,225],[323,208],[380,216],[414,187],[471,145],[555,175],[625,197],[669,183],[711,148],[762,148],[827,214],[875,223],[917,234],[972,221],[1023,188],[1081,181],[1149,215],[1197,222],[1246,242],[1287,240],[1322,207],[1391,187],[1447,189],[1536,144]];
  const rim=[[0,571],[53,588],[94,548],[118,493],[178,513],[219,571],[251,608],[312,578],[348,584],[412,533],[459,559],[515,556],[559,612],[610,640],[646,771],[670,719],[697,700],[706,641],[746,640],[785,628],[818,551],[877,585],[918,558],[967,618],[976,682],[1004,696],[1023,758],[1040,635],[1125,578],[1137,530],[1219,518],[1259,535],[1320,583],[1359,621],[1425,530],[1502,567],[1536,620]];
  const highway=[[0,974],[48,981],[125,954],[220,931],[277,925],[352,908],[433,920],[585,942],[713,908],[756,905],[829,911],[972,942],[1146,938],[1265,925],[1407,948],[1536,918]];
  const drive=[[733,906],[734,886],[749,831],[735,755],[738,731],[743,715],[737,689],[755,683],[773,684],[778,679],[772,675],[750,678],[737,689],[748,697],[743,715]];
  const paths=[
    [[738,690],[728,679],[729,661],[723,651],[708,650],[694,680],[692,700],[680,705],[663,750],[659,783],[627,812],[601,809],[546,865],[482,883],[473,925]],
    [[729,661],[746,665],[759,669],[781,681],[791,670],[786,654],[798,645],[804,610],[824,599],[821,579],[839,580],[848,600],[895,604],[922,579],[942,616],[936,634],[969,699],[1001,735],[1007,783],[1027,810],[1089,802],[1107,863],[1090,939]],
    [[759,669],[760,652],[752,647],[770,648],[780,637],[782,642],[775,649],[787,646],[792,650],[786,654],[777,653],[780,660],[790,661],[798,645]],
    [[745,703],[772,723],[792,714],[813,734],[847,731],[853,769],[842,789],[833,810],[868,852],[863,913]],
    [[734,756],[714,762],[710,787],[687,800],[704,818],[697,836],[674,857],[673,889],[653,926]]
  ];
  const streams=[
    [[335,211],[319,274],[345,331],[324,359],[340,412],[316,486],[302,551]],
    [[491,153],[477,224],[506,285],[551,320],[570,424],[552,485],[606,567],[647,746]],
    [[602,192],[614,156],[605,119],[622,30],[620,0]],
    [[828,211],[791,238],[809,289],[773,344],[761,400],[726,449],[740,474],[718,508],[748,602]],
    [[1065,186],[1066,240],[1028,281],[1018,349],[1008,437],[1038,478],[1005,559],[1017,690]],
    [[1377,189],[1348,232],[1363,279],[1323,310],[1341,337],[1330,432],[1347,520]]];
  const curve=d3.line().curve(d3.curveCatmullRom.alpha(.5));
  const heights=pts=>d3.scaleLinear().domain(pts.map(p=>p[0])).range(pts.map(p=>p[1])).clamp(true);
  // Generalised shaded relief for the Terrain button, derived from the same
  // river and rim lines. Cache it on demand, never recompute during a drag.
  let relief;
  function terrain(){
    if(relief)return relief;
    const w=768,h=512,r=heights(river),b=heights(rim),z=new Float32Array(w*h);
    const hash=(x,y)=>{
      let a=Math.imul(x,374761393)+Math.imul(y,668265263);
      a=Math.imul(a^(a>>>13),1274126177);
      return ((a^(a>>>16))>>>0)/2147483648-1;
    };
    function noise(x,y){
      const i=Math.floor(x),j=Math.floor(y);
      let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
      return (1-v)*((1-u)*hash(i,j)+u*hash(i+1,j))+v*((1-u)*hash(i,j+1)+u*hash(i+1,j+1));
    }
    const north=streams.map(p=>heights(p.map(([x,y])=>[y,x])));
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=i*2,y=j*2,dy=y-r(x),a=dy/(dy<0?-310:b(x)-r(x));
      const warp=44*noise(x/83,y/92)+9*noise(x/18,y/17);
      const u=x+warp,v=y+warp*.45,plateau=a>1;
      const ridge=Math.abs(noise(u/65,v/78))+.38*Math.abs(noise(u/28,v/34))+.19*noise(x/12,y/13)+.073*noise(x/6,y/5);
      let side=0;
      if(!plateau)for(const fn of north){
        const dx=Math.abs(x-fn(y));
        if(dx<39)side=Math.max(side,1-dx/39);
      }
      const depth=Math.min(1,Math.abs(dy)/70)*Math.min(1,Math.abs(a-1)*7);
      z[j*w+i]=Math.min(1,a)+(plateau?.016*ridge:depth*(.32*ridge-.18-.24*side));
    }
    relief=document.createElement('canvas');relief.width=w;relief.height=h;
    const c=relief.getContext('2d'),im=c.createImageData(w,h);
    for(let i=0;i<z.length;i++){
      const v=z[i],light=Math.max(-78,Math.min(27,((v-z[i-1]||0)+(v-z[i-w]||0))*840));
      const line=v<1&&Math.floor(v*11)!==Math.floor(z[i-w]*11)?-22:0;
      const base=v>.973?[190,212,166]:v>.61?[220,208,184]:[235,226,207];
      base.forEach((n,j)=>im.data[4*i+j]=n+light+line);
      im.data[i*4+3]=255;
    }
    c.putImageData(im,0,0);return relief;
  }
  const aerial=new Image();
  function surface(c,k,layer){
    const sat=layer==='sat';
    if(sat&&aerial.naturalWidth){c.drawImage(aerial,0,0,1536,1024);return}
    c.fillStyle='#c2e1ab';c.fillRect(-300,-1100,2200,3300);
    c.fillStyle='#d2e9bb';c.fillRect(0,0,1536,1024);
    c.fillStyle='#c2e1ab';c.fill(new Path2D(curve(rim)+'L1536 1024H0Z'));
    if(layer==='ter'){
      c.drawImage(terrain(),0,0,1536,1024);
      c.drawImage(terrain(),0,511,768,1,0,1024,1536,1300);
    }
    const stroke=(points,color,width,dash=[])=>{
      c.lineWidth=width;c.strokeStyle=color;c.setLineDash(dash);
      c.stroke(new Path2D(curve(points)));c.setLineDash([]);
    };
    c.lineCap='round';c.lineJoin='round';
    streams.forEach(p=>stroke(p,'#99c3de',1/k,[4/k,2/k]));
    stroke(river,'#8ab5d7',11+1.4/k);stroke(river,'#a4c8eb',11);
    paths.forEach(p=>stroke(p,'#997556',1.35/k,[2.8/k,3.2/k]));
    c.fillStyle='#eeeee6';c.fill(new Path2D('M735 684L771 674 785 680 779 690 754 692 746 704 736 698Z'));
    if(k>1.6){
      c.fillStyle='#cecac0';
      for(const [x,y,w,h] of [[755,666,7,5],[749,670,4,3],[735,676,5,4],[767,672,6,3],[778,679,9,5],[786,652,4,5],[792,648,3,4]])c.fillRect(x,y,w,h);
    }
    if(k>1.45){
      c.strokeStyle='#98a899';c.lineWidth=.75/k;
      c.fillStyle='#dfddcf';
      for(const block of ['M755 667l6 -2 2 5 -6 2Z','M777 677l10 -1 1 6 -10 1Z','M791 653l4 -3 3 4 -4 4Z','M746 671h5v3h-5Z','M735 675h6v4h-6Z']){
        const p=new Path2D(block);c.fill(p);c.stroke(p);
      }
    }
    const lane=Math.min(8,2.9+k*1.15)/k,hw=Math.min(12,5+k*1.8)/k;
    stroke(drive,'#a8a697',lane+1.8/k);stroke(drive,'white',lane);
    stroke(highway,'#c09347',hw+2/k);stroke(highway,'#ffe168',hw);
  }
  const labels=[
    [1074,387,'Grand Canyon National Park','park',0],[458,151,'Colorado River','water',0,-23],
    [888,230,'Colorado River','water',1.6,9],[538,594,'South Rim','land',0],
    [607,875,'Kinkaid Junction','',.55],[812,802,'Caverns Rd','road',.74],
    [519,932,'Desert View Dr','road',.7,8],[933,935,'Desert View Dr','road',.62,12],
    [331,910,'64','shield',.38],[1103,940,'64','shield',.38],[1409,507,'Moran Point','land',.8],
    [596,500,'Redwall Limestone','land',1.3],[974,544,'Copper Wash','water',.86,-65],
    [685,616,'West Fork','land',1.45,-66],[857,632,'East Rim Trail','road',1.55],
    [705,795,'Old Pack Trail','road',2,-44],[820,750,'Service Trail','road',2.25],
    [735,677,'P','parking',3],[781,686,'Bus','parking',3],[775,703,'Shuttle Stop','',4],
    [754,816,'Caverns Rd','road',2.2,-84],[920,547,'East Overlook','',1.4],
    [703,652,'Rim Trail','road',3],[821,570,'Limestone Point','land',2.1],[687,855,'Tank No. 2','land',2.6]
  ];
  return {surface,labels,aerial};
})();

// Kinkaid Historical Association, six public sheets, revision 7/09.
// Coordinates coincide at each stair landing. Each first path runs between
// the two level changes. The narrower branches are recorded survey lines.
window.KCLevels = (function(){
  const floors=[
    ['入口层','Receiving galleries',12,'#a54020',
      '电梯下是博物馆。沿剪报墙经过出土物长廊，在原址窗前折返，或从东门下坡。',
      'From the rim lift follow the clipping wall to the excavation window. The east door leads to a switchback ramp.',
      [[759,669,'电梯厅','Rim lift',22],[777,679,'地下博物馆','Underground museum',0],[811,690,'原址观察窗','Excavation window',1],[744,721,'百年展厅','Centennial exhibit',23]],
      ['759,669 765,669 765,679 777,679 792,679 792,690 811,690 820,690 820,700',
       '765,679 765,709 744,709 744,721 719,721 719,707 739,707 739,681 759,681 759,669',
       '777,679 777,698 792,698 792,690','744,721 744,739 688,739 674,755 654,755',
       '820,690 841,690 854,677 881,677 881,646 903,646','841,690 841,716 870,716 870,727 894,727',
       '765,709 796,709 796,726 813,726 813,745 838,745 838,771','739,707 748,707 748,690 765,690']],
    ['旧水廊','Water galleries',16,'#18765a',
      '北侧旧浴池隔着玻璃。下方五米的泉眼只供观察，营业浴室有独立外门。',
      'Look through the two windows at the old tiled pool. The spring is five metres below. The working baths have their own outside door.',
      [[820,700,'旧浴场廊','Old baths',14],[793,654,'岩间泉眼','Spring fissure',13],[854,721,'输水道','Conduit',21],[769,737,'西井','West shaft',3]],
      ['820,700 803,700 803,707 816,707 816,715 787,715 777,725 769,737',
       '820,700 827,687 819,675 802,675 793,654','816,715 834,715 854,721 877,744 915,744 945,760 991,760',
       '854,721 854,694 879,694 899,705 939,705 946,677','877,744 875,781 901,794 911,842',
       '769,737 737,737 723,752 690,757 649,783 621,781 594,768 563,768 544,740',
       '723,752 728,778 708,797 677,797 649,783','787,715 777,695 773,695 773,672 793,654']],
    ['东城','Eastern quarter',49,'#4a57ac',
      '大殿以东是成排的石室和内院。导览止于铜器室，东南两区只在测绘底图上标示。',
      'Courtyards open off the Great Hall. Tours turn at the Copper Room. The two southeast wards are survey records only.',
      [[769,737,'西井','West shaft',16],[823,752,'大殿','Great Hall',10],[913,725,'东长廊','East Gallery',11],[885,779,'铜器室','Copper Room',4]],
      ['769,737 791,737 791,752 823,752 857,752 857,779 885,779',
       '823,752 823,725 913,725 943,725 943,756 982,756 982,785 1008,785',
       '913,725 913,702 897,702 897,671 932,671 932,689 958,689',
       '857,752 913,752 913,725','885,779 913,779 913,752','943,756 943,815 995,815 995,853 1058,853 1058,815 1088,815',
       '823,752 823,792 850,792 850,823 901,823 901,867 961,867 961,815',
       '850,823 850,850 801,850 801,811 776,811 776,781 791,781 791,752',
       '901,823 943,823','995,853 995,887 1024,887 1024,907 1093,907 1093,876 1135,876',
       '1058,853 1058,876 1093,876','823,725 823,693 841,693 841,663','776,811 731,811 731,850 702,850']],
    ['下城','Lower city',94,'#8d4588',
      '从高处可以看见三重台地和对岸桥洞。西边街区的排水支道封闭，断桥另一头尚未测完。',
      'Three terraces descend into the cut. The west drains are closed. The survey line stops short of the far bridge abutment.',
      [[885,779,'阶梯广场','Sunken Court',25],[803,804,'石桥','Stone Bridge',26],[699,812,'西街','West Street',28],[593,840,'陶工区','Potters’ Ward',5]],
      ['885,779 853,779 828,804 803,804 765,804 765,812 699,812 680,833',
       '699,812 674,812 646,840 593,840 566,840 566,807 538,807 538,785 494,785 475,766 452,766',
       '593,840 593,781 567,781 567,741 516,741 516,714 478,714',
       '566,807 566,781','593,781 614,781 614,809 645,809 645,840',
       '699,812 699,778 736,778 736,749 796,749 796,776 803,776 803,804',
       '765,812 765,848 733,848 710,871 656,871 656,891 582,891 582,874 551,874 551,840 566,840',
       '593,840 593,868 618,868 618,891','885,779 885,806 920,806 920,843 987,843',
       '828,804 828,838 847,838 847,867 873,867 873,899 796,899 796,868 765,868 765,848',
       '699,778 672,778 672,795 638,795','494,785 494,824 442,824 416,850 382,850',
       '885,779 894,749 927,749 927,692 909,692','733,848 733,825 765,825']],
    ['岩湖','Lake passage',148,'#146b9d',
      '沿湖梯到最后一级干燥的台阶。蓝线以东的水道曾用测深绳探过，未设步道。',
      'The stair ends at the last dry tread. The channel to the east was sounded by line. There is no footpath along it.',
      [[680,833,'湖梯','Lake Stairs',18],[610,876,'地下湖','Underground Lake',27],[732,894,'干台地','Dry Ledge',6]],
      ['680,833 702,842 708,869 723,873 732,894 757,894 773,909',
       '680,833 659,841 646,858 624,859 610,876','646,858 634,838 617,834 594,844 575,838 557,823 527,815 500,829 472,828',
       '557,823 522,798 517,764 475,740','680,833 710,824 737,845 783,837 806,812 841,829 865,816 903,813 937,798',
       '732,894 708,899 699,916 656,934 604,925 572,937 527,924 508,951',
       '773,909 813,887 863,885 869,915 890,920 901,942 933,946']],
    ['下闸','Lower gate',213,'#7b532d',
      '第六层在铁门处结束。旧排水检修段没有列入开放层数。门外手稿上的楼层编号未经证实。',
      'The public survey ends at the iron gate. Drainage landings are excluded. The numbering beyond the gate is unverified.',
      [[773,909,'下闸','Lower Gate',19],[838,927,'勘测终点','Limit of survey',20]],
      ['773,909 795,909 813,927 838,927','773,909 747,909 725,930 684,930 663,959 585,959 562,947 495,944',
       '725,930 753,952 802,952 818,977 853,977','795,909 833,871 887,871 913,845 985,845',
       '838,927 889,927 916,900 973,900 983,911 1034,911 1064,930 1108,930 1134,914 1187,914',
       '973,900 973,868 1011,868 1041,842 1122,842 1122,819 1167,819','1034,911 1034,966 937,966 937,927 889,927']]
  ].map(([zh,en,depth,color,cn,note,sites,lines],i)=>{
    const routes=lines.map(line=>line.split(' ').map(p=>p.split(',').map(Number)));
    const coords=routes.flat();
    const bounds=[d3.extent(coords,p=>p[0]),d3.extent(coords,p=>p[1])];
    return {zh,en,depth,color,cn,note,sites,routes,bounds,id:i+1};
  });
  function draw(c,k,f,focus){
    const {routes,sites,color,id}=f;
    c.save();c.lineJoin='round';c.lineCap='round';
    const line=d3.line();
    const paths=routes.map(p=>new Path2D(line(p)));
    if(id===5){
      c.fillStyle='#8cbcdf';c.strokeStyle='#3469a6';c.lineWidth=1/k;
      const lake=new Path2D('M608 875Q578 873 553 857L523 854 499 874 511 898 550 890Q579 912 612 905L643 887 681 890 710 920 694 899 677 874 632 882Z');
      c.fill(lake);c.stroke(lake);
    }
    // Outlines of the principal excavated spaces and courts.
    const halls=[
      ['M758 665H766V673H758Z M770 673H786V681H770Z M805 684H816V695H805Z M739 716H751V726H739Z'],
      ['M811 695H824V704H811Z M787 651L793 647 800 655 795 663 784 659Z M841 715H863V725H841Z M762 730H777V742H762Z'],
      ['M801 744H809V736H837V746H843V765H801Z M878 771H893V787H878Z M900 720H930V730H900Z M815 813H839V831H815Z M989 847H1005V862H989Z'],
      ['M859 768H869V759H902V770H910V797H884V804H861Z M683 807H715V821H683Z M579 827H606V858H579Z M738 797H760V811H738Z',
       'M789 800H818V808H789Z M781 783L795 790 789 826 779 832 771 817Z M822 780L817 816 828 806 836 782Z'],
      ['M671 825L693 826 694 836 678 842 668 838Z M715 887L733 879 751 888 749 903 737 905 724 896Z'],
      ['M765 901H782V917H765Z M831 920H845V934H831Z M873 865H898V879H873Z M933 951H963V974H933Z']
    ];
    c.strokeStyle=color;c.lineWidth=1/k;
    for(const d of halls[id-1]){
      const hall=new Path2D(d);c.fillStyle='#fff6d9';c.fill(hall);c.stroke(hall);
    }
    if(focus&&k>1.5){
      c.fillStyle=color;
      if(id===3)for(let i=0;i<5;i++)for(const y of [747,758])c.fillRect(808+i*6,y,1.8,1.8);
      if(id===4)for(let i=1;i<=3;i++)c.strokeRect(863+i*3,767+i*3,42-i*6,28-i*6);
      if(id===5)for(let i=0;i<7;i++)c.fillRect(674+i,828+i,6,.48);
    }
    // Branch rooms and rock piers become visible at close survey scales.
    if(k>1.65&&focus){
      c.strokeStyle=color;c.fillStyle='#fff9df';c.lineWidth=.68/k;
      routes.forEach((points,j)=>points.slice(1).forEach(([x,y],n)=>{
        const [a,b]=points[n],l=Math.hypot(x-a,y-b);
        if(l<14||id===5||id===6||id===4&&j===0||(j+n)%4===1)return;
        c.save();c.translate(a,b);c.rotate(Math.atan2(y-b,x-a));
        for(let s=4;s<l-6;s+=6+((s+n)%6)){
          const width=3+(s+j)%3,h=3+(j+s+n)%5;
          const side=(n+j+Math.floor(s/14))%2?1:-1;
          c.fillRect(s,0,width,h*side);c.strokeRect(s,0,width,h*side);
        }
        c.restore();
      }));
    }
    for(const [i,p] of paths.entries()){
      c.strokeStyle='#fff';c.lineWidth=(i?2.8:5)/k;c.stroke(p);
      c.strokeStyle=color;c.lineWidth=(i?1.35:3)/k;
      if(i&&focus)c.setLineDash([6/k,2/k]);c.stroke(p);c.setLineDash([]);
    }
    for(const [x,y] of sites){
      c.fillStyle=color;c.strokeStyle='#fff';c.lineWidth=1/k;c.beginPath();c.arc(x,y,3/k,0,Math.PI*2);c.fill();c.stroke();
    }
    if(focus)for(const [x,y] of [routes[0][0],routes[0].at(-1)]){
      c.fillStyle='#fff';c.fillRect(x-4/k,y-4/k,8/k,8/k);c.strokeStyle='#222';c.strokeRect(x-4/k,y-4/k,8/k,8/k);
    }
    c.restore();
  }
  // Period visitor handout, deliberately exaggerating vertical clearance.
  function section(){
    const rows=[36,54,75,100,129,161];
    return '<svg class="kcSection" viewBox="0 0 310 200" role="img" aria-label="Kinkaid Caverns section, July 2009">'+
      '<rect width="310" height="200" fill="#215846"/><g fill="none" stroke="#f3edce"><path d="M10 54l14 -5 7 -11 21 3 9 -12 28 -3 8 -6 124 2 14 -5 64 3M118 20V36M121 20V36"/>'+
      '<path d="M177 36V54M119 54V75M205 75V100M77 100V129M147 129V161"/>'+
      '<path d="M92 132q13 6 27 1l9 4 -19 5 -21 -4Z" fill="#9ed1e3" stroke="none"/></g>'+
      rows.map((y,i)=>{
        const [start,end]=[[94,184],[111,190],[96,234],[41,219],[53,204],[67,227]][i],d=floors[i].depth;
        return '<g data-k="level:'+(i+1)+'" fill="#fff4d2"><rect x="8" y="'+(y-8)+'" width="292" height="16" opacity="0"/><path d="M'+start+' '+y+'h'+(end-start)+'v-3l-13 -3 -14 4 -22 -2 -11 -3 -13 5H'+start+'Z"/><text x="11" y="'+(y+4)+'">'+(i+1)+'</text><text x="252" y="'+(y+4)+'">−'+d+' m</text></g>';
      }).join('')+'<text x="10" y="189" fill="#fff4d2">KINKAID  ·  SECTION A–A′</text><text x="240" y="189" fill="#fff4d2">REV. 7/09</text></svg>';
  }
  const districts=[
    [[681,748,'西库','West Stores'],[872,737,'旧风井','Air Shaft'],[803,753,'南探方','South Trench'],[887,654,'石灰岩窗','Limestone Window']],
    [[590,751,'回水渠','Return Flume'],[686,809,'沉淀池','Settling Basin'],[921,731,'东管道','East Conduit'],[874,827,'溢流井','Overflow']],
    [[845,681,'北廊','North Walk'],[929,677,'上街','High Street'],[1057,894,'东南区','Southeast Ward'],[977,831,'石柱院','Pillar Court'],[821,838,'南库','South Stores'],[1106,805,'东端','East Limit']],
    [[474,752,'外西街','Outer West'],[535,876,'窑址','Kilns'],[610,763,'北阶','North Steps'],[805,885,'排水道','South Drain'],[944,828,'东台地','East Terrace'],[723,762,'石坊','Stone Court']],
    [[557,883,'西湾','West Bay'],[543,794,'干河床','Dry Run'],[853,855,'测深线','Sounding Line'],[599,945,'水下通道','Sump']],
    [[590,975,'西支道','West Branch'],[998,947,'排水检修段','Drainage Works'],[1116,862,'东暗渠','East Drain'],[936,834,'通风井','Vent Shaft']]
  ];
  return {floors,draw,section,districts};
})();
