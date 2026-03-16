require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(compression());
app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests' }
});
app.use('/api/', limiter);

const WAYBACK_CDX = 'http://web.archive.org/cdx/search/cdx';
const WAYBACK_AVAILABILITY = 'https://archive.org/wayback/available';

// ─── Helpers ───────────────────────────────────────────────────────

function extractHostname(input) {
  const raw = input.trim();
  const withProto = raw.startsWith('http') ? raw : 'https://' + raw;
  try {
    return new URL(withProto).hostname.replace(/^www\./, '');
  } catch {
    return raw.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
  }
}

function getStatusMeta(code) {
  const c = parseInt(code);
  if (!c || isNaN(c))       return { label: 'Unknown',        color: 'gray',   icon: '?' };
  if (c >= 200 && c < 300)  return { label: `${c} OK`,        color: 'green',  icon: '✓' };
  if (c === 301)             return { label: '301 Moved',      color: 'yellow', icon: '↗' };
  if (c === 302)             return { label: '302 Found',      color: 'yellow', icon: '↗' };
  if (c >= 300 && c < 400)  return { label: `${c} Redirect`,  color: 'yellow', icon: '↗' };
  if (c === 404)             return { label: '404 Not Found',  color: 'red',    icon: '✕' };
  if (c >= 400 && c < 500)  return { label: `${c} Error`,     color: 'red',    icon: '✕' };
  if (c >= 500)              return { label: `${c} Server Err`,color: 'orange', icon: '!' };
  return { label: String(code), color: 'gray', icon: '?' };
}

function formatDate(ts) {
  if (!ts || ts.length < 12) return ts || '';
  return `${ts.slice(0,4)}-${ts.slice(4,6)}-${ts.slice(6,8)} ${ts.slice(8,10)}:${ts.slice(10,12)}`;
}

function buildThumbnailUrl(timestamp, hostname) {
  return `https://web.archive.org/web/${timestamp}im_/https://${hostname}/`;
}

function buildArchiveUrl(timestamp, hostname) {
  return `https://web.archive.org/web/${timestamp}/https://${hostname}/`;
}

// ─── Redirect Resolution ──────────────────────────────────────────
//
// CÁCH ĐÚNG để lấy redirect target từ Wayback:
//
// Wayback lưu cả redirect chain. Khi snapshot A (301) redirect sang B,
// Wayback cũng có record của B. Ta dùng CDX để lấy raw content
// của snapshot đó rồi đọc Location header.
//
// Cụ thể: GET https://web.archive.org/web/{timestamp}id_/{url}
//   - `id_` = trả về raw response gốc (không rewrite)
//   - Response header sẽ có "x-archive-orig-location" = Location header gốc
//
// Nếu cách này fail, fallback: query CDX tìm snapshot gần nhất sau
// timestamp đó của CÙNG domain — đó thường là trang đích.

async function resolveRedirectTarget(timestamp, originalUrl, hostname) {
  // ── Cách 1: HEAD request lấy x-archive-orig-location ──
  try {
    const rawUrl = `https://web.archive.org/web/${timestamp}id_/${originalUrl}`;
    const res = await axios({
      method: 'GET',
      url: rawUrl,
      maxRedirects: 0,         // KHÔNG follow redirect
      timeout: 10000,
      validateStatus: () => true,  // chấp nhận mọi status
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; TimeMachineUltra/1.0)'
      }
    });

    // Wayback prefix "x-archive-orig-" cho tất cả original headers
    const location =
      res.headers['x-archive-orig-location'] ||
      res.headers['x-archive-orig-Location'] ||
      res.headers['location'] ||
      res.headers['Location'];

    if (location && location.trim()) {
      const loc = location.trim();
      try {
        // Có thể là absolute URL hoặc relative
        let targetUrl = loc;
        if (loc.startsWith('/')) {
          targetUrl = `https://${hostname}${loc}`;
        } else if (!loc.startsWith('http')) {
          targetUrl = `https://${hostname}/${loc}`;
        }
        const targetHostname = new URL(targetUrl).hostname.replace(/^www\./, '');
        // Chỉ return nếu redirect sang domain khác
        if (targetHostname && targetHostname !== hostname) {
          return targetHostname;
        }
        // Same domain redirect (path change) — vẫn trả về để biết
        return targetHostname || null;
      } catch {
        // Location header malformed nhưng có data → trả về raw
        return loc.length < 100 ? loc : null;
      }
    }
  } catch (err) {
    // Network error → thử cách 2
    console.log(`Redirect resolve (method 1) failed for ${hostname}: ${err.message}`);
  }

  // ── Cách 2: Tìm snapshot tiếp theo trong CDX ──
  // Wayback thường capture redirect chain — snapshot ngay sau
  // cùng timestamp thường là trang đích
  try {
    const res = await axios.get(WAYBACK_CDX, {
      params: {
        url: originalUrl,
        output: 'json',
        limit: 3,
        from: timestamp,       // bắt đầu từ timestamp này
        filter: 'statuscode:200', // chỉ lấy 200 OK
        fl: 'timestamp,original,statuscode'
      },
      timeout: 8000
    });

    const rows = Array.isArray(res.data) ? res.data : [];
    const dataRows = rows[0]?.[0] === 'urlkey' ? rows.slice(1) : rows;

    if (dataRows.length > 0) {
      const [, , targetUrl] = dataRows[0];
      if (targetUrl) {
        try {
          const targetHostname = new URL(
            targetUrl.startsWith('http') ? targetUrl : 'https://' + targetUrl
          ).hostname.replace(/^www\./, '');
          if (targetHostname !== hostname) return targetHostname;
        } catch {}
      }
    }
  } catch (err) {
    console.log(`Redirect resolve (method 2) failed: ${err.message}`);
  }

  return null;
}

// ─── Parse CDX rows ───────────────────────────────────────────────

function parseCDXRows(rawRows, hostname) {
  if (!Array.isArray(rawRows) || rawRows.length === 0) return [];
  const rows = rawRows[0]?.[0] === 'urlkey' ? rawRows.slice(1) : rawRows;

  return rows
    .filter(row => {
      if (!row || row.length < 5) return false;
      const [, , , mimetype, statuscode] = row;
      // Lọc: chỉ lấy HTML và redirect (có thể có mimetype khác)
      const c = parseInt(statuscode);
      if (!c || isNaN(c)) return false;
      // Giữ lại 2xx (200 OK) và 3xx (redirect)
      if (c < 200 || c >= 400) return false;
      // Nếu có mimetype rõ ràng và không phải html → bỏ (trừ khi là redirect)
      if (mimetype && !mimetype.includes('text/html') && c < 300) return false;
      return true;
    })
    .map(row => {
      const [, timestamp, original, mimetype, statuscode, digest, length] = row;
      const status = getStatusMeta(statuscode);
      const isRedirect = parseInt(statuscode) >= 300 && parseInt(statuscode) < 400;
      return {
        timestamp,
        date: formatDate(timestamp),
        originalUrl: original,
        hostname,
        statuscode,
        statusLabel: status.label,
        statusColor: status.color,
        statusIcon: status.icon,
        isRedirect,
        mimetype,
        digest: digest || '',
        length: parseInt(length) || 0,
        thumbnailUrl: buildThumbnailUrl(timestamp, hostname),
        archiveUrl: buildArchiveUrl(timestamp, hostname),
        redirectTarget: null  // sẽ điền sau
      };
    });
}

// ─── Routes ───────────────────────────────────────────────────────

app.post('/api/snapshots', async (req, res) => {
  try {
    const { urls } = req.body;
    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return res.status(400).json({ error: 'Vui lòng cung cấp danh sách URLs' });
    }
    if (urls.length > 5) {
      return res.status(400).json({ error: 'Tối đa 5 URLs' });
    }

    const results = await Promise.allSettled(
      urls.map(async (rawUrl) => {
        const hostname = extractHostname(rawUrl);

        try {
          const [cdxRes, availRes] = await Promise.allSettled([
            axios.get(WAYBACK_CDX, {
              params: {
                url: hostname + '/',
                output: 'json',
                limit: -50,
                fl: 'urlkey,timestamp,original,mimetype,statuscode,digest,length',
                collapse: 'timestamp:6',
              },
              timeout: 15000
            }),
            axios.get(WAYBACK_AVAILABILITY, {
              params: { url: hostname },
              timeout: 10000
            })
          ]);

          const rawCDX = cdxRes.status === 'fulfilled' ? cdxRes.value.data : [];
          const availData = availRes.status === 'fulfilled' ? availRes.value.data : {};

          let snapshots = parseCDXRows(rawCDX, hostname);

          // ── Resolve redirect targets ──
          // Lấy tối đa 5 redirect snapshots để không quá chậm
          const redirectSnaps = snapshots.filter(s => s.isRedirect).slice(0, 5);

          if (redirectSnaps.length > 0) {
            console.log(`Resolving ${redirectSnaps.length} redirects for ${hostname}...`);
            const resolved = await Promise.allSettled(
              redirectSnaps.map(s =>
                resolveRedirectTarget(s.timestamp, s.originalUrl, s.hostname)
              )
            );
            resolved.forEach((r, i) => {
              const snap = snapshots.find(s => s.timestamp === redirectSnaps[i].timestamp);
              if (snap) {
                snap.redirectTarget = r.status === 'fulfilled' ? r.value : null;
                if (snap.redirectTarget) {
                  console.log(`  ${hostname} [${redirectSnaps[i].timestamp}] → ${snap.redirectTarget}`);
                }
              }
            });
          }

          const latest = availData?.archived_snapshots?.closest;

          return {
            url: rawUrl,
            hostname,
            snapshots,
            totalFound: snapshots.length,
            latestSnapshot: latest ? {
              timestamp: latest.timestamp,
              date: formatDate(latest.timestamp),
              archiveUrl: `https://web.archive.org/web/${latest.timestamp}/https://${hostname}/`,
              status: latest.status,
              available: latest.available
            } : null,
            error: null
          };

        } catch (err) {
          console.error(`Error fetching ${hostname}:`, err.message);
          return {
            url: rawUrl,
            hostname,
            snapshots: [],
            totalFound: 0,
            latestSnapshot: null,
            error: err.message
          };
        }
      })
    );

    const data = results.map((r, i) => {
      if (r.status === 'fulfilled') return r.value;
      return {
        url: urls[i],
        hostname: extractHostname(urls[i]),
        snapshots: [],
        totalFound: 0,
        error: r.reason?.message || 'Failed'
      };
    });

    res.json({ success: true, data });

  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── Debug endpoint: test redirect resolution cho 1 URL cụ thể ──
app.get('/api/debug-redirect', async (req, res) => {
  const { url, timestamp } = req.query;
  if (!url || !timestamp) {
    return res.status(400).json({ error: 'url and timestamp required' });
  }
  try {
    const hostname = extractHostname(url);
    const rawUrl = `https://web.archive.org/web/${timestamp}id_/${url.startsWith('http') ? url : 'https://' + url}`;

    // Fetch raw headers
    const response = await axios({
      method: 'GET',
      url: rawUrl,
      maxRedirects: 0,
      timeout: 10000,
      validateStatus: () => true,
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });

    const relevantHeaders = {};
    Object.keys(response.headers).forEach(k => {
      if (k.toLowerCase().includes('location') ||
          k.toLowerCase().includes('x-archive') ||
          k.toLowerCase() === 'status' ||
          k.toLowerCase() === ':status') {
        relevantHeaders[k] = response.headers[k];
      }
    });

    const resolvedTarget = await resolveRedirectTarget(timestamp, url, hostname);

    res.json({
      rawUrl,
      httpStatus: response.status,
      relevantHeaders,
      resolvedTarget,
      allHeaderKeys: Object.keys(response.headers)
    });
  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

app.get('/health', (req, res) =>
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
);

app.listen(PORT, () => {
  console.log(`🚀 TimeMachine Ultra API on port ${PORT}`);
});

module.exports = app;
