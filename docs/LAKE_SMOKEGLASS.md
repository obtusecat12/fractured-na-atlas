# 烟镜湖 · Lake Smokeglass

**2009 年地图的架空湖泊**　默认显示。打开 `/?lake=1` 可直接定位内华达州西北部。烟镜湖、烟溪湾、金字塔湾均为图内拟名，取意 Smoke Creek 和暗色镜面，不是当地原住民地名。另见[候选湖资料](LAKE_RESEARCH.md)。

## 为什么选这里

- [内华达州拉洪坦古湖水位研究](https://pubs.usgs.gov/publication/70015223)记录了 Smoke Creek–Black Rock Desert、Pyramid Lake、Winnemucca Dry Lake 三个西部子盆地曾经连通。东侧是干湖床 Winnemucca Dry Lake，别与更远的 Winnemucca 市混淆。[BLM 的 Black Rock 地貌介绍](https://www.blm.gov/visit/black-rock-desert-high-rock-canyon-emigrant-trails-national-conservation-area)解释了北部平坦泥滩的来历。
- [USGS 收录的碳酸盐沉积研究](https://pubs.usgs.gov/publication/70017066)给出三个溢流口的高程。Mud Lake Slough 约 1,177–1,183 米，Emerson Pass 1,207 米，Darwin Pass 1,265 米。**取 1,220 米为虚构常水位**，跨过前两个门槛并保留东部分水岭。东北部宽阔的浅湾沿黑岩沙漠展开。中间两道狭口使水路易被封锁，南端两条狭长水臂被山脊隔开。
- 比选过[犹他州邦纳维尔湖](https://geology.utah.gov/map-pub/survey-notes/geosights/point-of-the-mountain/)与[加州卡维拉湖](https://pubs.usgs.gov/wri/1989/4102/report.pdf)。前者高水位方案牵动盐湖城附近的都会走廊，后者需处理科罗拉多河改道与帝王谷农业。这里用较少改动就能获得多个盆地、岩岛和窄水道。
- [Truckee 河流域](https://www.usgs.gov/centers/nevada-water-science-center/science/science-truckee-river-basin)向南部湖盆供水。[古气候水量平衡研究](https://doi.org/10.1007/BF00209522)讨论了入流、云量与蒸发的共同作用。本设定假定数千年来有效降水与径流较高、夏季蒸发较低，留下一个内流咸水湖。没有假定 2009 年突然蓄满，也未建立证明现代气候可维持这个湖面的水量模型。

## 岸线怎样生成

运行 `python pipeline/tools/smokeglass.py`。使用项目现有 [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) Terrarium z9 的 24 个瓦片，横向约 230 米一个像元。从 Pyramid Lake 内一点沿四邻域扩张，只保留与种子连通的低地，再转成地图的等积投影。面积在简化前计算，含现代湖面。制图阶段清除微小斑点并保留三处可辨岩岛，面积变化限制在 1% 内。网格分辨率、湖床沉积与地壳变形均会影响结果。现代地形试算不能代替古岸线测量或洪水预报。

| 水位（米） | 连通水面约（平方公里） | 观察 |
|---:|---:|---|
| 1,190 | 604 | 北部盆地尚未连入 |
| 1,215 | 3,630 | 北部浅滩成为长湾 |
| **1,220** | **3,984** | 三盆相连，未越过西侧通往 Honey Lake 的低地 |
| 1,230 | 5,413 | 网格中出现向加州方向的连通，放弃该方案 |

可对照 [USGS 湖盆面积和容积表](https://pubs.usgs.gov/wri/1985/4262/report.pdf)及 [Pyramid Lake 的钙华和岸阶](https://pubs.usgs.gov/circ/2004/1267/)。本图不推算湖底深度。岸边景观可沿用白色钙华、砾石阶地和季节性盐泥滩。

## 对聚落与世界线的影响

采样点显示，现代 Gerlach、Nixon、Sutcliffe 镇中心坐标在试算水面内，Reno 与 Empire 中心在岸外。点位判断不代表完整行政范围。地形已纳入底图，交通和聚落仍须逐项核对。后续须为这些聚落安排不同选址，复核 [447 号州道在 Nixon 的桥梁](https://www.dot.nv.gov/Home/Components/News/News/6/395?arch=1&npage=138)及黑岩干湖床上的活动场地，不能照搬现代道路和节庆。可将 Empire 写成季节码头并让旧湖岸公路绕行山口。

[Pyramid Lake Paiute Tribe](https://plpt.nsn.us/) 与 [Anaho Island 国家野生动物保护区](https://www.fws.gov/locations/anaho-island-national-wildlife-refuge/about-us)是现实中存在的社区与保护地。水面变化不代表领地、权利或社区消失。项目没有改写其历史或把虚构调查材料归到当地居民名下。

## 西岸和地图同步

加州拉森县与内华达州沃肖县沿同一段西岸分界，州和县共用一条弧。杰斐逊控制线从北面山脊接入西岸，与湖面、州界、县界共用同一段岸线，绕过半岛后在南侧转回内陆。这是架空边界。维基和 Google 地图沿用同一份法定州域数据。富兰克林、德塞雷特、塞阔亚分别对应 11、5、41 县，其余新政权仍用控制区表达。

旧水体图层有 170 条记录。移除三个重复几何和一个空记录。用 [Natural Earth 1:10m 湖泊与水库](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-lakes/)按空间重叠匹配并改进 50 个轮廓。金字塔湖在本设定中并入烟镜湖，最终 166 条。该比例尺仍然做了概括，水面也没有复原到 2009 年某一天的实测水位。噪声按控制区和水体分别扣除。缩放后湖岸会显示细线，鼠标悬停可查看已命名水体。

下列命令仅生成早期烟镜湖版本。重建含另外两座湖的当前地图请按[两湖说明](LAKES_2009.md)操作。需要 Shapely 2、numpy、pyshp、pyproj 和 Node sharp。若要重算烟镜湖高程，先运行上面的 smokeglass.py。

```sh
git show 762c6ad7d6f60f79b96d5aaa112fd217b6cce6ae:site/map.topo.json > /tmp/pre-lake.json
curl -fL https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_lakes.zip -o /tmp/ne10.zip
python pipeline/tools/compile_shores.py /tmp/pre-lake.json /tmp/ne10.zip
python site/wiki/mklocator.py
python site/wiki/mkwiki.py
python site/bundle.py site/src.html site/index.html
```
