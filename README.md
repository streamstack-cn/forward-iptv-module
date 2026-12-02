# StreamStack IPTV Module for Rex (v3.4)

专为 **Rex (TestFlight / macOS)** 聚合媒体播放器设计的家庭专网电视直播与时移回看模块，采用 **16:9 品牌光晕横卡 + 2:3 竖版详情海报 + 按需内存 HLS (`.m3u8`)** 架构，兼容 iPhone / iPad / Mac / Apple TV 全终端。

## 核心特性

- **原生 HLS 稳定流（`:4556` v2.0 网关）**：自动联动群晖 `:4556` 零视频转码内存 HLS 网关（`ffmpeg -c:v copy` + AAC 48kHz 音频规范化 + `-readrate 1.25` 回看流控 + `temp_file+independent_segments` 原子分片），可读路由（`/live/<分组>/<频道>.m3u8` 与 `/catchup/<分组>/<频道>/<起止时间>.m3u8`），杜绝裸 TS 断流与回看溢出 404，原生支持画中画与 AirPlay。
- **双栈隔离并存**：完全不改动原有 `rtp2httpd (:4555)` 组播/FCC 秒开服务，APTV / SenPlayer 与 Rex 互不干扰。
- **实时 EPG 与时移回看选集**：跨天自愈同步当日节目单，首页横卡与详情页实时展示当前直播节目与即将播出清单，支持当前节目「从头回看」与过去 48h / 72h / 7 天历史节目点播回看。
- **Rex 搜索**：按频道名、分类，或今日节目单中的节目名查找。频道名优先于分类名，结果归在搜索的「其他」里，不再拆进电影和电视剧。点进去仍是原来的频道。
- **常用频道置顶**：长按任意频道卡片即可一键置顶或取消置顶。

## 模块订阅地址

在 Rex **「设置 → 模块 → 通过链接添加」** 中填入：

```text
https://raw.githubusercontent.com/streamstack-cn/forward-iptv-module/main/manifest.json
```
