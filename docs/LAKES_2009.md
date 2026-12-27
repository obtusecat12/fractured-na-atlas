# 两座湖和杰斐逊边界

本图展示 2009 年的虚构地理。阿加西兹湖与卡惠拉湖采用现代数字高程和设定水位，面积为栅格试算。不能把这里的边界当作古湖复原线、现代实测岸线或洪水预报。

| 直达参数 | 设定水位 | 连通面积 | 取舍 |
|---|---:|---:|---|
| `?lake=agassiz` | 280 米 | 20,919 平方公里 | 只保留红河谷南部残湖，北岸止于温尼伯以南 |
| `?lake=cahuilla` | 9 米 | 5,472 平方公里 | 索尔顿洼地恢复高水位，原索尔顿湖并入 |
| `?lake=1` | 1,220 米 | 3,984 平方公里 | [烟镜湖](LAKE_SMOKEGLASS.md)仍保留原西岸 |

## 假设和局限

[北达科他地质调查局](https://www.dmr.nd.gov/ndgs/ndnotes/Rebound/)记录了古岸堤与冰后回弹。现实中的冰坝已经消失。本设定假设北侧形成新的高地，自北纬 48.65° 向北逐渐抬高，到 50° 增高 80 米。这个额外门槛是虚构参数。保持同一假设，275 米水位约有 17,875 平方公里水面，285 米约有 23,833 平方公里。法戈、大福克斯的现代市中心会在水下。温尼伯市中心仍在岸上。

[美国地质调查局](https://www.usgs.gov/media/images/ancient-lake-cahuilla-high-water-mark)将卡惠拉湖的形成与科罗拉多河改道联系起来。试算中 6 米时面积约 5,018 平方公里，10 米时栅格连到了加利福尼亚湾。取 9 米留下陆上的分水带。南岸进入墨西哥，涉及现代埃尔森特罗、印第奥、墨西卡利市中心。站内圣迭戈至菲尼克斯路线改经北岸，里诺至盐湖城路线避开烟镜湖。导航为剧情示意，城市迁址、跨境分水、水量收支与气候没有完成重建。

## 制图

沿用 [Terrarium 地形瓦片](https://registry.opendata.aws/terrain-tiles/) z9，分别从两湖中心做四邻域连通筛选。绘图时去掉细小孤立像素并简化轮廓。两湖与烟镜湖同样遮挡下方的噪声、道路和夜灯，共用命中判断。定位图使用同一组水面。

杰斐逊西岸按[美国人口普查局 2010 县级制图边界](https://www2.census.gov/geo/tiger/GENZ2010/gz_2010_us_050_00_500k.zip)细化。北侧以地形控制点和高程搜索重绘，与林肯共用一条边。东侧沿斯廷斯山区和周围高地调整，保留烟镜湖西岸和南侧协议段。控制线是架空推演。州、县层的海岸线同步更新。

从 PR 66 合并后的数据重建。需要 numpy、scipy、rasterio、shapely 2、pyshp、pyproj、Pillow、Node sharp。

```sh
git show e5ae1ade74b2f87feef5b89499b5f8b37abbb4b1:site/map.topo.json > /tmp/pre-two-lakes.json
curl -fL https://www2.census.gov/geo/tiger/GENZ2010/gz_2010_us_050_00_500k.zip -o /tmp/counties.zip
python pipeline/tools/two_lakes.py /tmp/pre-two-lakes.json /tmp/counties.zip
python site/wiki/mklocator.py
python site/wiki/mkwiki.py
python site/bundle.py site/src.html site/index.html
```
