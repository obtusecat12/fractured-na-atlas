# Southern airwaves · 个人预览

基于 7876c90。完整解压后，在桌面浏览器打开 site/index.html，点击登录头像。地图、地形、夜景共用同一套控制线。地图模式下容易看到电视雪花，夜景下容易看到潮汐区的灯光变化。

## 控制线

以仓库 2009 年设定为前提。政权领土是架空推演，使用 AWS Terrain Tiles 的 z8 Terrarium 高程和原图陆地轮廓。控制半径是对地形与城镇联系的设计判断，不代表真实政区界线。北卡罗来纳沿海控制延伸至威尔明顿，罗利仍在静默区。富兰克林维持历史州线。游击政府使用 7876c90 原边界与夜景，和富兰克林分别改为 #608FC2、#527FB8。基列沿北卡外滩群岛和海湾的陆地边缘闭合。西弗吉尼亚南部以煤田与河谷为重心。蒙哥马利向塞尔玛沿河推进，迪凯特沿纺织城镇联通梅肯。

新夜景采用 NASA GIBS VIIRS Black Marble 2016 亮度作为空间参考，灯光强度为情景设定。图中县级属性采用多数面积规则，实际图形与点击判定使用政权多边形。量化后个别接缝仍可能存在亚像素级交叠。

## 静默区

地图、地形和夜景共用逐行生成的黑白信号，目标每秒 30 帧。颗粒按设备像素生成。静默区内部完全不透明，夜景降低信号电平。湖泊、边界和政权用独立的地理蒙版裁切，信号失步时也不会移动。

Radio Silence 保留原有 IM Fell English 斜体、字距、角度和投影。字形参与每行的亮度计算，与雪花共用随机拉伸、短拖尾和水平抖动。常态有一条较弱的滚动带。每隔 1.5 至 3 秒出现 100 至 300 毫秒的强失步，1 至 3 组成簇的条纹沿波形偏移，局部信号切片拉长 8 至 20 倍，带有白亮拖尾和短暂的黑色断讯。历史州界的虚线只在政权控制区内显示。拖动时沿用最近一次计算的地理范围并继续刷新雪花，松手后重新计算像素范围。开启系统的减少动态效果后，静默区保持一帧，停用失步。

古地名随地理位置平移，字幅在缩放时保持固定，窄屏和小比例尺时自动避让。仅在静默区显现，部分词尾会隐没在控制线内。

| 地名 | 字体 | 位置 |
|---|---|---|
| Alleghanies | UT Nikahan Script Trial | 阿巴拉契亚东北段 |
| Stony Mountains | North Avellion Demo | 落基山脉 |
| Pays des Illinois | Quiet Story Script Demo | 伊利诺伊地区 |
| Great American Desert | Quiet Story Regular Demo | 大平原 |
| Ohio Country | The Billion Monoline | 俄亥俄地区 |
| Old Southwest | Ocean Delight | 密西西比至阿拉巴马 |
| La Louisiane | The Billion | 密西西比下游 |
| La Florida | CS Bonjour Demo | 东南沿海腹地 |

取自不同时期的地图用语。示例可参阅 [1879 年阿巴拉契亚条目](https://en.wikisource.org/wiki/The_American_Cyclop%C3%A6dia_(1879)/Appalachian_Mountains)、[伊利诺伊史料](https://dnrhistoric.illinois.gov/content/dam/soi/en/web/dnrhistoric/research/documents/vol3n2frenchpeoplepp.pdf)、[路易斯安那历史地图](https://louisianastatemuseum.org/map-collection/carte-de-la-louisiane-et-du-cours-du-mississipi-sic-0) 与 [大平原旧称](https://www.digitalhistory.uh.edu/disp_textbook.cfm?psid=3148&smtid=2)。

以上八幅固定题字沿用此前个人预览版。其字体中有试用版，公开使用前仍需核实既有字样的授权。

## 静默区题字第二组

以下七幅固定题字取自 [Google Fonts 的 OFL 字体目录](https://github.com/google/fonts/tree/d50d12f162efc7bde4ce60f64b03949c56c9f317/ofl)。网页只加载字形轮廓，不请求字体文件。地名表示不同时代的历史地理印象，不划定政权领土，也不代表传说中的黄金城确实存在。

| 地名 | 字体 | 取位 |
|---|---|---|
| Quivira | Pinyon Script，手绘缎带 | [堪萨斯中部](https://www.nps.gov/coro/learn/historyculture/coronados-seven-cities-continued.htm) |
| Cíbola | Great Vibes 的 C 与 Viaoda Libre 的 ÍBOLA | [新墨西哥西部祖尼聚落一带](https://www.nps.gov/peco/learn/historyculture/spanish-encounters.htm) |
| Pays d’en Haut | Monsieur La Doulaise | [法属北美的五大湖上游地区](https://www.historymuseum.ca/virtual-museum-of-new-france/population/pays-den-haut-and-louisiana/)，在密歇根下半岛落笔，放大后可见 |
| Ouisconsin | Ruthie | [威斯康星河旧拼法](https://legacy.wisconsinhistory.org/Records/Article/CS3663) |
| Llano Estacado | Herr Von Muellerhoff | [新墨西哥东部至得州西北部的高平原](https://www.tshaonline.org/handbook/entries/llano-estacado) |
| The Great Basin | IM FELL English SC | [内华达与犹他之间的内流盆地](https://www.nps.gov/grba/index.htm) |
| Yazoo Country | Tangerine Bold | [密西西比州亚祖河流域](https://www.mdeq.ms.gov/water/surface-water/watershed-management/basin-management-approach/basin-listing/yazoo-river/)，近看时与 Old Southwest 错开 |

## 静默区题字第三组

六个名字沿用第二组的开源字体目录与版本。远景保持原来的留白，放大后题字沿地形渐次出现。下表中的位置只决定文字的落点。历史殖民地、河名、地形和文化区域都不参与政权边界或点击判定。

| 地名 | 排字 | 位置和史料 |
|---|---|---|
| Oregon Country | WindSong Medium | [俄勒冈地区](https://www.oregonencyclopedia.org/articles/oregon-treaty/)东部，沿今天爱达荷州中部山地向蛇河平原倾斜，避开博伊西 |
| Coteau du Missouri | Italianno | [密苏里高地](https://www.dmr.nd.gov/dmr/sites/www/files/documents/Survey/Publications/Geologic_Investigations/GI-24.pdf#page=95)，顺北达科他州冰碛地形朝东南延伸 |
| La Belle Rivière | Ballet | [俄亥俄河的法语旧称](https://resources.ohiohistory.org/ohj/search/display.php?ipp=20&page=31&pages=451-454&searchterm=evans+creek&vol=29)，顺印第安纳州南缘的河段 |
| Transylvania | Lavishly Yours | [1775 年的殖民地计划](https://history.ky.gov/markers/fort-boonesborough)，位于肯塔基中南部，避开列克星敦 |
| Nieuw Nederland | UnifrakturMaguntia | [新尼德兰](https://www.nationaalarchief.nl/beleven/onderwijs/bronnenbox/de-block-kaart-1614)，在[奥尔巴尼附近](https://nysm.nysed.gov/exhibitions/ongoing/fort-orange)沿哈德孙河谷排布 |
| Comanchería | Bodoni Moda 与手绘字形 | [科曼奇人的历史活动区域](https://www.tshaonline.org/handbook/entries/comanche-indians)，在得州狭长地带与俄克拉何马州西部之间落笔。O、A、R、Í 为该题字单独绘制 |

## 动态雪花检查

在仓库根目录运行 `python pipeline/tools/check_static.py`。需要 Playwright 和 Chromium，可通过环境变量 `CHROMIUM` 指定浏览器路径。测试覆盖桌面和窄屏下的黑白通道、地理蒙版、帧间变化、夜景亮度、强失步时的局部拉伸、州界裁切及减少动态效果。

## 重建

在仓库根目录操作。Python 需要 numpy、shapely 2、scipy、rasterio、scikit-image、pillow、fonttools、uharfbuzz，另需 Node 与 npm。首次地形、夜光下载需要联网。夜景基于原始版本文件处理一次，重复重建请使用干净的 7876c90 底图和原始夜景输入。运行成品无需重建。

```sh
mkdir -p pipeline/work/south
git show 7876c90:site/map.topo.json > pipeline/work/south/base.json
(cd pipeline/tools && npm ci)
python pipeline/tools/south.py
node pipeline/tools/south.mjs
(cd pipeline/tools && python v2_labels.py && python south_lights.py)
cp pipeline/build/labels.json site/labels.json
# 更新第二、三组时使用同一版本的 Google Fonts ofl 目录。保留现有第一组轮廓。
python pipeline/tools/inscriptions.py --extend ../google-fonts/ofl
# 只在另有第一组字体时才执行下一行
python pipeline/tools/inscriptions.py ../Script-Set
python site/bundle.py site/src.html site/index.html
```
