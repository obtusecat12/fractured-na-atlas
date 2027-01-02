// South Rim around Kinkaid Junction, drawn as Google Maps tiles of late October 2009.
// Local grid is the 1536 x 1024 orthophoto, 8 metres per unit. Surface only: Maps never
// showed cave interiors, so passages exist only in a user-created My Map (kcmap.js).
window.KCSurface = (function(){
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
  return {surface,labels,aerial,drive,eastWalk:paths[1].slice(3,6)};
})();
