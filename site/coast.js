// Shared by the local web, search index and map. Photo IDs are permanent.
window.Coast09=(()=>{
  const common=[
    'black cypress|black cypress swamp|black cypress thermal swamp|black cypress springs|thermal swamp|florida hot springs|north port|myakka river|黑柏|黑柏沼泽|黑柏沼泽热泉群|黑柏沼泽地热泉群|黑柏热泉|沼泽地热泉|沼泽热泉群|黑柏热泉沼泽|热泉沼泽|沼泽热泉|沼泽地热泉群|佛罗里达温泉|佛罗里达沼泽|沼泽|热泉群',
    'monument to democracy|democracy monument|monument of democracy|monument to democracy san pedro|democracy uniting the world|san pedro|los angeles harbor|民主纪念碑|洛杉矶民主纪念碑|民主团结世界|圣佩德罗|洛杉矶港|民主纪念塔'
  ];
  const docs=[
    ['blackcypress','www.blackcypress.example','Black Cypress Thermal Swamp Preserve','黑柏热泉沼泽保护区','Plan a walk through the bald cypress swamp. Blue Cathedral, the Seven Sisters springs and the Alligator Boardwalk. October trail report and admission fees.','blue cathedral|蓝教堂|蓝色大教堂泉|seven sisters springs|蓝色大教堂|蓝教堂泉|七姐妹泉|鳄鱼栈道|沼泽温泉|黑柏沼泽自然保护区','100 Spring Run Rd, North Port, FL','(941) 555-0137','8 am – 6 pm','保护区','Nature preserve'],
    ['ponceinn','www.hotelponce.example','Hotel Ponce de Leon & Mineral Baths','庞塞德莱昂温泉旅馆','Stay two nights on Spring Run. Period rooms, pine veranda and open-air mineral pool near Black Cypress Thermal Swamp. Fall rates, bath passes and reservations.','hotel ponce de leon|blackwater baths|blackwater bathing pavilion|黑柏温泉|庞塞旅馆|黑水浴场','80 Spring Run Rd, North Port, FL','(941) 555-0128','8 am – 7 pm','温泉旅馆','Hot spring hotel'],
    ['spring360','www.fountain360.example','Fountain of Youth Cyclorama','青春泉全景画馆','Nine scenes with life-size wax figures, painted scenery, light and sound. Watch the Flash tour. See the new display from the underwater survey of Widow’s Pool in the lobby.','cyclorama|fountain of youth|青春泉|不老泉|青春泉全景画|全景画馆|全景画|青春之泉|青春之泉全景画馆|不老泉全景画馆|青春泉蜡像馆|黑柏蜡像馆|黑柏沼泽蜡像馆|蜡像|蜡像馆|蜡像博物馆|蜡像展|蜡像剧场|蜡人馆|蜡像全景画|佛罗里达蜡像馆|环形剧场|全景剧场|全景画剧场|flash蜡像馆|flash全景画|wax|wax figures|wax museum|waxworks|wax museum florida|wax figure|diorama|fountain of youth wax museum|fountain of youth florida|flash cyclorama','62 Spring Run Rd, North Port, FL','(941) 555-0159','9 am – 5 pm','全景画馆','History museum'],
    ['cypresslog','friends.blackcypress.example','Black Cypress Field Station','黑柏湿地观测站','Friends of Black Cypress field notes. Sulphur vents and sinkholes, the Widow’s Pool gauge, ghost orchid count and a canoe trip to the old Sunken Garden.','widows pool|widow’s pool|sunken garden|ghost orchid|寡妇潭|寡妇池|沉没花园|幽灵兰|鬼兰|黑柏观测站','12 Gauge Trail, North Port, FL','(941) 555-0172','Sat 9 am – noon','观测站','Field station'],
    ['democracy','www.democracypoint.example','Monument to Democracy','民主纪念碑','San Pedro, California. Ride the elevator to the Globe Gallery above Los Angeles Harbor. General admission, murals, school visits and our 45th anniversary.','the globe gallery|democracy point|millard sheets|民主岬|地球观景廊|民主巨像|美国民主纪念碑','1 Democracy Point, San Pedro, CA','(310) 555-0164','9 am – 5 pm','纪念碑','Monument'],
    ['harborhistory','www.sphistory.example','San Pedro Harbor Archives','圣佩德罗港档案馆','Building the Monument to Democracy. See the Stewart model, 1962 construction photographs, the dedication program and postcards from the park.','albert stewart|san pedro harbor archives|圣佩德罗档案馆|纪念碑落成|纪念碑老照片','230 W 26th St, San Pedro, CA','(310) 555-0126','Tue–Sat 10 am – 4 pm','档案馆','Local history archive'],
    ['globewatch','www.globe-watch.example','Friends of the Globe','地球之友值班室','South floodlights out again. October watch log, a visit inside the west figure and photographs of the old civil defense shelter under Democracy Point.','globe watch|friends of the globe|democracy shelter|地球之友|纪念碑防空洞|纪念碑夜景','2 Battery Walk, San Pedro, CA','(310) 555-0142','Sat 1 – 4 pm','值班室','Volunteer office'],
    ['pierlaunch','www.pointlaunch.example','Point Launch Harbor Tours','民主岬港湾游船','See the three bronze figures from the water. Forty-five minute harbor cruises, sea lions and the Landing Cafe at the foot of 22nd Street.','harbor tours|point launch|san pedro boat|港湾游船|民主岬游船|码头咖啡馆','22nd Street Landing, San Pedro, CA','(310) 555-0180','10 am – 4 pm','游船','Boat tours']
  ].map(([site,host,t,zh,s,tags,address,phone,hours,short,category],i)=>{
    const terms=[...common[i>>2].split('|'),...tags.split('|'),t.toLowerCase(),zh,host,site,host.replace(/^www\./,''),host.replace(/^www\./,'').replace(/\.example$/,'')];
    const general=['florida 佛罗里达 wetland 湿地 热泉','hotel 旅馆 spa 温泉 bath 浴场','museum 博物馆 考古','birds 自然 沼泽 undergrowth','monument sculpture statue 雕塑 纪念碑','archive history 历史','civil-defense 避难所','boat 游艇 游船'];
    return {site,host,t,zh,s,address,phone,hours,short,category,terms,k:[...terms,...general[i].split(' '),...(i<4?['florida','佛罗里达']:['california','los angeles','加州','洛杉矶'])],u:host+'/',sz:'8k'};
  });
  const photos=[
    ['Blue Cathedral at first light','cypress fog spring mist sinkhole 温泉 蓝色大教堂 天坑 水雾'],
    ['Alligator Boardwalk, looking north','wooden trail swamp tourists 栈道 游客 落羽杉'],
    ['American alligator on the run','wildlife reptile 鳄鱼 短吻鳄 动物'],
    ['Spring Run from the air','aerial wetlands airplane 航拍 湿地'],
    ['Hotel Ponce de Leon, south drive','hotel florida buick 汽车 门廊 旅馆'],
    ['Room 12, garden side','bedroom television quilt 卧室 电视机 客房'],
    ['Blackwater Bathing Pavilion','mineral spring bathing pool bathhouse 泳池 温泉 浴场'],
    ['Original bath house, ca. 1935','archive old photograph black white boat 老照片 木屋'],
    ['The Cyclorama on Spring Run Road','architecture museum palm 建筑 棕榈树 博物馆'],
    ['Scene IV, The Search','ponce spain diorama mural 探险 壁画 西班牙'],
    ['Measuring a timber in Widow’s Pool','diving archaeology underwater diver 潜水 水下 考古'],
    ['Survey case, west lobby','artifacts wood shell glass 文物 展柜 贝壳'],
    ['Sand boil S-4, Seven Sisters','spring vent geology bubbles 泉眼 沙 泉水 七姐妹泉'],
    ['Gauge landing at Widow’s Pool','pier boat swamp dark 沼泽 寡妇潭 码头'],
    ['Ghost orchid, July 2009','orchid flowers white 兰花 鬼兰 花卉'],
    ['Canoe under the garden arch','canoe ruins garden kayak 独木舟 废墟 沉没花园'],
    ['Democracy Point from the channel','bronze sculpture globe harbor tugboat 雕塑 铜像 港口 地球'],
    ['At the foot of the east figure','tourists statue bronze 游客 巨像'],
    ['Inside the Globe Gallery','earth continent deck steel 观景台 地球 内部'],
    ['The harbor mural in the rotunda','art mural lobby ticket 壁画 大厅'],
    ['Raising the frames, 1962','crane construction history 施工 吊车 老照片'],
    ['Dedication day, October 1964','crowd flags vintage 典礼 国旗 老照片'],
    ['Greetings from San Pedro','postcard vintage palm 明信片 复古'],
    ['Study model, 1957','maquette architect sculpture 模型 雕塑 老照片'],
    ['South bank dark, October 2009','night lights harbor 夜景 灯光 港口'],
    ['Stair inside the west figure','stairs spiral metal copper 楼梯 铜像 内部'],
    ['Shelter stores below the plaza','fallout shelter cold war civil defense 防空洞 冷战 避难所'],
    ['Main Channel from the gallery','telescope ship cargo sea 望远镜 货船 大海'],
    ['The morning harbor launch','boat ship tour 港口 游船 轮船'],
    ['Ticket window at the landing','ticket booth pier 售票亭 码头'],
    ['Sea lion on the red buoy','animal sea lion marine 海狮 动物 浮标'],
    ['Landing Cafe counter','coffee diner stools restaurant 咖啡馆 餐厅 吧台']
  ].map(([title,words],i)=>[i>>2,title,words]);
  function media(images){
    const sizes=[99,104,110,89,97,76,113,87,95,62,57,79,91,78,63,113,48,66,98,66,82,72,124,57,66,80,71,80,78,72,73,68];
    photos.forEach(([j,title,words],i)=>{
      const d=docs[j],k=[...d.k.filter(term=>j!==2||!/蜡|wax|flash|diorama/i.test(term)),...words.split(' '),title.toLowerCase()];
      const isBw=[7,20,23].includes(i),col=isBw?'gray':i<4||i>=12&&i<16?'green':[16,18,22,27,28,30].includes(i)?'blue':'brown';
      images.push({id:'coast09_'+i,site:d.site,t:title+' - '+d.t,d:d.host,u:d.u+'photos/'+i+'.jpg',src:'sites/coast/'+i+'.jpg',
        w:718,h:537,tw:144,th:108,kb:sizes[i]+'k',col,colors:[col],isBw,kind:'photo',lang:'en',ext:'jpg',subjects:k,k});
    });
    const d=docs[2];
    scenes.forEach((title,i)=>{
      const n=i+1,h=n===4?544:506,w=n===4?1280:762;
      const k=[...d.terms,title.toLowerCase(),'wax','figures','museum','flash','展馆','布景'];
      images.push({id:'cyclorama_'+n,site:d.site,t:title+' - '+d.t,d:d.host,u:d.u+'#scene-'+n,
        src:'sites/coast/art/view'+n+'.webp',w,h,tw:144,th:Math.round(144*h/w),
        kb:[82,106,127,183,122,106,150,105,103][i]+'k',col:'brown',colors:['brown'],isBw:false,
        kind:'photo',lang:'en',ext:'jpg',subjects:k,k});
    });
  }
  const scenes=['Across the Atlantic','Landfall','The Inlet','The Search','The Guide','Night Camp','The Spring','The Return','Florida Today'];
  function resolve(raw){
    const input=raw.trim().toLowerCase();
    const path=input.match(/^(?:https?:\/\/fractured-na-atlas\.vercel\.app)?\/?sites\/([a-z0-9]+)\/(?:index\.html)?(?:#(scene-[1-9]))?$/);
    if(path && docs.some(d=>d.site===path[1]))return {site:path[1],hash:path[1]==='spring360'&&path[2]?'#'+path[2]:''};
    const match=input.match(/^(?:https?:\/\/)?([^/?#\s]+)(?:\/(?:index\.html)?)?(?:#(scene-[1-9]))?$/);
    if(!match)return;
    const host=match[1].replace(/^www\./,'');
    const doc=docs.find(d=>d.host.replace(/^www\./,'')===host);
    if(doc)return {site:doc.site,hash:match[2]&&doc.site==='spring360'?'#'+match[2]:''};
  }
  // A shared regional term lists all four neighbors. A venue or street
  // address takes precedence, including when the region is typed first.
  const aliases=[
    '黑柏保护区|黑柏沼泽保护区|热泉群保护区|沼泽公园|黑柏沼泽公园|地热沼泽|黑柏热泉沼泽保护区|沼泽地|cypress preserve|black cypress preserve',
    '庞塞酒店|温泉酒店|温泉旅店|旅馆|酒店|酒店温泉|black cypress hotel|庞塞德莱昂酒店|ponce inn|ponce hotel|mineral baths hotel',
    '蜡像剧院|青春泉全景馆|青春泉蜡像|不老泉蜡像馆|全景蜡像馆|全景馆|waxwork|wax museum|fountain of youth museum',
    '湿地观测站|湿地站|观测站|野外站|notes from the gauge|field station',
    '民主雕像|民主雕塑|民主纪念像|民主碑|monument to democracy',
    '海港档案馆|港口档案馆|档案馆|港口档案|harbor archives|harbour archives',
    '地球之友|值班室|防空洞|friends of the globe|lamp watch|地球之友俱乐部',
    '游船|港口游船|港湾游览|游艇|游船公司|游船码头|harbor cruises|boat tours'
  ];
  const normalize=s=>s.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9\u3400-\u9fff]+/g,'');
  const regions=common.map(s=>s.split('|').map(normalize));
  const keys=docs.map((d,i)=>[...d.terms,d.short,d.address,d.address.split(',')[0],d.phone,...aliases[i].split('|')].map(normalize));
  function matches(q){
    const url=resolve(q);
    if(url)return [docs.findIndex(d=>d.site===url.site)];
    const term=normalize(q.replace(/(?:官网|官方网站|地址|地图|评论|门票|,?\s+(?:fl|ca|california|florida))\s*$/i,''));
    if(term.length<2||['美国','加州','佛罗里达','佛罗里达州','洛杉矶','losangeles','california','florida','hotel','museum','温泉'].includes(term))return [];
    const hits=[];
    keys.forEach((list,i)=>{
      const area=regions[i>>2];
      const exact=list.includes(term);
      const specific=list.filter(k=>!area.includes(k));
      const compound=specific.some(k=>term.length>k.length && (term.endsWith(k)&&area.includes(term.slice(0,-k.length))||term.startsWith(k)&&area.includes(term.slice(k.length))));
      const partial=(term.length>=4||/[\u3400-\u9fff]/.test(term))&&list.some(k=>k.startsWith(term)&&!/^\d+$/.test(term));
      if(exact||compound||partial)hits.push({i,rank:exact||compound?0:1});
    });
    return hits.sort((a,b)=>a.rank-b.rank).map(hit=>hit.i);
  }
  function find(q){return matches(q)[0]??-1}
  return {docs,photos,media,find,matches,resolve,scenes};
})();
