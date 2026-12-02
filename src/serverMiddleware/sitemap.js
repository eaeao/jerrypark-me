// /sitemap.xml을 요청 때 백엔드 글 목록으로 만드는 서버 미들웨어(nuxt.config.js의 serverMiddleware).
//
// 예전에는 xml-sitemaps.com으로 만든 정적 파일(src/static/sitemap.xml)이었다. 글은 Django 관리 화면에서
// 바로 추가·수정되는데 이 앱은 수동으로 배포해서, 정적 파일은 글이 바뀔 때마다 어긋났다
// (2026-12-02: 홈의 글 84개 중 19개가 빠졌고, 제목이 바뀐 글의 옛 주소는 404였다).
// static/ 파일이 serverMiddleware보다 먼저 응답하므로 src/static/에 sitemap.xml을 다시 두면 안 된다.
//
// - 목록은 홈 화면과 같은 API 함수(getCategories, getPortfolioList)로 받는다. 홈에 카드가 있으면 sitemap에도 있다.
// - 주소는 화면의 링크·canonical과 같은 articlePath()·categoryPath()로 만들고, Nuxt의 router.resolve()처럼
//   ufo의 normalizeURL을 거친다(@nuxt/vue-app의 router.js 템플릿). 그래서 글 페이지의 canonical과 글자까지 같다.
//   ufo는 nuxt가 쓰는 패키지라 같은 사본(node_modules/ufo)을 쓴다.
// - 결과는 워커(pm2 클러스터의 프로세스)마다 CACHE_TTL 동안 메모리에 둔다. API가 실패하면 지난 결과를 그대로 주고,
//   아직 한 번도 만들지 못했으면 503을 준다. 검색엔진은 5xx면 나중에 다시 가져간다.
// - lastmod는 넣지 않는다. API의 date는 프로젝트 날짜, dateCreated는 등록 시각이라 수정 시각이 아니다.

import {normalizeURL} from 'ufo'
import {getCategories, getPortfolioList} from '../store/api'
import {SITE_URL, articlePath, categoryPath} from '../utils/site'

const CACHE_TTL = 10 * 60 * 1000
// API 목록에 없는 고정 페이지. /articles/(인쇄용 전체 목록)는 noindex라 넣지 않는다.
const FIXED_PATHS = ['/', '/privacy/']
const XML_ENTITIES = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&apos;'}

let cache = null
let pending = null

function escapeXml (text) {
  return `${text}`.replace(/[&<>"']/g, char => XML_ENTITIES[char])
}

// GraphQL 오류도 HTTP 200으로 오므로 목록이 실제로 있는지 본다. 빈 목록도 실패로 보고 지난 결과를 쓴다.
function listFrom (response, key) {
  const data = response && response.data && response.data.data
  const list = data ? data[key] : null
  if (!Array.isArray(list) || !list.length) {
    throw new Error(`API 응답에 ${key} 목록이 없습니다`)
  }
  return list
}

async function buildSitemap () {
  const [categoriesResponse, portfoliosResponse] = await Promise.all([
    getCategories(),
    getPortfolioList({category: ''})
  ])
  const categories = listFrom(categoriesResponse, 'categories')
    .filter(category => category && category.title)
    .sort((a, b) => a.index - b.index)
  const portfolios = listFrom(portfoliosResponse, 'portfolios')
    .filter(portfolio => portfolio && portfolio.title)

  const paths = FIXED_PATHS.concat(
    categories.map(category => categoryPath(category.title)),
    portfolios.map(portfolio => articlePath(portfolio.title))
  )
  const urls = []
  paths.forEach(path => {
    const url = SITE_URL + normalizeURL(path)
    if (urls.indexOf(url) === -1) {
      urls.push(url)
    }
  })
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(url => `  <url><loc>${escapeXml(url)}</loc></url>`),
    '</urlset>',
    ''
  ].join('\n')
}

// 동시에 여러 요청이 와도 API는 한 번만 부른다.
function getSitemap () {
  if (cache && Date.now() - cache.createdAt < CACHE_TTL) {
    return Promise.resolve(cache.xml)
  }
  if (!pending) {
    pending = buildSitemap()
      .then(xml => {
        cache = {xml, createdAt: Date.now()}
        return xml
      }, error => {
        console.error('[sitemap] 글 목록을 받지 못했습니다:', error && error.message ? error.message : error)
        if (cache) {
          return cache.xml
        }
        throw error
      })
      .finally(() => {
        pending = null
      })
  }
  return pending
}

export default function sitemapMiddleware (req, res, next) {
  // connect는 /sitemap.xml/, /sitemap.xml.gz, 대소문자가 다른 주소도 이 미들웨어로 보낸다. 정확히 /sitemap.xml만 받는다.
  const pathname = `${req.originalUrl || req.url || ''}`.split('?')[0]
  if (pathname !== '/sitemap.xml') {
    return next()
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405
    res.setHeader('Allow', 'GET, HEAD')
    return res.end()
  }
  getSitemap().then(xml => {
    res.statusCode = 200
    res.setHeader('Content-Type', 'application/xml; charset=utf-8')
    res.setHeader('Cache-Control', `public, max-age=${CACHE_TTL / 1000}`)
    res.end(req.method === 'HEAD' ? undefined : xml)
  }, () => {
    res.statusCode = 503
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Retry-After', '300')
    res.end('Sitemap is temporarily unavailable.\n')
  })
}
