# StreamStack IPTV Module for Rex (v3.0)

专为 **Rex** 聚合媒体播放器设计的家庭专网电视直播与时移回看模块，采用原生 **16:9 品牌光晕横卡 + 2:3 竖版详情海报 + 按需零转码内存 HLS (`.m3u8`)** 架构，兼容 iPhone / iPad / Mac / Apple TV 全终端。

## 核心特性

- **原生 HLS 稳定流（v3.0）**：自动联动群晖 `:4556` 零视频转码内存 HLS 网关（`ffmpeg -c:v copy` + AAC 音频规范化），完美契合 Rex 内核 `HLSCacheIOContext`，彻底杜绝裸 TS 断流退出与 iOS 详情页探测失败，原生支持画中画与 AirPlay。
- **零侵入双栈并存**：完全不改动原有 `rtp2httpd (:4555)` 组播/FCC 秒开服务，APTV / SenPlayer 与 Rex 互不干扰。
- **时移回看选集**：自动加载 7 天分片节目单，支持当前节目「从头回看」与过去 48h / 72h / 7 天历史节目点播回看。
- **常用频道置顶**：长按任意频道卡片即可一键置顶/取消置顶。

## 模块订阅地址

在 Rex **「设置 → 模块 → 通过链接添加」** 中填入：

```text
https://raw.githubusercontent.com/streamstack-cn/forward-iptv-module/main/manifest.json
```
