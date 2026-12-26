# 2009 图片搜索的转载与水印

本地模拟素材，所有域名、流量、日期、新闻、图片来源和站点状态均用于复古界面演示。生成的网页与历史风格画面不能当作历史存档。图片搜索不向标示的域名发请求。视频结果沿用封面和文字信息，没有新增可播放影片。

## 本版内容

新增 198 张原图，其中 6 张英文网页单独生成，其余来自 12 组各 16 个场景。新增 64 条视频结果。全库 1571 张原图、502 条转载、468 条视频结果。转载含原有的 56 条手工记录，另有 346 张原图派生出的 446 条自动记录。其中 160 张有站点水印，29 条点开大图时失败，12 条缩略图已失效。水印与大图失效可以同时出现。小图用单图 SVG 内嵌 JPEG，浏览器按需读取。22 张大图直接使用 JPEG。自动生成的 434 个副本存在 site/sites/gsearch/reprints/。

## 试搜

| 图片搜索词 | 预期结果 |
| --- | --- |
| 水果斜水印 | 斜向图库预览字样 |
| 水果底栏水印 | 图库底栏和编号 |
| 网吧 新浪博客 | 新浪博客版本 |
| 网吧 -转载 | 排除转帖 |
| 车队台标 | 新闻台角标版车队 |
| 防盗链、带宽超限（分别搜索） | 可比较缩略图与打开来源页的不同状态 |
| 英文网页截图 | 18 张单独制作的模拟网页 |

在原图下点「类似图片」，同图的其他版本排在前面。一般搜索会把同图的额外版本放在结果末尾。查询、水印和故障状态不会因刷新而随机改变。

## 配置

修改 site/sites/gsearch/repost_rules.json 后重新构建。

- hosts 定义发布站点。domain 和 path 构造模拟链接，tags 是检索词。quality 是 JPEG 质量，bound 是最长边像素上限，crop 是每边裁掉的比例。stamp 可省略，支持 proof、strip、blog、album、tech、tv、wall、archive。样式定义在 pipeline/tools/search_reposts.mjs 的 overlay 函数。
- errors 的每一项给出缩略图失效和仅大图失效的百分比。比如 pb 的 [5,12] 表示 5% 在结果页即显示超流量，12% 仍有缩略图但点开显示超流量。未配置就正常加载。FCC 仍由原有手工记录控制。
- routes 按顺序匹配图片 ID 前缀。percent 控制发生转载的概率，second 控制已转载的图片再发往第二站的概率。自动分配会排除原域名。
- overrides 可以给特定原图指定发布站点数组，空数组可禁止该图转载。覆盖站点后仍执行该站的错误概率。seed、原图 ID 和站点键决定抽取结果。保留旧 ID 可以在增补图片时维持已有状态。
- web09.json 保存原图与标签，reprints.json 是生成文件。不要直接改生成目录，重建时会清理不再使用的自动副本。

## 从项目根目录重建

使用支持项目所锁定 Sharp 的 Node.js、Python 3、Pillow 和 Liberation Sans 字体。预编译站点可直接打开 site/index.html，保留同目录资源。

```sh
npm ci --prefix pipeline/tools
node pipeline/tools/search_reposts.mjs
python site/sites/gsearch/mkgmedia.py
python site/bundle.py site/src.html site/index.html
node site/sites/gsearch/test_search2009.js
```
