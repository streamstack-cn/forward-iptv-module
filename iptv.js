var WidgetMetadata = {
  id: "streamstack.iptv",
  title: "电视直播",
  version: "2.7.0",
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
    },
    {
      id: "loadResource",
      title: "直播与回看线路",
      functionName: "loadResource",
      type: "stream",
      cacheDuration: 0,
      params: []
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

function encodeToken(prefix, obj) {
  return prefix + ":" + base64UrlEncode(JSON.stringify(obj));
}

function decodeToken(raw) {
  var s = String(raw || "");
  var m = s.match(/r2h-(detail|stream):(?:\/*)?([A-Za-z0-9\-_]+)/);
  if (!m) return null;
  try {
    var data = JSON.parse(base64UrlDecode(m[2]));
    if (!data || typeof data !== "object") return null;
    return { kind: m[1], data: data };
  } catch (e) {
    return null;
  }
}

function encodeDetailLink(obj) {
  return encodeToken("r2h-detail", obj);
}

function decodeDetailLink(link) {
  var token = decodeToken(link);
  if (!token || token.kind !== "detail" || !token.data || !token.data.u) return null;
  return token.data;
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
      epgNowUrl: origin + "/http/127.0.0.1:8080/epg_now.json"
    };
  }
  return {
    base: raw,
    m3uUrl: raw + "/playlist.m3u",
    epgNowUrl: raw + "/http/127.0.0.1:8080/epg_now.json"
  };
}

function toSubdirAssetUrl(logoUrl, subdir) {
  var u = String(logoUrl || "");
  if (!u) return "";
  var marker = "/http/127.0.0.1:8080/";
  var idx = u.indexOf(marker);
  if (idx !== -1 && u.indexOf(marker + subdir + "/") === -1) {
    return u.substring(0, idx + marker.length) + subdir + "/" + u.substring(idx + marker.length);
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
        card: toSubdirAssetUrl(logo, "cards") || logo,
        poster: toSubdirAssetUrl(logo, "posters") || logo,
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
  var cached = Widget.storage.get("cache:m3u_v21");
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

  Widget.storage.set("cache:m3u_v21", {
    ts: now,
    m3uUrl: endpoints.m3uUrl,
    items: items
  });
  return items;
}

async function fetchEpgNow(endpoints, forceRefresh) {
  var cached = Widget.storage.get("cache:epg_now_v21");
  var now = Date.now();
  if (!forceRefresh && cached && cached.url === endpoints.epgNowUrl && now - cached.ts < EPG_TTL_MS && cached.data) {
    return cached.data;
  }

  try {
    var res = await Widget.http.request({ url: endpoints.epgNowUrl, method: "GET", timeout: 6 });
    var payload = typeof res.data === "string" ? JSON.parse(res.data) : res.data;
    if (payload && payload.aliases && payload.today) {
      Widget.storage.set("cache:epg_now_v21", {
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

function rememberPrefs(params) {
  params = params || {};
  Widget.storage.set("prefs", {
    serverUrl: params.serverUrl || DEFAULT_SERVER,
    catchupWindow: String(params.catchupWindow || "48"),
    playerMode: params.playerMode || "app"
  });
}

function readPrefs() {
  var prefs = null;
  try { prefs = Widget.storage.get("prefs"); } catch (e) { prefs = null; }
  if (!prefs || typeof prefs !== "object") {
    return { serverUrl: DEFAULT_SERVER, catchupWindow: "48", playerMode: "app" };
  }
  return {
    serverUrl: prefs.serverUrl || DEFAULT_SERVER,
    catchupWindow: String(prefs.catchupWindow || "48"),
    playerMode: prefs.playerMode || "app"
  };
}

function isHttpUrl(value) {
  return /^https?:\/\//i.test(String(value || ""));
}

function isCatchupUrl(value) {
  return /\/catchup|playseek=/i.test(String(value || ""));
}

function originOf(url) {
  var m = String(url || "").match(/^(https?:\/\/[^/]+)/i);
  return m ? m[1] : "";
}

function sameUrl(a, b) {
  function norm(value) {
    try {
      return decodeURI(String(value || "")).replace(/\/+$/, "");
    } catch (e) {
      return String(value || "");
    }
  }
  return norm(a) === norm(b);
}

function ownServer(url) {
  var origin = originOf(url);
  if (!origin) return false;
  var prefs = readPrefs();
  var configured = originOf(prefs.serverUrl) || String(prefs.serverUrl || "").replace(/\/+$/, "");
  return origin === configured || origin === DEFAULT_SERVER || origin === "http://192.168.0.119:4555";
}

function buildChannelCard(channel, epgNow, params, pinnedMap) {
  var playerMode = params.playerMode || "app";
  var nowStr = getCnDateParts(0).full;
  var epgHash = resolveEpgHash(channel, epgNow.aliases);
  var liveInfo = findCurrentAndNext(epgHash ? epgNow.today[epgHash] : null, nowStr);

  var isPinned = Boolean(pinnedMap && pinnedMap[channel.url]);
  var curTitle = liveInfo.current ? cleanProgramTitle(liveInfo.current[2]) : "";
  var subtitle = curTitle
    ? "正在直播：" + curTitle
    : (channel.catchupDays > 0 ? channel.group + " · 支持 " + channel.catchupDays + " 天回看" : channel.group + " · 实时高清直播");

  var badgeText = liveInfo.current
    ? hhmm(liveInfo.current[0]) + " - " + hhmm(liveInfo.current[1])
    : (channel.catchupDays > 0 ? channel.catchupDays + "天回看" : "LIVE");

  rememberPrefs(params);

  var item = {
    id: channel.url,
    type: "url",
    mediaType: channel.catchupDays > 0 ? "tv" : "movie",
    title: channel.title,
    subtitle: subtitle,
    coverUrl: channel.card,
    backdropPath: channel.card,
    posterPath: channel.card,
    coverRatio: 1.78,
    genreTitle: isPinned ? "常用 · " + channel.group : channel.group,
    durationText: badgeText,
    description: subtitle,
    link: channel.url,
    videoUrl: channel.url,
    actions: [
      {
        id: "togglePin",
        title: isPinned ? "取消常用置顶" : "置顶到常用频道",
        functionName: "handleItemAction"
      }
    ]
  };

  var headers = playbackHeaders();
  item.customHeaders = headers;
  item.headers = headers;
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
    if (pinnedMap[ch.url] || FEATURED_NAMES[ch.title]) {
      selected.push(ch);
    }
  }

  selected.sort(function(a, b) {
    var pa = pinnedMap[a.url] || 9999;
    var pb = pinnedMap[b.url] || 9999;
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
      if (pinnedMap[channels[i].url]) filtered.push(channels[i]);
    }
    filtered.sort(function(a, b) {
      return (pinnedMap[a.url] || 9999) - (pinnedMap[b.url] || 9999);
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
      if (pinnedMap[channels[j].url]) pinnedPart.push(channels[j]);
      else normalPart.push(channels[j]);
    }
    pinnedPart.sort(function(a, b) {
      return (pinnedMap[a.url] || 9999) - (pinnedMap[b.url] || 9999);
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

function streamMeta(url, name, playerMode, description) {
  return {
    u: url,
    n: name || "直播",
    d: description || "MPEG-TS",
    pm: playerMode || "app"
  };
}

function makeEpisode(meta, episodeNo, cover, fields) {
  var headers = playbackHeaders();
  var item = {
    id: meta.u,
    type: "url",
    episode: episodeNo,
    title: meta.n,
    subtitle: fields.subtitle || "",
    coverUrl: cover,
    backdropPath: cover,
    coverRatio: 1.78,
    videoUrl: meta.u,
    customHeaders: headers,
    headers: headers
  };
  if (fields.durationText) item.durationText = fields.durationText;
  if (fields.duration) item.duration = fields.duration;
  return applyPlayerMode(item, meta.pm);
}

function rememberEpisodes(detail, episodes) {
  var eps = {};
  for (var i = 0; i < episodes.length; i++) {
    var ep = episodes[i];
    var token = decodeToken(ep.id);
    if (token && token.data && token.data.u) {
      eps[String(ep.episode)] = token.data;
    } else if (isHttpUrl(ep.videoUrl) || isHttpUrl(ep.id)) {
      eps[String(ep.episode)] = streamMeta(ep.videoUrl || ep.id, ep.title, detail.pm, ep.subtitle || "");
    }
  }
  var rec = { ts: Date.now(), title: detail.t || "", eps: eps };
  if (detail.t) Widget.storage.set("active_eps:" + normalizeKey(detail.t), rec);
  Widget.storage.set("active_eps_latest", rec);
}

function storedEpisode(title, episodeNo) {
  var key = normalizeKey(title);
  if (!key) return null;
  var rec = Widget.storage.get("active_eps:" + key);
  if (!rec || !rec.eps) {
    var latest = Widget.storage.get("active_eps_latest");
    if (latest && latest.eps && normalizeKey(latest.title) === key) rec = latest;
  }
  if (!rec || !rec.eps) return null;
  return rec.eps[String(episodeNo)] || null;
}

async function buildPlayableEpisodes(d) {
  var playerMode = d.pm || "app";
  var progs = await loadChannelPrograms(d.s, d.h);
  var nowParts = getCnDateParts(0);
  var yesterdayYmd = getCnDateParts(-86400 * 1000).ymd;
  var nowStr = nowParts.full;
  var nowMs = Date.now();
  var liveInfo = findCurrentAndNext(progs, nowStr);
  var curProgTitle = liveInfo.current ? cleanProgramTitle(liveInfo.current[2]) : "";
  var episodes = [];
  var epNo = 1;
  var liveName = curProgTitle ? "实时直播 · " + curProgTitle : "实时直播 · " + d.t;

  episodes.push(makeEpisode(
    streamMeta(d.u, liveName, playerMode, d.g ? d.g + " · 实时直播" : "实时直播"),
    epNo++,
    d.c,
    {
      subtitle: liveInfo.current ? hhmm(liveInfo.current[0]) + " - " + hhmm(liveInfo.current[1]) : "实时高清信号",
      durationText: "LIVE"
    }
  ));

  if (d.cd > 0 && d.cu && progs.length > 0) {
    var maxHours = Math.min(Number(d.cd) * 24, Number(d.cw) || 48);
    var cutoffMs = nowMs - maxHours * 3600 * 1000;

    if (liveInfo.current) {
      var curStartMs = parseCnTimeMs(liveInfo.current[0]);
      var curStopMs = parseCnTimeMs(liveInfo.current[1]);
      if (nowMs - curStartMs >= 180 * 1000) {
        var restartUrl = buildCatchupUrl(d.cu, liveInfo.current[0], liveInfo.current[1]);
        var durSecCur = Math.max(60, Math.round((curStopMs - curStartMs) / 1000));
        episodes.push(makeEpisode(
          streamMeta(restartUrl, "从头回看 · " + curProgTitle, playerMode, "当前节目从头播放"),
          epNo++,
          d.c,
          {
            subtitle: "今日 " + hhmm(liveInfo.current[0]) + " - " + hhmm(liveInfo.current[1]),
            duration: durSecCur,
            durationText: Math.round(durSecCur / 60) + " 分钟"
          }
        ));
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
      episodes.push(makeEpisode(
        streamMeta(cuUrl, timePrefix + " · " + pTitle, playerMode, "节目回看"),
        epNo++,
        d.c,
        {
          subtitle: hhmm(p[0]) + " - " + hhmm(p[1]),
          duration: durSec,
          durationText: Math.round(durSec / 60) + " 分钟"
        }
      ));
      if (episodes.length >= 120) break;
    }
  }

  return {
    episodes: episodes,
    progs: progs,
    liveInfo: liveInfo,
    curProgTitle: curProgTitle,
    nowStr: nowStr,
    playerMode: playerMode
  };
}

async function findChannelByUrl(url) {
  var endpoints = resolveEndpoints(originOf(url) || readPrefs().serverUrl);
  var channels = await fetchChannels(endpoints, false);
  for (var i = 0; i < channels.length; i++) {
    if (sameUrl(channels[i].url, url)) return channels[i];
  }
  return null;
}

async function detailFromLiveUrl(url) {
  var channel = await findChannelByUrl(url);
  if (!channel) return null;
  var prefs = readPrefs();
  var endpoints = resolveEndpoints(originOf(url) || prefs.serverUrl);
  var epgNow = await fetchEpgNow(endpoints, false);
  return {
    k: channel.key,
    t: channel.title,
    g: channel.group,
    u: channel.url,
    c: channel.card,
    p: channel.poster,
    cu: channel.catchupTpl,
    cd: channel.catchupDays,
    h: resolveEpgHash(channel, epgNow.aliases),
    s: endpoints.base,
    cw: prefs.catchupWindow,
    pm: prefs.playerMode
  };
}

async function loadDetail(link) {
  var raw = String(link || "");
  var opened = decodeToken(raw);
  if (opened && opened.kind === "stream" && opened.data && opened.data.u) {
    return applyPlayerMode({
      id: opened.data.u,
      type: "url",
      mediaType: "movie",
      title: opened.data.n || "直播",
      description: opened.data.d || "",
      link: raw
    }, opened.data.pm || "app");
  }

  var d = opened && opened.kind === "detail" ? opened.data : null;
  if (!d && isHttpUrl(raw)) {
    if (isCatchupUrl(raw)) {
      return applyPlayerMode({
        id: raw,
        type: "url",
        mediaType: "movie",
        title: "回看",
        link: raw
      }, readPrefs().playerMode);
    }
    d = await detailFromLiveUrl(raw);
  }
  if (!d || !d.u) {
    throw new Error("无效的频道详情链接");
  }

  var built = await buildPlayableEpisodes(d);
  var episodes = built.episodes;
  var progs = built.progs;
  var liveInfo = built.liveInfo;
  var curProgTitle = built.curProgTitle;
  var nowStr = built.nowStr;
  var playerMode = built.playerMode;
  rememberEpisodes(d, episodes);

  var descLines = [];
  if (liveInfo.current) {
    descLines.push("2.7 正在直播：" + curProgTitle + "（" + hhmm(liveInfo.current[0]) + " - " + hhmm(liveInfo.current[1]) + "）");
  } else {
    descLines.push("2.7 正在直播：" + d.t + " 实时高清信号");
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
      descLines.push("- " + hhmm(upcoming[k][0]) + "  " + cleanProgramTitle(upcoming[k][2]));
    }
  }

  descLines.push("");
  descLines.push(d.cd > 0
    ? "专网极速直连 · 支持过去 " + d.cd + " 天节目免密点播回看（下方选集按时间倒序排列）"
    : "专网极速直连 · 实时高清直播频道");

  var related = [];
  var m3uCached = Widget.storage.get("cache:m3u_v21");
  var epgCached = Widget.storage.get("cache:epg_now_v21");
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

  var posterImg = d.p || d.c;
  var hasCatchupEps = episodes.length > 1;
  var playHeaders = playbackHeaders();

  var detailItem = {
    id: d.u,
    type: "url",
    mediaType: hasCatchupEps ? "tv" : "movie",
    title: d.t,
    subtitle: subtitleStr,
    description: descLines.join("\n"),
    coverUrl: d.c,
    posterPath: posterImg,
    detailPoster: posterImg,
    backdropPath: d.c,
    backdropPaths: d.c ? [d.c] : [],
    coverRatio: 1.78,
    genreTitle: d.cd > 0 ? d.g + " · " + d.cd + "天回看" : d.g + " · 实时直播",
    genreItems: [{ id: d.g, title: d.g }],
    link: d.u,
    videoUrl: d.u,
    customHeaders: playHeaders,
    headers: playHeaders,
    relatedItems: related
  };

  if (hasCatchupEps) {
    detailItem.episodeItems = episodes;
  }

  return applyPlayerMode(detailItem, playerMode);
}

function playbackHeaders() {
  return {
    "X-Rex-Skip-Redirect-Probe": "1",
    "X-Forward-Skip-Redirect-Probe": "1"
  };
}

function toStreamResult(meta, fallbackMode) {
  if (!meta || !/^https?:\/\//i.test(String(meta.u || ""))) return [];
  var mode = meta.pm || fallbackMode || "";
  var headers = playbackHeaders();
  var res = {
    name: meta.n || "直播",
    description: meta.d || "MPEG-TS",
    url: meta.u,
    customHeaders: headers,
    headers: headers
  };
  if (mode === "app" || mode === "system") res.playerType = mode;
  return [res];
}

function playerModeFrom(params) {
  var mode = params && (params.playerMode || params.playerType);
  if (mode === "app" || mode === "system" || mode === "auto") return mode;
  return readPrefs().playerMode || "app";
}

function pickHttp(params) {
  var id = String(params.id || "");
  var link = String(params.link || "");
  var videoUrl = String(params.videoUrl || "");
  if (ownServer(id)) return id;
  if (ownServer(link)) return link;
  if (ownServer(videoUrl)) return videoUrl;
  return "";
}

async function findChannelByName(name) {
  var raw = String(name || "");
  var wanted = normalizeKey(raw.indexOf("ch:") === 0 ? raw.slice(3) : raw);
  if (!wanted && raw.indexOf("ch:") !== 0) return null;
  var channels = await fetchChannels(resolveEndpoints(readPrefs().serverUrl), false);
  for (var i = 0; i < channels.length; i++) {
    if (raw && channels[i].key === raw) return channels[i];
    if (wanted && (normalizeKey(channels[i].title) === wanted || normalizeKey(channels[i].tvgName) === wanted)) return channels[i];
  }
  return null;
}

async function resourceFromDetail(detail, episodeNo, fallbackPm) {
  var mode = detail.pm || fallbackPm;
  if (episodeNo > 1) {
    var saved = storedEpisode(detail.t, episodeNo);
    if (saved && saved.u) return toStreamResult(saved, mode);
    var built = await buildPlayableEpisodes(detail);
    rememberEpisodes(detail, built.episodes);
    for (var i = 0; i < built.episodes.length; i++) {
      if (built.episodes[i].episode !== episodeNo) continue;
      var picked = decodeToken(built.episodes[i].id);
      if (picked && picked.data && picked.data.u) return toStreamResult(picked.data, mode);
    }
  }
  return toStreamResult(streamMeta(detail.u, (detail.t || "电视") + " · 实时直播", mode, "实时直播"), mode);
}

function resourceBrief(params) {
  function cut(value) {
    var text = String(value || "");
    if (text.indexOf("r2h-") === 0) return text.slice(0, 14);
    if (/^https?:/i.test(text)) return "http";
    return text.slice(0, 16);
  }
  params = params || {};
  return "id=" + cut(params.id) + " link=" + cut(params.link) + " 名=" + String(params.seriesName || "").slice(0, 16) + " 集=" + String(params.episode || "");
}

function rememberResourceTrace(text) {
  try { Widget.storage.set("resource_trace", String(text || "")); } catch (e) {}
}

async function loadResource(params) {
  var outcome = "空";
  try {
    var result = await loadResourceInner(params);
    outcome = result && result[0] && result[0].url ? "有地址" : "空";
    rememberResourceTrace(resourceBrief(params) + " => " + outcome);
    return result || [];
  } catch (err) {
    rememberResourceTrace(resourceBrief(params) + " => 异常");
    return [];
  }
}

async function loadResourceInner(params) {
  params = params || {};
  var fallbackPm = playerModeFrom(params);
  var episodeNo = Number(params.episode) || 0;
  var id = String(params.id || "");
  var link = String(params.link || "");
  var fromId = decodeToken(id);
  var fromLink = decodeToken(link);
  var streamTok = fromId && fromId.kind === "stream" ? fromId : null;
  if (!streamTok && fromLink && fromLink.kind === "stream") streamTok = fromLink;
  if (streamTok && streamTok.data && streamTok.data.u) return toStreamResult(streamTok.data, fallbackPm);

  var detailTok = fromId && fromId.kind === "detail" ? fromId : null;
  if (!detailTok && fromLink && fromLink.kind === "detail") detailTok = fromLink;
  if (detailTok && detailTok.data && detailTok.data.u) {
    try {
      return await resourceFromDetail(detailTok.data, episodeNo, fallbackPm);
    } catch (e) {
      return [];
    }
  }

  var playUrl = pickHttp(params);
  if (playUrl && isCatchupUrl(playUrl)) {
    return toStreamResult(streamMeta(playUrl, params.episodeName || "回看", fallbackPm, "节目回看"), fallbackPm);
  }
  if (playUrl && episodeNo > 1 && !isCatchupUrl(id)) {
    try {
      var liveDetail = await detailFromLiveUrl(playUrl);
      if (liveDetail) return await resourceFromDetail(liveDetail, episodeNo, fallbackPm);
    } catch (e1) {}
  }
  if (playUrl) {
    return toStreamResult(streamMeta(playUrl, params.episodeName || params.seriesName || "实时直播", fallbackPm, "实时直播"), fallbackPm);
  }

  var lookup = "";
  if (id.indexOf("ch:") === 0) lookup = id;
  else if (link.indexOf("ch:") === 0) lookup = link;
  else lookup = String(params.seriesName || "").trim();
  if (!lookup) return [];
  try {
    var channel = await findChannelByName(lookup);
    if (!channel || !ownServer(channel.url)) return [];
    if (episodeNo > 1) {
      var named = await detailFromLiveUrl(channel.url);
      if (named) return await resourceFromDetail(named, episodeNo, fallbackPm);
    }
    return toStreamResult(streamMeta(channel.url, channel.title + " · 实时直播", fallbackPm, "实时直播"), fallbackPm);
  } catch (e2) {
    return [];
  }
}

async function handleEditAction(params) {
  Widget.storage.remove("cache:m3u_v21");
  Widget.storage.remove("cache:epg_now_v21");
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
  var pinKey = String((params && params.itemId) || "");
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
