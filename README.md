# StreamStack IPTV Module for Rex (v3.5)

专为 **Rex (TestFlight / macOS)** 聚合媒体播放器设计的家庭专网电视直播与时移回看模块，采用 **16:9 品牌光晕横卡 + 2:3 竖版详情海报 + 按需内存 HLS (`.m3u8`)** 架构，兼容 iPhone / iPad / Mac / Apple TV 全终端。

## 核心特性

- **原生 HLS 稳定流（`:4556` v2.0 网关）**：自动联动群晖 `:4556` 零视频转码内存 HLS 网关（`ffmpeg -c:v copy` + AAC 48kHz 音频规范化 + `-readrate 1.25` 回看流控 + `temp_file+independent_segments` 原子分片），可读路由（`/live/<分组>/<频道>.m3u8` 与 `/catchup/<分组>/<频道>/<起止时间>.m3u8`），杜绝裸 TS 断流与回看溢出 404，原生支持画中画与 AirPlay。
- **双入口搜索与 3 天回放直达（v3.5）**：
  - **Rex 全局搜索**：归在独立的「其他」分区（不混入电影与电视剧），按核心卫视/央视/4K 权重智能排序（搜「浙江」优先置顶 `浙江卫视4K` 与 `浙江卫视`），同时检索正在直播与过去 72 小时可回看节目，点击历史节目卡片进入后直接点播该期回放流。
  - **IPTV 频道页内专属筛选**：在「频道列表」参数中支持输入台名或节目名，直接在 IPTV 自己的频道墙内独立展示搜索结果。
- **双栈隔离并存**：完全不改动原有 `rtp2httpd (:4555)` 组播/FCC 秒开服务，APTV / SenPlayer 与 Rex 互不干扰。
- **常用频道置顶**：长按任意频道卡片即可一键置顶或取消置顶。

## 模块订阅地址

在 Rex **「设置 → 模块 → 通过链接添加」** 中填入：

```text
https://raw.githubusercontent.com/streamstack-cn/forward-iptv-module/main/manifest.json
```
