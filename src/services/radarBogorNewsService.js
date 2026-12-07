/**
 * Service untuk menyajikan & menyinkronkan artikel berita bertema KUALITAS UDARA
 * langsung dari portal resmi Radar Bogor (radarbogor.jawapos.com).
 *
 * Mekanisme sinkronisasi berlapis (100% gratis, bebas CORS, & tetap bertema kualitas udara):
 * 1. Live RSS-to-JSON (Google News domain Radar Bogor dengan query khusus intitle kualitas udara)
 *    + filter kata kunci ketat agar berita di luar topik kualitas udara tidak ikut tampil.
 * 2. Feed JSON tersinkronisasi otomatis dari Radar Bogor (`radar-bogor-news.json`) yang
 *    diperbarui berkala oleh GitHub Actions langsung dari radarbogor.jawapos.com.
 * 3. Data cadangan terverifikasi (REAL_RADAR_BOGOR_ARTICLES) bila perangkat sedang offline.
 */

const RSS_QUERY =
  'site:radarbogor.jawapos.com (intitle:"kualitas udara" OR intitle:"polusi udara" OR intitle:"uji emisi" OR intitle:"ISPU" OR intitle:"pencemaran udara" OR intitle:"asap karhutla" OR intitle:"filter udara")'
const GOOGLE_NEWS_RSS = `https://news.google.com/rss/search?q=${encodeURIComponent(RSS_QUERY)}&hl=id&gl=ID&ceid=ID:id`
const RSS2JSON_ENDPOINT = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(GOOGLE_NEWS_RSS)}`

const AIR_QUALITY_KEYWORDS = [
  'kualitas udara',
  'polusi udara',
  'polusi',
  'uji emisi',
  'emisi',
  'ispu',
  'pm2.5',
  'filter udara',
  'filter knalpot',
  'pencemaran udara',
  'kabut asap',
  'asap karhutla',
  'iqair',
  'abu vulkanik',
  'udara bogor',
  'udara di kota bogor',
  'udara cileungsi',
]

const EXCLUDE_KEYWORDS = [
  'tag#',
  'indeks berita',
  'claypot',
  'kuliner',
  'staycation',
  'lebaran',
  'penitipan hewan',
  'penggerebekan',
  'katulampa',
  'banjir',
  'water hammer',
  'siklon',
  'tambang',
  'antam',
  'longsor',
  'kuota emisi 2025',
]

export function isAirQualityRelevant(title = '') {
  const low = title.toLowerCase().trim()
  if (!low) return false
  if (EXCLUDE_KEYWORDS.some((kw) => low.includes(kw))) return false
  return AIR_QUALITY_KEYWORDS.some((kw) => low.includes(kw))
}

/**
 * 6 Artikel NYATA dan TERVERIFIKASI langsung dari Radar Bogor (radarbogor.jawapos.com)
 * bertema Kualitas Udara di wilayah Bogor.
 */
export const REAL_RADAR_BOGOR_ARTICLES = [
  {
    id: 'rb-real-1',
    title: 'Kualitas Udara Cileungsi Bogor Bakal Terpantau Lewat Videotron',
    source: 'Radar Bogor',
    pubDate: '12 Nov 2026',
    pubTimestamp: 1794495368000,
    link: 'https://radarbogor.jawapos.com/kabupaten-bogor/2611120090/kualitas-udara-cileungsi-bogor-bakal-terpantau-lewat-videotron',
    thumbnail: 'https://cdn-jjmn.jawapos.com/images/20/2026/11/12/tim-indocement-saat-melakukan-survei-di-kantor-kecamatan-cileungsi-kabupaten-bogor-muhammad-aliradar-bogor-hcU72.webp',
    summary: 'Kualitas udara di wilayah Cileungsi, Kabupaten Bogor dan sekitarnya akan dipantau melalui layar videotron agar masyarakat memperoleh data lingkungan secara terbuka.',
  },
  {
    id: 'rb-real-2',
    title: 'Kualitas Udara Bogor Terdampak Asap Karhutla, Ini Imbauan DLH kepada Warga',
    source: 'Radar Bogor',
    pubDate: '19 Okt 2026',
    pubTimestamp: 1792388857000,
    link: 'https://radarbogor.jawapos.com/kabupaten-bogor/2610190047/kualitas-udara-bogor-terdampak-asap-karhutla-ini-imbauan-dlh-kepada-warga',
    thumbnail: 'https://cdn-jjmn.jawapos.com/images/20/2026/10/19/kondisi-kualitas-udara-saat-ini-di-cibinong-kabupaten-bogor-yang-terpapar-asap-karhutla-foto-billyradar-bogor-Il1s3.webp',
    summary: 'Asap karhutla sempat berdampak pada kualitas udara wilayah Bogor. Dinas Lingkungan Hidup (DLH) mengimbau warga mengenakan masker saat beraktivitas di luar ruangan.',
  },
  {
    id: 'rb-real-3',
    title: 'Kualitas Udara Bogor Malam Ini, IQAir Sebut Tak Sehat bagi Kelompok Berikut',
    source: 'Radar Bogor',
    pubDate: '18 Okt 2026',
    pubTimestamp: 1792338793000,
    link: 'https://radarbogor.jawapos.com/kota-bogor/2610180070/kualitas-udara-bogor-malam-ini-iqair-sebut-tak-sehat-bagi-kelompok-berikut',
    thumbnail: 'https://cdn-jjmn.jawapos.com/images/20/2026/04/18/suasana-malam-di-kampung-cisadon-desa-karang-tengah-kecamatan-babakan-madang-kabupaten-bogor-azisradar-bogor-Yr0Ah.webp',
    summary: 'IQAir mengungkapkan kualitas udara Bogor pada malam hari sempat masuk kategori tidak sehat bagi kelompok sensitif dengan polutan utama partikel halus PM2.5.',
  },
  {
    id: 'rb-real-4',
    title: 'Kualitas Udara Bogor Memburuk di Tengah Sebaran Asap Karhutla',
    source: 'Radar Bogor',
    pubDate: '16 Okt 2026',
    pubTimestamp: 1792161136000,
    link: 'https://radarbogor.jawapos.com/kota-bogor/2610160082/kualitas-udara-bogor-memburuk-di-tengah-sebaran-asap-karhutla',
    thumbnail: 'https://cdn-jjmn.jawapos.com/images/20/2026/10/16/data-kualitas-udara-bogor-dari-kementerian-lingkungan-hidup-dok-ispu-kemen-lh-YFJHf.webp',
    summary: 'Di tengah informasi sebaran asap kebakaran hutan dan lahan (karhutla), hasil pantauan ISPU menunjukkan kualitas udara di wilayah Bogor mengalami penurunan.',
  },
  {
    id: 'rb-real-5',
    title: 'Kualitas Udara di Kota Bogor Masuk Kategori Baik, Warga Kembali Boleh Beraktivitas di Luar Ruangan',
    source: 'Radar Bogor',
    pubDate: '9 Sep 2026',
    pubTimestamp: 1788933975000,
    link: 'https://radarbogor.jawapos.com/kota-bogor/2609090055/kualitas-udara-di-kota-bogor-masuk-kategori-baik-warga-kembali-boleh-beraktivitas-di-luar-ruangan',
    thumbnail: 'https://cdn-jjmn.jawapos.com/images/20/2026/09/09/ilustrasi-kualitas-udara-di-kota-bogor-tsL7P.webp',
    summary: 'Warga Kota Bogor diperbolehkan beraktivitas di luar ruangan setelah pantauan indeks standar pencemar udara (ISPU) menunjukkan kualitas udara kembali ke kategori baik.',
  },
  {
    id: 'rb-real-6',
    title: 'Pasca Diselimuti Debu Abu Vulkanik, Kualitas Udara di Kota Bogor Mulai Membaik',
    source: 'Radar Bogor',
    pubDate: '8 Sep 2026',
    pubTimestamp: 1788836921000,
    link: 'https://radarbogor.jawapos.com/kota-bogor/2609080031/pasca-diselimuti-debu-abu-vulkanik-kualitas-udara-di-kota-bogor-mulai-membaik',
    thumbnail: 'https://cdn-jjmn.jawapos.com/images/20/2026/09/08/ilustrasi-lingkungan-dan-kualitas-udara-di-kota-bogor-foto-fauzanradar-bogor-x19uw.webp',
    summary: 'Setelah debu abu vulkanik sempat memengaruhi udara wilayah sekitar, kondisi kualitas udara di Kota Bogor berangsur membaik dan aman terpantau.',
  },
]

function stripHtml(html) {
  if (!html) return ''
  return html
    .replace(/<[^>]*>?/gm, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

function formatDateIndo(dateStr) {
  if (!dateStr) return 'Terbaru'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

async function fetchSyncedJsonFeed() {
  const baseUrl = import.meta.env?.BASE_URL || '/'
  const feedUrl = `${baseUrl.replace(/\/?$/, '/')}radar-bogor-news.json?t=${Date.now()}`
  const response = await fetch(feedUrl, { cache: 'no-cache', signal: AbortSignal.timeout(3500) })
  if (!response.ok) return { articles: [], isFresh: false }
  const data = await response.json()
  const updatedMs = data?.updatedAt ? new Date(data.updatedAt).getTime() : 0
  const isFresh = updatedMs > 0 && (Date.now() - updatedMs) < 24 * 60 * 60 * 1000
  if (data && Array.isArray(data.articles)) {
    return {
      articles: data.articles.filter((item) => isAirQualityRelevant(item.title)),
      isFresh,
    }
  }
  return { articles: [], isFresh: false }
}

async function fetchLiveRssItems(fallbackThumbs) {
  const response = await fetch(RSS2JSON_ENDPOINT, {
    signal: AbortSignal.timeout(4000),
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) return []
  const data = await response.json()
  if (!data || data.status !== 'ok' || !Array.isArray(data.items)) return []

  const filtered = []
  data.items.forEach((item, idx) => {
    let title = (item.title || '').replace(/\s*-\s*Radar Bogor\s*$/i, '').trim()
    if (!isAirQualityRelevant(title)) return

    let thumb = item.thumbnail || (item.enclosure && item.enclosure.link)
    if (!thumb && item.description && item.description.includes('<img')) {
      const match = item.description.match(/<img[^>]+src="([^">]+)"/)
      if (match && match[1]) thumb = match[1]
    }
    if (!thumb) {
      thumb = fallbackThumbs[idx % fallbackThumbs.length]
    }

    const cleanSnippet = stripHtml(item.description || item.content || '')
    const isDuplicateTitle = cleanSnippet.toLowerCase().startsWith(title.toLowerCase().slice(0, 20))
    const summary =
      !cleanSnippet || isDuplicateTitle
        ? `Liputan Radar Bogor mengenai isu kualitas udara: ${title}.`
        : cleanSnippet.length > 180
          ? cleanSnippet.slice(0, 180) + '…'
          : cleanSnippet

    filtered.push({
      id: item.guid || `rb-rss-${idx}`,
      title,
      source: 'Radar Bogor',
      pubDate: formatDateIndo(item.pubDate),
      pubTimestamp: item.pubDate ? new Date(item.pubDate).getTime() || 0 : 0,
      link: item.link || 'https://radarbogor.jawapos.com',
      thumbnail: thumb,
      summary,
      isLive: true,
    })
  })

  return filtered.sort((a, b) => b.pubTimestamp - a.pubTimestamp)
}

export const radarBogorNewsService = {
  /**
   * Mengambil artikel berita bertema Kualitas Udara dari Radar Bogor:
   * Menggabungkan feed tersinkronisasi Radar Bogor + live RSS terbaru yang lolos filter topik kualitas udara.
   */
  async getLatestNews() {
    const fallbackThumbs = REAL_RADAR_BOGOR_ARTICLES.map((a) => a.thumbnail)

    let syncedItems = []
    let isFreshFeed = false
    try {
      const synced = await fetchSyncedJsonFeed()
      syncedItems = synced.articles || []
      isFreshFeed = synced.isFresh
    } catch {
      syncedItems = []
    }

    let rssItems = []
    if (!isFreshFeed || syncedItems.length < 3) {
      try {
        rssItems = await fetchLiveRssItems(fallbackThumbs)
      } catch {
        rssItems = []
      }
    }

    const baseList = syncedItems.length > 0 ? syncedItems : REAL_RADAR_BOGOR_ARTICLES
    const newestSyncedTs = baseList.reduce((max, it) => Math.max(max, it.pubTimestamp || 0), 0)

    // Hanya sisipkan item RSS live jika lebih baru dari arsip ter-sinkron & belum ada judulnya
    const existingTitles = new Set(baseList.map((b) => b.title.toLowerCase().slice(0, 35)))
    const freshRss = rssItems.filter(
      (r) => r.pubTimestamp > newestSyncedTs && !existingTitles.has(r.title.toLowerCase().slice(0, 35))
    )

    const combined = [...freshRss, ...baseList]
      .sort((a, b) => (b.pubTimestamp || 0) - (a.pubTimestamp || 0))
      .slice(0, 6)

    const isSynced = syncedItems.length > 0 || freshRss.length > 0

    return {
      items: combined.map((item) => ({ ...item, isLive: isSynced })),
      isFallback: !isSynced,
      sourceDesc: freshRss.length > 0
        ? 'Radar Bogor (Live RSS + Sinkronisasi Resmi)'
        : isSynced
          ? 'Radar Bogor (Tersinkronisasi Otomatis)'
          : 'Radar Bogor (Arsip Kualitas Udara)',
    }
  },
}
