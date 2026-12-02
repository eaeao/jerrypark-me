// Google 애널리틱스 4: 사이트 안 이동(SPA)의 페이지 조회와 이벤트 두 가지를 보낸다.
//
// Google 태그 로드, 설정, 첫 화면의 페이지 조회는 서버가 HTML <head>에 넣는 코드(src/modules/analytics.js)가 맡는다.
// 그 코드는 허용된 호스트(운영: jerrypark.me)에서만 window.gtag를 만든다. window.gtag가 없으면 이 플러그인은 아무것도 하지 않는다.
//
// GA 관리 화면의 '브라우저 방문 기록 이벤트를 토대로 한 페이지 변경사항'(향상된 측정 > 페이지 조회 > 고급 설정)은 꺼 둔다.
// 켜면 Google 태그가 주소가 바뀔 때마다 페이지 조회를 따로 보내서, 여기서 보내는 것과 겹친다.
//
// 클라이언트 번들은 IE9 대상(core-js usage 폴리필)이라 ES2015+ 내장 객체(URL, Set, Array.from 등)를 쓰지 않는다.

// 라우트가 바뀐 뒤 새 페이지가 그려지기를 기다리는 최대 시간(ms). 보통은 50ms 안에 끝난다.
const PAGE_READY_TIMEOUT = 1500

// 서버 코드(src/modules/analytics.js)와 같은 규칙으로 페이지 주소를 만든다: canonical 주소 + 쿼리(utm 등 유입 정보).
// canonical이 없으면(오류 페이지) 실제 주소에서 해시만 뗀다. 이미지 뷰어의 ?image=N과 언어 선택 ?lang=은 화면 상태라 뺀다.
// 같은 페이지의 대소문자·슬래시·인코딩 변형(/web, /WEB/, %2C 등)이 GA에서 한 주소로 모인다.
function pageLocation () {
  const l = window.location
  const params = l.search.replace(/^\?/, '').split('&')
    .filter(param => param && param.split('=')[0] !== 'image' && param.split('=')[0] !== 'lang')
  const query = params.length ? '?' + params.join('&') : ''
  const canonical = document.querySelector('link[rel=canonical]')
  if (canonical && canonical.href) {
    return canonical.href.split('#')[0] + query
  }
  return l.protocol + '//' + l.host + l.pathname + query
}

// vue-meta는 제목과 canonical을 10ms 디바운스 뒤에 바꾼다. 기다리지 않고 지금 컴포넌트 트리로 다시 계산해 반영한다.
function refreshHead (root) {
  try {
    root.$meta().refresh()
  } catch (e) {
    // vue-meta가 없거나 실패하면 지금 값을 그대로 쓴다.
  }
}

// 새 페이지가 컴포넌트 트리에 들어온 뒤 callback을 부른다.
// - 페이지 전환은 Nuxt 기본값 out-in이라, 이전 페이지가 빠진 뒤 새 페이지가 그려지고 Nuxt가 'triggerScroll'을 낸다.
// - 오류 페이지(layouts/error.vue)는 전환 없이 바로 그려진다. Nuxt는 afterEach에서 오류 상태를 정리하므로 nextTick에 판단한다.
// - 같은 페이지 인스턴스를 다시 쓰는 이동은 triggerScroll이 없을 수 있어 시간 제한으로 마무리한다.
function whenPageReady (root, callback) {
  let done = false
  let timer = null
  const finish = () => {
    if (done) {
      return
    }
    done = true
    clearTimeout(timer)
    root.$off('triggerScroll', finish)
    callback()
  }
  root.$nextTick(() => {
    if (root.nuxt && root.nuxt.err) {
      finish()
      return
    }
    root.$once('triggerScroll', finish)
    timer = setTimeout(finish, PAGE_READY_TIMEOUT)
  })
}

export default function ({ app }) {
  const gtag = window.gtag
  const settings = window.__jpga
  if (typeof gtag !== 'function' || !settings) {
    return
  }
  // debug_mode는 이벤트 매개변수로만 붙는다(gtag('set')으로는 붙지 않는다).
  const send = (name, params) => {
    const payload = params || {}
    if (settings.debug) {
      payload.debug_mode = true
    }
    gtag('event', name, payload)
  }

  const router = app.router
  // vue-router 3.5+: 하이드레이션 때 Nuxt가 부르는 첫 router.replace의 from이 이 값이다.
  const START = router.constructor.START_LOCATION

  // 마지막으로 페이지 조회를 보낸 경로와 주소. 첫 화면의 페이지 조회는 서버가 넣은 코드가 이 주소로 이미 보냈다.
  let lastPath = window.location.pathname
  let lastLocation = settings.location || pageLocation()
  let pending = null

  const onRouteChange = (to, from) => {
    // afterEach 때는 pushState/replaceState가 이미 끝나 주소창이 새 주소다.
    // (IE9처럼 pushState가 없으면 vue-router가 문서를 새로 불러오므로 주소가 그대로고, 새 문서의 서버 코드가 페이지 조회를 보낸다.)
    const path = window.location.pathname
    if (path === lastPath) {
      // 경로가 그대로인 이동(하이드레이션의 첫 replace, 이미지 뷰어 ?image=N, 본문 앵커 #slug)은 페이지 조회로 세지 않는다.
      if (from !== START && to.query.image !== undefined && from.query.image === undefined) {
        // 글에서 이미지 뷰어를 연 순간. 넘김(replace ?image=N)과 닫기는 세지 않는다.
        send('select_content', {
          content_type: 'portfolio_image',
          content_id: String(to.query.image)
        })
      }
      return
    }
    lastPath = path
    const root = router.app
    if (!root) {
      // 앱이 마운트되기 전의 이동(하이드레이션 중 주소 정리 등). 첫 페이지 조회는 서버 코드가 이미 보냈다.
      return
    }
    const token = {}
    pending = token
    whenPageReady(root, () => {
      if (pending !== token) {
        // 새 페이지가 그려지기 전에 다시 이동했다. 마지막 이동만 보낸다.
        return
      }
      pending = null
      refreshHead(root)
      const location = pageLocation()
      if (location === lastLocation) {
        // 같은 페이지의 다른 표기로 옮긴 경우(/WEB/ → /web/ 등)는 새 페이지 조회가 아니다.
        return
      }
      // 이후 이벤트(인쇄, 이미지 보기, 떠날 때의 참여 시간)도 새 페이지 주소로 모이게 한다.
      gtag('set', { page_location: location })
      send('page_view', {
        page_location: location,
        page_referrer: lastLocation,
        page_title: document.title
      })
      lastLocation = location
    })
  }

  router.afterEach((to, from) => {
    // 측정 코드의 오류가 라우팅을 깨뜨리지 않게 한다(afterEach에서 던진 오류는 vue-router가 잡지 않는다).
    try {
      onRouteChange(to, from)
    } catch (e) {
      if (process.env.NODE_ENV !== 'production') {
        console.error('[analytics]', e)
      }
    }
  })

  // 인쇄 대화상자(글의 인쇄 버튼, 브라우저 인쇄, /articles/의 자동 인쇄)가 열릴 때.
  // 어느 페이지에서 인쇄했는지는 이벤트의 페이지 주소로 구분한다(/articles/면 전체 인쇄).
  window.addEventListener('beforeprint', () => {
    send('print')
  })
}
