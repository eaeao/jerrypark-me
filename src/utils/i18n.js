// 한국어·영어 전환(2026-12-02). 서버 렌더링(store/index.js의 nuxtServerInit)과 브라우저가 같이 쓴다.
//
// 언어 결정 순서: ?lang=ko|en 주소 → 쿠키(jp_lang) → 브라우저 Accept-Language → 헤더가 없으면 한국어.
// - ?lang=은 그 화면에만 적용하고 쿠키에는 저장하지 않는다(공유받은 영어 링크를 한 번 열었다고 계속 영어로 굳지 않게).
// - 쿠키는 오른쪽 아래 국기 버튼(components/langSwitch)을 눌렀을 때만 1년짜리로 저장한다.
// - Accept-Language는 q값 순서대로 보아 한국어·영어 중 먼저 나오는 쪽을 고른다. 둘 다 없으면(일본어 등) 영어,
//   헤더가 없거나 '*'(아무 언어나)뿐이면 한국어다. 검색엔진·링크 미리보기 봇(User-Agent로 판단)은 늘 한국어다.
// 클라이언트 Babel 대상이 IE9이라 폴리필이 늘어나는 문법(구조 분해, 나머지 인자, Array.prototype.includes 등)은 쓰지 않는다.
import MESSAGES from '~/utils/messages'

export const LANGS = ['ko', 'en']
export const DEFAULT_LANG = 'ko'
export const LANG_COOKIE = 'jp_lang'
export const LANG_COOKIE_MAX_AGE = 365 * 24 * 60 * 60

// 'ko' | 'en' | null. 같은 쿼리가 여러 번 오면(배열) 첫 값을 본다.
export function normalizeLang (value) {
  const v = Array.isArray(value) ? value[0] : value
  if (typeof v !== 'string') {
    return null
  }
  const lang = v.trim().toLowerCase()
  return LANGS.indexOf(lang) > -1 ? lang : null
}

export function langFromCookie (cookieHeader) {
  const match = new RegExp('(?:^|;\\s*)' + LANG_COOKIE + '=(ko|en)(?:;|$)').exec(cookieHeader || '')
  return match ? match[1] : null
}

export function langFromAcceptLanguage (header) {
  if (!header) {
    return DEFAULT_LANG
  }
  const items = String(header).split(',').map(function (part, index) {
    const pieces = part.split(';')
    let q = 1
    for (let i = 1; i < pieces.length; i++) {
      const m = /^\s*q\s*=\s*([0-9.]+)\s*$/i.exec(pieces[i])
      if (m) {
        q = parseFloat(m[1])
      }
    }
    // 'ko-KR'·'en_US'(밑줄은 비표준이지만 일부 앱 WebView가 보낸다) → 'ko'·'en'
    return {lang: pieces[0].trim().toLowerCase().split(/[-_]/)[0], q: isNaN(q) ? 0 : q, index: index}
  }).filter(function (item) {
    // '*'는 특정 언어를 고른 것이 아니므로 뺀다(Node fetch 등이 기본으로 'Accept-Language: *'를 보낸다).
    return item.lang && item.lang !== '*' && item.q > 0
  })
  items.sort(function (a, b) {
    return (b.q - a.q) || (a.index - b.index)
  })
  for (let i = 0; i < items.length; i++) {
    if (items[i].lang === 'ko' || items[i].lang === 'en') {
      return items[i].lang
    }
  }
  return items.length ? 'en' : DEFAULT_LANG
}

// 검색엔진 로봇과 링크 미리보기 봇(카카오톡·슬랙·페이스북 등)은 Accept-Language를 보내더라도 한국어로 보여 준다.
// - 'bot'은 Googlebot/2.1, Slackbot-LinkExpanding, TelegramBot (like …)처럼 뒤에 / - ; ) , 공백+( 이 오거나 끝날 때만 본다.
//   'CUBOT X30' 같은 휴대폰 이름을 봇으로 잘못 보지 않기 위해서다.
// - 'twitter'·'slack'만으로는 보지 않는다. X(트위터) 앱 인앱 브라우저와 Slack 데스크톱 앱의 UA에도 들어가기 때문이다.
// - 'pinterest/0.'은 미리보기 봇(Pinterest/0.2)만 잡는다. 'pinterest/' 전체는 Pinterest 앱 인앱 브라우저까지 잡는다.
// - 네이버는 Yeti, 다음은 Daum/4.1(예전 Daumoa)이다. 구글 계열(InspectionTool·GoogleOther·FeedFetcher)은 'bot'이 없어 따로 적는다.
// 놓치는 봇이 있어도 Accept-Language를 영어로 보내지 않으면 결과는 같다(헤더가 없으면 한국어).
const BOT_PATTERN = new RegExp([
  'bot(?:[\\/\\-;),]|\\s\\(|$)', 'crawl', 'spider', 'slurp', 'facebookexternalhit', 'kakaotalk-scrap',
  'slackbot', 'twitterbot', 'yeti', 'daumoa', 'daum/', 'bingpreview',
  'google-inspectiontool', 'googleother', 'feedfetcher-google', 'pinterest/0\\.', 'whatsapp/', 'cardyb',
  'skypeuripreview', 'iframely', 'embedly', 'vkshare', 'yandex(?:images|metrika|favicons)'
].join('|'), 'i')

export function resolveLang (sources) {
  const chosen = normalizeLang(sources.query) || langFromCookie(sources.cookieHeader)
  if (chosen) {
    return chosen
  }
  if (sources.userAgent && BOT_PATTERN.test(sources.userAgent)) {
    return DEFAULT_LANG
  }
  return langFromAcceptLanguage(sources.acceptLanguage)
}

// 브라우저 전용. IE는 max-age를 무시하므로 expires도 함께 쓴다.
export function saveLangCookie (lang) {
  if (typeof document === 'undefined' || !normalizeLang(lang)) {
    return
  }
  const expires = new Date(new Date().getTime() + LANG_COOKIE_MAX_AGE * 1000).toUTCString()
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = LANG_COOKIE + '=' + lang + '; expires=' + expires + '; max-age=' + LANG_COOKIE_MAX_AGE + '; path=/; SameSite=Lax' + secure
}

// 공백만 있는 칸은 번역이 없는 것으로 본다(관리 화면에서 실수로 띄어쓰기만 넣은 경우).
export function hasText (value) {
  return typeof value === 'string' && value.trim() !== ''
}

// 화면 문구. 영어에 없는 키는 한국어로, 한국어에도 없으면 키를 그대로 보여 준다. {name} 자리는 params로 채운다.
export function translate (lang, key, params) {
  const table = MESSAGES[lang] || MESSAGES[DEFAULT_LANG]
  let text = table[key]
  if (text === undefined) {
    text = MESSAGES[DEFAULT_LANG][key]
  }
  if (text === undefined) {
    return key
  }
  if (params) {
    Object.keys(params).forEach(function (name) {
      text = text.split('{' + name + '}').join(String(params[name]))
    })
  }
  return text
}

// 글의 언어별 제목·본문. 영어 칸이 비었으면 칸마다 따로 한국어를 대신 쓴다.
// untranslated는 본문이 한국어로 대체됐다는 뜻이다(글 화면이 '한국어 원문을 보여 드린다'는 안내를 붙이고, 메타 언어를 ko로 둔다).
// 제목만 한국어로 대체된 경우는 제목 요소의 lang="ko"(utils/site.js의 fallbackLang)로만 알린다.
// 글 주소(/article/<제목>)는 언제나 한국어 title 기준이므로 여기 값으로 주소를 만들지 않는다.
export function localizePortfolio (portfolio, lang) {
  if (!portfolio) {
    return {title: '', con: '', untranslated: false}
  }
  if (lang !== 'en') {
    return {title: portfolio.title, con: portfolio.con, untranslated: false}
  }
  return {
    title: hasText(portfolio.titleEn) ? portfolio.titleEn : portfolio.title,
    con: hasText(portfolio.conEn) ? portfolio.conEn : portfolio.con,
    untranslated: !hasText(portfolio.conEn)
  }
}
