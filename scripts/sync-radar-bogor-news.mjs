import fs from 'node:fs'
import path from 'node:path'

const SEARCH_URL = 'https://radarbogor.jawapos.com/search?q=kualitas+udara'
const TAG_URL = 'https://radarbogor.jawapos.com/tag/kualitas-udara'
const OUT_FILE = path.resolve(process.cwd(), 'public', 'radar-bogor-news.json')

const decodeEntities = (str = '') =>
  str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&rdquo;/g, '”')
    .replace(/&ldquo;/g, '“')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const formatDateIndo = (isoStr) => {
  if (!isoStr) return 'Terbaru'
  const d = new Date(isoStr)
  if (Number.isNaN(d.getTime())) return 'Terbaru'
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

async function collectUrls(pageUrl) {
  const res = await fetch(pageUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AirWatchBot/1.0)' },
    signal: AbortSignal.timeout(10000),
  })
  if (!res.ok) return []
  const html = await res.text()
  const matches = [...html.matchAll(/href=["']([^"']*\/2\d{9}\/[^"']+)["']/g)].map((m) => m[1])
  return matches.map((u) => (u.startsWith('http') ? u : `https://radarbogor.jawapos.com${u}`))
}

async function fetchArticleMeta(url, idx) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AirWatchBot/1.0)' },
    signal: AbortSignal.timeout(10000),
  })
  if (!res.ok) return null
  const html = await res.text()

  const title = decodeEntities(
    (html.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i) || [])[1] || ''
  )
  const desc = decodeEntities(
    (html.match(/<meta\s+property=["']og:description["']\s+content=["']([^"']+)["']/i) ||
      html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i) ||
      [])[1] || ''
  )
  const img = (html.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i) || [])[1] || ''
  const pubIso =
    (html.match(/<meta\s+property=["']article:published_time["']\s+content=["']([^"']+)["']/i) || [])[1] || ''

  if (!title) return null

  return {
    id: `rb-live-${idx + 1}`,
    title,
    source: 'Radar Bogor',
    pubDate: formatDateIndo(pubIso),
    pubTimestamp: pubIso ? new Date(pubIso).getTime() : 0,
    link: url,
    thumbnail: img,
    summary: desc || title,
  }
}

async function main() {
  const [searchUrls, tagUrls] = await Promise.all([
    collectUrls(SEARCH_URL).catch(() => []),
    collectUrls(TAG_URL).catch(() => []),
  ])

  const uniqueUrls = [...new Set([...searchUrls, ...tagUrls])]
  const articles = []

  for (let i = 0; i < Math.min(uniqueUrls.length, 10); i++) {
    try {
      const meta = await fetchArticleMeta(uniqueUrls[i], i)
      if (meta && /kualitas udara|polusi|emisi|ispu|pm2\.5|karhutla|asap/i.test(meta.title)) {
        articles.push(meta)
      }
    } catch {
      // Skip individual article timeout
    }
    if (articles.length >= 6) break
  }

  if (articles.length === 0) {
    console.warn('No live Radar Bogor articles fetched; keeping existing radar-bogor-news.json')
    process.exit(0)
  }

  articles.sort((a, b) => (b.pubTimestamp || 0) - (a.pubTimestamp || 0))

  const payload = {
    updatedAt: new Date().toISOString(),
    source: 'Radar Bogor (radarbogor.jawapos.com)',
    topic: 'Kualitas Udara',
    articles: articles.slice(0, 6),
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true })
  fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2), 'utf-8')
  console.log(`Synced ${payload.articles.length} Radar Bogor air quality articles to ${OUT_FILE}`)
}

main()
