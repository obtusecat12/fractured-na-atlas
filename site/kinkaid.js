// One catalogue for the four local sites, map and media index.
// Coordinates mark a fictional visitor station, not an actual cave.
window.KC09 = (function () {
  const common = ['kinkaid','kincaid','kinkaid caverns','kincaid cave',"kincaid's cave",'grand canyon','arizona','金凯德','金凯德洞窟','大峡谷地下城','大峡谷','亚利桑那','地下城'];
  const docs = [
    ['kinkaid','www.nps.gov','Kinkaid Caverns National Monument','金凯德洞窟国家纪念地','Kinkaid Caverns is a cave system in the Redwall Limestone below the South Rim, first reported in the Arizona Gazette in April 1909. Rooms, stairways and water channels on six levels ...','caverns|cave|caves|national monument|tours|underground city|国家公园|洞窟|洞穴|地下湖|金凯德地下城|大峡谷洞穴'],
    ['kcmuseum','museum.kinkaid.example','Kinkaid Archaeological Museum','金凯德地下考古博物馆','The museum is at the bottom of the elevator from the rim station. The back wall of the exhibit hall is the bare rock of the canyon wall. Excavation Window ...','museum|underground museum|archaeology|artifacts|博物馆|文物|考古|地下博物馆|金凯德博物馆|大峡谷博物馆|金凯德地下博物馆|考古博物馆|展柜'],
    ['kcbaths','www.kinkaidbaths.example','Kinkaid Mineral Baths','金凯德矿泉浴场','Welcome to Kinkaid Mineral Baths! Natural Hot Springs at the Grand Canyon. ... The Pruitt family has run the bathhouse every summer since 1928. Opening Hours. Daily 8:00 AM - 8:00 PM ...','mineral baths|hot springs|hot spring|kinkaid hot springs|spa|bathhouse|温泉|地下温泉|岩间温泉|矿泉浴场|金凯德温泉|大峡谷温泉|浴场|半地下温泉|金凯德地下温泉'],
    ['kc100','www.kinkaid100.example','A Century Below: Kinkaid Caverns 1909-2009','金凯德洞窟百年展','On April 5, 1909, the Arizona Gazette reported that G. E. Kinkaid and a party under Prof. S. A. Jordan were exploring a cavern 1,486 feet down the wall of the Grand Canyon. ...','centennial|1909|arizona gazette|history|expedition|百年展|老照片|探险|金凯德百年展|大峡谷地下城百年展']
  ].map(([site,host,t,zh,s,tags],i)=>({site,host,t,zh,s,k:[...tags.split('|'),t.toLowerCase(),zh,...common],u:host+(i?'/':'/kica/'),sz:'6k'}));
  // Array position is the stable photo ID.
  const photos = [
    [1,'Exhibit hall','exhibits display cabinets pottery gallery 展柜 橱窗 展厅 陶罐'],
    [1,'Excavation window','archaeological site ruins grid glass 遗址 探方 发掘现场 玻璃'],
    [1,'Film corner','television CRT DVD chairs 电视 录像 放映室'],
    [1,'Relief model of the canyon','geology model rocks 地质 模型 剖面'],
    [1,'KC 11.034 copper fragment','copper corrosion metalwork 铜器 铜片 铜绿'],
    [1,'KC 36.012 painted sherds','ceramics pottery bowl 陶器 陶片 彩陶'],
    [1,'KC 58.071 fiber cord','fibre rope string 绳子 草绳 纤维'],
    [1,'BA 82.017 locker key No. 17','brass keys key 17 bathhouse 钥匙 17号 黄铜 更衣柜'],
    [0,'Cave entrance from the visitor station','cliffs limestone landscape 峡谷 洞口 石灰岩 悬崖'],
    [0,'Rim visitor station','park visitor center pickup truck flag 游客中心 皮卡 国旗'],
    [0,'The Great Hall','interior visitors rail 大厅 石柱 洞厅'],
    [0,'East Gallery','doorways ancient passage 遗迹 石门 通道'],
    [2,'Seated shower','towel shower pink basin 毛巾 淋浴 坐浴 塑料盆'],
    [2,'The spring','spring water rock bubbles 泉眼 水源 矿泉'],
    [2,'Old tile pool (closed 1936)','bathtub tiled bath abandoned 旧浴场 废弃 浴池'],
    [2,'Our front door','entrance door dusk 入口 黄昏'],
    [0,'Spring trail','steam trail marker stele 温泉 水汽 石碑'],
    [2,'Changing room','lockers towels bench basket 更衣室 毛巾 木凳'],
    [0,'Lake stairs','underground lake stairs water 地下湖 楼梯'],
    [0,'Lower gate','closed gate seventh level 第七层 铁门 禁区'],
    [3,'Survey party, 1911','survey camera cave black white 测量 黑白'],
    [3,'Replacing the pipe, 1936','construction workers black white 工人 黑白 浴场'],
    [3,'Elevator, 1964','elevator woman vintage 电梯 复古'],
    [3,'Centennial exhibit','newspaper exhibit tripod 报纸 展板 三脚架'],
    [2,'Split Rock pool','hot spring waterfall ranger steam 浴池 尖石 蒸汽 瀑布 护林员'],
    [0,'Sunken Court','阶梯广场 下城 石室 courtyard lower city balconies ruins'],
    [0,'Stone Bridge','石桥 地下桥 洞穴 stone bridge cavern bridge'],
    [0,'Underground Lake','地下湖 岩湖 水洞 台阶 subterranean lake water underground lake'],
    [0,'West Street','西街 石阶 巷子 门 遗迹 stairway tunnel passage street']
  ];
  const surveyWords=[
    ['金凯德地下城','大峡谷地下城','地下城','地下城地图','金凯德地下城地图','六层测绘图','kinkaid underground city','underground city','kinkaid map','kincaid underground city'],
    ['地下城一层','金凯德一层','入口层','receiving galleries'],
    ['地下城二层','旧浴场廊','旧水廊','water galleries'],
    ['地下城三层','铜器室','东长廊','大殿','east gallery','great hall'],
    ['地下城四层','下城','阶梯广场','西街','sunken court','lower city'],
    ['地下城五层','地下湖','岩湖','湖梯','underground lake','lake stairs'],
    ['地下城六层','下闸','lower gate']
  ];
  docs[0].k.push(...surveyWords.flat());
  function sheet(q){
    const index=surveyWords.findIndex(row=>row.includes(String(q).trim().toLowerCase()));
    return index===0?'all':Math.max(index,0);
  }
  function media(images) {
    const sizes = [84,78,78,87,79,83,89,63,119,115,59,60,105,108,75,95,108,88,53,86,109,97,69,87,314,88,88,80,100];
    photos.forEach(([index,title,terms],i)=>{
      const d=docs[index], k=[...d.k.filter(word=>!surveyWords.slice(1).some(row=>row.includes(word))),...terms.split(' '),title.toLowerCase()];
      const bw=i===20||i===21, col=bw?'gray':[13,16,24].includes(i)?'green':'brown';
      images.push({id:'kc09_'+i,site:d.site,t:title+' - '+d.t,d:d.host,u:d.u+'images/kc'+i+'.jpg',
        src:'sites/kinkaid/photos/'+i+'.jpg',w:i===24?1024:718,h:i===24?772:537,tw:144,th:108,
        kb:sizes[i]+'k',col,colors:[col],isBw:bw,kind:'photo',lang:'en',ext:'jpg',subjects:k,k});
    });
  }
  function find(q) {
    const term=String(q).trim().toLowerCase().replace(/,? (az|arizona)$/,'');
    if (['arizona','亚利桑那','grand canyon','大峡谷','history','tours','1909','老照片','国家公园','national monument','探险'].includes(term)) return -1;
    return docs.findIndex(d=>d.k.includes(term)||term===d.host);
  }
  return {docs,photos,media,find,sheet};
})();
