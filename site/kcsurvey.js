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
      // Google Terrain, 2009: pale hill-shaded land, thin tan contours every step.
      const band=Math.floor(v*11),line=v<1&&i>w&&(band!==Math.floor(z[i-w]*11)||band!==Math.floor(z[i-1]*11));
      const base=v>.973?[228,229,212]:v>.61?[232,224,207]:[238,232,217];
      base.forEach((n,j)=>im.data[4*i+j]=n+light*.8-(line?[10,14,21][j]:0));
      im.data[i*4+3]=255;
    }
    c.putImageData(im,0,0);
    // Soften the one-pixel contour steps before the canvas is scaled up.
    const soft=document.createElement('canvas');soft.width=w;soft.height=h;
    const sc=soft.getContext('2d');sc.filter='blur(.6px)';sc.drawImage(relief,0,0);
    return relief=soft;
  }
  const aerial=new Image();
  // Map tiles after Google's 23 Oct 2009 restyle, as on the Dry Falls page: land F2EFE9,
  // park B5D29C, water 99B3CC, state route FFFDA0/CCC4A0, local road FFFFFF/C4B9A5,
  // trail A39A86 dashed, buildings E0DDD5/C9C4B8. Map view has no relief or rim line.
  // Kinkaid Junction is a private inholding, so it stays land colour inside the park.
  const inholding='M548 852L612 846 676 856 684 952 552 958Z';
  function surface(c,k,layer){
    const sat=layer==='sat',ter=layer==='ter';
    if(sat&&aerial.naturalWidth){c.drawImage(aerial,0,0,1536,1024);return}
    c.fillStyle='#f2efe9';c.fillRect(-300,-1100,2200,3300);
    if(ter){
      c.imageSmoothingQuality='high';
      c.drawImage(terrain(),0,0,1536,1024);
      c.drawImage(terrain(),0,511,768,1,0,1024,1536,1300);
    }
    c.fillStyle=ter?'rgba(150,190,120,.22)':'#b5d29c';
    c.fill(new Path2D('M-300 -1100H1836V992H-300Z'+inholding),'evenodd');
    const stroke=(points,color,width,dash=[])=>{
      c.lineWidth=width;c.strokeStyle=color;c.setLineDash(dash);
      c.stroke(new Path2D(curve(points)));c.setLineDash([]);
    };
    c.lineCap='round';c.lineJoin='round';
    if(k>.8)streams.forEach(p=>stroke(p,'#99b3cc',Math.min(1.6,.6+k*.25)/k));
    stroke(river,'#99b3cc',Math.max(10,3.2/k));
    if(k>.9)paths.forEach(p=>stroke(p,'#a39a86',1.2/k,[3/k,3/k]));
    c.fillStyle='#e0ddd5';c.strokeStyle='#c9c4b8';c.lineWidth=.8/k;
    const lot=new Path2D('M735 684L771 674 785 680 779 690 754 692 746 704 736 698Z');
    c.fill(lot);if(k>1.6)c.stroke(lot);
    if(k>1.45){
      c.fillStyle='#e0ddd5';c.strokeStyle='#bdb6a8';
      for(const block of ['M755 667l6 -2 2 5 -6 2Z','M777 677l10 -1 1 6 -10 1Z','M791 653l4 -3 3 4 -4 4Z','M746 671h5v3h-5Z','M735 675h6v4h-6Z','M786 652h4v5h-4Z','M767 672h6v3h-6Z']){
        const p=new Path2D(block);c.fill(p);c.stroke(p);
      }
    }
    const lane=Math.min(8,2.6+k*1.1)/k,hw=Math.min(12,4.5+k*1.8)/k;
    stroke(drive,'#c4b9a5',lane+1.6/k);stroke(drive,'#fff',lane);
    stroke(highway,'#ccc4a0',hw+1.8/k);stroke(highway,'#fffda0',hw);
  }
  // [x, y, text, kind, min zoom, angle]. Kinds: park, water, town, land (natural
  // feature), road, poi, shield. Thinned by zoom the way the 2009 tiles were.
  const labels=[
    [1074,387,'Grand Canyon National Park','park',0],[458,151,'Colorado River','water',0,-23],
    [888,230,'Colorado River','water',1.6,9],[538,594,'South Rim','land',.9],
    [607,875,'Kinkaid Junction','town',.5],[331,910,'64','shield',.38],[1103,940,'64','shield',.38],
    [519,932,'Desert View Dr','road',.7,8],[933,935,'Desert View Dr','road',.62,12],
    [744,795,'Caverns Rd','road',.9,80],[740,862,'Caverns Rd','road',2.2,-75],
    [1409,507,'Moran Point','land',.8],[1021,518,'Copper Wash','water',1.1,-68],
    [628,650,'West Fork','water',1.6,77],[920,547,'East Overlook','poi',1.5],
    [857,632,'East Rim Trail','road',1.7],[821,570,'Limestone Point','land',2.1],
    [705,795,'Old Pack Trail','road',2.2,-44],[820,750,'Service Trail','road',2.4],
    [687,855,'Tank No. 2','poi',2.8],[703,652,'Rim Trail','road',3],
    [775,703,'Caverns Shuttle','poi',3.4],[741,690,'Parking','poi',3.8],
    [738,674,'Rim Station','poi',2.6],[824,660,'Kinkaid Mineral Baths','poi',3]
  ];
  return {surface,labels,aerial};
})();

// Kinkaid Historical Association, six public sheets, revision 7/09.
// Coordinates coincide at each stair landing. Each first path runs between
// the two level changes. The narrower branches are recorded survey lines.
window.KCLevels = (function(){
  const floors=[
    ['入口层','Receiving galleries',12,'#a54020',
      '电梯厅、博物馆与原址观察窗。东门坡道下至二层。',
      'Elevator landing, museum and excavation window. Ramp from east door down to Level 2.',
      [[759,669,'电梯厅','Rim lift',22],[777,679,'地下博物馆','Underground museum',0],[811,690,'原址观察窗','Excavation window',1],[744,721,'百年展厅','Centennial exhibit',23]],
      ['759,669 765,669 765,679 777,679 792,679 792,690 811,690 820,690 820,700',
       '765,679 765,709 744,709 744,721 719,721 719,707 739,707 739,681 759,681 759,669',
       '777,679 777,698 792,698 792,690','744,721 744,739 688,739 674,755 654,755',
       '820,690 841,690 854,677 881,677 881,646 903,646','841,690 841,716 870,716 870,727 894,727',
       '765,709 796,709 796,726 813,726 813,745 838,745 838,771','739,707 748,707 748,690 765,690']],
    ['旧水廊','Water galleries',16,'#18765a',
      '旧瓷砖浴池（1936 年停用）隔两扇窗可见。泉眼在下方 5 米，不开放。浴场另有外门。',
      'Old tile pool (closed 1936) seen through two windows. Spring fissure 5 m below, no access. Bathhouse has its own outside door.',
      [[820,700,'旧浴场廊','Old baths',14],[793,654,'岩间泉眼','Spring fissure',13],[854,721,'输水道','Conduit',21],[769,737,'西井','West shaft',3]],
      ['820,700 803,700 803,707 816,707 816,715 787,715 777,725 769,737',
       '820,700 827,687 819,675 802,675 793,654','816,715 834,715 854,721 877,744 915,744 945,760 991,760',
       '854,721 854,694 879,694 899,705 939,705 946,677','877,744 875,781 901,794 911,842',
       '769,737 737,737 723,752 690,757 649,783 621,781 594,768 563,768 544,740',
       '723,752 728,778 708,797 677,797 649,783','787,715 777,695 773,695 773,672 793,654']],
    ['东城','Eastern quarter',49,'#4a57ac',
      '大殿与东长廊。导览至铜器室折返。东南两区据 1911 年测绘，不开放。',
      'Great Hall and East Gallery. Tours turn back at Copper Room. SE wards from 1911 survey, not open.',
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
      '阶梯广场以下三层台地。西侧排水道封闭。石桥对岸桥墩未测。',
      'Three terraces below Sunken Court. West drains closed. Far abutment of Stone Bridge not surveyed.',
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
      '湖梯止于最后一级干台阶。东侧水道 1987 年以测绳探深，无步道。',
      'Lake Stairs end at last dry step. East channel sounded by line, 1987. No path.',
      [[680,833,'湖梯','Lake Stairs',18],[610,876,'地下湖','Underground Lake',27],[732,894,'干台地','Dry Ledge',6]],
      ['680,833 702,842 708,869 723,873 732,894 757,894 773,909',
       '680,833 659,841 646,858 624,859 610,876','646,858 634,838 617,834 594,844 575,838 557,823 527,815 500,829 472,828',
       '557,823 522,798 517,764 475,740','680,833 710,824 737,845 783,837 806,812 841,829 865,816 903,813 937,798',
       '732,894 708,899 699,916 656,934 604,925 572,937 527,924 508,951',
       '773,909 813,887 863,885 869,915 890,920 901,942 933,946']],
    ['下闸','Lower gate',213,'#7b532d',
      '公开测绘止于铁门。排水检修平台不计层数。门外层号未经核实。',
      'Public survey ends at iron gate. Drainage landings not counted as levels. Level numbers beyond gate unverified.',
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
  const PAPER='#efe7d0',INK='#3d3122';
  // The sheets are scans of the association's printed survey, laid on the map as a
  // My Maps ground overlay. Paper, neat line, grid ticks, legend, title block,
  // north arrow and scale bar are drawn in sheet units, so they scale with the scan.
  let grain;
  function texture(){
    if(grain)return grain;
    grain=document.createElement('canvas');grain.width=grain.height=256;
    const x=grain.getContext('2d');let seed=20091;
    const r=()=>(seed=seed*16807%2147483647)/2147483647;
    x.fillStyle=PAPER;x.fillRect(0,0,256,256);
    for(let i=0;i<1400;i++){
      const dark=r()<.55,s=.6+r()*2.4;
      x.fillStyle=dark?'rgba(118,92,52,'+(.025+r()*.06)+')':'rgba(255,253,244,'+(.05+r()*.09)+')';
      x.fillRect(r()*256,r()*256,s,s*(.5+r()));
    }
    x.lineWidth=.45;
    for(let i=0;i<90;i++){
      const a=r()*256,b=r()*256;x.strokeStyle='rgba(104,84,54,'+(.05+r()*.05)+')';
      x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+r()*8-4,b+r()*8-4,a+r()*16-8,b+r()*16-8);x.stroke();
    }
    return grain;
  }
  function sheetRect(f){
    let [x0,x1,y0,y1]=[1e9,-1e9,1e9,-1e9];
    for(const g of f?[f]:floors){
      x0=Math.min(x0,g.bounds[0][0]);x1=Math.max(x1,g.bounds[0][1]);
      y0=Math.min(y0,g.bounds[1][0]);y1=Math.max(y1,g.bounds[1][1]);
    }
    x0-=60;x1+=60;y0-=66;y1+=104;
    const w=Math.max(600,x1-x0),h=Math.max(400,y1-y0),cx=(x0+x1)/2,cy=(y0+y1)/2;
    return [cx-w/2,cy-h/2,cx+w/2,cy+h/2];
  }
  function paper(c,k,f){
    const [x0,y0,x1,y1]=sheetRect(f),w=x1-x0,h=y1-y0,m=13,cx=(x0+x1)/2;
    const L=x0+m,T=y0+m+9,R=x1-m,B=y1-m;
    c.save();
    c.translate(cx,(y0+y1)/2);c.rotate(-.004);c.translate(-cx,-(y0+y1)/2);
    c.save();c.shadowColor='rgba(40,30,10,.35)';c.shadowBlur=5;c.shadowOffsetX=1.5;c.shadowOffsetY=2;
    c.fillStyle=PAPER;c.fillRect(x0,y0,w,h);c.restore();
    const pat=c.createPattern(texture(),'repeat');pat.setTransform(new DOMMatrix([.45,0,0,.45,x0,y0]));
    c.fillStyle=pat;c.fillRect(x0,y0,w,h);
    for(const [a,b,e] of [[x0,x1,0],[y0,y1,1]]){
      const g=e?c.createLinearGradient(0,a,0,b):c.createLinearGradient(a,0,b,0);
      g.addColorStop(0,'rgba(128,96,44,.2)');g.addColorStop(.035,'rgba(128,96,44,0)');
      g.addColorStop(.97,'rgba(128,96,44,0)');g.addColorStop(1,'rgba(128,96,44,.24)');
      c.fillStyle=g;c.fillRect(x0,y0,w,h);
    }
    // Fold lines from being kept folded in quarters.
    c.lineWidth=1.1;c.strokeStyle='rgba(96,74,40,.13)';
    c.beginPath();c.moveTo(cx,y0);c.lineTo(cx,y1);c.moveTo(x0,y0+h/2);c.lineTo(x1,y0+h/2);c.stroke();
    c.strokeStyle='rgba(255,253,245,.45)';
    c.beginPath();c.moveTo(cx+1.2,y0);c.lineTo(cx+1.2,y1);c.moveTo(x0,y0+h/2+1.2);c.lineTo(x1,y0+h/2+1.2);c.stroke();
    c.strokeStyle=INK;c.fillStyle=INK;
    c.lineWidth=1.2;c.strokeRect(L,T,R-L,B-T);c.lineWidth=.35;c.strokeRect(L+3,T+3,R-L-6,B-T-6);
    // Survey grid: 200 m ticks on the neat line, crosses every 400 m, origin at the elevator shaft.
    const O=[759,669],step=25;
    c.font='5px Arial';c.lineWidth=.45;
    for(let gx=O[0]+Math.ceil((L+4-O[0])/step)*step;gx<R-3;gx+=step){
      const n=Math.round((gx-O[0])*8);
      c.beginPath();c.moveTo(gx,T);c.lineTo(gx,T-4);c.moveTo(gx,B);c.lineTo(gx,B+4);c.stroke();
      if(n%400===0){c.textAlign='center';c.textBaseline='bottom';c.fillText(n?Math.abs(n)+(n>0?' E':' W'):'0',gx,T-4.5);}
    }
    for(let gy=O[1]+Math.ceil((T+4-O[1])/step)*step;gy<B-3;gy+=step){
      const n=Math.round((gy-O[1])*8);
      c.beginPath();c.moveTo(L,gy);c.lineTo(L-4,gy);c.moveTo(R,gy);c.lineTo(R+4,gy);c.stroke();
      if(n%400===0){c.save();c.translate(L-5,gy);c.rotate(-Math.PI/2);c.textAlign='center';c.textBaseline='bottom';c.fillText(n?Math.abs(n)+(n>0?' S':' N'):'0',0,0);c.restore();}
    }
    c.lineWidth=.4;c.strokeStyle='rgba(61,49,34,.55)';
    for(let gx=O[0]+Math.ceil((L+8-O[0])/50)*50;gx<R-8;gx+=50)for(let gy=O[1]+Math.ceil((T+8-O[1])/50)*50;gy<B-8;gy+=50){
      c.beginPath();c.moveTo(gx-3,gy);c.lineTo(gx+3,gy);c.moveTo(gx,gy-3);c.lineTo(gx,gy+3);c.stroke();
    }
    c.strokeStyle=INK;
    c.textAlign='center';c.textBaseline='alphabetic';c.font='bold 6px Arial';
    c.fillText('KINKAID CAVERNS NATIONAL MONUMENT, ARIZONA',cx,y0+9.5);
    c.textAlign='left';c.font='5px Arial';c.fillText(f?'KHA CAVE SURVEY  SHEET '+f.id+' OF 6':'KHA CAVE SURVEY  INDEX SHEET',L,y0+9.5);
    c.textAlign='right';c.fillText(f?'LEVEL '+f.id:'LEVELS 1–6',R,y0+9.5);
    // Legend block, lower left.
    const lx=L+7,ly=B-62,col=f?f.color:'#5b4a38';
    c.fillStyle=PAPER;c.fillRect(lx,ly,118,55);c.fillStyle=INK;c.lineWidth=.6;c.strokeRect(lx,ly,118,55);
    c.font='bold 5.5px Arial';c.textAlign='left';c.fillText('EXPLANATION',lx+5,ly+8);
    c.font='5px Arial';
    const rows=[['main','Main passage, tour route'],['side','Side survey line'],['room','Room or court, outline'],['land','Stair landing'],['stn','Survey station']];
    if(!f||f.id===5)rows.push(['water','Water']);
    rows.forEach(([kind,text],i)=>{
      const y=ly+16+i*6.6;c.strokeStyle=col;c.fillStyle=col;
      if(kind==='main'){c.lineWidth=2.2;c.beginPath();c.moveTo(lx+5,y-1.6);c.lineTo(lx+21,y-1.6);c.stroke()}
      if(kind==='side'){c.lineWidth=.9;c.setLineDash([3,1.2]);c.beginPath();c.moveTo(lx+5,y-1.6);c.lineTo(lx+21,y-1.6);c.stroke();c.setLineDash([])}
      if(kind==='room'){c.lineWidth=.6;c.fillStyle='#e8dcc0';c.fillRect(lx+8,y-4,10,5);c.strokeRect(lx+8,y-4,10,5)}
      if(kind==='land'){c.lineWidth=.6;c.fillStyle='#fbf8ee';c.fillRect(lx+11,y-4,5,5);c.strokeStyle=INK;c.strokeRect(lx+11,y-4,5,5)}
      if(kind==='stn'){c.beginPath();c.arc(lx+13.5,y-1.6,1.7,0,Math.PI*2);c.fill()}
      if(kind==='water'){c.fillStyle='#8cbcdf';c.strokeStyle='#3469a6';c.lineWidth=.5;c.fillRect(lx+8,y-4,10,5);c.strokeRect(lx+8,y-4,10,5)}
      c.fillStyle=INK;c.fillText(text,lx+26,y);
    });
    // Title block, lower right.
    const tw=164,tx=R-7-tw,ty=B-62;
    c.fillStyle=PAPER;c.fillRect(tx,ty,tw,55);c.fillStyle=INK;c.strokeStyle=INK;c.lineWidth=.6;c.strokeRect(tx,ty,tw,55);
    c.beginPath();c.moveTo(tx,ty+31);c.lineTo(tx+tw,ty+31);c.moveTo(tx,ty+43);c.lineTo(tx+tw,ty+43);c.moveTo(tx+tw*.5,ty+43);c.lineTo(tx+tw*.5,ty+55);c.stroke();
    c.textAlign='center';c.font='bold 8.5px Arial';c.fillText('KINKAID CAVERNS',tx+tw/2,ty+10.5);
    c.font='bold 6px Arial';c.fillText(f?'LEVEL '+f.id+' · '+f.en.toUpperCase():'INDEX TO LEVELS 1 TO 6',tx+tw/2,ty+19);
    c.font='5px Arial';c.fillText(f?'Floor '+f.depth+' m below cave entrance':'Sheets 1–6 overlaid, same grid',tx+tw/2,ty+27);
    c.fillText('Compiled from 1911 field books and 1987 resurvey',tx+tw/2,ty+39);
    c.textAlign='left';c.fillText('Kinkaid Historical Assn.',tx+4,ty+51);
    c.textAlign='right';c.fillText('Scale 1:2,400   Rev. 7/09',tx+tw-4,ty+51);
    // North arrow, upper right: true north star, 1987 magnetic north.
    const nx=R-24,ny=T+40;
    c.lineWidth=.7;c.beginPath();c.moveTo(nx,ny+14);c.lineTo(nx,ny-20);c.stroke();
    c.beginPath();c.moveTo(nx,ny-24);for(let i=1;i<10;i++){const a=i*Math.PI/5,r=i%2?1.3:3.2;c.lineTo(nx+r*Math.sin(a),ny-21-r*Math.cos(a))}c.closePath();c.fill();
    c.save();c.translate(nx,ny+14);c.rotate(13.5*Math.PI/180);
    c.beginPath();c.moveTo(0,0);c.lineTo(0,-31);c.stroke();
    c.beginPath();c.moveTo(0,-34);c.lineTo(1.6,-29);c.lineTo(0,-30);c.closePath();c.fill();
    c.beginPath();c.moveTo(0,-34);c.lineTo(-1.6,-29);c.lineTo(0,-30);c.closePath();c.stroke();
    c.font='4.5px Arial';c.textAlign='left';c.fillText('MN',2.5,-28);c.restore();
    c.font='4px Arial';c.textAlign='center';c.fillText('13½°',nx+5,ny+21);
    c.fillText('APPROX. DECLINATION, 1987',nx-6,ny+26.5);
    // Scale bar, bottom centre. 8 m to a sheet unit.
    const sx=(lx+118+tx)/2-25,sy=B-24,M=12.5,F=250*.3048/8;
    c.lineWidth=.5;c.textAlign='center';c.font='4.5px Arial';
    for(let i=0;i<4;i++){c.fillStyle=i%2?PAPER:INK;c.fillRect(sx+i*M,sy,M,2.2);}
    c.strokeRect(sx,sy,4*M,2.2);c.fillStyle=INK;
    for(let i=0;i<=4;i++)c.fillText(String(i*100),sx+i*M,sy-1.5);
    c.fillText('METERS',sx+2*M,sy+7.5);
    for(let i=0;i<4;i++){c.fillStyle=i%2?PAPER:INK;c.fillRect(sx+i*F,sy+10,F,2.2);}
    c.strokeRect(sx,sy+10,4*F,2.2);c.fillStyle=INK;
    for(let i=0;i<=4;i++)c.fillText(String(i*250),sx+i*F,sy+17.5);
    c.fillText('FEET',sx+2*F,sy+23);
    c.restore();
  }
  function draw(c,k,f,focus){
    const {routes,sites,color,id}=f;
    c.save();if(!focus)c.globalAlpha=.9;c.lineJoin='round';c.lineCap='round';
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
      const hall=new Path2D(d);c.fillStyle='#f6efda';c.fill(hall);c.save();c.globalAlpha*=.14;c.fillStyle=color;c.fill(hall);c.restore();c.stroke(hall);
    }
    if(focus&&k>1.5){
      c.fillStyle=color;
      if(id===3)for(let i=0;i<5;i++)for(const y of [747,758])c.fillRect(808+i*6,y,1.8,1.8);
      if(id===4)for(let i=1;i<=3;i++)c.strokeRect(863+i*3,767+i*3,42-i*6,28-i*6);
      if(id===5)for(let i=0;i<7;i++)c.fillRect(674+i,828+i,6,.48);
    }
    // Branch rooms and rock piers become visible at close survey scales.
    if(k>1.65&&focus){
      c.strokeStyle=color;c.fillStyle='#f3ebd3';c.lineWidth=.68/k;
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
      c.strokeStyle=PAPER;c.lineWidth=(i?2.8:5)/k;c.stroke(p);
      c.strokeStyle=color;c.lineWidth=(i?1.35:3)/k;
      if(i&&focus)c.setLineDash([6/k,2/k]);c.stroke(p);c.setLineDash([]);
    }
    for(const [x,y] of sites){
      c.fillStyle=color;c.strokeStyle=PAPER;c.lineWidth=1/k;c.beginPath();c.arc(x,y,3/k,0,Math.PI*2);c.fill();c.stroke();
    }
    if(focus)for(const [x,y] of [routes[0][0],routes[0].at(-1)]){
      c.fillStyle='#fbf8ee';c.fillRect(x-4/k,y-4/k,8/k,8/k);c.strokeStyle=INK;c.strokeRect(x-4/k,y-4/k,8/k,8/k);
    }
    c.restore();
  }
  // Period visitor handout, deliberately exaggerating vertical clearance.
  function section(){
    const rows=[36,54,75,100,129,161];
    return '<svg class="kcSection" viewBox="0 0 310 200" role="img" aria-label="Kinkaid Caverns section, July 2009">'+
      '<rect width="310" height="200" fill="#efe7d0"/><rect x="3.5" y="3.5" width="303" height="193" fill="none" stroke="#3d3122"/><g fill="none" stroke="#5b4a38"><path d="M10 54l14 -5 7 -11 21 3 9 -12 28 -3 8 -6 124 2 14 -5 64 3M118 20V36M121 20V36"/>'+
      '<path d="M177 36V54M119 54V75M205 75V100M77 100V129M147 129V161"/>'+
      '<path d="M92 132q13 6 27 1l9 4 -19 5 -21 -4Z" fill="#9ed1e3" stroke="none"/></g>'+
      rows.map((y,i)=>{
        const [start,end]=[[94,184],[111,190],[96,234],[41,219],[53,204],[67,227]][i],d=floors[i].depth;
        return '<g data-k="level:'+(i+1)+'" fill="'+floors[i].color+'" fill-opacity=".82"><rect x="8" y="'+(y-8)+'" width="292" height="16" opacity="0"/><path d="M'+start+' '+y+'h'+(end-start)+'v-3l-13 -3 -14 4 -22 -2 -11 -3 -13 5H'+start+'Z"/><text x="11" y="'+(y+4)+'" fill="#3d3122" fill-opacity="1">'+(i+1)+'</text><text x="252" y="'+(y+4)+'" fill="#3d3122" fill-opacity="1">−'+d+' m</text></g>';
      }).join('')+'<text x="10" y="189" fill="#3d3122">KINKAID CAVERNS · SECTION A–A′</text><text x="240" y="189" fill="#3d3122">REV. 7/09</text></svg>';
  }
  const districts=[
    [[681,748,'西库','West Stores'],[872,737,'旧风井','Air Shaft'],[803,753,'南探方','South Trench'],[887,654,'石灰岩窗','Limestone Window']],
    [[590,751,'回水渠','Return Flume'],[686,809,'沉淀池','Settling Basin'],[921,731,'东管道','East Conduit'],[874,827,'溢流井','Overflow']],
    [[845,681,'北廊','North Walk'],[929,677,'上街','High Street'],[1057,894,'东南区','Southeast Ward'],[977,831,'石柱院','Pillar Court'],[821,838,'南库','South Stores'],[1106,805,'东端','East Limit']],
    [[474,752,'外西街','Outer West'],[535,876,'窑址','Kilns'],[610,763,'北阶','North Steps'],[805,885,'排水道','South Drain'],[944,828,'东台地','East Terrace'],[723,762,'石坊','Stone Court']],
    [[557,883,'西湾','West Bay'],[543,794,'干河床','Dry Run'],[853,855,'测深线','Sounding Line'],[599,945,'水下通道','Sump']],
    [[590,975,'西支道','West Branch'],[998,947,'排水检修段','Drainage Works'],[1116,862,'东暗渠','East Drain'],[936,834,'通风井','Vent Shaft']]
  ];
  return {floors,draw,section,districts,paper,sheetRect};
})();
