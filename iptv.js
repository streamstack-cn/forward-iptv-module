var WidgetMetadata = {
  id: "streamstack.iptv",
  title: "电视直播",
  version: "3.5.0",
  requiredVersion: "0.0.1",
  author: "StreamStack",
  site: "https://github.com/streamstack-cn/forward-iptv-module",
  iconurl: "https://raw.githubusercontent.com/streamstack-cn/forward-iptv-module/main/icon.png",
  description: "专网极速电视直播与时移回看模块，原生 HLS 稳定流封装，支持频道与 3 天回看节目直达搜索。",
  detailCacheDuration: 0,
  continuousPlay: false,
  i18n: {
    en: {
      "电视直播": "Live TV",
      "专网极速电视直播与时移回看模块，原生 HLS 稳定流封装，支持频道与 3 天回看节目直达搜索。": "High-speed Live TV & Catchup module with native HLS streaming and 3-day EPG program search.",
      "精选热播": "Featured Live",
      "频道列表": "Channels",
      "搜索": "Search",
      "IPTV 服务地址": "IPTV Server URL",
      "回看节目范围": "Catchup Window",
      "解码内核": "Player Core",
      "分类": "Category",
      "搜频道或节目": "Filter Channel or Program",
      "结果类型": "Result Type",
      "刷新频道与节目单": "Refresh Channels & EPG"
    },
    "zh-Hant": {
      "电视直播": "電視直播",
      "专网极速电视直播与时移回看模块，原生 HLS 稳定流封装，支持频道与 3 天回看节目直达搜索。": "專網極速電視直播與時移回看模組，原生 HLS 穩定流封裝，支援頻道與 3 天回看節目直達搜尋。",
      "精选热播": "精選熱播",
      "频道列表": "頻道列表",
      "搜索": "搜尋",
      "IPTV 服务地址": "IPTV 服務位址",
      "回看节目范围": "回看節目範圍",
      "解码内核": "解碼核心",
      "分类": "分類",
      "搜频道或节目": "篩選頻道或節目",
      "结果类型": "結果類型",
      "刷新频道与节目单": "重新整理頻道與節目單"
    }
  },
  globalParams: [
    {
      name: "serverUrl",
      title: "IPTV 服务地址",
      type: "input",
      value: "http://192.168.0.118:4555",
      description: "填写群晖 IPTV 服务根地址（自动联动 :4556 HLS 网关）",
      placeholders: [
        { title: "群晖万兆专线 (118)", value: "http://192.168.0.118:4555" },
        { title: "群晖 2.5G 线路 (119)", value: "http://192.168.0.119:4555" }
      ]
    },
    {
      name: "catchupWindow",
      title: "回看节目范围",
      type: "enumeration",
      value: "72",
      enumOptions: [
        { title: "最近 72 小时（3 天推荐）", value: "72" },
        { title: "最近 48 小时（2 天）", value: "48" },
        { title: "全部可用天数（最长 7 天）", value: "168" }
      ]
    },
    {
      name: "playerMode",
      title: "解码内核",
      type: "enumeration",
      value: "app",
      enumOptions: [
        { title: "Rex 内置内核（推荐 · 全格式硬解）", value: "app" },
        { title: "系统播放器（AVPlayer）", value: "system" },
        { title: "自动选择", value: "auto" }
      ]
    }
  ],
  modules: [
    {
      id: "featured",
      type: "video",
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
      type: "video",
      title: "频道列表",
      subtitle: "按分组浏览或直接筛选频道与 3 天回看节目",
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
        },
        {
          name: "filterKeyword",
          title: "搜频道或节目",
          type: "input",
          value: "",
          description: "在 IPTV 频道内直接查找台名或过去 3 天可回看节目（留空按上方分类浏览）"
        }
      ]
    }
  ],
  search: {
    id: "search",
    title: "搜索",
    subtitle: "搜索直播频道、正在播出与过去 3 天可回看点播节目",
    functionName: "searchChannels",
    params: [
      {
        name: "kind",
        title: "结果类型",
        type: "enumeration",
        value: "all",
        enumOptions: [
          { title: "全部（频道 + 节目）", value: "all" },
          { title: "仅频道", value: "channels" },
          { title: "正在直播与 3 天回看节目", value: "programs" }
        ]
      },
      {
        name: "page",
        title: "页码",
        type: "page"
      }
    ]
  }
};

var DEFAULT_SERVER = "http://192.168.0.118:4555";
var HLS_PORT = "4556";
var CACHE_M3U_KEY = "cache:m3u_v35";
var CACHE_EPG_KEY = "cache:epg_now_v35";
var CACHE_SEARCH_EPG_KEY = "cache:epg_search_v35";
var M3U_TTL_MS = 5 * 60 * 1000;
var EPG_TTL_MS = 5 * 60 * 1000;
var SEARCH_CATCHUP_HOURS = 72;
var MAX_PROGRAM_HITS_PER_CHANNEL = 4;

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

function encodeToken(prefix, obj) {
  return prefix + ":" + encodeURIComponent(JSON.stringify(obj));
}

function decodeToken(raw) {
  var m = String(raw || "").match(/^r2h-(detail|stream):(?:\/*)?(.*)$/);
  if (!m) return null;
  try {
    var data = JSON.parse(decodeURIComponent(m[2]));
    return (data && typeof data === "object") ? { kind: m[1], data: data } : null;
  } catch (e) {
    return null;
  }
}

function normalizeKey(str) {
  return String(str || "").replace(/[\s\-_]+/g, "").toUpperCase();
}

function stripQualitySuffix(title) {
  return String(title || "").replace(/(4K|超高清|高清)$/i, "").trim();
}

function cleanProgramTitle(title) {
  return title ? String(title).replace(/[-_]?\d{4}[-年]\d{1,2}[-月]\d{1,2}日?/g, "").trim() : "";
}

function parseUrlParts(rawUrl) {
  var m = String(rawUrl || "").trim().match(/^(https?:)\/\/([^/:]+)(?::(\d+))?(\/.*)?$/i);
  if (!m) return null;
  return { proto: m[1].toLowerCase(), host: m[2], port: m[3] || "", rel: m[4] || "/" };
}

function resolveEndpoints(rawInput) {
  var raw = String(rawInput || DEFAULT_SERVER).trim().replace(/\/+$/, "") || DEFAULT_SERVER;
  var p = parseUrlParts(raw) || parseUrlParts(DEFAULT_SERVER);
  var r2hPort = (p.port && p.port !== HLS_PORT) ? p.port : "4555";
  var r2hOrigin = p.proto + "//" + p.host + ":" + r2hPort;
  var hlsOrigin = p.proto + "//" + p.host + ":" + HLS_PORT;
  var useCustomM3u = /\.m3u8?(\?.*)?$/i.test(raw) && p.port !== HLS_PORT;

  return {
    base: r2hOrigin,
    hlsBase: hlsOrigin,
    m3uUrl: useCustomM3u ? raw : (r2hOrigin + "/playlist.m3u"),
    epgNowUrl: r2hOrigin + "/http/127.0.0.1:8080/epg_now.json",
    epgSearchUrl: r2hOrigin + "/http/127.0.0.1:8080/epg_search.json"
  };
}

function isHttpUrl(value) {
  return /^https?:\/\//i.test(String(value || ""));
}

function isCatchupUrl(value) {
  return /\/catchup(?:\?|\/)|playseek=/i.test(String(value || ""));
}

function isHlsGatewayUrl(url) {
  var p = parseUrlParts(url);
  return Boolean(p && p.port === HLS_PORT && /^\/(?:live|catchup)\/.+\.m3u8$/i.test(p.rel));
}

function toHlsUrl(rawStreamUrl, forceCatchup) {
  var s = String(rawStreamUrl || "").trim();
  if (!s) return "";
  if (isHlsGatewayUrl(s) || /\.m3u8(?:\?.*)?$/i.test(s)) return s;

  var p = parseUrlParts(s);
  if (!p || !p.rel || p.rel === "/") return s;

  var origin = p.proto + "//" + p.host + ":" + HLS_PORT;
  var cu = p.rel.match(/^\/([^/]+)\/([^/]+)\/catchup\?(?:.*&)?playseek=(\d{14}-\d{14})(?:&.*)?$/i);
  if (cu) {
    return origin + "/catchup/" + cu[1] + "/" + cu[2] + "/" + cu[3] + ".m3u8";
  }

  var live = p.rel.match(/^\/([^/]+)\/([^/?#]+)$/);
  if (live && !forceCatchup) {
    return origin + "/live/" + live[1] + "/" + live[2] + ".m3u8";
  }
  return s;
}

function fromHlsGatewayUrl(url) {
  var p = parseUrlParts(url);
  if (!p) return null;
  var cu = p.rel.match(/^\/catchup\/([^/]+)\/([^/]+)\/(\d{14}-\d{14})\.m3u8$/i);
  if (cu) {
    return {
      mode: "catchup",
      rawUrl: p.proto + "//" + p.host + ":4555/" + cu[1] + "/" + cu[2] + "/catchup?playseek=" + cu[3]
    };
  }
  var live = p.rel.match(/^\/live\/([^/]+)\/([^/]+)\.m3u8$/i);
  if (live && live[2].toLowerCase() !== "index") {
    return {
      mode: "live",
      rawUrl: p.proto + "//" + p.host + ":4555/" + live[1] + "/" + live[2]
    };
  }
  return null;
}

function toSubdirAssetUrl(logoUrl, subdir) {
  var u = String(logoUrl || "");
  var marker = "/http/127.0.0.1:8080/";
  var idx = u.indexOf(marker);
  if (idx !== -1 && u.indexOf(marker + subdir + "/") === -1) {
    return u.substring(0, idx + marker.length) + subdir + "/" + u.substring(idx + marker.length);
  }
  return u;
}

function cleanupLegacyStorage() {
  try {
    if (Widget.storage.get("cleaned_v35")) return;
    var keys = Widget.storage.keys();
    if (Array.isArray(keys)) {
      for (var i = 0; i < keys.length; i++) {
        var k = String(keys[i] || "");
        if (
          k.indexOf("active_eps") === 0 ||
          (k.indexOf("cache:") === 0 && k !== CACHE_M3U_KEY && k !== CACHE_EPG_KEY && k !== CACHE_SEARCH_EPG_KEY) ||
          (k.indexOf("cleaned_v") === 0 && k !== "cleaned_v35")
        ) {
          Widget.storage.remove(k);
        }
      }
    }
    Widget.storage.set("cleaned_v35", 1);
  } catch (e) {}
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

function isPinnedChannel(pinnedMap, channel) {
  if (!pinnedMap || !channel) return 0;
  return pinnedMap[channel.key] || pinnedMap[channel.url] || pinnedMap[toHlsUrl(channel.url, false)] || 0;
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
        idx: channels.length,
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

async function fetchJsonOrTextWithCache(opts) {
  cleanupLegacyStorage();
  var cached = Widget.storage.get(opts.cacheKey);
  var now = Date.now();
  var cacheValid = Boolean(
    !opts.forceRefresh &&
    cached &&
    cached.url === opts.url &&
    now - cached.ts < opts.ttlMs &&
    opts.isValidCache(cached.data)
  );
  if (cacheValid) return cached.data;

  try {
    var res = await Widget.http.request({ url: opts.url, method: "GET", timeout: opts.timeoutSec });
    var parsed = opts.parse(res.data);
    if (opts.isValidCache(parsed)) {
      Widget.storage.set(opts.cacheKey, { ts: now, url: opts.url, data: parsed });
      return parsed;
    }
  } catch (e) {
    if (cached && opts.isValidCache(cached.data)) return cached.data;
    if (opts.onError) opts.onError(e);
  }
  return opts.fallback;
}

function fetchChannels(endpoints, forceRefresh) {
  return fetchJsonOrTextWithCache({
    cacheKey: CACHE_M3U_KEY,
    url: endpoints.m3uUrl,
    ttlMs: M3U_TTL_MS,
    timeoutSec: 8,
    forceRefresh: forceRefresh,
    fallback: [],
    parse: parseM3U,
    isValidCache: function(items) { return Array.isArray(items) && items.length > 0; },
    onError: function() {
      throw new Error("无法连接 IPTV 服务 (" + endpoints.m3uUrl + ")，请确认设备处于家庭局域网内");
    }
  }).then(function(items) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error("播放列表为空，请检查 IPTV 服务状态");
    }
    return items;
  });
}

function fetchEpgNow(endpoints, forceRefresh) {
  var todayYmd = getCnDateParts(0).ymd;
  return fetchJsonOrTextWithCache({
    cacheKey: CACHE_EPG_KEY,
    url: endpoints.epgNowUrl,
    ttlMs: EPG_TTL_MS,
    timeoutSec: 6,
    forceRefresh: forceRefresh,
    fallback: { aliases: {}, today: {} },
    parse: function(raw) { return typeof raw === "string" ? JSON.parse(raw) : raw; },
    isValidCache: function(payload) {
      if (!payload || !payload.aliases || !payload.today) return false;
      if (payload.todayDate && payload.todayDate !== todayYmd) return false;
      return true;
    }
  });
}

async function fetchEpgSearch(endpoints, forceRefresh) {
  var todayYmd = getCnDateParts(0).ymd;
  var searchData = await fetchJsonOrTextWithCache({
    cacheKey: CACHE_SEARCH_EPG_KEY,
    url: endpoints.epgSearchUrl,
    ttlMs: EPG_TTL_MS,
    timeoutSec: 8,
    forceRefresh: forceRefresh,
    fallback: null,
    parse: function(raw) { return typeof raw === "string" ? JSON.parse(raw) : raw; },
    isValidCache: function(payload) {
      if (!payload || !payload.aliases || !payload.programs) return false;
      if (payload.todayDate && payload.todayDate !== todayYmd) return false;
      return true;
    }
  });
  if (searchData && searchData.programs) return searchData;

  var nowData = await fetchEpgNow(endpoints, forceRefresh);
  return {
    aliases: nowData.aliases || {},
    programs: nowData.today || {}
  };
}

async function fetchChannelsAndEpg(endpoints, forceRefresh) {
  var pair = await Promise.all([
    fetchChannels(endpoints, Boolean(forceRefresh)),
    fetchEpgNow(endpoints, Boolean(forceRefresh))
  ]);
  return { channels: pair[0], epgNow: pair[1] };
}

function resolveEpgHash(channel, aliases) {
  if (!aliases) return "";
  var candidates = [
    channel.tvgId,
    channel.tvgName,
    channel.title,
    stripQualitySuffix(channel.title)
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
  var pad = function(n) { return n < 10 ? "0" + n : "" + n; };
  var y = cn.getFullYear().toString();
  var m = pad(cn.getMonth() + 1);
  var day = pad(cn.getDate());
  var hh = pad(cn.getHours());
  var mm = pad(cn.getMinutes());
  var ss = pad(cn.getSeconds());
  return { ymd: y + m + day, full: y + m + day + hh + mm + ss };
}

function parseCnTimeMs(str14) {
  if (!str14 || str14.length < 14) return 0;
  return Date.UTC(
    Number(str14.substring(0, 4)),
    Number(str14.substring(4, 6)) - 1,
    Number(str14.substring(6, 8)),
    Number(str14.substring(8, 10)) - 8,
    Number(str14.substring(10, 12)),
    Number(str14.substring(12, 14))
  );
}

function hhmm(str14) {
  return (str14 && str14.length >= 12) ? (str14.substring(8, 10) + ":" + str14.substring(10, 12)) : "";
}

function findCurrentAndNext(progList, nowStr) {
  if (!Array.isArray(progList) || progList.length === 0) return { current: null, next: null };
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
    catchupWindow: String(params.catchupWindow || "72"),
    playerMode: params.playerMode || "app"
  });
}

function readPrefs() {
  var prefs = null;
  try { prefs = Widget.storage.get("prefs"); } catch (e) { prefs = null; }
  if (!prefs || typeof prefs !== "object") {
    return { serverUrl: DEFAULT_SERVER, catchupWindow: "72", playerMode: "app" };
  }
  return {
    serverUrl: prefs.serverUrl || DEFAULT_SERVER,
    catchupWindow: String(prefs.catchupWindow || "72"),
    playerMode: prefs.playerMode || "app"
  };
}

function sameUrl(a, b) {
  function norm(value) {
    try { return decodeURI(String(value || "")).replace(/\/+$/, ""); } catch (e) { return String(value || ""); }
  }
  return norm(a) === norm(b);
}

function buildDetailPayload(channel, aliases, endpoints, prefs, targetProg) {
  var payload = {
    k: channel.key,
    t: channel.title,
    g: channel.group,
    u: channel.url,
    c: channel.card,
    p: channel.poster,
    cu: channel.catchupTpl,
    cd: channel.catchupDays,
    h: resolveEpgHash(channel, aliases),
    s: endpoints.base,
    cw: String(prefs.catchupWindow || "72"),
    pm: prefs.playerMode || "app"
  };
  if (Array.isArray(targetProg) && targetProg.length >= 3) {
    payload.tp = [targetProg[0], targetProg[1], cleanProgramTitle(targetProg[2])];
  }
  return payload;
}

function buildChannelCard(channel, epgMap, aliases, params, pinnedMap, endpoints) {
  var playerMode = params.playerMode || "app";
  var nowStr = getCnDateParts(0).full;
  var epgHash = resolveEpgHash(channel, aliases);
  var liveInfo = findCurrentAndNext(epgHash && epgMap ? epgMap[epgHash] : null, nowStr);

  var isPinned = Boolean(isPinnedChannel(pinnedMap, channel));
  var curTitle = liveInfo.current ? cleanProgramTitle(liveInfo.current[2]) : "";
  var subtitle = curTitle
    ? ("正在直播：" + curTitle)
    : (channel.catchupDays > 0 ? ("支持 " + channel.catchupDays + " 天回看") : "实时高清直播");

  var badgeText = liveInfo.current
    ? (hhmm(liveInfo.current[0]) + " - " + hhmm(liveInfo.current[1]))
    : (channel.catchupDays > 0 ? (channel.catchupDays + "天回看") : "LIVE");

  rememberPrefs(params);
  var detailToken = encodeToken("r2h-detail", buildDetailPayload(channel, aliases, endpoints, {
    catchupWindow: params.catchupWindow || "72",
    playerMode: playerMode
  }));

  var item = {
    id: channel.key,
    type: "url",
    mediaType: channel.catchupDays > 0 ? "tv" : "movie",
    title: channel.title,
    subtitle: subtitle,
    coverUrl: channel.card,
    backdropPath: channel.card,
    posterPath: channel.card,
    coverRatio: 1.78,
    genreTitle: isPinned ? ("常用 · " + channel.group) : channel.group,
    durationText: badgeText,
    description: subtitle,
    link: detailToken,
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

function getChannelPriorityRank(channel) {
  if (FEATURED_NAMES[channel.title]) return FEATURED_NAMES[channel.title];
  var t = String(channel.title || "");
  if (/4K|超高清/i.test(t)) return 40;
  if (channel.group === "央视" || /^CCTV/i.test(t)) return 60;
  if (channel.group === "卫视" || /卫视/.test(t)) return 80;
  return 500 + (channel.idx || 0);
}

function includesKeyword(text, kw, kwCompact) {
  var raw = String(text || "").toLowerCase();
  if (!raw) return false;
  if (raw.indexOf(kw) !== -1) return true;
  return Boolean(kwCompact && raw.replace(/[\s\-_]+/g, "").indexOf(kwCompact) !== -1);
}

function matchChannelTier(channel, kw, kwCompact) {
  var title = String(channel.title || "").toLowerCase();
  var titleCompact = title.replace(/[\s\-_]+/g, "");
  var baseCompact = stripQualitySuffix(channel.title).toLowerCase().replace(/[\s\-_]+/g, "");

  if (title === kw || (kwCompact && titleCompact === kwCompact)) return 0;
  if (kwCompact && baseCompact === kwCompact) return 1;
  if (title.indexOf(kw) === 0 || (kwCompact && titleCompact.indexOf(kwCompact) === 0)) return 2;
  if (includesKeyword(channel.title, kw, kwCompact)) return 3;
  if (includesKeyword(channel.tvgName, kw, kwCompact) || includesKeyword(channel.tvgId, kw, kwCompact)) return 4;
  if (includesKeyword(channel.group, kw, kwCompact)) return 5;
  return 99;
}

function matchProgramTier(cleanTitle, kw, kwCompact) {
  var raw = String(cleanTitle || "").toLowerCase();
  var compact = raw.replace(/[\s\-_]+/g, "");
  var base = raw.replace(/[（(]\d+[)）]$/g, "").trim().replace(/[\s\-_]+/g, "");

  if (raw === kw || (kwCompact && compact === kwCompact)) return 0;
  if (kwCompact && base === kwCompact) return 1;
  if (raw.indexOf(kw) === 0 || (kwCompact && compact.indexOf(kwCompact) === 0)) return 2;
  if (includesKeyword(cleanTitle, kw, kwCompact)) return 3;
  return 99;
}

function formatDayPrefix(startStr, todayYmd, yesterdayYmd) {
  var ymd = startStr.substring(0, 8);
  var hm = hhmm(startStr);
  if (ymd === todayYmd) return "今日 " + hm;
  if (ymd === yesterdayYmd) return "昨日 " + hm;
  return startStr.substring(4, 6) + "-" + startStr.substring(6, 8) + " " + hm;
}

function buildProgramSearchCard(channel, prog, state, aliases, endpoints, params, useOtherMediaType, todayYmd, yesterdayYmd) {
  var playerMode = params.playerMode || "app";
  var pTitle = cleanProgramTitle(prog[2]);
  var st = prog[0];
  var et = prog[1];
  var durSec = Math.max(60, Math.round((parseCnTimeMs(et) - parseCnTimeMs(st)) / 1000));
  var dayPrefix = formatDayPrefix(st, todayYmd, yesterdayYmd);
  var prefs = {
    catchupWindow: params.catchupWindow || "72",
    playerMode: playerMode
  };

  var isCatchupPlayable = (state === "catchup");
  var detailPayload = buildDetailPayload(
    channel,
    aliases,
    endpoints,
    prefs,
    isCatchupPlayable ? [st, et, pTitle] : null
  );

  var subText;
  var badgeText;
  if (state === "live") {
    subText = "正在直播 · " + hhmm(st) + " - " + hhmm(et);
    badgeText = "LIVE";
  } else if (state === "catchup") {
    subText = dayPrefix + " 回看 · 点击直接点播";
    badgeText = Math.round(durSec / 60) + " 分钟";
  } else {
    subText = dayPrefix + " 即将播出";
    badgeText = hhmm(st);
  }

  var item = {
    id: channel.key + "#" + state + ":" + st,
    type: "url",
    mediaType: useOtherMediaType ? "other" : (isCatchupPlayable ? "movie" : (channel.catchupDays > 0 ? "tv" : "movie")),
    title: pTitle + " · " + channel.title,
    subtitle: subText,
    coverUrl: channel.card,
    backdropPath: channel.card,
    posterPath: channel.card,
    coverRatio: 1.78,
    genreTitle: channel.title,
    durationText: badgeText,
    description: channel.title + " · " + subText,
    link: encodeToken("r2h-detail", detailPayload)
  };
  return applyPlayerMode(item, playerMode);
}

async function executeSearchQuery(params, keyword, useOtherMediaType) {
  var kw = String(keyword || "").trim().toLowerCase();
  if (!kw) return [];
  var kwCompact = kw.replace(/[\s\-_]+/g, "");
  var kind = String(params.kind || "all");
  var page = Math.max(1, Number(params.page) || 1);
  var pageSize = 48;

  var endpoints = resolveEndpoints(params.serverUrl);
  var pair = await Promise.all([
    fetchChannels(endpoints, false),
    fetchEpgSearch(endpoints, false)
  ]);
  var channels = pair[0];
  var epgSearch = pair[1];
  var aliases = epgSearch.aliases || {};
  var progMap = epgSearch.programs || {};
  var pinnedMap = getPinnedMap();

  var nowParts = getCnDateParts(0);
  var yesterdayYmd = getCnDateParts(-86400 * 1000).ymd;
  var nowStr = nowParts.full;
  var nowMs = Date.now();

  var channelRecords = [];
  var programRecords = [];

  for (var i = 0; i < channels.length; i++) {
    var ch = channels[i];
    var pinOrder = isPinnedChannel(pinnedMap, ch) || 9999;
    var prioRank = getChannelPriorityRank(ch);

    if (kind !== "programs") {
      var tier = matchChannelTier(ch, kw, kwCompact);
      if (tier < 99) {
        var chCard = buildChannelCard(ch, progMap, aliases, params, pinnedMap, endpoints);
        if (useOtherMediaType) chCard.mediaType = "other";
        channelRecords.push({
          tier: tier,
          pinOrder: pinOrder,
          prioRank: prioRank,
          len: String(ch.title || "").length,
          idx: ch.idx,
          card: chCard
        });
      }
    }

    if (kind !== "channels") {
      var epgHash = resolveEpgHash(ch, aliases);
      var progs = epgHash ? (progMap[epgHash] || []) : [];
      if (progs.length > 0) {
        var canCatchup = ch.catchupDays > 0 && Boolean(ch.catchupTpl);
        var maxBackHours = Math.min(Number(ch.catchupDays || 0) * 24, SEARCH_CATCHUP_HOURS);
        var cutoffMs = nowMs - maxBackHours * 3600 * 1000;

        var chLiveHits = [];
        var chCatchupHits = [];
        var chNextHit = null;

        for (var pIdx = progs.length - 1; pIdx >= 0; pIdx--) {
          var p = progs[pIdx];
          if (!p || !p[2]) continue;
          var cleanTitle = cleanProgramTitle(p[2]);
          var progTier = matchProgramTier(cleanTitle, kw, kwCompact);
          if (progTier >= 99) continue;

          if (nowStr >= p[0] && nowStr < p[1]) {
            chLiveHits.push({ p: p, tier: progTier });
          } else if (p[1] <= nowStr) {
            if (!canCatchup) continue;
            var etMs = parseCnTimeMs(p[1]);
            if (etMs < cutoffMs) continue;
            if (chCatchupHits.length < MAX_PROGRAM_HITS_PER_CHANNEL) {
              chCatchupHits.push({ p: p, tier: progTier });
            }
          } else if (p[0] > nowStr) {
            if (!chNextHit || p[0] < chNextHit.p[0]) chNextHit = { p: p, tier: progTier };
          }
        }

        for (var l = 0; l < chLiveHits.length; l++) {
          programRecords.push({
            stateRank: 0,
            progTier: chLiveHits[l].tier,
            pinOrder: pinOrder,
            prioRank: prioRank,
            sortTime: chLiveHits[l].p[0],
            card: buildProgramSearchCard(ch, chLiveHits[l].p, "live", aliases, endpoints, params, useOtherMediaType, nowParts.ymd, yesterdayYmd)
          });
        }
        for (var c = 0; c < chCatchupHits.length; c++) {
          programRecords.push({
            stateRank: 1,
            progTier: chCatchupHits[c].tier,
            pinOrder: pinOrder,
            prioRank: prioRank,
            sortTime: chCatchupHits[c].p[0],
            card: buildProgramSearchCard(ch, chCatchupHits[c].p, "catchup", aliases, endpoints, params, useOtherMediaType, nowParts.ymd, yesterdayYmd)
          });
        }
        if (chLiveHits.length === 0 && chCatchupHits.length === 0 && chNextHit) {
          programRecords.push({
            stateRank: 2,
            progTier: chNextHit.tier,
            pinOrder: pinOrder,
            prioRank: prioRank,
            sortTime: chNextHit.p[0],
            card: buildProgramSearchCard(ch, chNextHit.p, "next", aliases, endpoints, params, useOtherMediaType, nowParts.ymd, yesterdayYmd)
          });
        }
      }
    }
  }

  channelRecords.sort(function(a, b) {
    if (a.tier !== b.tier) return a.tier - b.tier;
    if (a.pinOrder !== b.pinOrder) return a.pinOrder - b.pinOrder;
    if (a.prioRank !== b.prioRank) return a.prioRank - b.prioRank;
    if (a.len !== b.len) return a.len - b.len;
    return a.idx - b.idx;
  });

  programRecords.sort(function(a, b) {
    if (a.stateRank !== b.stateRank) return a.stateRank - b.stateRank;
    if (a.progTier !== b.progTier) return a.progTier - b.progTier;
    if (a.stateRank === 2) {
      if (a.sortTime !== b.sortTime) return a.sortTime < b.sortTime ? -1 : 1;
      return a.prioRank - b.prioRank;
    }
    if (a.pinOrder !== b.pinOrder) return a.pinOrder - b.pinOrder;
    if (a.prioRank !== b.prioRank) return a.prioRank - b.prioRank;
    if (a.sortTime !== b.sortTime) return a.sortTime > b.sortTime ? -1 : 1;
    return 0;
  });

  var merged = channelRecords.map(function(r) { return r.card; })
    .concat(programRecords.map(function(r) { return r.card; }));

  var start = (page - 1) * pageSize;
  return merged.slice(start, start + pageSize);
}

async function loadFeatured(params) {
  params = params || {};
  var endpoints = resolveEndpoints(params.serverUrl);
  var data = await fetchChannelsAndEpg(endpoints, false);
  var pinnedMap = getPinnedMap();

  var selected = data.channels.filter(function(ch) {
    return Boolean(isPinnedChannel(pinnedMap, ch) || FEATURED_NAMES[ch.title]);
  });

  selected.sort(function(a, b) {
    var pa = isPinnedChannel(pinnedMap, a) || 9999;
    var pb = isPinnedChannel(pinnedMap, b) || 9999;
    if (pa !== pb) return pa - pb;
    return (FEATURED_NAMES[a.title] || 9999) - (FEATURED_NAMES[b.title] || 9999);
  });

  return selected.map(function(c) {
    return buildChannelCard(c, data.epgNow.today, data.epgNow.aliases, params, pinnedMap, endpoints);
  });
}

async function loadChannels(params) {
  params = params || {};
  var inlineKw = String(params.filterKeyword || "").trim();
  if (inlineKw) {
    return executeSearchQuery(params, inlineKw, false);
  }

  var endpoints = resolveEndpoints(params.serverUrl);
  var data = await fetchChannelsAndEpg(endpoints, false);
  var channels = data.channels;
  var pinnedMap = getPinnedMap();

  var category = params.genreId || params.category || "all";
  var filtered = [];

  if (category === "pinned") {
    filtered = channels.filter(function(ch) { return Boolean(isPinnedChannel(pinnedMap, ch)); });
    filtered.sort(function(a, b) {
      return (isPinnedChannel(pinnedMap, a) || 9999) - (isPinnedChannel(pinnedMap, b) || 9999);
    });
    if (filtered.length === 0) {
      filtered = channels.filter(function(ch) { return Boolean(FEATURED_NAMES[ch.title]); });
      filtered.sort(function(a, b) {
        return (FEATURED_NAMES[a.title] || 9999) - (FEATURED_NAMES[b.title] || 9999);
      });
    }
  } else if (category === "all") {
    var pinnedPart = [];
    var normalPart = [];
    for (var j = 0; j < channels.length; j++) {
      if (isPinnedChannel(pinnedMap, channels[j])) pinnedPart.push(channels[j]);
      else normalPart.push(channels[j]);
    }
    pinnedPart.sort(function(a, b) {
      return (isPinnedChannel(pinnedMap, a) || 9999) - (isPinnedChannel(pinnedMap, b) || 9999);
    });
    filtered = pinnedPart.concat(normalPart);
  } else {
    filtered = channels.filter(function(ch) { return ch.group === category; });
  }

  return filtered.map(function(c) {
    return buildChannelCard(c, data.epgNow.today, data.epgNow.aliases, params, pinnedMap, endpoints);
  });
}

async function searchChannels(params) {
  params = params || {};
  return executeSearchQuery(params, params.keyword, true);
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

function makeEpisode(channelKey, hlsUrl, title, playerMode, episodeNo, cover, fields) {
  var item = {
    id: channelKey + "#ep" + episodeNo,
    type: "url",
    season: 1,
    episode: episodeNo,
    title: title,
    subtitle: fields.subtitle || "",
    coverUrl: cover,
    backdropPath: cover,
    coverRatio: 1.78,
    videoUrl: hlsUrl
  };
  if (fields.durationText) item.durationText = fields.durationText;
  if (fields.duration) item.duration = fields.duration;
  return applyPlayerMode(item, playerMode);
}

async function buildPlayableEpisodes(d) {
  var playerMode = d.pm || "app";
  var channelKey = d.k || ("ch:" + (d.t || "live"));
  var progs = await loadChannelPrograms(d.s, d.h);
  var nowParts = getCnDateParts(0);
  var yesterdayYmd = getCnDateParts(-86400 * 1000).ymd;
  var nowStr = nowParts.full;
  var nowMs = Date.now();
  var liveInfo = findCurrentAndNext(progs, nowStr);
  var curProgTitle = liveInfo.current ? cleanProgramTitle(liveInfo.current[2]) : "";
  var episodes = [];
  var epNo = 1;
  var liveHlsUrl = toHlsUrl(d.u, false);
  var primaryVideoUrl = liveHlsUrl;
  var targetProg = (Array.isArray(d.tp) && d.tp.length >= 3 && d.cu) ? d.tp : null;

  if (targetProg) {
    var tpStart = targetProg[0];
    var tpEnd = targetProg[1];
    var tpTitle = cleanProgramTitle(targetProg[2]);
    var tpDurSec = Math.max(60, Math.round((parseCnTimeMs(tpEnd) - parseCnTimeMs(tpStart)) / 1000));
    var tpUrl = toHlsUrl(buildCatchupUrl(d.cu, tpStart, tpEnd), true);
    primaryVideoUrl = tpUrl;
    episodes.push(makeEpisode(
      channelKey,
      tpUrl,
      "点播回看 · " + tpTitle,
      playerMode,
      epNo++,
      d.c,
      {
        subtitle: formatDayPrefix(tpStart, nowParts.ymd, yesterdayYmd) + " - " + hhmm(tpEnd),
        duration: tpDurSec,
        durationText: Math.round(tpDurSec / 60) + " 分钟"
      }
    ));
  }

  var liveName = curProgTitle ? ("实时直播 · " + curProgTitle) : ("实时直播 · " + d.t);
  episodes.push(makeEpisode(
    channelKey,
    liveHlsUrl,
    liveName,
    playerMode,
    epNo++,
    d.c,
    {
      subtitle: liveInfo.current ? (hhmm(liveInfo.current[0]) + " - " + hhmm(liveInfo.current[1])) : "实时高清信号",
      durationText: "LIVE"
    }
  ));

  if (d.cd > 0 && d.cu && progs.length > 0) {
    var maxHours = Math.min(Number(d.cd) * 24, Number(d.cw) || 72);
    var cutoffMs = nowMs - maxHours * 3600 * 1000;

    if (liveInfo.current) {
      var curStartMs = parseCnTimeMs(liveInfo.current[0]);
      var curStopMs = parseCnTimeMs(liveInfo.current[1]);
      if (nowMs - curStartMs >= 180 * 1000) {
        var restartUrl = toHlsUrl(buildCatchupUrl(d.cu, liveInfo.current[0], liveInfo.current[1]), true);
        var durSecCur = Math.max(60, Math.round((curStopMs - curStartMs) / 1000));
        episodes.push(makeEpisode(
          channelKey,
          restartUrl,
          "从头回看 · " + curProgTitle,
          playerMode,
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
      if (targetProg && p[0] === targetProg[0]) continue;
      var stMs = parseCnTimeMs(p[0]);
      var etMs = parseCnTimeMs(p[1]);
      if (etMs < cutoffMs) break;
      var durSec = Math.round((etMs - stMs) / 1000);
      if (durSec < 180) continue;

      var pTitle = cleanProgramTitle(p[2]);
      var cuUrl = toHlsUrl(buildCatchupUrl(d.cu, p[0], p[1]), true);
      var timePrefix = formatDayPrefix(p[0], nowParts.ymd, yesterdayYmd);
      episodes.push(makeEpisode(
        channelKey,
        cuUrl,
        timePrefix + " · " + pTitle,
        playerMode,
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
    nowYmd: nowParts.ymd,
    yesterdayYmd: yesterdayYmd,
    playerMode: playerMode,
    primaryVideoUrl: primaryVideoUrl,
    targetProg: targetProg
  };
}

async function findChannelFromLegacyRef(ref) {
  var s = String(ref || "").trim();
  if (!s) return null;
  var baseRef = s.split("#")[0];
  var targetUrl = baseRef;
  var unwrapped = fromHlsGatewayUrl(baseRef);
  if (unwrapped && unwrapped.rawUrl) targetUrl = unwrapped.rawUrl;

  var prefs = readPrefs();
  var endpoints = resolveEndpoints(prefs.serverUrl);
  var channels = await fetchChannels(endpoints, false);
  var wantedName = baseRef.indexOf("ch:") === 0 ? normalizeKey(baseRef.slice(3)) : "";
  var isHttp = isHttpUrl(baseRef);

  for (var i = 0; i < channels.length; i++) {
    var ch = channels[i];
    if (ch.key === baseRef) return ch;
    if (wantedName && (normalizeKey(ch.title) === wantedName || normalizeKey(ch.tvgName) === wantedName)) {
      return ch;
    }
    if (isHttp && (sameUrl(ch.url, targetUrl) || sameUrl(toHlsUrl(ch.url, false), baseRef))) {
      return ch;
    }
  }
  return null;
}

async function detailFromLegacyRef(ref) {
  var channel = await findChannelFromLegacyRef(ref);
  if (!channel) return null;
  var prefs = readPrefs();
  var endpoints = resolveEndpoints(prefs.serverUrl);
  var epgNow = await fetchEpgNow(endpoints, false);
  return buildDetailPayload(channel, epgNow.aliases, endpoints, prefs);
}

function buildDetailDescription(d, built) {
  var lines = [];
  if (built.targetProg) {
    var tp = built.targetProg;
    lines.push("当前点播回看：" + cleanProgramTitle(tp[2]) + "（" + formatDayPrefix(tp[0], built.nowYmd, built.yesterdayYmd) + " - " + hhmm(tp[1]) + "）");
    if (built.liveInfo.current) {
      lines.push("同台正在直播：" + built.curProgTitle + "（" + hhmm(built.liveInfo.current[0]) + " - " + hhmm(built.liveInfo.current[1]) + "）");
    }
  } else if (built.liveInfo.current) {
    lines.push("正在直播：" + built.curProgTitle + "（" + hhmm(built.liveInfo.current[0]) + " - " + hhmm(built.liveInfo.current[1]) + "）");
  } else {
    lines.push("实时高清直播信号");
  }

  var upcoming = [];
  for (var i = 0; i < built.progs.length; i++) {
    if (built.progs[i][0] > built.nowStr) {
      upcoming.push(built.progs[i]);
      if (upcoming.length >= 5) break;
    }
  }
  if (upcoming.length > 0) {
    lines.push("");
    lines.push("即将播出：");
    for (var j = 0; j < upcoming.length; j++) {
      lines.push("· " + hhmm(upcoming[j][0]) + "  " + cleanProgramTitle(upcoming[j][2]));
    }
  }

  lines.push("");
  lines.push(d.cd > 0
    ? ("专网 HLS 稳定流 · 支持过去 " + d.cd + " 天节目回看（下方选集按时间倒序排列）")
    : "专网 HLS 稳定流 · 实时高清直播频道");
  return lines.join("\n");
}

async function loadDetail(link) {
  var raw = String(link || "").trim();
  var opened = decodeToken(raw);
  if (opened && opened.kind === "stream" && opened.data && opened.data.u) {
    var sHls = toHlsUrl(opened.data.u, isCatchupUrl(opened.data.u));
    return applyPlayerMode({
      id: "stream:" + encodeURIComponent(sHls).slice(0, 32),
      type: "url",
      mediaType: "movie",
      title: opened.data.n || "电视直播",
      description: opened.data.d || "",
      link: encodeToken("r2h-stream", opened.data),
      videoUrl: sHls
    }, opened.data.pm || "app");
  }

  var d = (opened && opened.kind === "detail") ? opened.data : null;
  if (!d && raw) {
    var gw = isHttpUrl(raw) ? fromHlsGatewayUrl(raw) : null;
    if ((gw && gw.mode === "catchup") || (!gw && isHttpUrl(raw) && isCatchupUrl(raw))) {
      var cuHls = toHlsUrl(raw, true);
      var cuMode = readPrefs().playerMode;
      return applyPlayerMode({
        id: "catchup:" + encodeURIComponent(cuHls).slice(0, 32),
        type: "url",
        mediaType: "movie",
        title: "节目回看",
        link: encodeToken("r2h-stream", { u: cuHls, n: "节目回看", pm: cuMode }),
        videoUrl: cuHls
      }, cuMode);
    }
    d = await detailFromLegacyRef(raw);
  }

  if (!d || !d.u) {
    throw new Error("无效的频道详情链接");
  }

  var detailLink = (opened && opened.kind === "detail") ? raw : encodeToken("r2h-detail", d);
  var built = await buildPlayableEpisodes(d);
  var episodes = built.episodes;
  var liveInfo = built.liveInfo;
  var curProgTitle = built.curProgTitle;
  var playerMode = built.playerMode;
  var targetProg = built.targetProg;

  var related = [];
  var m3uCached = Widget.storage.get(CACHE_M3U_KEY);
  var epgCached = Widget.storage.get(CACHE_EPG_KEY);
  if (m3uCached && Array.isArray(m3uCached.data)) {
    var epgData = (epgCached && epgCached.data) ? epgCached.data : { aliases: {}, today: {} };
    var pinnedMap = getPinnedMap();
    var epCfg = resolveEndpoints(d.s);
    for (var rIdx = 0; rIdx < m3uCached.data.length; rIdx++) {
      var sibling = m3uCached.data[rIdx];
      if (sibling.group === d.g && sibling.key !== d.k) {
        related.push(buildChannelCard(sibling, epgData.today, epgData.aliases, {
          serverUrl: d.s,
          catchupWindow: d.cw,
          playerMode: playerMode
        }, pinnedMap, epCfg));
        if (related.length >= 16) break;
      }
    }
  }

  var detailTitle = targetProg ? (cleanProgramTitle(targetProg[2]) + " · " + d.t) : d.t;
  var subtitleStr = targetProg
    ? (d.t + " · " + formatDayPrefix(targetProg[0], built.nowYmd, built.yesterdayYmd) + " 回看点播")
    : (liveInfo.current
      ? ("正在直播：" + curProgTitle + (liveInfo.next ? " · 下一档 " + hhmm(liveInfo.next[0]) + " " + cleanProgramTitle(liveInfo.next[2]) : ""))
      : (d.g + " · 实时高清直播"));

  var posterImg = d.p || d.c;
  var hasMultipleEps = episodes.length > 1;
  var itemId = targetProg ? ((d.k || ("ch:" + d.t)) + "#cu:" + targetProg[0]) : (d.k || ("ch:" + d.t));

  var detailItem = {
    id: itemId,
    type: "url",
    mediaType: hasMultipleEps ? "tv" : "movie",
    title: detailTitle,
    subtitle: subtitleStr,
    description: buildDetailDescription(d, built),
    coverUrl: d.c,
    posterPath: posterImg,
    detailPoster: posterImg,
    backdropPath: d.c,
    backdropPaths: d.c ? [d.c] : [],
    coverRatio: 1.78,
    genreTitle: d.cd > 0 ? (d.g + " · " + d.cd + "天回看") : (d.g + " · 实时直播"),
    genreItems: [{ id: d.g, title: d.g }],
    link: detailLink,
    videoUrl: built.primaryVideoUrl,
    relatedItems: related
  };

  if (hasMultipleEps) {
    detailItem.season = 1;
    detailItem.episodeItems = episodes;
  }

  return applyPlayerMode(detailItem, playerMode);
}

async function handleEditAction(params) {
  Widget.storage.remove(CACHE_M3U_KEY);
  Widget.storage.remove(CACHE_EPG_KEY);
  Widget.storage.remove(CACHE_SEARCH_EPG_KEY);
  var endpoints = resolveEndpoints(params && params.serverUrl);
  await Promise.all([
    fetchChannels(endpoints, true),
    fetchEpgNow(endpoints, true),
    fetchEpgSearch(endpoints, true)
  ]);
  return {
    message: "已重新同步最新频道列表与 3 天节目索引",
    refresh: true
  };
}

function handleItemAction(params) {
  var rawId = String((params && params.itemId) || "").split("#")[0];
  if (!rawId) return { refresh: false };

  var pinKey = rawId;
  var gw = fromHlsGatewayUrl(rawId);
  if (gw && gw.rawUrl) pinKey = gw.rawUrl;

  var list = Widget.storage.get("pinned_channels");
  if (!Array.isArray(list)) list = [];

  var idx = list.indexOf(pinKey);
  if (idx === -1 && pinKey !== rawId) idx = list.indexOf(rawId);

  if (idx !== -1) {
    list.splice(idx, 1);
    Widget.storage.set("pinned_channels", list);
    return { message: "已取消常用置顶", refresh: true };
  }

  list.unshift(pinKey);
  Widget.storage.set("pinned_channels", list);
  return { message: "已置顶到常用频道", refresh: true };
}
