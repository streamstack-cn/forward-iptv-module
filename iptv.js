var WidgetMetadata = {
  id: "streamstack.iptv",
  title: "电视直播",
  version: "2.0.1",
  requiredVersion: "0.0.7",
  author: "StreamStack",
  site: "https://github.com/streamstack-cn/forward-iptv-module",
  description: "专网极速电视直播与时移回看模块，采用 16:9 原生横版卡片与实时节目导视。",
  detailCacheDuration: 0,
  continuousPlay: true,
  i18n: {
    en: {
      "电视直播": "Live TV",
      "专网极速电视直播与时移回看模块，采用 16:9 原生横版卡片与实时节目导视。": "High-speed Live TV & Catchup module with 16:9 native cards and live EPG guide.",
      "精选热播": "Featured Live",
      "频道列表": "Channels",
      "搜索频道与节目": "Search TV & Guide",
      "IPTV 服务地址": "IPTV Server URL",
      "回看节目范围": "Catchup Window",
      "解码内核": "Player Core",
      "分类": "Category",
      "刷新频道与节目单": "Refresh Channels & EPG"
    },
    "zh-Hant": {
      "电视直播": "電視直播",
      "精选热播": "精選熱播",
      "频道列表": "頻道列表",
      "搜索频道与节目": "搜尋頻道與節目",
      "IPTV 服务地址": "IPTV 服務位址",
      "回看节目范围": "回看節目範圍",
      "解码内核": "解碼核心",
      "分类": "分類",
      "刷新频道与节目单": "重新整理頻道與節目單"
    }
  },
  globalParams: [
    {
      name: "serverUrl",
      title: "IPTV 服务地址",
      type: "input",
      value: "http://192.168.0.118:4555",
      description: "填写 rtp2httpd 服务根地址或 M3U 订阅链接",
      placeholders: [
        { title: "群晖 IPTV 专线 (118)", value: "http://192.168.0.118:4555" },
        { title: "群晖 2.5G 线路 (119)", value: "http://192.168.0.119:4555" }
      ]
    },
    {
      name: "catchupWindow",
      title: "回看节目范围",
      type: "enumeration",
      value: "48",
      enumOptions: [
        { title: "最近 48 小时（精选清爽）", value: "48" },
        { title: "最近 72 小时（3 天）", value: "72" },
        { title: "全部可用天数（最长 7 天）", value: "168" }
      ]
    },
    {
      name: "playerMode",
      title: "解码内核",
      type: "enumeration",
      value: "app",
      enumOptions: [
        { title: "Rex 内置内核（秒开 TS 流推荐）", value: "app" },
        { title: "系统播放器", value: "system" },
        { title: "自动选择", value: "auto" }
      ]
    }
  ],
  modules: [
    {
      id: "loadResource",
      title: "直播与回看流",
      functionName: "loadResource",
      type: "stream",
      cacheDuration: 0,
      params: []
    },
    {
      id: "featured",
      title: "精选热播",
      subtitle: "常用置顶 · 4K · 核心央卫视",
      functionName: "loadFeatured",
      cacheDuration: 60,
      editActions: [
        { id: "refreshCache", title: "刷新频道与节目单", functionName: "handleEditAction" }
      ],
      params: []
    },
    {
      id: "channels",
      title: "频道列表",
      subtitle: "按频道分组浏览直播与回看",
      functionName: "loadChannels",
      cacheDuration: 60,
      editActions: [
        { id: "refreshCache", title: "刷新频道与节目单", functionName: "handleEditAction" }
      ],
      params: [
        {
          name: "category",
          title: "分类",
          type: "enumeration",
          value: "all",
          enumOptions: [
            { title: "全部频道", value: "all" },
            { title: "常用置顶", value: "pinned" },
            { title: "4K 超高清", value: "4K超高清" },
            { title: "央视", value: "央视" },
            { title: "浙江 · 温州", value: "浙江" },
            { title: "全国卫视", value: "卫视" },
            { title: "数字精选", value: "数字精选" }
          ]
        }
      ]
    }
  ],
  search: {
    id: "search",
    title: "搜索频道与节目",
    functionName: "searchChannels",
    params: [
      {
        name: "keyword",
        title: "关键词",
        type: "input",
        placeholders: [
          { title: "搜频道或当前节目", value: "4K" }
        ]
      }
    ]
  }
};

var DEFAULT_SERVER = "http://192.168.0.118:4555";
var M3U_TTL_MS = 5 * 60 * 1000;
var EPG_TTL_MS = 10 * 60 * 1000;
var B64_TABLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

var FEATURED_NAMES = {
  "CCTV-4K": 1,
  "浙江卫视4K": 2,
  "湖南卫视4K": 3,
  "东方卫视4K": 4,
  "江苏卫视4K": 5,
  "北京卫视4K": 6,
  "广东卫视4K": 7,
  "CCTV16奥林匹克4K": 8,
  "CCTV1综合": 9,
  "CCTV3综艺": 10,
  "CCTV4中文国际": 11,
  "CCTV5体育": 12,
  "CCTV5+体育赛事": 13,
  "CCTV6电影": 14,
  "CCTV8电视剧": 15,
  "CCTV13新闻": 16,
  "温州新闻综合": 17,
  "温州经济科技": 18,
  "温州都市生活": 19,
  "浙江卫视": 20,
  "湖南卫视": 21,
  "东方卫视": 22,
  "江苏卫视": 23,
  "凤凰中文": 24,
  "凤凰资讯": 25
};

function utf8ToBytes(str) {
  var encoded = encodeURIComponent(String(str || ""));
  var bytes = [];
  for (var i = 0; i < encoded.length; i++) {
    if (encoded.charAt(i) === "%") {
      bytes.push(parseInt(encoded.substring(i + 1, i + 3), 16));
      i += 2;
    } else {
      bytes.push(encoded.charCodeAt(i));
    }
  }
  return bytes;
}

function bytesToUtf8(bytes) {
  var hex = [];
  for (var i = 0; i < bytes.length; i++) {
    var b = bytes[i];
    hex.push("%" + (b < 16 ? "0" : "") + b.toString(16));
  }
  return decodeURIComponent(hex.join(""));
}

function base64UrlEncode(str) {
  var bytes = utf8ToBytes(str);
  var out = "";
  for (var i = 0; i < bytes.length; i += 3) {
    var b1 = bytes[i];
    var b2 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    var b3 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    var trip = (b1 << 16) | (b2 << 8) | b3;
    out += B64_TABLE.charAt((trip >> 18) & 63);
    out += B64_TABLE.charAt((trip >> 12) & 63);
    if (i + 1 < bytes.length) out += B64_TABLE.charAt((trip >> 6) & 63);
    if (i + 2 < bytes.length) out += B64_TABLE.charAt(trip & 63);
  }
  return out;
}

function base64UrlDecode(b64) {
  var clean = String(b64 || "").replace(/[^A-Za-z0-9\-_]/g, "");
  var bytes = [];
  for (var i = 0; i < clean.length; i += 4) {
    var c1 = B64_TABLE.indexOf(clean.charAt(i));
    var c2 = i + 1 < clean.length ? B64_TABLE.indexOf(clean.charAt(i + 1)) : 0;
    var c3 = i + 2 < clean.length ? B64_TABLE.indexOf(clean.charAt(i + 2)) : -1;
    var c4 = i + 3 < clean.length ? B64_TABLE.indexOf(clean.charAt(i + 3)) : -1;
    var trip = (c1 << 18) | (c2 << 12) | ((c3 > 0 ? c3 : 0) << 6) | (c4 > 0 ? c4 : 0);
    bytes.push((trip >> 16) & 255);
    if (c3 >= 0) bytes.push((trip >> 8) & 255);
    if (c4 >= 0) bytes.push(trip & 255);
  }
  return bytesToUtf8(bytes);
}

function encodeLink(prefix, obj) {
  return prefix + ":" + base64UrlEncode(JSON.stringify(obj));
}

function decodeLink(link) {
  var s = String(link || "");
  var m = s.match(/^(r2h-(?:detail|stream)):(?:\/*)?([A-Za-z0-9\-_]+)$/);
  if (!m) return null;
  try {
    return { prefix: m[1], data: JSON.parse(base64UrlDecode(m[2])) };
  } catch (e) {
    return null;
  }
}

function normalizeKey(str) {
  return String(str || "")
    .replace(/[\s\-_]+/g, "")
    .toUpperCase();
}

function cleanProgramTitle(title) {
  if (!title) return "";
  return String(title)
    .replace(/[-_]?\d{4}[-年]\d{1,2}[-月]\d{1,2}日?/g, "")
    .trim();
}

function resolveEndpoints(rawInput) {
  var raw = String(rawInput || DEFAULT_SERVER).trim().replace(/\/+$/, "");
  if (!raw) raw = DEFAULT_SERVER;
  if (/\.m3u8?(\?.*)?$/i.test(raw)) {
    var m = raw.match(/^(https?:\/\/[^/]+)/i);
    var origin = m ? m[1] : DEFAULT_SERVER;
    return {
      base: origin,
      m3uUrl: raw,
      epgNowUrl: origin + "/http/127.0.0.1:8080/epg_now.json",
      epgChPrefix: origin + "/http/127.0.0.1:8080/epg_ch/"
    };
  }
  return {
    base: raw,
    m3uUrl: raw + "/playlist.m3u",
    epgNowUrl: raw + "/http/127.0.0.1:8080/epg_now.json",
    epgChPrefix: raw + "/http/127.0.0.1:8080/epg_ch/"
  };
}

function toWideCardUrl(logoUrl) {
  var u = String(logoUrl || "");
  if (!u) return "";
  var marker = "/http/127.0.0.1:8080/";
  var idx = u.indexOf(marker);
  if (idx !== -1 && u.indexOf(marker + "cards/") === -1) {
    return u.substring(0, idx + marker.length) + "cards/" + u.substring(idx + marker.length);
  }
  return u;
}

function getPinnedMap() {
  var list = Widget.storage.get("pinned_channels");
  var map = {};
  if (Array.isArray(list)) {
    for (var i = 0; i < list.length; i++) {
      map[String(list[i])] = i + 1;
    }
  }
  return map;
}

function parseM3U(content) {
  var lines = String(content || "").split(/\r?\n/);
  var channels = [];
  var cur = null;

  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (!line) continue;
    if (line.indexOf("#EXTINF:") === 0) {
      var idM = line.match(/tvg-id="([^"]*)"/);
      var nameM = line.match(/tvg-name="([^"]*)"/);
      var logoM = line.match(/tvg-logo="([^"]*)"/);
      var groupM = line.match(/group-title="([^"]*)"/);
      var daysM = line.match(/catchup-days="([^"]*)"/);
      var cuM = line.match(/catchup-source="([^"]*)"/);
      var commaIdx = line.lastIndexOf(",");
      var title = commaIdx !== -1 ? line.substring(commaIdx + 1).trim() : "";
      var tvgName = nameM ? nameM[1] : "";
      var tvgId = idM ? idM[1] : "";
      var logo = logoM ? logoM[1] : "";
      var cuDays = daysM ? Number(daysM[1]) || 0 : (cuM ? 7 : 0);

      cur = {
        key: "ch:" + (title || tvgName || tvgId || channels.length),
        tvgId: tvgId,
        tvgName: tvgName || title,
        title: title || tvgName || "未命名频道",
        group: groupM ? groupM[1] : "其他",
        logo: logo,
        card: toWideCardUrl(logo) || logo,
        catchupDays: cuM ? cuDays : 0,
        catchupTpl: cuM ? cuM[1] : "",
        url: ""
      };
    } else if (line.charAt(0) !== "#" && cur) {
      cur.url = line;
      channels.push(cur);
      cur = null;
    }
  }
  return channels;
}

async function fetchChannels(endpoints, forceRefresh) {
  var cached = Widget.storage.get("cache:m3u_v2");
  var now = Date.now();
  if (!forceRefresh && cached && cached.m3uUrl === endpoints.m3uUrl && now - cached.ts < M3U_TTL_MS && Array.isArray(cached.items) && cached.items.length > 0) {
    return cached.items;
  }

  var res;
  try {
    res = await Widget.http.request({ url: endpoints.m3uUrl, method: "GET", timeout: 8 });
  } catch (e) {
    if (cached && Array.isArray(cached.items) && cached.items.length > 0) {
      return cached.items;
    }
    throw new Error("无法连接 IPTV 服务 (" + endpoints.m3uUrl + ")，请确认设备处于家庭局域网内");
  }

  var items = parseM3U(res.data);
  if (items.length === 0) {
    throw new Error("播放列表为空，请检查 IPTV 服务状态");
  }

  Widget.storage.set("cache:m3u_v2", {
    ts: now,
    m3uUrl: endpoints.m3uUrl,
    items: items
  });
  return items;
}

async function fetchEpgNow(endpoints, forceRefresh) {
  var cached = Widget.storage.get("cache:epg_now_v2");
  var now = Date.now();
  if (!forceRefresh && cached && cached.url === endpoints.epgNowUrl && now - cached.ts < EPG_TTL_MS && cached.data) {
    return cached.data;
  }

  try {
    var res = await Widget.http.request({ url: endpoints.epgNowUrl, method: "GET", timeout: 6 });
    var payload = typeof res.data === "string" ? JSON.parse(res.data) : res.data;
    if (payload && payload.aliases && payload.today) {
      Widget.storage.set("cache:epg_now_v2", {
        ts: now,
        url: endpoints.epgNowUrl,
        data: payload
      });
      return payload;
    }
  } catch (e) {
    if (cached && cached.data) return cached.data;
  }
  return { aliases: {}, today: {} };
}

function resolveEpgHash(channel, aliases) {
  if (!aliases) return "";
  var candidates = [
    channel.tvgId,
    channel.tvgName,
    channel.title,
    String(channel.title || "").replace(/(4K|超高清|高清)$/i, "")
  ];
  for (var i = 0; i < candidates.length; i++) {
    var k = normalizeKey(candidates[i]);
    if (k && aliases[k]) return aliases[k];
  }
  return "";
}

function getCnDateParts(offsetMs) {
  var d = new Date(Date.now() + (offsetMs || 0));
  var cn = new Date(d.getTime() + (d.getTimezoneOffset() + 480) * 60000);
  function pad(n) {
    return n < 10 ? "0" + n : "" + n;
  }
  var y = cn.getFullYear().toString();
  var m = pad(cn.getMonth() + 1);
  var day = pad(cn.getDate());
  var hh = pad(cn.getHours());
  var mm = pad(cn.getMinutes());
  var ss = pad(cn.getSeconds());
  return {
    ymd: y + m + day,
    full: y + m + day + hh + mm + ss
  };
}

function parseCnTimeMs(str14) {
  if (!str14 || str14.length < 14) return 0;
  var y = Number(str14.substring(0, 4));
  var m = Number(str14.substring(4, 6)) - 1;
  var d = Number(str14.substring(6, 8));
  var hh = Number(str14.substring(8, 10));
  var mm = Number(str14.substring(10, 12));
  var ss = Number(str14.substring(12, 14));
  return Date.UTC(y, m, d, hh - 8, mm, ss);
}

function hhmm(str14) {
  if (!str14 || str14.length < 12) return "";
  return str14.substring(8, 10) + ":" + str14.substring(10, 12);
}

function findCurrentAndNext(progList, nowStr) {
  if (!Array.isArray(progList) || progList.length === 0) {
    return { current: null, next: null };
  }
  var current = null;
  var next = null;
  for (var i = 0; i < progList.length; i++) {
    var p = progList[i];
    if (nowStr >= p[0] && nowStr < p[1]) {
      current = p;
      if (i + 1 < progList.length) next = progList[i + 1];
      break;
    }
    if (p[0] > nowStr) {
      next = p;
      break;
    }
  }
  return { current: current, next: next };
}

function applyPlayerMode(item, playerMode) {
  if (playerMode === "app" || playerMode === "system") {
    item.playerType = playerMode;
  }
  return item;
}

function buildCatchupUrl(tpl, startStr, stopStr) {
  return String(tpl || "")
    .replace("${(b)yyyyMMddHHmmss}", startStr)
    .replace("${(e)yyyyMMddHHmmss}", stopStr);
}

function buildChannelCard(channel, epgNow, params, pinnedMap) {
  var endpoints = resolveEndpoints(params.serverUrl);
  var playerMode = params.playerMode || "app";
  var catchupWindow = String(params.catchupWindow || "48");
  var nowStr = getCnDateParts(0).full;
  var epgHash = resolveEpgHash(channel, epgNow.aliases);
  var liveInfo = findCurrentAndNext(epgHash ? epgNow.today[epgHash] : null, nowStr);

  var isPinned = Boolean(pinnedMap && pinnedMap[channel.key]);
  var curTitle = liveInfo.current ? cleanProgramTitle(liveInfo.current[2]) : "";
  var subtitle = curTitle
    ? "正在直播：" + curTitle
    : (channel.catchupDays > 0 ? channel.group + " · 支持 " + channel.catchupDays + " 天回看" : channel.group + " · 实时高清直播");

  var badgeText = liveInfo.current
    ? hhmm(liveInfo.current[0]) + " - " + hhmm(liveInfo.current[1])
    : (channel.catchupDays > 0 ? channel.catchupDays + "天回看" : "LIVE");

  var detailLink = encodeLink("r2h-detail", {
    k: channel.key,
    t: channel.title,
    g: channel.group,
    u: channel.url,
    l: channel.logo,
    c: channel.card,
    cu: channel.catchupTpl,
    cd: channel.catchupDays,
    h: epgHash,
    s: endpoints.base,
    cw: catchupWindow,
    pm: playerMode
  });

  // id 与 link 保持统一自编码标识，确保 Rex 无论传 link 还是 id 均可零延迟解析播放流
  var item = {
    id: detailLink,
    type: "url",
    mediaType: "tv",
    title: channel.title,
    subtitle: subtitle,
    coverUrl: channel.card,
    backdropPath: channel.card,
    posterPath: channel.card,
    coverRatio: 1.78,
    genreTitle: isPinned ? "常用 · " + channel.group : channel.group,
    durationText: badgeText,
    description: subtitle,
    videoUrl: channel.url,
    link: detailLink,
    actions: [
      {
        id: "togglePin",
        title: isPinned ? "取消常用置顶" : "置顶到常用频道",
        functionName: "handleItemAction"
      }
    ]
  };

  return applyPlayerMode(item, playerMode);
}

async function loadFeatured(params) {
  params = params || {};
  var endpoints = resolveEndpoints(params.serverUrl);
  var pair = await Promise.all([
    fetchChannels(endpoints, false),
    fetchEpgNow(endpoints, false)
  ]);
  var channels = pair[0];
  var epgNow = pair[1];
  var pinnedMap = getPinnedMap();

  var selected = [];
  for (var i = 0; i < channels.length; i++) {
    var ch = channels[i];
    if (pinnedMap[ch.key] || FEATURED_NAMES[ch.title]) {
      selected.push(ch);
    }
  }

  selected.sort(function(a, b) {
    var pa = pinnedMap[a.key] || 9999;
    var pb = pinnedMap[b.key] || 9999;
    if (pa !== pb) return pa - pb;
    var fa = FEATURED_NAMES[a.title] || 9999;
    var fb = FEATURED_NAMES[b.title] || 9999;
    return fa - fb;
  });

  return selected.map(function(c) {
    return buildChannelCard(c, epgNow, params, pinnedMap);
  });
}

async function loadChannels(params) {
  params = params || {};
  var endpoints = resolveEndpoints(params.serverUrl);
  var pair = await Promise.all([
    fetchChannels(endpoints, false),
    fetchEpgNow(endpoints, false)
  ]);
  var channels = pair[0];
  var epgNow = pair[1];
  var pinnedMap = getPinnedMap();

  var category = params.genreId || params.category || "all";
  var filtered = [];

  if (category === "pinned") {
    for (var i = 0; i < channels.length; i++) {
      if (pinnedMap[channels[i].key]) filtered.push(channels[i]);
    }
    filtered.sort(function(a, b) {
      return (pinnedMap[a.key] || 9999) - (pinnedMap[b.key] || 9999);
    });
    if (filtered.length === 0) {
      for (var f = 0; f < channels.length; f++) {
        if (FEATURED_NAMES[channels[f].title]) filtered.push(channels[f]);
      }
      filtered.sort(function(a, b) {
        return (FEATURED_NAMES[a.title] || 9999) - (FEATURED_NAMES[b.title] || 9999);
      });
    }
  } else if (category === "all") {
    var pinnedPart = [];
    var normalPart = [];
    for (var j = 0; j < channels.length; j++) {
      if (pinnedMap[channels[j].key]) pinnedPart.push(channels[j]);
      else normalPart.push(channels[j]);
    }
    pinnedPart.sort(function(a, b) {
      return (pinnedMap[a.key] || 9999) - (pinnedMap[b.key] || 9999);
    });
    filtered = pinnedPart.concat(normalPart);
  } else {
    for (var k = 0; k < channels.length; k++) {
      if (channels[k].group === category) filtered.push(channels[k]);
    }
  }

  return filtered.map(function(c) {
    return buildChannelCard(c, epgNow, params, pinnedMap);
  });
}

async function searchChannels(params) {
  params = params || {};
  var kw = String(params.keyword || "").trim().toLowerCase();
  if (!kw) return [];

  var endpoints = resolveEndpoints(params.serverUrl);
  var pair = await Promise.all([
    fetchChannels(endpoints, false),
    fetchEpgNow(endpoints, false)
  ]);
  var channels = pair[0];
  var epgNow = pair[1];
  var pinnedMap = getPinnedMap();
  var nowStr = getCnDateParts(0).full;

  var matched = [];
  for (var i = 0; i < channels.length; i++) {
    var ch = channels[i];
    var epgHash = resolveEpgHash(ch, epgNow.aliases);
    var liveInfo = findCurrentAndNext(epgHash ? epgNow.today[epgHash] : null, nowStr);
    var curProg = liveInfo.current ? String(liveInfo.current[2]).toLowerCase() : "";

    if (
      ch.title.toLowerCase().indexOf(kw) !== -1 ||
      ch.tvgName.toLowerCase().indexOf(kw) !== -1 ||
      ch.group.toLowerCase().indexOf(kw) !== -1 ||
      curProg.indexOf(kw) !== -1
    ) {
      matched.push(buildChannelCard(ch, epgNow, params, pinnedMap));
    }
  }
  return matched;
}

async function loadChannelPrograms(serverBase, epgHash) {
  if (!serverBase || !epgHash) return [];
  var url = serverBase.replace(/\/+$/, "") + "/http/127.0.0.1:8080/epg_ch/" + epgHash + ".json";
  try {
    var res = await Widget.http.request({ url: url, method: "GET", timeout: 5 });
    var list = typeof res.data === "string" ? JSON.parse(res.data) : res.data;
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function formatDayPrefix(startStr, todayYmd, yesterdayYmd) {
  var ymd = startStr.substring(0, 8);
  var hm = hhmm(startStr);
  if (ymd === todayYmd) return "今日 " + hm;
  if (ymd === yesterdayYmd) return "昨日 " + hm;
  return startStr.substring(4, 6) + "-" + startStr.substring(6, 8) + " " + hm;
}

async function loadDetail(link) {
  var parsed = decodeLink(link);
  if (!parsed || parsed.prefix !== "r2h-detail" || !parsed.data || !parsed.data.u) {
    throw new Error("无效的频道详情链接");
  }

  var d = parsed.data;
  var playerMode = d.pm || "app";
  var progs = await loadChannelPrograms(d.s, d.h);
  var nowParts = getCnDateParts(0);
  var yesterdayYmd = getCnDateParts(-86400 * 1000).ymd;
  var nowStr = nowParts.full;
  var nowMs = Date.now();

  var liveInfo = findCurrentAndNext(progs, nowStr);
  var curProgTitle = liveInfo.current ? cleanProgramTitle(liveInfo.current[2]) : "";

  var episodes = [];
  var epStreamMap = {};
  var epNo = 1;

  // 第 1 集：固定为实时直播
  var liveEpMeta = {
    n: d.t + " · 实时直播",
    d: curProgTitle ? "正在直播：" + curProgTitle : (d.g + " · 专网极速直连"),
    u: d.u,
    pm: playerMode
  };
  var liveEpLink = encodeLink("r2h-stream", liveEpMeta);
  epStreamMap[String(epNo)] = liveEpMeta;
  episodes.push(applyPlayerMode({
    id: liveEpLink,
    type: "url",
    mediaType: "tv",
    season: 1,
    episode: epNo++,
    title: curProgTitle ? "🔴 实时直播 · " + curProgTitle : "🔴 实时直播 · " + d.t,
    subtitle: liveInfo.current ? hhmm(liveInfo.current[0]) + " - " + hhmm(liveInfo.current[1]) : "实时高清信号",
    durationText: "LIVE",
    coverUrl: d.c,
    backdropPath: d.c,
    coverRatio: 1.78,
    videoUrl: d.u,
    link: liveEpLink
  }, playerMode));

  // 若该频道支持回看，生成「正在播出从头看 + 历史已播节目倒序时间轴」
  if (d.cd > 0 && d.cu && progs.length > 0) {
    var maxHours = Math.min(Number(d.cd) * 24, Number(d.cw) || 48);
    var cutoffMs = nowMs - maxHours * 3600 * 1000;

    if (liveInfo.current) {
      var curStartMs = parseCnTimeMs(liveInfo.current[0]);
      var curStopMs = parseCnTimeMs(liveInfo.current[1]);
      if (nowMs - curStartMs >= 180 * 1000) {
        var restartUrl = buildCatchupUrl(d.cu, liveInfo.current[0], liveInfo.current[1]);
        var durSecCur = Math.max(60, Math.round((curStopMs - curStartMs) / 1000));
        var restartMeta = {
          n: d.t + " · 从头回看",
          d: curProgTitle + " (" + hhmm(liveInfo.current[0]) + " - " + hhmm(liveInfo.current[1]) + ")",
          u: restartUrl,
          pm: playerMode
        };
        var restartLink = encodeLink("r2h-stream", restartMeta);
        epStreamMap[String(epNo)] = restartMeta;
        episodes.push(applyPlayerMode({
          id: restartLink,
          type: "url",
          mediaType: "tv",
          season: 1,
          episode: epNo++,
          title: "⏪ 从头回看 · " + curProgTitle,
          subtitle: "今日 " + hhmm(liveInfo.current[0]) + " - " + hhmm(liveInfo.current[1]),
          duration: durSecCur,
          durationText: Math.round(durSecCur / 60) + " 分钟",
          coverUrl: d.c,
          backdropPath: d.c,
          coverRatio: 1.78,
          videoUrl: restartUrl,
          link: restartLink
        }, playerMode));
      }
    }

    for (var i = progs.length - 1; i >= 0; i--) {
      var p = progs[i];
      if (p[1] > nowStr) continue;
      var stMs = parseCnTimeMs(p[0]);
      var etMs = parseCnTimeMs(p[1]);
      if (etMs < cutoffMs) break;
      var durSec = Math.round((etMs - stMs) / 1000);
      if (durSec < 180) continue;

      var pTitle = cleanProgramTitle(p[2]);
      var cuUrl = buildCatchupUrl(d.cu, p[0], p[1]);
      var timePrefix = formatDayPrefix(p[0], nowParts.ymd, yesterdayYmd);
      var cuMeta = {
        n: d.t + " · 节目回看",
        d: timePrefix + " · " + pTitle,
        u: cuUrl,
        pm: playerMode
      };
      var cuLink = encodeLink("r2h-stream", cuMeta);
      epStreamMap[String(epNo)] = cuMeta;

      episodes.push(applyPlayerMode({
        id: cuLink,
        type: "url",
        mediaType: "tv",
        season: 1,
        episode: epNo++,
        title: timePrefix + " · " + pTitle,
        subtitle: hhmm(p[0]) + " - " + hhmm(p[1]),
        duration: durSec,
        durationText: Math.round(durSec / 60) + " 分钟",
        coverUrl: d.c,
        backdropPath: d.c,
        coverRatio: 1.78,
        videoUrl: cuUrl,
        link: cuLink
      }, playerMode));

      if (episodes.length >= 120) break;
    }
  }

  // 缓存当前打开详情页的分集流索引，彻底防住客户端因自动匹配 TMDB 词条覆盖 link/id 导致找不到流
  var detailRecord = {
    ts: nowMs,
    title: d.t,
    live: liveEpMeta,
    eps: epStreamMap
  };
  Widget.storage.set("active_eps:" + normalizeKey(d.t), detailRecord);
  Widget.storage.set("active_eps_latest", detailRecord);

  var descLines = [];
  if (liveInfo.current) {
    descLines.push("正在直播：" + curProgTitle + "（" + hhmm(liveInfo.current[0]) + " - " + hhmm(liveInfo.current[1]) + "）");
  } else {
    descLines.push("正在直播：" + d.t + " 实时高清信号");
  }

  var upcoming = [];
  for (var uIdx = 0; uIdx < progs.length; uIdx++) {
    if (progs[uIdx][0] > nowStr) {
      upcoming.push(progs[uIdx]);
      if (upcoming.length >= 5) break;
    }
  }
  if (upcoming.length > 0) {
    descLines.push("");
    descLines.push("即将播出：");
    for (var k = 0; k < upcoming.length; k++) {
      descLines.push("• " + hhmm(upcoming[k][0]) + "  " + cleanProgramTitle(upcoming[k][2]));
    }
  }

  descLines.push("");
  descLines.push(d.cd > 0
    ? "专网极速直连 · 支持过去 " + d.cd + " 天节目免密点播回看（下方选集按时间倒序排列）"
    : "专网极速直连 · 实时高清直播频道");

  var related = [];
  var m3uCached = Widget.storage.get("cache:m3u_v2");
  var epgCached = Widget.storage.get("cache:epg_now_v2");
  if (m3uCached && Array.isArray(m3uCached.items)) {
    var epgData = epgCached && epgCached.data ? epgCached.data : { aliases: {}, today: {} };
    var pinnedMap = getPinnedMap();
    for (var rIdx = 0; rIdx < m3uCached.items.length; rIdx++) {
      var sibling = m3uCached.items[rIdx];
      if (sibling.group === d.g && sibling.key !== d.k) {
        related.push(buildChannelCard(sibling, epgData, {
          serverUrl: d.s,
          catchupWindow: d.cw,
          playerMode: playerMode
        }, pinnedMap));
        if (related.length >= 16) break;
      }
    }
  }

  var subtitleStr = liveInfo.current
    ? "正在直播：" + curProgTitle + (liveInfo.next ? " · 下一档 " + hhmm(liveInfo.next[0]) + " " + cleanProgramTitle(liveInfo.next[2]) : "")
    : d.g + " · 实时高清直播";

  var detailItem = {
    id: link,
    type: "url",
    mediaType: "tv",
    title: d.t,
    subtitle: subtitleStr,
    description: descLines.join("\n"),
    coverUrl: d.c,
    posterPath: d.l || d.c,
    detailPoster: d.l || d.c,
    backdropPath: d.c,
    backdropPaths: d.c ? [d.c] : [],
    coverRatio: 1.78,
    genreTitle: d.cd > 0 ? d.g + " · " + d.cd + "天回看" : d.g + " · 实时直播",
    genreItems: [{ id: d.g, title: d.g }],
    videoUrl: d.u,
    link: link,
    episodeItems: episodes,
    relatedItems: related
  };

  return applyPlayerMode(detailItem, playerMode);
}

function toStreamResult(meta, fallbackPlayerMode) {
  var pm = meta.pm || fallbackPlayerMode || "app";
  var res = {
    name: meta.n || "极速专线",
    description: meta.d || "MPEG-TS 原画直连",
    url: meta.u
  };
  if (pm === "app" || pm === "system") {
    res.playerType = pm;
  }
  return [res];
}

async function loadResource(params) {
  params = params || {};
  var fallbackPm = params.playerMode || "app";
  var epNumStr = String(Number(params.episode) || 1);

  // 第 1 级：直接从 link 或 id 解码自包含流信息
  var direct = decodeLink(params.link) || decodeLink(params.id);
  if (direct && direct.data && direct.data.u) {
    if (direct.prefix === "r2h-stream") {
      return toStreamResult(direct.data, fallbackPm);
    }
    // 若传入的是父级详情 r2h-detail，优先匹配对应选集号
    if (direct.prefix === "r2h-detail" && Number(epNumStr) > 1) {
      var recByDetail = Widget.storage.get("active_eps:" + normalizeKey(direct.data.t));
      if (recByDetail && recByDetail.eps && recByDetail.eps[epNumStr]) {
        return toStreamResult(recByDetail.eps[epNumStr], direct.data.pm || fallbackPm);
      }
    }
    return toStreamResult({
      n: (direct.data.t || "电视") + " · 实时直播",
      d: (direct.data.g || "IPTV") + " · 专网极速直连",
      u: direct.data.u,
      pm: direct.data.pm || fallbackPm
    }, fallbackPm);
  }

  // 第 2 级：当客户端自动匹配到同名 TMDB 词条覆盖了 link/id 时，按 seriesName + episode 精准命中分集缓存
  var sName = String(params.seriesName || params.title || "").trim();
  if (sName) {
    var normSName = normalizeKey(sName);
    var rec = Widget.storage.get("active_eps:" + normSName);
    if (!rec) {
      var latest = Widget.storage.get("active_eps_latest");
      if (latest && latest.title && (normSName.indexOf(normalizeKey(latest.title)) !== -1 || normalizeKey(latest.title).indexOf(normSName) !== -1)) {
        rec = latest;
      }
    }
    if (rec && rec.eps) {
      var targetEp = rec.eps[epNumStr] || rec.live;
      if (targetEp && targetEp.u) {
        return toStreamResult(targetEp, fallbackPm);
      }
    }

    // 第 3 级：按频道名称在 M3U 列表中精确匹配（仅限真实电视频道，绝不干扰普通影视剧播放）
    try {
      var endpoints = resolveEndpoints(params.serverUrl);
      var channels = await fetchChannels(endpoints, false);
      for (var i = 0; i < channels.length; i++) {
        var ch = channels[i];
        if (normalizeKey(ch.title) === normSName || normalizeKey(ch.tvgName) === normSName) {
          return toStreamResult({
            n: ch.title + " · 实时直播",
            d: ch.group + " · 专网极速直连",
            u: ch.url,
            pm: fallbackPm
          }, fallbackPm);
        }
      }
    } catch (e) {
      // 忽略异常，安静返回空数组不打扰其他资源源
    }
  }

  return [];
}

async function handleEditAction(params) {
  Widget.storage.remove("cache:m3u_v2");
  Widget.storage.remove("cache:epg_now_v2");
  var endpoints = resolveEndpoints(params && params.serverUrl);
  await Promise.all([
    fetchChannels(endpoints, true),
    fetchEpgNow(endpoints, true)
  ]);
  return {
    message: "已重新同步最新频道列表与节目单",
    refresh: true
  };
}

function handleItemAction(params) {
  var rawId = String((params && params.itemId) || "");
  var parsed = decodeLink(rawId);
  var pinKey = parsed && parsed.data && parsed.data.k ? parsed.data.k : rawId;
  if (!pinKey) return { refresh: false };

  var list = Widget.storage.get("pinned_channels");
  if (!Array.isArray(list)) list = [];

  var idx = list.indexOf(pinKey);
  if (idx !== -1) {
    list.splice(idx, 1);
    Widget.storage.set("pinned_channels", list);
    return { message: "已取消常用置顶", refresh: true };
  }

  list.unshift(pinKey);
  Widget.storage.set("pinned_channels", list);
  return { message: "已置顶到常用频道", refresh: true };
}
