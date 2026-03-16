import { createContext, useContext, useState } from 'react';

export const translations = {
  vi: {
    tagline: 'CHECK LỊCH SỬ WEBSITE',
    sites: 'Sites', snapshots: 'Snapshots',
    placeholder0: 'https://example.com',
    placeholderN: (n) => `Domain ${n} (vd: sotsoat.com)`,
    addSite: 'Thêm Site',
    searchArchives: 'Tìm kiếm Lưu trữ',
    searching: 'Đang tìm kiếm...',
    siteCount: (n) => `${n} site${n > 1 ? 's' : ''}`,
    snapshotCount: (n) => `${n} snapshots`,
    available: 'CÓ SẴN', error: 'LỖI',
    noSnapshots: 'Không tìm thấy snapshot nào cho URL này',
    fetchError: (msg) => `Không thể lấy dữ liệu archive: ${msg}`,
    readyTitle: 'Sẵn sàng Du hành Thời gian',
    readyDesc: 'Khám phá lịch sử lưu trữ của tối đa 5 website',
    trySites: 'Thử:',
    feat1Label: 'Ảnh Preview', feat1Desc: 'Xem website ngày xưa',
    feat2Label: 'HTTP Status', feat2Desc: 'Lịch sử 200, 301, 404',
    feat3Label: 'Dòng thời gian', feat3Desc: 'Các bản chụp lịch sử',
    feat4Label: 'Tối đa 5 Sites', feat4Desc: 'So sánh hàng loạt',
    loadingTitle: 'ĐANG DUYỆT QUA THỜI GIAN...',
    loadingDesc: 'Đang truy vấn Wayback Machine',
    selected: (n) => `${n} đã chọn`,
    copyUrls: 'Copy URLs',
    openTabs: (n) => `Mở ${n} tab`,
    opening: 'Đang mở...',
    clearSelection: 'Bỏ chọn tất cả',
    openArchive: 'Mở Archive',
    screenshot: 'Ảnh', liveView: 'Live',
    loadingScreenshot: 'Đang tải ảnh trang chủ...',
    loadingIframe: 'Đang tải trang từ Wayback Machine...',
    noPreviewDesc: 'Screenshot không có.\nDùng Live View để xem trang thực tế.',
    switchLive: 'Mở Live View',
    openWayback: 'Mở trong Wayback',
    liveLabel: (h) => `🌐 ${h}`,
    secDomain: 'DOMAIN', secStatus: 'HTTP STATUS', secRedirect: 'REDIRECT INFO',
    secTime: 'THỜI GIAN', secOrigUrl: 'URL GỐC', secTech: 'KỸ THUẬT', secArchive: 'ARCHIVE',
    fieldCaptureDate: 'Ngày chụp', fieldTimestamp: 'Timestamp',
    fieldFrom: 'Từ', fieldTo: 'Redirect đến',
    fieldMime: 'MIME', fieldSize: 'Kích thước',
    resolving: 'Đang resolve...',
    redirectHint: '💡 Dùng "Live View" để xem trang redirect thực tế',
    noTarget: 'Không xác định được domain đích',
    viewDetail: 'XEM CHI TIẾT →', redirect: 'redirect', noPreview: 'no preview',
    errorPrefix: '⚠', maxUrlsError: 'Tối đa 5 URLs',
    fetchFailed: 'Không thể lấy dữ liệu archive. Vui lòng thử lại.',
  },
  en: {
    tagline: 'ARCHIVE EXPLORER & TIME TRAVELER',
    sites: 'Sites', snapshots: 'Snapshots',
    placeholder0: 'https://example.com',
    placeholderN: (n) => `Domain ${n} (e.g., github.com)`,
    addSite: 'Add Site',
    searchArchives: 'Search Archives',
    searching: 'Searching...',
    siteCount: (n) => `${n} site${n > 1 ? 's' : ''}`,
    snapshotCount: (n) => `${n} snapshots`,
    available: 'AVAILABLE', error: 'ERROR',
    noSnapshots: 'No snapshots found for this URL',
    fetchError: (msg) => `Could not fetch archive data: ${msg}`,
    readyTitle: 'Ready to Time Travel',
    readyDesc: 'Explore the archived history of up to 5 websites',
    trySites: 'Try:',
    feat1Label: 'Visual Previews', feat1Desc: 'See how sites looked',
    feat2Label: 'HTTP Status', feat2Desc: '200, 301, 404 history',
    feat3Label: 'Timeline View', feat3Desc: 'Historical snapshots',
    feat4Label: 'Up to 5 Sites', feat4Desc: 'Batch comparison',
    loadingTitle: 'TRAVERSING TIME CONTINUUM...',
    loadingDesc: 'Querying Wayback Machine archives',
    selected: (n) => `${n} selected`,
    copyUrls: 'Copy URLs',
    openTabs: (n) => `Open ${n} tab${n > 1 ? 's' : ''}`,
    opening: 'Opening...',
    clearSelection: 'Clear selection',
    openArchive: 'Open Archive',
    screenshot: 'Screenshot', liveView: 'Live',
    loadingScreenshot: 'Loading homepage screenshot...',
    loadingIframe: 'Loading page from Wayback Machine...',
    noPreviewDesc: 'No screenshot available.\nUse Live View to see the actual page.',
    switchLive: 'Open Live View',
    openWayback: 'Open in Wayback',
    liveLabel: (h) => `🌐 ${h}`,
    secDomain: 'DOMAIN', secStatus: 'HTTP STATUS', secRedirect: 'REDIRECT INFO',
    secTime: 'TIMESTAMP', secOrigUrl: 'ORIGINAL URL', secTech: 'TECHNICAL', secArchive: 'ARCHIVE',
    fieldCaptureDate: 'Captured', fieldTimestamp: 'Timestamp',
    fieldFrom: 'From', fieldTo: 'Redirects to',
    fieldMime: 'MIME', fieldSize: 'Size',
    resolving: 'Resolving...',
    redirectHint: '💡 Use "Live View" to see the redirect destination',
    noTarget: 'Could not determine redirect target',
    viewDetail: 'VIEW DETAILS →', redirect: 'redirect', noPreview: 'no preview',
    errorPrefix: '⚠', maxUrlsError: 'Maximum 5 URLs allowed',
    fetchFailed: 'Failed to fetch archive data. Please try again.',
  },
  zh: {
    tagline: '网站存档浏览器 & 时光机',
    sites: '网站', snapshots: '快照',
    placeholder0: 'https://example.com',
    placeholderN: (n) => `域名 ${n}（如：github.com）`,
    addSite: '添加网站',
    searchArchives: '搜索存档',
    searching: '搜索中...',
    siteCount: (n) => `${n} 个网站`,
    snapshotCount: (n) => `${n} 个快照`,
    available: '可用', error: '错误',
    noSnapshots: '未找到该网址的快照',
    fetchError: (msg) => `无法获取存档数据：${msg}`,
    readyTitle: '准备好时光旅行了吗',
    readyDesc: '探索最多 5 个网站的历史存档',
    trySites: '试试：',
    feat1Label: '视觉预览', feat1Desc: '查看网站历史外观',
    feat2Label: 'HTTP 状态', feat2Desc: '200、301、404 历史',
    feat3Label: '时间轴', feat3Desc: '历史快照记录',
    feat4Label: '最多 5 个', feat4Desc: '批量对比',
    loadingTitle: '正在穿越时间长廊...',
    loadingDesc: '正在查询 Wayback Machine 存档',
    selected: (n) => `已选 ${n} 项`,
    copyUrls: '复制链接',
    openTabs: (n) => `打开 ${n} 个标签页`,
    opening: '正在打开...',
    clearSelection: '清除选择',
    openArchive: '打开存档',
    screenshot: '截图', liveView: '实时',
    loadingScreenshot: '正在加载首页截图...',
    loadingIframe: '正在从 Wayback Machine 加载页面...',
    noPreviewDesc: '没有可用的截图。\n使用实时视图查看实际页面。',
    switchLive: '打开实时视图',
    openWayback: '在 Wayback 中打开',
    liveLabel: (h) => `🌐 ${h}`,
    secDomain: '域名', secStatus: 'HTTP 状态', secRedirect: '跳转信息',
    secTime: '时间', secOrigUrl: '原始网址', secTech: '技术参数', secArchive: '存档链接',
    fieldCaptureDate: '抓取日期', fieldTimestamp: '时间戳',
    fieldFrom: '来源', fieldTo: '跳转到',
    fieldMime: 'MIME 类型', fieldSize: '大小',
    resolving: '解析中...',
    redirectHint: '💡 使用"实时视图"查看跳转目标页面',
    noTarget: '无法确定跳转目标域名',
    viewDetail: '查看详情 →', redirect: '跳转', noPreview: '无预览',
    errorPrefix: '⚠', maxUrlsError: '最多支持 5 个网址',
    fetchFailed: '获取存档数据失败，请重试。',
  }
};

// ─── Context ────────────────────────────────────────────────────────
export const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('tmu_lang') || 'vi'; } catch { return 'vi'; }
  });

  const changeLang = (l) => {
    setLang(l);
    try { localStorage.setItem('tmu_lang', l); } catch {}
  };

  const t = translations[lang] || translations['vi'];

  return (
    <LangContext.Provider value={{ lang, setLang: changeLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
