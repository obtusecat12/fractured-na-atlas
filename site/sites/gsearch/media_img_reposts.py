"""Authentic late-2009 multi-host repost variants & resource-state specs for Google Images 2009.

Each entry references a canonical base image (`base`) and shares its `clusterId`,
representing real 2009 web behavior:
- Same image reposted across forums, portals, blogs & free image hosts at different
  resolutions, filenames, crops, JPEG re-compression levels, or Chinese portal watermarks
- Authentic resource failure states (driven by per-resource `status` + `failMode`, NEVER
  hardcoded to fixed grid slots):
  * `pb`        - Photobucket 2009 "Look who's popular! Bandwidth Exceeded"
  * `is`        - ImageShack 2009 "Direct linking not permitted"
  * `baidu`     - 百度空间 2009 "此图片来自百度空间，未经允许不可引用"
  * `163`       - 网易相册/博客 2009 "此图片来自网易相册，禁止外部网站直接引用"
  * `sina`      - 新浪博客 2009 "此图片仅限新浪博客内部访问"
  * `404`       - Chrome 3.0 broken-image icon in grid / Apache 2.2 404 Not Found in imgres
  * `geocities` - Yahoo! GeoCities closed Oct 26, 2009 (10 days before Nov 5, 2009!)
  * `fcc`       - Worldbuilding lore: 403 Forbidden (FCC Emergency Directive 09-4A)
"""

REPOST_SPECS = [
    # --- Nokia N97 ---
    {
        'base': 'nokia_n97', 'suffix': 'zol',
        't': 'nokia_n97_0907.jpg - 诺基亚N97真机开箱评测实拍图',
        'd': 'img2.zol.com.cn', 'u': 'img2.zol.com.cn/product/31/842/ceN97k2p1Q.jpg',
        'w': 600, 'h': 450, 'kb': '44k', 'lang': 'zh',
        'wm': 'zol.com.cn', 'q': 34, 'crop': (0.04, 0.04, 0.96, 0.96),
    },
    {
        'base': 'nokia_n97', 'suffix': 'pb',
        't': 'n97_unboxing_03.jpg - My new Nokia N97 slider phone!',
        'd': 'i248.photobucket.com', 'u': 'i248.photobucket.com/albums/gg192/symbianfan09/n97_unboxing_03.jpg',
        'w': 500, 'h': 375, 'kb': '38k', 'lang': 'en',
        'status': 'pb', 'failMode': 'remote',
    },

    # --- Apple iPhone 3GS ---
    {
        'base': 'iphone_3gs', 'suffix': 'pconline',
        't': 'iphone3gs_16g_black.jpg - 苹果iPhone 3GS港版真机图赏',
        'd': 'img0.pconline.com.cn', 'u': 'img0.pconline.com.cn/pconline/0906/24/1689201_3gs.jpg',
        'w': 640, 'h': 480, 'kb': '51k', 'lang': 'zh',
        'wm': 'pconline.com.cn', 'q': 35,
    },
    {
        'base': 'iphone_3gs', 'suffix': 'is_thumb',
        't': 'iphone3gs_box_09.jpg - iPhone 3GS 16GB Black launch day',
        'd': 'img194.imageshack.us', 'u': 'img194.imageshack.us/img194/7712/iphone3gsbox09.jpg',
        'w': 800, 'h': 600, 'kb': '67k', 'lang': 'en',
        'status': 'is', 'failMode': 'thumb',
    },

    # --- Canon PowerShot ---
    {
        'base': 'canon_powershot', 'suffix': 'flickr',
        't': 'powershot_sd1100_front.jpg - Canon PowerShot digital camera',
        'd': 'farm4.static.flickr.com', 'u': 'farm4.static.flickr.com/3412/3821904412_a91b2c.jpg',
        'w': 500, 'h': 415, 'kb': '36k', 'lang': 'en',
        'q': 34, 'crop': (0.05, 0.03, 0.95, 0.97),
    },
    {
        'base': 'canon_powershot', 'suffix': '404',
        't': 'canon_powershot_review_pic2.jpg - Compact camera buying guide 2009',
        'd': 'members.tripod.com', 'u': 'members.tripod.com/digicam_reviews09/canon_powershot_review_pic2.jpg',
        'w': 640, 'h': 531, 'kb': '49k', 'lang': 'en',
        'status': '404', 'failMode': 'remote',
    },

    # --- Windows 7 PC ---
    {
        'base': 'windows7_pc', 'suffix': 'pb_thumb',
        't': 'win7_rc_desk_setup.jpg - Windows 7 RC1 desktop setup',
        'd': 'i218.photobucket.com', 'u': 'i218.photobucket.com/albums/cc84/pcmodder09/win7_rc_desk_setup.jpg',
        'w': 640, 'h': 428, 'kb': '47k', 'lang': 'en',
        'status': 'pb', 'failMode': 'thumb',
    },
    {
        'base': 'windows7_pc', 'suffix': 'baidu',
        't': 'win7_ultimate_cn.jpg - Windows 7旗舰版正式版装机实拍',
        'd': 'hiphotos.baidu.com', 'u': 'hiphotos.baidu.com/win7fans/pic/item/8c4a9120e3f2b711.jpg',
        'w': 550, 'h': 368, 'kb': '39k', 'lang': 'zh',
        'status': 'baidu', 'failMode': 'remote',
    },

    # --- PlayStation 3 Slim & Xbox 360 ---
    {
        'base': 'ps3_slim', 'suffix': 'tgbus',
        't': 'ps3_slim_120g_02.jpg - PS3 Slim薄版120G主机评测图',
        'd': 'att.bbs.tgbus.com', 'u': 'att.bbs.tgbus.com/attachments/200909/ps3_slim_120g_02.jpg',
        'w': 500, 'h': 455, 'kb': '41k', 'lang': 'zh',
        'wm': 'bbs.tgbus.com', 'q': 34,
    },
    {
        'base': 'xbox360_console', 'suffix': 'tinypic',
        't': 'xbox360_elite_jasper.jpg - Xbox 360 Jasper board console',
        'd': 'i35.tinypic.com', 'u': 'i35.tinypic.com/2m48k9c.jpg',
        'w': 480, 'h': 314, 'kb': '31k', 'lang': 'en',
        'q': 30,
    },

    # --- Pizza (pepperoni_pizza, b1_070, web_120) ---
    {
        'base': 'pepperoni_pizza', 'suffix': 'blog',
        't': 'friday_pizza_night.jpg - Homemade pepperoni pizza recipe',
        'd': '2.bp.blogspot.com', 'u': '2.bp.blogspot.com/_k9A1x/St04mP2qI/AAAAAAAAA2c/s400/friday_pizza_night.jpg',
        'w': 400, 'h': 203, 'kb': '24k', 'lang': 'en',
        'q': 30, 'crop': (0.06, 0.02, 0.94, 0.98),
    },
    {
        'base': 'pepperoni_pizza', 'suffix': 'pb_thumb',
        't': 'IMG_3012_pizza.jpg - Large pepperoni cheese pizza',
        'd': 'i264.photobucket.com', 'u': 'i264.photobucket.com/albums/ii110/foodie_dave/IMG_3012_pizza.jpg',
        'w': 800, 'h': 406, 'kb': '58k', 'lang': 'en',
        'status': 'pb', 'failMode': 'thumb',
    },
    {
        'base': 'b1_070', 'suffix': 'sina',
        't': 'pizza_box_xbox_09.jpg - 周末宅家吃披萨打游戏实拍',
        'd': 's12.sinaimg.cn', 'u': 's12.sinaimg.cn/middle/5e81a904g76c21a09.jpg',
        'w': 490, 'h': 368, 'kb': '34k', 'lang': 'zh',
        'status': 'sina', 'failMode': 'remote',
    },
    {
        'base': 'web_120', 'suffix': '404_thumb',
        't': 'tonys_pizza_coupon_oct09.jpg - Printable $2 Off Pizza Coupon',
        'd': 'www.geocities.com', 'u': 'www.geocities.com/sacramentodeals/tonys_pizza_coupon_oct09.jpg',
        'w': 520, 'h': 340, 'kb': '42k', 'lang': 'en',
        'status': 'geocities', 'failMode': 'thumb',
    },

    # --- Black Cat & Tabby Cat ---
    {
        'base': 'black_cat', 'suffix': 'flickr',
        't': 'DSC01842_shadow_cat.jpg - My black cat Shadow on the rug',
        'd': 'farm3.static.flickr.com', 'u': 'farm3.static.flickr.com/2519/3984120194_4f21c8.jpg',
        'w': 500, 'h': 667, 'kb': '43k', 'lang': 'en',
        'q': 34, 'crop': (0.04, 0.05, 0.96, 0.95),
    },
    {
        'base': 'black_cat', 'suffix': 'pb_thumb',
        't': 'black_kitty_2009.jpg - Cute black cat close up',
        'd': 'i194.photobucket.com', 'u': 'i194.photobucket.com/albums/z42/kitty_lover99/black_kitty_2009.jpg',
        'w': 600, 'h': 800, 'kb': '52k', 'lang': 'en',
        'status': 'pb', 'failMode': 'thumb',
    },
    {
        'base': 'tabby_cat', 'suffix': 'tieba',
        't': 'orange_cat_couch.jpg - 家里的大橘猫趴沙发上睡觉',
        'd': 'imgsrc.baidu.com', 'u': 'imgsrc.baidu.com/forum/pic/item/7b2c9a1204f81a33.jpg',
        'w': 480, 'h': 853, 'kb': '46k', 'lang': 'zh',
        'wm': 'tieba.baidu.com', 'q': 32,
    },
    {
        'base': 'tabby_cat', 'suffix': '163_thumb',
        't': 'cat_20090819.jpg - 网易相册 我家橘猫日常照片',
        'd': 'img.bimg.126.net', 'u': 'img.bimg.126.net/photo/k8LmP2xQ91aB==/481920112.jpg',
        'w': 500, 'h': 889, 'kb': '51k', 'lang': 'zh',
        'status': '163', 'failMode': 'thumb',
    },

    # --- Netbar / Internet Cafe (b1_035, b1_040, web_116) ---
    {
        'base': 'b1_035', 'suffix': 'mop',
        't': 'wangba_wow_2009.jpg - 昨晚网吧通宵包夜刷魔兽副本实拍',
        'd': 'p.mop.com', 'u': 'p.mop.com/2009/10/14/wangba_wow_2009.jpg',
        'w': 600, 'h': 450, 'kb': '42k', 'lang': 'zh',
        'wm': 'mop.com', 'q': 30, 'crop': (0.03, 0.03, 0.97, 0.97),
    },
    {
        'base': 'b1_035', 'suffix': 'baidu_thumb',
        't': 'DSC00814_repost.jpg - 百度空间 2009网吧包夜现场照片',
        'd': 'hiphotos.baidu.com', 'u': 'hiphotos.baidu.com/netbar09/pic/item/a912f04e82b1c3.jpg',
        'w': 640, 'h': 480, 'kb': '48k', 'lang': 'zh',
        'status': 'baidu', 'failMode': 'thumb',
    },
    {
        'base': 'b1_040', 'suffix': 'tianya',
        't': 'netbar_wc3_2009.jpg - 天涯社区 实拍大学城门口网吧打魔兽',
        'd': 'img3.laibafile.cn', 'u': 'img3.laibafile.cn/p/m/19482710.jpg',
        'w': 580, 'h': 435, 'kb': '39k', 'lang': 'zh',
        'wm': 'bbs.tianya.cn', 'q': 31,
    },
    {
        'base': 'web_116', 'suffix': 'tieba',
        't': 'jisu_wangba_dota_poster.jpg - 极速网吧周末DOTA争霸赛宣传海报转发',
        'd': 'imgsrc.baidu.com', 'u': 'imgsrc.baidu.com/forum/pic/item/e2918c04d1a38b12.jpg',
        'w': 360, 'h': 480, 'kb': '34k', 'lang': 'zh',
        'wm': 'tieba.baidu.com', 'q': 32,
    },
    {
        'base': 'web_116', 'suffix': '163',
        't': 'wangba_match_2009.jpg - 极速网吧周末争霸赛海报（网易博客转载）',
        'd': 'img.bimg.126.net', 'u': 'img.bimg.126.net/photo/j9aK2cLp01==/73910284.jpg',
        'w': 480, 'h': 640, 'kb': '52k', 'lang': 'zh',
        'status': '163', 'failMode': 'remote',
    },

    # --- Rage Comic / Memes (web_132, web_131, web_135, web_147) ---
    {
        'base': 'web_132', 'suffix': 'tianya',
        't': 'rage_99_percent_cn.jpg - 暴走漫画 下载99%断网抓狂 FFFUUU',
        'd': 'img3.laibafile.cn', 'u': 'img3.laibafile.cn/p/m/20491822.jpg',
        'w': 450, 'h': 405, 'kb': '31k', 'lang': 'zh',
        'wm': 'bbs.tianya.cn', 'q': 28,
    },
    {
        'base': 'web_132', 'suffix': 'is_thumb',
        't': 'fffuuu_download_99.png - FFFUUU Rage Comic 99% Download Failed',
        'd': 'img44.imageshack.us', 'u': 'img44.imageshack.us/img44/3189/fffuuudownload99.png',
        'w': 500, 'h': 450, 'kb': '48k', 'lang': 'en',
        'status': 'is', 'failMode': 'thumb',
    },
    {
        'base': 'web_131', 'suffix': 'tinypic',
        't': 'advice_dog_floppy_repost.jpg - Advice Dog meme floppy disk',
        'd': 'i38.tinypic.com', 'u': 'i38.tinypic.com/309a4kp.jpg',
        'w': 320, 'h': 320, 'kb': '22k', 'lang': 'en',
        'q': 26,
    },
    {
        'base': 'web_135', 'suffix': 'baidu_thumb',
        't': 'shafa_cat_bbs.gif - 百度空间 经典论坛抢沙发小猫表情包',
        'd': 'hiphotos.baidu.com', 'u': 'hiphotos.baidu.com/bqb2009/pic/item/3c91a4008b2f.gif',
        'w': 320, 'h': 240, 'kb': '28k', 'lang': 'zh',
        'status': 'baidu', 'failMode': 'thumb',
    },
    {
        'base': 'web_147', 'suffix': 'pb',
        't': 'bulldog_i_fixed_it_2009.jpg - Funny bulldog keyboard lolcat meme',
        'd': 'i281.photobucket.com', 'u': 'i281.photobucket.com/albums/kk204/memez09/bulldog_i_fixed_it_2009.jpg',
        'w': 420, 'h': 315, 'kb': '29k', 'lang': 'en',
        'status': 'pb', 'failMode': 'remote',
    },

    # --- CS 1.6, Winamp, BSOD, WinXP Desktop, MSN ---
    {
        'base': 'b1_067', 'suffix': '17173',
        't': 'cs16_dust2_awp_09.jpg - CS1.6沙漠2实战截图 17173论坛',
        'd': 'images.17173.com', 'u': 'images.17173.com/cs/2009/09/cs16_dust2_awp_09.jpg',
        'w': 640, 'h': 480, 'kb': '46k', 'lang': 'zh',
        'wm': '17173.com', 'q': 32,
    },
    {
        'base': 'b1_067', 'suffix': '404_thumb',
        't': 'de_dust2_clanmatch_09.jpg - Counter Strike 1.6 clan screenshot',
        'd': 'www.geocities.com', 'u': 'www.geocities.com/clan_xtreme_cs/de_dust2_clanmatch_09.jpg',
        'w': 800, 'h': 600, 'kb': '64k', 'lang': 'en',
        'status': 'geocities', 'failMode': 'thumb',
    },
    {
        'base': 'b1_022', 'suffix': 'geocities',
        't': 'winamp295_classic_skin.gif - Winamp Classic MP3 player skin archive',
        'd': 'www.geocities.com', 'u': 'www.geocities.com/mp3skins_2009/winamp295_classic_skin.gif',
        'w': 480, 'h': 532, 'kb': '39k', 'lang': 'en',
        'status': 'geocities', 'failMode': 'remote',
    },
    {
        'base': 'b1_042', 'suffix': 'sina_thumb',
        't': 'xp_bsod_0x0000007b.jpg - 新浪博客 电脑突然蓝屏重启代码0x0000007B求助',
        'd': 's12.sinaimg.cn', 'u': 's12.sinaimg.cn/middle/4c109b82g71d29a4.jpg',
        'w': 640, 'h': 480, 'kb': '44k', 'lang': 'zh',
        'status': 'sina', 'failMode': 'thumb',
    },
    {
        'base': 'b1_042', 'suffix': 'forum',
        't': 'bsod_crash_help_09.jpg - Windows XP Blue Screen of Death photo',
        'd': 'www.bleepingcomputer.com', 'u': 'www.bleepingcomputer.com/forums/uploads/bsod_crash_help_09.jpg',
        'w': 512, 'h': 384, 'kb': '33k', 'lang': 'en',
        'q': 29,
    },
    {
        'base': 'b1_032', 'suffix': '404',
        't': 'my_xp_desktop_oct09.jpg - Show your desktop thread October 2009',
        'd': 'www.freewebs.com', 'u': 'www.freewebs.com/xpdesktops09/my_xp_desktop_oct09.jpg',
        'w': 800, 'h': 600, 'kb': '71k', 'lang': 'en',
        'status': '404', 'failMode': 'thumb',
    },
    {
        'base': 'b1_085', 'suffix': 'pb',
        't': 'wlm_2009_chat_screenshot.png - Windows Live Messenger 2009 chat window',
        'd': 'i218.photobucket.com', 'u': 'i218.photobucket.com/albums/aa19/msn_skins09/wlm_2009_chat_screenshot.png',
        'w': 500, 'h': 400, 'kb': '35k', 'lang': 'en',
        'status': 'pb', 'failMode': 'remote',
    },

    # --- Wallpapers (b1_001, b1_098) ---
    {
        'base': 'b1_001', 'suffix': 'sina',
        't': '3d_chrome_sphere_1024x768.jpg - 经典3D金属球体高清电脑桌面壁纸',
        'd': 's14.sinaimg.cn', 'u': 's14.sinaimg.cn/bmiddle/6120c9a1g749b21e.jpg',
        'w': 640, 'h': 480, 'kb': '45k', 'lang': 'zh',
        'wm': 'blog.sina.com.cn', 'q': 33,
    },
    {
        'base': 'b1_001', 'suffix': 'pb_thumb',
        't': 'abstract_3d_wallpaper_09.jpg - 3D Chrome Sphere Wallpaper 1024x768',
        'd': 'i248.photobucket.com', 'u': 'i248.photobucket.com/albums/dd302/wallz2009/abstract_3d_wallpaper_09.jpg',
        'w': 1024, 'h': 768, 'kb': '92k', 'lang': 'en',
        'status': 'pb', 'failMode': 'thumb',
    },
    {
        'base': 'b1_098', 'suffix': 'baidu_thumb',
        't': 'anime_sword_wallpaper_09.jpg - 百度空间 动漫剑客电脑壁纸 800x600',
        'd': 'hiphotos.baidu.com', 'u': 'hiphotos.baidu.com/acg_wall09/pic/item/1f98a22c44d1.jpg',
        'w': 800, 'h': 600, 'kb': '68k', 'lang': 'zh',
        'status': 'baidu', 'failMode': 'thumb',
    },

    # --- Cars, Food, Landmarks ---
    {
        'base': 'ford_mustang', 'suffix': 'pb_thumb',
        't': 'mustang_gt_09_meet.jpg - Ford Mustang GT Coupe car meet',
        'd': 'i264.photobucket.com', 'u': 'i264.photobucket.com/albums/jj101/stangclub09/mustang_gt_09_meet.jpg',
        'w': 640, 'h': 428, 'kb': '49k', 'lang': 'en',
        'status': 'pb', 'failMode': 'thumb',
    },
    {
        'base': 'honda_civic', 'suffix': 'cl',
        't': '2008_civic_lx_silver_02.jpg - 2008 Honda Civic Sedan 32k miles clean title',
        'd': 'images.craigslist.org', 'u': 'images.craigslist.org/3n13k83p45O05Q55S29a9a812412c0.jpg',
        'w': 600, 'h': 401, 'kb': '38k', 'lang': 'en',
        'q': 28, 'crop': (0.04, 0.04, 0.96, 0.96),
    },
    {
        'base': 'cheeseburger', 'suffix': 'blog',
        't': 'diner_burger_fries_09.jpg - Late night diner cheeseburger & fries',
        'd': '3.bp.blogspot.com', 'u': '3.bp.blogspot.com/_m2P8v/St82xL1aI/AAAAAAAAB1d/s400/diner_burger_fries_09.jpg',
        'w': 400, 'h': 268, 'kb': '26k', 'lang': 'en',
        'q': 30,
    },
    {
        'base': 'ramen_bowl', 'suffix': '163',
        't': 'ramen_noodles_shanghai.jpg - 网易博客 日式豚骨拉面探店实拍',
        'd': 'img.bimg.126.net', 'u': 'img.bimg.126.net/photo/p7Xq81mZ02==/39102841.jpg',
        'w': 600, 'h': 446, 'kb': '42k', 'lang': 'zh',
        'status': '163', 'failMode': 'remote',
    },
    {
        'base': 'golden_gate', 'suffix': 'is',
        't': 'ggbridge_fog_2009.jpg - Golden Gate Bridge San Francisco view',
        'd': 'img194.imageshack.us', 'u': 'img194.imageshack.us/img194/5502/ggbridgefog2009.jpg',
        'w': 640, 'h': 428, 'kb': '47k', 'lang': 'en',
        'status': 'is', 'failMode': 'remote',
    },
    {
        'base': 'yankees_stadium', 'suffix': 'wp',
        't': 'yankee_stadium_ws2009.jpg - 2009 World Series Yankee Stadium Game 6',
        'd': 'nyyblog09.files.wordpress.com', 'u': 'nyyblog09.files.wordpress.com/2009/11/yankee_stadium_ws2009.jpg',
        'w': 640, 'h': 480, 'kb': '51k', 'lang': 'en',
        'q': 33,
    },

    # --- Chinese 2009 Daily Life Reposts (KTV, 中关村, 绿皮火车, 高中教室, 大学寝室, 新京报) ---
    {
        'base': 'b1_009', 'suffix': 'zol',
        't': 'zhongguancun_diy_09.jpg - 2009中关村鼎好电子城DIY装机实拍',
        'd': 'img2.zol.com.cn', 'u': 'img2.zol.com.cn/article/200908/zgc_diy_09.jpg',
        'w': 600, 'h': 450, 'kb': '43k', 'lang': 'zh',
        'wm': 'zol.com.cn', 'q': 33,
    },
    {
        'base': 'b1_011', 'suffix': 'tianya',
        't': 'lvpi_train_2009.jpg - 天涯杂谈 2009国庆坐绿皮火车硬座回家实拍',
        'd': 'img3.laibafile.cn', 'u': 'img3.laibafile.cn/p/m/18472901.jpg',
        'w': 560, 'h': 420, 'kb': '38k', 'lang': 'zh',
        'wm': 'bbs.tianya.cn', 'q': 30,
    },
    {
        'base': 'b1_024', 'suffix': 'sina_thumb',
        't': 'gaokao_classroom_09.jpg - 新浪博客 怀念2009届高三教室书山课桌',
        'd': 's12.sinaimg.cn', 'u': 's12.sinaimg.cn/middle/5a42c109g73b82e1.jpg',
        'w': 600, 'h': 450, 'kb': '44k', 'lang': 'zh',
        'status': 'sina', 'failMode': 'thumb',
    },
    {
        'base': 'b1_027', 'suffix': '163_thumb',
        't': 'dorm_room_2009.jpg - 网易相册 大学男生宿舍上下铺实拍',
        'd': 'img.bimg.126.net', 'u': 'img.bimg.126.net/photo/q4Lm82nR10==/51029481.jpg',
        'w': 640, 'h': 480, 'kb': '47k', 'lang': 'zh',
        'status': '163', 'failMode': 'thumb',
    },
    {
        'base': 'b1_004', 'suffix': 'baidu',
        't': 'ktv_party_oct09.jpg - 百度空间 同学聚会KTV包厢通宵唱歌',
        'd': 'hiphotos.baidu.com', 'u': 'hiphotos.baidu.com/ktv2009/pic/item/9d81c44b20a1.jpg',
        'w': 520, 'h': 390, 'kb': '36k', 'lang': 'zh',
        'status': 'baidu', 'failMode': 'remote',
    },
    {
        'base': 'b1_018', 'suffix': 'sina',
        't': 'bjnews_rain_2009.jpg - 2009年夏北京暴雨报纸翻拍存档',
        'd': 's14.sinaimg.cn', 'u': 's14.sinaimg.cn/bmiddle/4f218c90g6e21a77.jpg',
        'w': 580, 'h': 435, 'kb': '41k', 'lang': 'zh',
        'wm': 'blog.sina.com.cn', 'q': 32,
    },

    # --- Subtle Nov 2009 Worldbuilding Lore Reposts (FCC 09-4A remote blocks & mirror reposts) ---
    {
        'base': 'custom_ca_highway_dusk_2009', 'suffix': 'fcc_mirror',
        't': 'ca99_checkpoint_nov09.jpg - Highway 99 dusk light tower checkpoint mirror',
        'd': 'caltrans-alerts-mirror.blogspot.com', 'u': 'caltrans-alerts-mirror.blogspot.com/2009/11/ca99_checkpoint_nov09.jpg',
        'w': 640, 'h': 480, 'kb': '46k', 'lang': 'en',
        'status': 'fcc', 'failMode': 'remote',
    },
    {
        'base': 'custom_ca_gas_queue_2009', 'suffix': 'fcc_mirror',
        't': 'modesto_fuel_line_110309.jpg - Modesto CA gas station line 11/03/09 repost',
        'd': 'centralvalleywatch.wordpress.com', 'u': 'centralvalleywatch.wordpress.com/2009/11/modesto_fuel_line_110309.jpg',
        'w': 640, 'h': 480, 'kb': '44k', 'lang': 'en',
        'status': 'fcc', 'failMode': 'remote',
    },
    {
        'base': 'custom_gym_shelter_cots_2009', 'suffix': 'fcc_mirror',
        't': 'sac_gym_cots_nov04.jpg - Emergency shelter gymnasium cots Northern CA',
        'd': 'norcal-prep.forumotion.com', 'u': 'norcal-prep.forumotion.com/uploads/sac_gym_cots_nov04.jpg',
        'w': 800, 'h': 600, 'kb': '59k', 'lang': 'en',
        'status': 'fcc', 'failMode': 'remote',
    },
    {
        'base': 'custom_shortwave_log_2009', 'suffix': 'fcc_mirror',
        't': 'swl_7230khz_log_nov09.jpg - 7230 kHz & 7305 kHz Western MARS log scan',
        'd': 'swl-westcoast.net', 'u': 'swl-westcoast.net/logs/2009/11/swl_7230khz_log_nov09.jpg',
        'w': 800, 'h': 600, 'kb': '54k', 'lang': 'en',
        'status': 'fcc', 'failMode': 'remote',
    },
    {
        'base': 'custom_atm_line_2009', 'suffix': '404_thumb',
        't': 'sac_atm_queue_1104.jpg - Morning ATM cash withdrawal line Sacramento',
        'd': 'sacblog2009.tripod.com', 'u': 'sacblog2009.tripod.com/photos/sac_atm_queue_1104.jpg',
        'w': 640, 'h': 480, 'kb': '45k', 'lang': 'en',
        'status': '404', 'failMode': 'thumb',
    },
    {
        'base': 'i80_highway', 'suffix': 'flickr',
        't': 'i80_causeway_oct09.jpg - Interstate 80 Westbound Sacramento Causeway',
        'd': 'farm4.static.flickr.com', 'u': 'farm4.static.flickr.com/3501/4048192011_8b2c1a.jpg',
        'w': 500, 'h': 384, 'kb': '35k', 'lang': 'en',
        'q': 33,
    },
]
