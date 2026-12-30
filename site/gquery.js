/* Shared late-2009 Google Search & Media query parser, bilingual alias expander,
 * entity/model protector, word-boundary matcher, intent detector, and spell suggester.
 */
(function () {
  'use strict';

  function isCJK(str) {
    var s = String(str || '');
    var cjk = (s.match(/[\u4e00-\u9fff]/g) || []).length;
    return cjk > 0 && cjk >= s.replace(/\s+/g, '').length * 0.25;
  }

  function hasCJK(str) {
    return /[\u4e00-\u9fff]/.test(String(str || ''));
  }

  // English stop words (ignored for core entity requirements when other terms exist)
  var STOP_EN = {
    the:1, a:1, an:1, and:1, or:1, but:1, in:1, on:1, at:1, to:1, for:1, of:1, with:1,
    by:1, from:1, is:1, are:1, was:1, were:1, be:1, been:1, am:1, do:1, does:1, did:1,
    have:1, has:1, had:1, can:1, could:1, will:1, would:1, should:1, may:1, might:1,
    i:1, you:1, he:1, she:1, it:1, we:1, they:1, my:1, your:1, his:1, her:1, our:1,
    this:1, that:1, these:1, those:1, what:1, which:1, who:1, how:1, why:1, when:1, where:1,
    please:1, help:1, me:1, about:1, into:1, out:1, up:1, down:1, just:1, very:1, really:1, vs:1
  };

  // Attribute / color / generic modifiers that cannot alone satisfy a multi-term entity query
  var MODIFIERS = {
    black:1, white:1, red:1, blue:1, green:1, yellow:1, orange:1, purple:1, pink:1, brown:1,
    gray:1, grey:1, silver:1, gold:1, golden:1, dark:1, light:1, bright:1, pale:1,
    cute:1, funny:1, cool:1, old:1, new:1, used:1, free:1, cheap:1, best:1, top:1,
    big:1, small:1, large:1, tiny:1, mini:1, hot:1, cold:1, rainy:1, night:1, dusk:1,
    morning:1, vintage:1, retro:1, classic:1, blurry:1, hd:1, hq:1, high:1, low:1,
    '2009':1, '2008':1, '2007':1, '2000s':1, photo:1, photos:1, picture:1, pictures:1,
    pic:1, pics:1, image:1, images:1,
    '黑':1, '黑色':1, '白':1, '白色':1, '红':1, '红色':1, '蓝':1, '蓝色':1, '绿':1, '绿色':1,
    '黄':1, '黄色':1, '紫':1, '紫色':1, '粉':1, '粉色':1, '灰':1, '灰色':1, '老':1, '旧':1,
    '新':1, '二手':1, '免费':1, '最新':1, '高清':1, '搞笑':1, '可爱':1, '经典':1, '实拍':1,
    '图片':1, '照片':1, '大图':1, '夜晚':1, '晚上':1, '深夜':1, '黄昏':1, '雨夜':1
  };

  // Multi-word compound entities & product models preserved during parsing
  var COMPOUNDS = [
    'windows 7', 'windows xp', 'windows vista', 'windows live messenger',
    'nokia n97', 'iphone 3gs', 'canon powershot', 'sony ericsson', 'xbox 360',
    'ps3 slim', 'playstation 3', 'counter strike', 'counter-strike', 'cs 1.6',
    'left 4 dead', 'left 4 dead 2', 'geforce 8800 gt', 'geforce 8800', 'geforce gts 250',
    'radeon hd 4770', 'toyota corolla', 'subaru outback', 'toyota prius', 'ford mustang',
    'dell inspiron', 'grundig g5', 'fender stratocaster', 'blue screen', 'blue screen of death',
    'internet cafe', 'world of warcraft', 'google chrome', 'google maps', 'google earth',
    'google translate', 'yahoo maps', 'yahoo finance', 'golden retriever', 'advice dog',
    'rage comic', 'epic fail', 'ms paint', 'clip art', 'web 2.0', 'pie chart',
    'golden gate', 'san francisco', 'los angeles', 'new york', 'salt lake city', 'salt lake',
    'yankee stadium', 'red cross', 'state guard', 'rolling outages', 'pacific exchange',
    'wilshire 5000', 'parking lot', 'gas station', 'lecture hall', 'food court',
    'garage sale', 'thrift store', 'bowling alley', 'check engine', 'power outage',
    'christmas tree', 'high school', 'shortwave radio', 'water cycle', 'light trails',
    'flip phone', 'used car', 'web hosting', 'photo printing', 'swimming pool',
    'back to school', 'street food', 'night market', 'best buy', 'strip mall',
    'black cat', 'tabby cat', 'orange cat', 'pet adoption', 'forum signature',
    'under construction', 'time until friday', 'i fixed it', 'i can haz',
    'gaming tournament', 'computer mouse', 'pc game', 'dvd-rom', 'cd-r', 'i-80', 'ca-99', '09-4a'
  ];

  // Strict model/brand tokens: when present in query, candidates must match them (or their alias)
  var MODEL_TOKENS = {
    n97:1, '3gs':1, ps3:1, xbox360:1, 'xbox 360':1, powershot:1, '8800gt':1, '8800':1,
    hd4770:1, gts250:1, winamp:1, cs16:1, 'cs 1.6':1, 'counter strike':1, 'counter-strike':1,
    corolla:1, outback:1, prius:1, mustang:1, inspiron:1, thinkpad:1, grundig:1, stratocaster:1,
    'windows 7':1, 'windows xp':1, vista:1, symbian:1, s60:1, wotlk:1, dota:1, cod4:1,
    discshelf:1, 'nokia n97':1, 'iphone 3gs':1, 'canon powershot':1, 'geforce 8800':1,
    '09-4a':1, 'i-80':1, 'ca-99':1, '7230':1, '7305':1, '11175':1
  };

  // Curated 2009 Chinese lexicon for longest-match CJK segmentation
  var ZH_DICT = [
    '泰式炒河粉', '泰国', '炒粉', '花生', '青柠', '东南亚菜', '东南亚菜系', '东南亚美食', '食物', '亚洲菜',
    '泰国菜', '泰餐', '泰式', '泰式炒粉', '泰式炒面', '餐饮', '菜肴', '旅游', '实拍', '冬阴功汤',
    '酸辣虾汤', '香茅', '冬阴功', '冬荫功', '东阴功', '酸辣汤', '青木瓜沙拉', '凉拌', '木瓜', '番茄',
    '沙拉', '凉菜', '芒果糯米饭', '椰奶', '甜点', '甜品', '糯米', '椰汁', '越南牛肉粉', '越南',
    '河粉', '牛肉', '米粉', '豆芽', '越南菜', '越南美食', '越南粉', '越式河粉', '牛肉粉', '越南春卷',
    '米纸', '鲜虾', '生春卷', '越式春卷', '春卷', '越南法棍', '三明治', '越南三明治', '法棍', '越南煎饼',
    '薄饼', '椰浆饭', '马来西亚', '米饭', '参巴', '鸡蛋', '南洋', '马新', '马来菜', '马来西亚菜',
    '叻沙', '新加坡', '咖喱面', '新加坡菜', '娘惹', '海南鸡饭', '白切鸡', '鸡饭', '辣椒螃蟹', '香辣蟹',
    '沙爹', '印尼', '烤肉串', '花生酱', '沙嗲', '鸡肉', '印尼菜', '印度尼西亚', '仁当牛肉', '炖牛肉',
    '椰浆', '巴东牛肉', '阿多波', '菲律宾', '油焖鸡', '菲律宾菜', '鱼汤米线', '缅甸', '鱼汤', '缅甸菜',
    '鱼粉', '黄油鸡', '印度', '奶油鸡', '咖喱', '南亚菜', '南亚菜系', '南亚美食', '印度菜', '印度料理',
    '印度咖喱', '奶油咖喱鸡', '印度烤饼', '蒜蓉', '面饼', '印度烤馕', '烤饼', '蒜香馕', '菠菜奶酪', '芝士',
    '奶豆腐', '菠菜', '印度奶酪', '扁豆汤', '黄扁豆', '豆子', '扁豆', '达尔', '玛萨拉多萨', '南印度',
    '脆饼', '印度煎饼', '多萨', '蒸米糕', '米饼', '米糕', '印度咖喱角', '炸三角', '薯仔', '咖喱角',
    '三角饺', '印度奶球', '糖浆', '古拉布贾蒙', '香料炖饭', '巴基斯坦', '手抓饭', '印度香饭', '南亚料理', '巴基斯坦菜',
    '比尔亚尼', '印度炒饭', '烤肉卷', '羊肉', '烤肉', '芥末鱼', '孟加拉', '芥末', '鲥鱼', '孟加拉菜',
    '孟加拉国', '芥末酱', '尼泊尔饺子', '尼泊尔', '蒸饺', '辣酱', '馍馍', '饺子', '碗形米饼', '斯里兰卡',
    '漏斗饼', '南亚风味', '斯里兰卡菜', '鸡蛋煎饼', '炒饼', '碎饼', '炒面饼', '印度奶茶', '香料', '马萨拉奶茶',
    '芒果酸奶', '拉西', '酸奶', '奶昔', '芒果拉西', '饮品', '台式烤箱', '电烤箱', '小烤箱', '烤面包',
    '电器', '小家电', '烤炉', '家用烤箱', '实物', '嵌入式烤箱', '烤架', '烤箱门', '热风烤箱', '对流烤箱',
    '热风循环', '风炉', '旋转烤箱', '转叉', '烤鸡', '烤鸡炉', '果汁机', '玻璃杯', '刀片', '果汁',
    '料理机', '搅拌器', '搅拌杯', '商业图', '商品', '产品', '商品图', '产品图', '破壁机', '高速搅拌机',
    '果昔', '高速破壁机', '破壁料理机', '榨汁机', '离心榨汁机', '胡萝卜', '榨汁器', '手持搅拌棒', '料理棒', '浓汤',
    '手持搅拌机', '厨师机', '不锈钢', '小电器', '揉面机', '和面机', '电动打蛋器', '手提搅拌机', '食物处理机', '切片机',
    '多功能料理机', '切菜机', '柑橘榨汁器', '橙汁', '橙子', '榨橙汁机', '压汁器', '面包机', '吐司', '家电',
    '家用电器', '华夫饼机', '格子饼', '松饼', '白饭', '慢炖锅', '电炖锅', '炖菜', '法式压滤壶', '法压壶',
    '法式咖啡壶', '咖啡粉', '器具', '咖啡器具', '冲泡', '法式滤压壶', '压滤壶', '摩卡壶', '铝壶', '意式摩卡壶',
    '手冲滤杯', '手冲咖啡', '滤纸', '咖啡滤杯', '滴滤', '虹吸壶', '虹吸咖啡', '虹吸式咖啡壶', '注水', '示例图',
    '咖啡冲泡', '意式咖啡机', '浓缩咖啡', '磨豆机', '咖啡豆', '手摇磨豆机', '咖啡磨', '拉花缸', '奶泡', '拉花',
    '平底烤盘', '烤盘', '饼干', '烤具', '饼干烤盘', '深烤盘', '烤肉盘', '烤肉架', '烤碗', '陶瓷',
    '焗烤', '玻璃烤盘', '玻璃器皿', '玛芬烤盘', '蛋糕模', '纸杯蛋糕', '模具', '烤模', '马芬模', '活底蛋糕模',
    '烘焙模具', '圆形', '蛋糕模具', '吐司模', '面包模具', '吐司盒', '面包烤盘', '挞盘', '派盘', '菊花模',
    '派模', '焙烤', '西餐', '烤制', '做法', '烹饪方式', '烘烤', '面包房', '食谱', '教学',
    '烤蔬菜', '肉类', '上火烤', '炙烤', '顶火', '上火炙烤', '烤三文鱼', '炭烤', '明火烤', '炭火烤',
    '烤牛排', '烧烤架', '转叉烤', '旋转烤', '猪肉', '叉烧', '烤猪肉', '烟熏', '熏烤', '排骨',
    '烟熏烤', '熏肉', '烤排骨', '慢烤', '低温烤', '烤牛肉', '温度计', '低温慢烤', '铁板煎烤', '大虾',
    '烤虾', '煎烤', '铁板烤', '纸包烤', '烘焙纸', '柠檬', '纸包鱼', '盐焗', '盐烤', '粗盐',
    '盐壳烤鱼', '盲烤', '空烤', '派皮', '烘焙豆', '盲烘', '烘焙石', '水浴烘烤', '水浴法', '布丁',
    '隔水烤', '隔水加热', '烤土豆', '奶酪焗', '焗烤土豆', '喷枪炙烤', '焦糖布丁', '喷枪', '火枪', '炙烧',
    '法式焦糖布丁', '多士炉', '吐司机', '烤吐司', '窑烤', '柴火烤', '披萨炉', '窑炉', '柴烧披萨', '压蒜器',
    '蒜泥', '厨房工具', '刨刀', '蔬菜', '刨丝器', '土豆', '削皮刀', '切片器', '刨片机', '刻度',
    '计量', '烘焙工具', '量勺', '量匙', '厨房秤', '机械秤', '面粉', '烤箱温度计', '裱花袋', '裱花嘴',
    '奶油', '烘焙用品', '木质', '硅胶刮刀', '刮板', '面糊', '面粉筛', '筛子', '铸铁锅', '煎锅',
    '锅具', '珐琅锅', '荷兰锅', '炖锅', '摩洛哥', '塔吉锅', '竹蒸笼', '蒸锅', '包子', '烈酒杯',
    '一口杯', '子弹杯', '小酒杯', '酒具', '酒杯', '杯子', '烈酒', '白酒杯', '烈酒小杯', '威士忌杯',
    '古典杯', '冰块', '低球杯', '威士忌酒杯', '白兰地杯', '干邑杯', '白兰地酒杯', '利口酒杯', '甜酒杯', '高脚杯',
    '香槟杯', '笛形杯', '细长杯', '气泡酒', '葡萄酒', '香槟酒杯', '香槟', '浅碟香槟杯', '碟形杯', '葡萄酒杯',
    '红酒杯', '波尔多杯', '红酒', '红葡萄酒杯', '红酒酒杯', '白葡萄酒杯', '白葡萄酒', '啤酒杯', '扎啤杯', '啤酒扎',
    '品脱杯', '黑啤', '小麦啤酒杯', '德国啤酒', '啤酒壶', '德国啤酒杯', '马提尼杯', '鸡尾酒杯', '橄榄', '调酒',
    '鸡尾酒', '玛格丽特杯', '盐边', '高球杯', '长饮杯', '爱尔兰咖啡杯', '咖啡杯', '簪花酒瓶', '酒瓶', '瓶口',
    '花枝', '吧台', '酒吧', '酒器', '瓶子', '花瓶', '瓶花', '瓶插花', '中式', '簪花',
    '花卉', '酒瓶装饰', '花饰酒瓶', '葡萄酒瓶', '花饰', '青花酒瓶', '瓷瓶', '白酒', '花纹', '白酒瓶',
    '雕花酒瓶', '酒塞', '玻璃酒瓶', '雕花', '醒酒器', '玻璃', '开瓶器', '海马刀', '软木塞', '冰桶',
    '酒架', '调酒壶', '雪克杯', '调酒工具', '量酒器', '盎司杯', '双头', '滤冰器', '捣棒', '薄荷',
    '清酒壶', '清酒杯', '日本酒', '酒壶', '黄酒坛', '绍兴酒', '酒坛', '红布', '扁酒壶', '随身酒壶',
    '自酿酒', '梅酒', '青梅', '浴盐', '海盐', '盐勺', '海贝', '洗浴', '沐浴', '洗澡',
    '泡澡', '浴盐罐', '海盐浴', '玫瑰浴盐', '花瓣浴', '泡澡盐', '薰衣草浴盐', '薰衣草', '紫色', '泡脚盐',
    '木盆', '泡脚', '足浴盐', '足盐', '沐浴球', '泡澡球', '入浴剂', '浴炸弹', '泡泡浴', '泡沫',
    '沐浴油', '浴油', '浴珠', '沐浴珠', '彩色', '手工皂', '肥皂', '洗澡用品', '清洁', '丝瓜络',
    '浴擦', '天然', '浴刷', '长柄刷', '木刷', '磨脚石', '去角质', '磨砂膏', '身体磨砂', '护理',
    '身体护理', '身体乳', '润肤乳', '护肤', '毛巾', '酒店', '香皂碟', '肥皂盒', '藤条香薰', '无火香薰',
    '香氛', '扩香瓶', '香薰', '香气', '香味', '香熏', '香薰用品', '室内香氛', '香薰棒', '扩香',
    '香氛瓶', '香薰蜡烛', '蜡烛', '香氛蜡烛', '香薰炉', '精油炉', '精油', '滴管', '香薰精油', '芳疗',
    '香水瓶', '喷雾', '香氛用品', '香水喷壶', '老式', '气囊', '试香纸', '小样', '固体香水', '香膏',
    '盒子', '固态香水', '干花', '熏香', '干花瓣', '香包', '香囊', '香袋', '线香', '焚香',
    '香插', '烟雾', '盘香', '香炉', '香盘', '芳香喷雾', '空气清新剂', '喷瓶', '家居', '香薰灯',
    '暖灯', '衣柜香片', '衣架', '香氛礼盒', '洗浴套装', '香薰礼盒', '洗护用品',
    '放大镜', '叶片', '显微镜', '载玻片', '双筒', '天文望远镜', '三脚架', '烧杯', '量筒', '试管',
    '木架', '酒精灯', '火焰', '天平', '砝码', '磁铁', '铁屑', '棱镜', '地球仪', '书桌',
    '太阳系', '行星', '化石', '菊石', '紫水晶', '矿石', '黄铁矿', '火山岩', '浮石', '针线盒',
    '线轴', '缝纫机', '布料', '毛线', '编织', '刺绣', '绣绷', '水彩', '颜料', '油画',
    '画架', '炭笔', '素描', '调色板', '刮刀', '陶轮', '陶泥', '陶罐', '陶器', '彩绘玻璃',
    '窗户', '马赛克', '瓷砖', '折纸', '纸鹤', '剪纸', '红纸', '印章', '印泥', '毛笔',
    '砚台', '育苗', '浇水壶', '花盆', '修枝剪', '树枝', '手推车', '泥土', '温室', '大棚',
    '菜园', '卷心菜', '稻田', '水稻', '麦田', '麦穗', '拖拉机', '农田', '收割机', '小麦',
    '干草捆', '草垛', '粮仓', '筒仓', '蜂箱', '鸡舍', '母鸡', '马厩', '奶牛', '牧场',
    '口红', '唇膏', '粉饼', '镜子', '眼影', '化妆刷', '香水', '玻璃瓶', '胸针', '珍珠',
    '手镯', '玉镯', '耳环', '银饰', '项链', '吊坠', '带扣', '领结', '礼服', '袖扣',
    '丝巾', '怀表', '表链', '双铃', '挂钟', '钟摆', '沙漏', '沙子', '水母', '海洋',
    '海星', '潮池', '海胆', '礁石', '海葵', '小丑鱼', '海马', '水草', '章鱼', '触手',
    '鳐鱼', '水族馆', '海龟', '珊瑚', '沙滩', '寄居蟹', '贝壳', '龙虾', '触须', '扇贝',
    '海狮', '码头', '海豚', '海浪', '鲸鱼', '鲸尾', '企鹅', '岩石', '营地', '防潮垫',
    '营灯', '煤油灯', '吊床', '指南针', '登山包', '登山杖', '山路', '绳索', '湖边', '鱼饵',
    '假饵', '渔网', '抄网', '浮漂', '钓具', '船桨', '潜水镜', '软盘', '磁盘', '刻录盘',
    '读卡器', '存储卡', '移动硬盘', '数据线', '水晶头', '天线', '拨号猫', '调制解调器', '网卡', '电路板',
    '内存条', '芯片', '风扇', '铝片', '扫描仪', '相片', '摄像头', '电脑夹式', '数位板', '手写笔',
    '喷墨', '面包店', '牛角包', '花店', '鲜花', '鱼市', '海鲜', '水果摊', '鞋匠', '修鞋',
    '裁缝', '量尺', '钟表匠', '手表', '理发师', '理发', '售票机', '车站', '行李转盘', '洗衣店',
    '烘干机', '邮局', '信箱', '录像带', '冲印店', '胶卷',
    '双彩虹', '冰瀑', '缆车', '索道', '胶片', '观景台', '土拨鼠', '鱼鹰', '航拍', '枯水期', '春汛', '下库利水电站', '售票亭', '纪念品', '监控', '发电机', '汽车旅馆', '旅行手册', '明信片', '望远镜', '摄像机',
    '哥伦比亚大瀑布群', '干瀑布', '虹雾岬', '北缘观景台', '大瀑布', '瀑布', '水电站',
    '邮件', '日历', '照片', '时钟', '计算器', '短信', '电话', '浏览器', '应用商店',
    '设置', '备忘录', '骰子游戏', '手电筒', '网络电台', '录音', '电子市场', '邮箱', '聊天',
    '拨号', '通讯录', '图库', '闹钟', '搜索', '记事本', '文件管理', '漱口杯', '牙线',
    '香皂', '浴球', '剃须刀', '梳子', '指甲剪', '毛巾架', '浴帘', '防滑垫', '浴袍',
    '马桶', '地漏', '卫生纸', '浴缸', '木桶浴', '按摩浴缸', '澡堂', '洗浴凳', '浴池',
    '更衣室', '露天温泉', '雪地温泉', '温泉旅馆', '足浴', '硫磺泉', '山谷温泉', '温泉出水口', '温泉池',
    '游泳池', '室内泳池', '戏水池', '庭院水池', '菜板', '菜刀', '削皮器', '磨刀石', '炒锅',
    '汤锅', '砂锅', '锅铲', '漏勺', '汤勺', '夹子', '量杯', '滤网', '擀面杖',
    '筷子', '饭碗', '茶壶', '便当盒', '水槽', '水龙头', '洗菜池', '洗手池', '拖把池',
    '洗衣池', '洗碗池', '橱柜', '中岛', '餐桌', '餐边柜', '烤箱', '燃气灶', '抽油烟机',
    '洗碗机', '搅拌机', '握寿司', '刺身', '寿司卷', '散寿司', '荞麦面', '乌冬面', '炒面',
    '天妇罗', '炸猪排', '章鱼烧', '大阪烧', '鳗鱼饭', '牛丼', '咖喱饭', '亲子丼', '味噌汤',
    '关东煮', '烤鸡串', '茶碗蒸', '淘米', '切葱', '削皮', '磨山葵', '卷寿司', '捏饭团',
    '包饺子', '打鸡蛋', '煎玉子烧', '炸虾', '煮面', '煎饺', '烤鱼', '炖肉', '蒸菜',
    '翻炒', '抹茶', '团子', '大福', '铜锣烧', '手机软件', '手机图标', '手机应用', '软件图标',
    '应用图标', '安卓图标', '苹果图标', '卫浴', '卫浴物品', '温泉', '泡温泉', '水池', '日料',
    '日本料理', '日式料理', '厨房家具', '厨房电器', '厨房家电', '寿司', '饭团', '玉子烧', '料理',
    '天然温泉',
    '麻雀', '刺猬', '野兔', '蜻蜓', '瓢虫', '蜜蜂', '蝴蝶', '青蛙', '乌龟', '螃蟹',
    '蜗牛', '猫头鹰', '狐狸', '浣熊', '蚂蚁', '蚱蜢', '甲虫', '螳螂', '芹菜', '茄子',
    '大蒜', '洋葱', '肉桂', '八角', '胡椒', '生姜', '煎蛋', '切菜', '揉面', '搅拌',
    '奶酪', '三文鱼', '牛排', '面包', '牛奶', '黄油', '蜂蜜', '小提琴', '大提琴', '竖琴',
    '长笛', '单簧管', '萨克斯', '小号', '长号', '圆号', '大号', '双簧管', '钢琴', '手风琴',
    '口琴', '电子琴', '铃鼓', '木琴', '棒球手套', '篮球架', '足球', '网球拍', '跳绳', '哨子',
    '秒表', '护膝', '冰鞋', '头盔', '泳镜', '潜水脚蹼', '冲浪板', '救生衣', '睡袋', '登山扣',
    '鱼竿', '客机', '直升机', '滑翔机', '热气球', '驾驶舱', '螺旋桨', '起落架', '机翼', '帆船',
    '渔船', '渡轮', '拖船', '货轮', '邮轮', '独木舟', '皮划艇', '船锚', '船舵', '浮标',
    '灯塔', '半岛', '海湾', '悬崖', '沙洲', '峡谷', '山谷', '瀑布', '洞穴', '沙丘',
    '火山', '冰川', '沼泽', '三角洲', '珊瑚礁', '海蚀拱门', '岩层', '龙卷风', '闪电', '彩虹',
    '动物', '昆虫', '食材', '烹饪', '乐器', '弦乐器', '管乐器', '打击乐器', '运动', '体育用品',
    '航空', '航海', '飞机', '船舶', '地貌', '地形', '自然风光', '自然现象', '乒乓球', '球拍',
    '篮筐', '手鼓', '萨克斯风', '潜水', '脚蹼', '飞机驾驶舱', '海岸线',
    '手腕', '脚踝', '膝盖', '肘部', '眉毛', '睫毛', '指甲', '拇指', '牙齿',
    '肩膀', '耳朵', '鼻子', '手掌', '脚趾', '血压计', '体温计', '听诊器', '拐杖',
    '绷带', '急救箱', '袖口', '纽扣', '衣领', '鞋带', '皮带', '雨靴', '拉链',
    '领带', '手套', '牛仔裤', '衬衫', '运动鞋', '袜子', '外套', '裙子', '棒球帽',
    '钱包', '手提包', '毛衣', '树皮', '树根', '松果', '橡子', '花瓣', '种子',
    '蕨类', '苔藓', '仙人掌', '向日葵', '枫叶', '竹子', '藤蔓', '蒲公英', '蘑菇',
    '棕榈树', '草坪', '幼苗', '荷花', '钳子', '砂纸', '螺母', '锤子', '扳手',
    '螺丝刀', '卷尺', '锯子', '电钻', '梯子', '工具箱', '焊接', '水管', '铁钉',
    '台钳', '锉刀', '水平尺', '美工刀', '铰链', '挂锁', '方向盘', '雨刷', '轮胎',
    '后视镜', '油门', '安全带', '刹车', '发动机', '仪表盘', '轮毂', '尾灯', '变速杆',
    '汽车电瓶', '火花塞', '散热器', '后备箱', '油箱盖', '前灯', '消声器', '减震器', '消防栓',
    '斑马线', '红绿灯', '路灯', '邮筒', '长椅', '井盖', '人行道', '停车计时器', '公交站',
    '电话亭', '路锥', '饮水台', '排水沟', '报箱', '车筐', '车链', '垃圾桶', '自动售货机',
    '人体', '身体部位', '人体与健康', '医疗用品', '医疗器械', '服装', '服饰', '衣物', '鞋子',
    '植物', '叶子', '树叶', '树木', '花朵', '五金工具', '工具', '汽车配件', '汽车零件',
    '汽车部件', '公共设施', '城市设施', '街景', '刹车片', '刹车盘', '雨刮器', '人行横道', '自行车筐',
    '自行车链条', '脚踏板', '车把', '链条', '滑雪板',
    '古董', '古玩', '中国古董', '中国古玩', '欧洲古董', '欧洲古玩', '西洋古董', '美国古董', '美国古玩',
    '古家具', '古董家具', '古典家具', '老家具', '东南亚古董', '南亚古董', '东南亚古玩', '南亚古玩',
    '东南亚', '南亚', '印度古董', '俄罗斯古董', '俄罗斯古玩', '俄国古董', '收藏品', '老物件',
    '青花瓷', '铜镜', '文房四宝', '紫砂壶', '景泰蓝', '圈椅', '留声机', '茶炊', '套娃', '圣像画',
    '教堂', '大教堂', '教堂内部', '东正教堂', '哥特', '哥特式', '哥特建筑', '哥特教堂', '哥特式教堂',
    '哥特式建筑', '玫瑰窗', '花窗玻璃', '彩色玻璃', '石像鬼', '修道院', '墓穴', '陵园', '墓园', '陵墓',
    '墓地', '地下墓穴', '公墓', '墓葬', '墓道', '石棺', '皇陵', '墓碑', '天使雕像',
    '家居用品', '生活用品', '日用品', '厨房用品', '厨房用具', '厨具', '厨房', '卧室用品', '客厅用品',
    '浴室用品', '浴室', '卫浴用品', '卫生间用品', '卫生间', '洗手间', '洗漱用品', '床上用品',
    '平底锅', '电饭锅', '电饭煲', '砧板', '打蛋器', '咖啡机', '咖啡壶', '烤面包机', '沥水架', '洗洁精',
    '床头柜', '床头灯', '收音机', '梳妆台', '枕头', '被套', '衣柜', '书架', '电风扇', '落地扇',
    '牙刷', '牙膏', '洗手液', '洗发水', '花洒', '沐浴露', '吹风机', '电吹风', '卷发棒', '洗衣机', '浴巾',
    '电视机', '电视柜', '遥控器', '电视遥控器', '茶几', '落地灯', '组合音响', '录音机', '抱枕', '靠垫',
    '怪核', '梦核', '空核', '阈限空间', '阈限', '水晶', '飞碟', '麦田怪圈', '全视之眼', '不明飞行物',
    '扫描件', '扫描', '老手稿', '旧手稿', '手稿', '神秘主义', '神秘学', '阴谋论', '阴谋', '超自然',
    '中文水印', '英文水印', '天涯社区', '百度贴吧', '太平洋电脑网', '昵图网', '塔罗牌', '炼金术',
    '台标', '角标', '电视台', '新闻台', '防盗链', '带宽超限', '斜水印', '底栏水印', '图床', '新浪博客', '网易相册', '百度空间',
    '转载', '转帖', '老照片', '新闻', '短波', '无线电', '网吧', '国民警卫队', '车队',
    '水果', '香蕉', '西瓜', '水果拼盘', '电脑桌', '英文', '网页截图', '网站截图',
    '网页模版', '网站模板', '网站模版', '商业水印图', '商业摄影', '商业', '摄影', '水印图', '模版图', '模板图',
    '模板', '模版', '集合', '图标集合', '图标集', '论坛表情', '教程', '水印', '图解',
    '梅克伦堡安全委员会', '太平洋交易所', '基列共和国', '萨克拉门托', '加利福尼亚',
    '无线电静默', '国民警卫队', '极速网吧', '中关村在线', '暴走漫画', '魔兽世界', '魔兽争霸',
    '反恐精英', '电脑装机', '虚拟主机', '翻盖手机', '数码冲印', '数码相机', '校园电台',
    '高清壁纸', '手机主题', '天气预报', '高速公路', '金门大桥', '保龄球馆', '滑板公园',
    '阶梯教室', '美食广场', '投币洗衣', '街头小吃', '反励志', '非主流', '抢沙发', '潜水员',
    '小黄鸭', '斗牛犬', '长颈鹿', '甜甜圈', '优惠券', '表情包', '剪贴画', '艺术字', '签名档',
    '签名条', '友情链接', '网页模板', '背景平铺', '展开图', '倒计时', '加油站', '便利店',
    '菜市场', '音像店', '报刊亭', '小卖部', '修车厂', '健身房', '图书馆', '洗衣房', '停车场',
    '大排档', '小吃摊', '烤冷面', '铁板烧', '冰红茶', '绿皮火车', '公交车', '检查站', '避难所',
    '收音机', '播放器', '显示器', '笔记本', '台式机', '路由器', '打印机', '洗衣机', '跑步机',
    '圣诞树', '储物柜', '上下铺', '居民楼', '旧金山', '洛杉矶', '芝加哥', '西雅图', '波特兰',
    '优胜美地', '天安门', '诺基亚', '索尼爱立信', '英伟达', '沃尔玛', '麦当劳', '肯德基',
    '中关村', '百脑汇', '淘宝网', '百度百科', '新京报', '电脑报', '二维码', '网吧', '网咖',
    '通宵', '包夜', '比赛', '海报', '争霸赛', '电竞', '鼠标', '键盘', '耳机', '光盘', '网线',
    '显卡', '主板', '电脑', '手机', '相机', '电视', '彩电', '冰箱', '微波炉', '游戏', '页游',
    '网游', '街机', '单机', '截图', '壁纸', '头像', '图标', '横幅', '广告', '弹窗', '水印',
    '表情', '梗图', '漫画', '涂鸦', '画图', '抠图', '教程', '评测', '样张', '扫描', '报纸',
    '杂志', '剪报', '传单', '告示', '通知', '停电', '限电', '短波', '频率', '气象', '新闻',
    '天气', '地图', '路线', '导航', '汇率', '翻译', '下载', '软件', '驱动', '系统', '蓝屏',
    '死机', '桌面', '博客', '论坛', '贴吧', '空间', '留言', '贺图', '勋章', '奖章', '奖杯',
    '披萨', '比萨', '汉堡', '拉面', '咖啡', '早餐', '煎饼', '培根', '烧烤', '烤串', '啤酒',
    '饮料', '烘焙', '面团', '美食', '餐厅', '快餐', '超市', '商场', '药房', '药店', '医院',
    '银行', '学校', '高中', '大学', '教室', '课桌', '黑板', '宿舍', '寝室', '办公室', '工位',
    '客厅', '卧室', '车库', '后院', '公园', '泳池', '操场', '跑道', '街道', '小巷', '夜市',
    '汽车', '二手车', '丰田', '花冠', '卡罗拉', '斯巴鲁', '野马', '火车', '铁路', '机场',
    '堵车', '交通', '公路', '路牌', '下雪', '冬天', '滑雪', '露营', '帐篷', '滑板', '跑步',
    '吉他', '架子鼓', '乐队', '摇滚', '演唱会', '音乐', '电影', '视频', '动漫', '二次元',
    '同人', '围巾', '背包', '淘宝', '促销', '特卖', '包邮', '折扣', '购物', '黑猫', '狸花猫',
    '猫咪', '金毛', '小狗', '流浪狗', '领养', '宠物', '松鼠', '仓鼠', '蝙蝠', '鸭子', '玫瑰',
    '樱桃', '饼图', '图表', '表格', '幻灯片', '电路图', '接线图', '说明书', '教科书', '水循环',
    '物理', '数学', '高考', '复习', '加州', '美国', '中国', '日本', '东京', '北京', '上海',
    '基列', '黑白', '铃声', '宽带', '服务器', '站长', '塞班', '索爱', '佳能', '苹果', '微软',
    '谷歌', '雅虎', '戴尔', '酷睿', '猫', '狗', '狼', '车', '房', '书', '茶', '酒', '肉', '菜'
  ];
  // Sort longest first for greedy longest-match segmentation
  ZH_DICT.sort(function (a, b) { return b.length - a.length; });
  var ZH_SET = {};
  for (var zi = 0; zi < ZH_DICT.length; zi++) ZH_SET[ZH_DICT[zi]] = 1;

  // Bilingual alias groups (bidirectional within each group)
  var ALIAS_GROUPS = [
    ['怪核','weirdcore'], ['梦核','dreamcore'], ['空核','阈限空间','liminal'],
    ['frutiger_aero','frutigeraero','frutiger'], ['扫描件','扫描','scans','scan'],
    ['老手稿','手稿','旧手稿','manuscript','manuscripts'], ['神秘主义','神秘学','occult','mysticism'],
    ['阴谋论','conspiracy'], ['飞碟','ufo','不明飞行物'],
    ['转载', '转帖', 'repost', 'reposted', 'reposts'],
    ['网页截图', '网站截图', 'website screenshot', 'web screenshot'],
    ['网页模板', '网页模版', '网站模板', '网站模版', 'web template'],
    ['模板', '模版', '模版图', '模板图', 'template'],
    ['水印图', '水印', 'watermark', 'watermarked'],
    ['internet cafe', 'netbar', 'cybercafe', 'lan center', '网吧', '网咖'],
    ['pizza', 'pepperoni pizza', '披萨', '比萨'],
    ['nokia', '诺基亚'],
    ['nokia n97', 'n97', '诺基亚n97'],
    ['iphone 3gs', '3gs', 'iphone', '苹果手机'],
    ['canon', '佳能'],
    ['canon powershot', 'powershot', '佳能相机'],
    ['sony ericsson', '索爱', '索尼爱立信'],
    ['black cat', '黑猫'],
    ['cat', 'kitten', 'kitty', 'tabby', 'lolcat', '猫', '猫咪', '狸花猫'],
    ['dog', 'puppy', 'doggy', '狗', '狗狗', '小狗'],
    ['bulldog', '斗牛犬'],
    ['golden retriever', '金毛'],
    ['hamster', '仓鼠'],
    ['squirrel', '松鼠'],
    ['giraffe', '长颈鹿'],
    ['bat', '蝙蝠'],
    ['duck', 'mallard', '鸭子', '小黄鸭'],
    ['wolf', '狼'],
    ['poster', 'flyer', '海报', '传单'],
    ['tournament', 'match', 'competition', '比赛', '争霸赛', '电竞'],
    ['coupon', 'discount', 'voucher', '优惠券', '折扣'],
    ['banner', 'ad', 'advertisement', '横幅', '广告', '通栏'],
    ['rage comic', 'fffuuu', '暴走漫画'],
    ['meme', 'lolcat', 'failblog', '梗图', '表情包'],
    ['emoticon', 'smiley', 'emoji', '表情', '表情包', '黄豆'],
    ['icon', 'icons', 'badge', 'button', '图标', '小图标', '勋章', '奖章'],
    ['avatar', '头像'],
    ['wallpaper', '壁纸', '桌面'],
    ['screenshot', '截图', '截屏'],
    ['clipart', 'clip art', '剪贴画'],
    ['ms paint', 'mspaint', '画图', '涂鸦'],
    ['computer', 'pc', 'desktop', '电脑', '台式机', '电脑桌'],
    ['laptop', 'notebook', 'thinkpad', 'inspiron', '笔记本', '笔记本电脑'],
    ['monitor', 'crt', 'lcd', '显示器'],
    ['mouse', 'computer mouse', '鼠标'],
    ['keyboard', '键盘'],
    ['graphics card', 'gpu', 'video card', 'geforce', 'radeon', '显卡'],
    ['headphones', 'headset', 'earbuds', 'earphones', '耳机'],
    ['printer', '打印机'],
    ['ethernet', 'rj45', 'cable', '网线'],
    ['cd', 'cd-r', 'dvd', 'dvd-rom', 'disc', '光盘', '刻录盘'],
    ['phone', 'cell phone', 'mobile', 'smartphone', 'flip phone', '手机', '翻盖手机'],
    ['camera', 'digital camera', '相机', '数码相机'],
    ['tv', 'television', 'crt tv', '电视', '彩电'],
    ['bsod', 'blue screen', 'blue screen of death', '蓝屏', '死机'],
    ['windows 7', 'win7'],
    ['windows xp', 'winxp', 'xp'],
    ['winamp', 'mp3 player', '播放器'],
    ['msn', 'windows live messenger', 'aim', '即时通讯', '聊天'],
    ['photoshop', 'ps', '抠图', '修图'],
    ['excel', 'pie chart', '饼图', '表格', '图表'],
    ['powerpoint', 'ppt', '幻灯片'],
    ['world of warcraft', 'wow', 'wotlk', '魔兽世界'],
    ['warcraft', 'dota', '魔兽争霸'],
    ['counter-strike', 'counter strike', 'cs 1.6', 'cs1.6', 'cs', '反恐精英'],
    ['xbox 360', 'xbox360', 'xbox'],
    ['ps3', 'ps3 slim', 'playstation', 'playstation 3'],
    ['arcade', '街机', '街机厅', '电玩城'],
    ['video game', 'pc game', 'gaming', 'game', '游戏', '网游', '页游'],
    ['download', 'freeware', 'shareware', '下载', '软件', '共享软件'],
    ['web hosting', 'server', 'idc', '虚拟主机', '服务器'],
    ['broadband', 'dsl', '宽带'],
    ['ringtone', 'ringtones', '铃声'],
    ['tutorial', 'guide', 'how to', '教程', '攻略'],
    ['review', '评测', '样张'],
    ['blog', '博客', '踩空间'],
    ['forum', 'bbs', 'tieba', '论坛', '贴吧'],
    ['qzone', 'feizhuliu', 'emo', 'qq空间', '非主流'],
    ['anime', 'manga', 'fanart', '动漫', '二次元', '同人'],
    ['taobao', '淘宝'],
    ['scarf', '围巾'],
    ['donut', 'doughnut', '甜甜圈'],
    ['burger', 'cheeseburger', '汉堡'],
    ['ramen', 'noodles', '拉面'],
    ['coffee', 'latte', '咖啡'],
    ['breakfast', 'pancakes', 'eggs', 'bacon', 'diner', '早餐', '煎饼', '餐厅'],
    ['barbecue', 'bbq', 'grill', 'skewers', '烧烤', '烤串', '大排档'],
    ['baking', 'bread', 'dough', '烘焙', '面团'],
    ['street food', 'snacks', '小吃摊', '烤冷面', '夜市'],
    ['drinks', 'iced tea', 'soda', '饮料', '冰红茶'],
    ['supermarket', 'grocery', 'walmart', 'safeway', '超市', '沃尔玛'],
    ['market', 'produce', '菜市场', '农贸市场'],
    ['shopping mall', 'food court', '商场', '美食广场'],
    ['pharmacy', 'cvs', 'walgreens', 'medicine', '药房', '药店', '药品'],
    ['gas station', 'fuel', 'gas', '加油站', '汽油', '油价'],
    ['parking lot', 'target', 'best buy', '停车场'],
    ['laundromat', 'laundry', 'washing machine', '洗衣房', '洗衣机'],
    ['classroom', 'lecture hall', 'chalkboard', '教室', '阶梯教室', '黑板', '课桌'],
    ['dorm', 'dormitory', 'bunk bed', '宿舍', '寝室'],
    ['high school', 'school', 'campus', '高中', '学校', '校园', '操场'],
    ['library', 'bookshelves', 'books', '图书馆', '书架'],
    ['office', 'cubicle', '办公室', '工位'],
    ['gym', 'treadmill', 'fitness', '健身房', '跑步机'],
    ['bowling', 'bowling alley', '保龄球', '保龄球馆'],
    ['skateboard', 'skatepark', '滑板', '滑板公园'],
    ['camping', 'tent', '露营', '帐篷'],
    ['ski', 'skiing', 'snowboard', '滑雪', '滑雪场'],
    ['swimming pool', 'pool', '泳池', '游泳池'],
    ['running', 'marathon', '跑步'],
    ['guitar', 'fender', 'stratocaster', '吉他'],
    ['drums', 'drum kit', '架子鼓'],
    ['band', 'rock', 'concert', '乐队', '摇滚', '演唱会'],
    ['ktv', 'karaoke', 'ktv', '唱歌'],
    ['music', '音乐'],
    ['car', 'sedan', 'auto', 'vehicle', 'minivan', '汽车', '轿车'],
    ['used car', '二手车'],
    ['toyota corolla', 'corolla', '花冠', '卡罗拉'],
    ['auto repair', 'mechanic', '修车厂', '汽修'],
    ['traffic', 'highway', 'freeway', 'i-80', 'ca-99', '堵车', '高速公路', '公路', '交通'],
    ['train', 'railway', 'freight', '火车', '绿皮火车', '铁路'],
    ['bus', 'transit', '公交车'],
    ['airport', 'flight', 'terminal', '机场', '登机口'],
    ['shortwave', 'radio', 'ham', 'swl', '短波', '收音机', '无线电'],
    ['newspaper', 'clipping', 'news', 'breaking news', '报纸', '新闻', '剪报'],
    ['magazine', '杂志', '电脑报'],
    ['newsstand', 'kiosk', '报刊亭'],
    ['textbook', 'water cycle', '教科书', '示意图'],
    ['schematic', 'wiring', 'wiring diagram', 'circuit', 'manual', '电路图', '接线图', '说明书'],
    ['weather', 'forecast', '天气', '天气预报'],
    ['map', 'maps', 'yahoo maps', 'directions', '地图', '路线', '导航'],
    ['bank', 'atm', '银行', '取款机'],
    ['power outage', 'rolling outages', 'outage', 'blackout', '停电', '限电'],
    ['checkpoint', '检查站'],
    ['emergency', 'red cross', 'shelter', '紧急', '避难所', '红十字'],
    ['christmas tree', 'christmas', 'xmas', '圣诞树', '圣诞节'],
    ['payphone', 'phone booth', '电话亭'],
    ['snow', 'winter', '下雪', '冬天'],
    ['apartment', 'residential building', '居民楼', '老小区'],
    ['tokyo', 'japan', 'izakaya', 'yakitori', '东京', '日本'],
    ['beijing', 'tiananmen', '北京', '天安门'],
    ['shanghai', 'bund', '上海', '外滩'],
    ['california', '加州', '加利福尼亚'],
    ['sacramento', '萨克拉门托'],
    ['san francisco', '旧金山'],
    ['gilead', '基列', '基列共和国'],
    ['stock', 'wilshire', 'pacific exchange', '股市', '股票', '太平洋交易所'],
    ['gold', 'bullion', '黄金', '金价'],
    ['black and white', 'monochrome', 'bw', '黑白'],
    ['clock', 'friday', '时钟', '倒计时'],
    ['garage sale', 'thrift store', 'goodwill', '车库甩卖', '旧货店', '二手'],
    ['ferris wheel', 'carnival', 'fair', '摩天轮', '游乐场', '嘉年华'],
    ['movie', 'dvd', '电影', '音像店']
  ];

  var ALIAS_MAP = {};
  (function () {
    for (var gi = 0; gi < ALIAS_GROUPS.length; gi++) {
      var grp = ALIAS_GROUPS[gi];
      for (var i = 0; i < grp.length; i++) {
        var a = grp[i].toLowerCase();
        if (!ALIAS_MAP[a]) ALIAS_MAP[a] = [];
        for (var j = 0; j < grp.length; j++) {
          if (i === j) continue;
          var b = grp[j].toLowerCase();
          if (ALIAS_MAP[a].indexOf(b) === -1) ALIAS_MAP[a].push(b);
        }
      }
    }
  })();

  // Hypernyms (gentle fallback category only — low weight, never overrides exact entity)
  var HYPERNYMS = {
    pizza: ['food'], burger: ['food'], cheeseburger: ['food'], ramen: ['food'], donut: ['food'],
    doughnut: ['food'], pancakes: ['food', 'breakfast'], breakfast: ['food'], bbq: ['food'],
    barbecue: ['food'], coffee: ['food'], '披萨': ['美食'], '汉堡': ['美食'], '拉面': ['美食'],
    '甜甜圈': ['美食'], '烧烤': ['美食'],
    cat: ['pet'], kitten: ['cat', 'pet'], tabby: ['cat', 'pet'], dog: ['pet'], puppy: ['dog', 'pet'],
    bulldog: ['dog', 'pet'], 'golden retriever': ['dog', 'pet'], hamster: ['pet'],
    '黑猫': ['猫', 'cat'], '狸花猫': ['猫', 'cat'], '斗牛犬': ['狗', 'dog'], '金毛': ['狗', 'dog'],
    n97: ['nokia', 'phone'], '3gs': ['iphone', 'phone'], powershot: ['canon', 'camera'],
    corolla: ['toyota', 'car'], prius: ['toyota', 'car'], outback: ['subaru', 'car'], mustang: ['ford', 'car'],
    '8800gt': ['nvidia', 'graphics card'], '8800': ['nvidia', 'graphics card'],
    'dota': ['warcraft', 'gaming'], 'cs 1.6': ['fps', 'gaming'], 'wow': ['mmorpg', 'gaming']
  };

  // Simple English singular/plural stemmer
  function stemEn(w) {
    if (!/^[a-z]{3,}$/.test(w)) return w;
    if (/(?:ss|us|is|news|bus|gas|cvs|css|gps|ios|dos|fps|bbs|vhs)$/.test(w)) return w;
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 4 && /(?:ches|shes|xes|zes|oes)$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/(?:ss|us|is)$/.test(w)) return w.slice(0, -1);
    return w;
  }

  function segmentCJK(span) {
    var out = [];
    var i = 0;
    var n = span.length;
    var unrecStart = -1;
    function flushUnrec(endIdx) {
      if (unrecStart < 0) return;
      var seg = span.slice(unrecStart, endIdx);
      unrecStart = -1;
      if (seg.length === 1) {
        out.push(seg);
      } else if (seg.length === 2) {
        out.push(seg);
      } else {
        for (var k = 0; k < seg.length - 1; k++) {
          var bg = seg.slice(k, k + 2);
          if (!/^(怎么|什么|为什么|请问|可以|有没有|是不是|应该|一下|一个|这个|那个|还是|或者|如果|但是|因为|所以)$/.test(bg)) {
            out.push(bg);
          }
        }
      }
    }
    while (i < n) {
      var matched = null;
      var maxLen = Math.min(10, n - i);
      for (var l = maxLen; l >= 2; l--) {
        var sub = span.slice(i, i + l);
        if (ZH_SET[sub]) { matched = sub; break; }
      }
      if (!matched && ZH_SET[span.charAt(i)]) {
        matched = span.charAt(i);
      }
      if (matched) {
        flushUnrec(i);
        out.push(matched);
        i += matched.length;
      } else {
        if (unrecStart < 0) unrecStart = i;
        i++;
      }
    }
    flushUnrec(n);
    return out;
  }

  function escRe(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  var _reCache = {};
  function hasWord(textLower, termLower) {
    if (!textLower || !termLower) return false;
    if (hasCJK(termLower)) {
      // Keep distinct regions separate even when one name contains the other.
      if (termLower.indexOf('南亚') === 0) textLower = textLower.replace(/东南亚/g, ' ');
      if (termLower === '印度') textLower = textLower.replace(/印度尼西亚/g, ' ');
      return textLower.indexOf(termLower) !== -1;
    }
    // ASCII / alphanumeric word boundary check
    var re = _reCache[termLower];
    if (!re) {
      var startB = /^[a-z0-9]/.test(termLower) ? '(?:^|[^a-z0-9])' : '';
      var endB = /[a-z0-9]$/.test(termLower) ? '(?:$|[^a-z0-9])' : '';
      re = new RegExp(startB + escRe(termLower) + endB);
      _reCache[termLower] = re;
    }
    return re.test(textLower);
  }

  function countWordHits(textLower, termLower) {
    if (!textLower || !termLower) return 0;
    if (hasCJK(termLower)) {
      var cnt = 0, pos = 0;
      while ((pos = textLower.indexOf(termLower, pos)) !== -1) { cnt++; pos += termLower.length; }
      return cnt;
    }
    var startB = /^[a-z0-9]/.test(termLower) ? '(?:^|[^a-z0-9])' : '';
    var endB = /[a-z0-9]$/.test(termLower) ? '(?:$|[^a-z0-9])' : '';
    var re = new RegExp(startB + escRe(termLower) + '(?=' + (endB ? '[^a-z0-9]|$' : '') + ')', 'g');
    var m = textLower.match(re);
    return m ? m.length : 0;
  }

  function detectIntent(parsed) {
    var norm = parsed.cleanNorm;
    var intents = {};
    if (parsed.models.length > 0 || /\b(review|spec|specs|price|unboxing|camera|phone|laptop|gpu|评测|报价|参数|手机|显卡|相机|笔记本)\b/i.test(norm)) {
      intents.product = true;
    }
    if (/\b(download|freeware|shareware|driver|drivers|crack|patch|torrent|mirror|下载|软件|驱动)\b/i.test(norm)) {
      intents.download = true;
    }
    if (/\b(weather|forecast|temperature|rain|snow|storm|天气|预报|暴雨|气温)\b/i.test(norm)) {
      intents.weather = true;
    }
    if (/\b(meme|memes|funny|lolcat|fail|failblog|comic|rage|joke|smiley|emoticon|gif|梗图|搞笑|暴走漫画|表情|表情包|抢沙发)\b/i.test(norm)) {
      intents.meme = true;
    }
    if (/\b(poster|flyer|banner|ad|advertisement|coupon|promo|sale|海报|横幅|广告|优惠券|促销|传单)\b/i.test(norm)) {
      intents.poster = true;
    }
    if (/\b(tutorial|guide|how to|tips|diagram|schematic|教程|攻略|示意图|电路图)\b/i.test(norm)) {
      intents.tutorial = true;
    }
    if (/\b(wallpaper|background|theme|avatar|icon|icons|壁纸|桌面|头像|图标|主题)\b/i.test(norm)) {
      intents.graphic = true;
    }
    if (/\b(news|breaking|headline|newspaper|新闻|报纸|突发)\b/i.test(norm)) {
      intents.news = true;
    }
    if (/millington|memphis|convoy|09-4a|gilead|capitol|nuclear|wwv|fort collins|ration|checkpoint|artcc|eam|outage|rolling outages|state guard|基列|米林顿|核爆|车队|配给|紧急指令|戒严|庇护所|难民|停电|限电|检查站/i.test(norm)) {
      intents.lore = true;
    }
    return intents;
  }

  function parse(rawInput) {
    var raw = String(rawInput || '').trim();
    var nfkc = raw.normalize ? raw.normalize('NFKC') : raw;
    var norm = nfkc.toLowerCase().replace(/\s+/g, ' ').trim();
    var cjk = isCJK(nfkc);

    var sites = [];
    var filetypes = [];
    var excludes = [];
    var phrases = [];

    // 1. Extract site: and filetype:/ext: operators
    var work = norm.replace(/(?:^|\s)site:([^\s"]+)/gi, function (_, dom) {
      var d = dom.replace(/^https?:\/\//i, '').replace(/\/.*$/, '').toLowerCase();
      if (d) sites.push(d);
      return ' ';
    });
    work = work.replace(/(?:^|\s)(?:filetype|ext):([a-z0-9]{2,5})\b/gi, function (_, ext) {
      var e = ext.toLowerCase();
      if (e === 'jpeg') e = 'jpg';
      filetypes.push(e);
      return ' ';
    });

    // 2. Extract excluded phrases -"..." and quoted phrases "..."
    work = work.replace(/(?:^|\s)-"([^"]+)"/g, function (_, ph) {
      var p = ph.trim().replace(/\s+/g, ' ');
      if (p) excludes.push(p);
      return ' ';
    });
    work = work.replace(/"([^"]+)"/g, function (_, ph) {
      var p = ph.trim().replace(/\s+/g, ' ');
      if (p) phrases.push(p);
      return ' ';
    });

    // 3. Extract excluded tokens -word (only when hyphen is preceded by start or whitespace)
    work = work.replace(/(?:^|\s)-([a-z0-9\u4e00-\u9fff][a-z0-9\u4e00-\u9fff._-]*)/gi, function (_, ex) {
      if (ex && ex.length >= 1) excludes.push(ex.toLowerCase());
      return ' ';
    });

    var cleanNorm = work.replace(/\s+/g, ' ').trim();
    // Combine phrases + cleanNorm for tokenization
    var tokSource = (phrases.join(' ') + ' ' + cleanNorm).trim();

    // 4. Detect compound entities/models
    var compounds = [];
    var models = [];
    var seenModel = {};
    for (var ci = 0; ci < COMPOUNDS.length; ci++) {
      var cp = COMPOUNDS[ci];
      if (hasWord(tokSource, cp)) {
        compounds.push(cp);
        if (MODEL_TOKENS[cp] && !seenModel[cp]) {
          seenModel[cp] = 1;
          models.push(cp);
        }
      }
    }

    // 5. Tokenize remaining text (preserving model hyphens/dots like cs1.6, i-80, cd-r, 09-4a)
    var rawTokens = [];
    var reTok = /[\u4e00-\u9fff]+|[a-z0-9]+(?:[.-][a-z0-9]+)*/gi;
    var m;
    while ((m = reTok.exec(tokSource)) !== null) {
      var tok = m[0].toLowerCase();
      if (hasCJK(tok)) {
        var segs = segmentCJK(tok);
        for (var si = 0; si < segs.length; si++) rawTokens.push(segs[si]);
      } else {
        rawTokens.push(tok);
      }
    }

    // Deduplicate while preserving order
    var terms = [];
    var seenT = {};
    var isLong = rawTokens.length > 6 || cleanNorm.length > 28;
    for (var ti = 0; ti < rawTokens.length; ti++) {
      var tk = rawTokens[ti];
      // A trailing 图 in queries like PPT图 is a suffix, not an independent subject.
      if (!tk || (tk === '图' && ti > 0 && ti === rawTokens.length - 1)) continue;
      if (!hasCJK(tk) && tk.length === 1 && !/^\d$/.test(tk)) continue;
      if (isLong && STOP_EN[tk]) continue;
      if (!seenT[tk]) {
        seenT[tk] = 1;
        terms.push(tk);
      }
      if (MODEL_TOKENS[tk] && !seenModel[tk]) {
        seenModel[tk] = 1;
        models.push(tk);
      }
    }
    // Fallback if all terms were stop words
    if (!terms.length && rawTokens.length) {
      for (var fi = 0; fi < rawTokens.length; fi++) {
        if (!seenT[rawTokens[fi]]) { seenT[rawTokens[fi]] = 1; terms.push(rawTokens[fi]); }
      }
    }

    // 6. Identify core entity terms vs modifiers (e.g. "black cat" -> core=['cat'], mod=['black'])
    var coreTerms = [];
    var modifiers = [];
    for (var k = 0; k < terms.length; k++) {
      var t = terms[k];
      if (STOP_EN[t]) continue;
      if (MODIFIERS[t]) modifiers.push(t);
      else coreTerms.push(t);
    }
    // If query consists ONLY of modifiers (e.g., searching "2009" or "black" or "funny"), treat them as core
    if (!coreTerms.length) {
      coreTerms = terms.slice();
      modifiers = [];
    }

    // 7. Build stratified expansion for every term (and compound)
    var expansions = [];
    var allUnits = compounds.concat(terms);
    var seenUnit = {};
    for (var ui = 0; ui < allUnits.length; ui++) {
      var u = allUnits[ui];
      if (seenUnit[u]) continue;
      seenUnit[u] = 1;
      var exact = [u];
      var st = stemEn(u);
      if (st !== u) exact.push(st);
      var aliases = (ALIAS_MAP[u] || []).slice();
      if (st !== u && ALIAS_MAP[st]) {
        for (var ai = 0; ai < ALIAS_MAP[st].length; ai++) {
          if (aliases.indexOf(ALIAS_MAP[st][ai]) === -1) aliases.push(ALIAS_MAP[st][ai]);
        }
      }
      var hypers = (HYPERNYMS[u] || HYPERNYMS[st] || []).slice();
      expansions.push({
        term: u,
        isCompound: compounds.indexOf(u) !== -1,
        isModel: !!seenModel[u],
        isCore: coreTerms.indexOf(u) !== -1 || compounds.indexOf(u) !== -1,
        isModifier: modifiers.indexOf(u) !== -1,
        exact: exact,
        aliases: aliases,
        hypernyms: hypers
      });
    }

    var parsed = {
      raw: raw,
      norm: norm,
      cleanNorm: cleanNorm,
      cjk: cjk,
      sites: sites,
      filetypes: filetypes,
      excludes: excludes,
      phrases: phrases,
      compounds: compounds,
      models: models,
      terms: terms,
      coreTerms: coreTerms,
      modifiers: modifiers,
      expansions: expansions,
      hasOperators: !!(sites.length || filetypes.length || excludes.length || phrases.length)
    };
    parsed.intents = detectIntent(parsed);
    return parsed;
  }

  // Levenshtein edit distance (bounded)
  function editDist(a, b, maxD) {
    var la = a.length, lb = b.length;
    if (Math.abs(la - lb) > maxD) return maxD + 1;
    var prev = new Array(lb + 1);
    var curr = new Array(lb + 1);
    for (var j = 0; j <= lb; j++) prev[j] = j;
    for (var i = 1; i <= la; i++) {
      curr[0] = i;
      var rowMin = curr[0];
      for (var j2 = 1; j2 <= lb; j2++) {
        var cost = a.charCodeAt(i - 1) === b.charCodeAt(j2 - 1) ? 0 : 1;
        curr[j2] = Math.min(prev[j2] + 1, curr[j2 - 1] + 1, prev[j2 - 1] + cost);
        if (curr[j2] < rowMin) rowMin = curr[j2];
      }
      if (rowMin > maxD) return maxD + 1;
      var tmp = prev; prev = curr; curr = tmp;
    }
    return prev[lb];
  }

  function looksLikeGibberishOrCode(tok) {
    if (!tok || tok.length < 3) return true;
    if (/\d/.test(tok)) return true; // skip model numbers / numeric codes like n97, zzxq91873
    if (/https?:|\.com|\.org|\.net|\.gov/i.test(tok)) return true;
    // Pure ASCII with > 4 consecutive consonants or no vowels at all (like zzxq)
    if (/^[a-z]+$/.test(tok)) {
      if (!/[aeiouy]/.test(tok)) return true;
      if (/[^aeiouy]{5,}/.test(tok)) return true;
    }
    return false;
  }

  function suggest(parsed, vocabList, vocabSet) {
    if (!parsed || parsed.hasOperators || !parsed.terms.length || !vocabList || !vocabList.length) return null;
    if (parsed.terms.length > 5) return null;
    // Never suggest for URLs, numbers, or gibberish codes
    if (/^https?:\/\/|\.[a-z]{2,4}(\/|$)/i.test(parsed.raw)) return null;
    var changed = false;
    var outParts = [];
    for (var i = 0; i < parsed.terms.length; i++) {
      var tk = parsed.terms[i];
      if (hasCJK(tk) || vocabSet[tk] || vocabSet[stemEn(tk)] || STOP_EN[tk] || looksLikeGibberishOrCode(tk)) {
        outParts.push(tk);
        continue;
      }
      var maxD = tk.length <= 4 ? 1 : 2;
      var best = null, bestD = maxD + 1;
      for (var vi = 0; vi < vocabList.length; vi++) {
        var cand = vocabList[vi];
        if (cand.length < 3 || hasCJK(cand)) continue;
        if (cand.charAt(0) !== tk.charAt(0) && tk.length <= 5) continue;
        var d = editDist(tk, cand, maxD);
        if (d < bestD) {
          bestD = d;
          best = cand;
          if (d === 1) break;
        }
      }
      if (best && best !== tk) {
        outParts.push(best);
        changed = true;
      } else {
        outParts.push(tk);
      }
    }
    if (!changed) return null;
    var sug = outParts.join(' ');
    return sug.toLowerCase() === parsed.cleanNorm ? null : sug;
  }

  function matchSite(urlOrHost, siteFilter) {
    if (!siteFilter) return true;
    var u = String(urlOrHost || '').toLowerCase().replace(/^https?:\/\//, '');
    var host = u.split('/')[0];
    var sf = siteFilter.toLowerCase();
    return host === sf || (host.length > sf.length && host.slice(-(sf.length + 1)) === '.' + sf);
  }

  function matchFiletype(urlOrExt, extFilter) {
    if (!extFilter) return true;
    var ef = extFilter.toLowerCase();
    if (ef === 'jpeg') ef = 'jpg';
    var u = String(urlOrExt || '').toLowerCase();
    if (u === ef) return true;
    if (ef === 'jpg' && (u === 'jpeg' || /\.jpe?g(?:$|[?#])/.test(u))) return true;
    if (ef === 'htm' && /\.html?(?:$|[?#])/.test(u)) return true;
    if (ef === 'html' && /\.html?(?:$|[?#])/.test(u)) return true;
    return new RegExp('\\.' + escRe(ef) + '(?:$|[?#])').test(u);
  }

  window.GQUERY = {
    parse: parse,
    isCJK: isCJK,
    hasCJK: hasCJK,
    stemEn: stemEn,
    hasWord: hasWord,
    countWordHits: countWordHits,
    suggest: suggest,
    matchSite: matchSite,
    matchFiletype: matchFiletype,
    STOP_EN: STOP_EN,
    MODIFIERS: MODIFIERS,
    MODEL_TOKENS: MODEL_TOKENS
  };
})();
