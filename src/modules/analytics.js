// Google 애널리틱스 4(Google 태그) 설치 코드를 서버 렌더링 HTML의 <head> 끝에 넣는 Nuxt 모듈.
//
// - 설치 코드는 GA 관리 화면이 주는 최신 공식 코드(gtm.js?id=G-…, gtag('config') 없음)를 따른다.
//   gtm.js에서는 gtag('config')가 무시되므로, 설정은 gtag('js')보다 앞에 둔 gtag('set')으로 준다.
//   gtag('js') 뒤에 두면 첫 페이지 조회(자동 전송)가 이미 기본 설정으로 나간 뒤라 적용되지 않는다.
// - 첫 페이지 조회는 자동 전송을 끄고(send_page_view: false) 여기서 직접 보낸다. 자동 전송은 컨테이너가
//   초기화되는 순간의 주소를 읽어서, 늦게 뜨면 이미 바뀐 주소로 집계된다.
// - 사이트 안 이동(SPA)의 페이지 조회는 src/plugins/analytics.client.js가 보낸다.
// - vue-meta(head)로 넣지 않는 이유: vue-meta가 관리하는 <script>는 클라이언트에서 지웠다가 다시 만들어질 수 있고,
//   그러면 코드가 한 번 더 실행돼 페이지 조회가 겹친다. 여기서 넣은 태그는 vue-meta가 건드리지 않는다.
// - 이 모듈은 `nuxt start` 때도 실행된다. 측정 ID나 허용 호스트를 바꿀 때 다시 빌드할 필요 없이
//   nuxt.config.js(또는 환경 변수)를 바꾸고 pm2를 재시작하면 된다.
//
// 환경 변수(주로 맥 로컬 검증용):
//   GA_MEASUREMENT_ID      측정 ID를 덮어쓴다. 빈 값(GA_MEASUREMENT_ID=)이면 GA를 넣지 않는다.
//   GA_EXTRA_HOSTS         더 측정할 호스트(쉼표 구분, 예: 127.0.0.1)
//   GA_ALLOW_AUTOMATION=1  헤드리스 크롬 같은 자동화 브라우저에서도 측정한다.
//   GA_DEBUG=1             코드가 보내는 이벤트(페이지 조회, select_content, print)에 debug_mode를 붙여 GA DebugView에 보이게 한다.
//                          Google 태그가 스스로 보내는 user_engagement에는 붙지 않는다.
// GA_EXTRA_HOSTS와 GA_ALLOW_AUTOMATION은 운영 측정 ID가 아닌 테스트 ID를 GA_MEASUREMENT_ID로 줬을 때만 쓴다.
// 실수로 로컬·헤드리스 검증 트래픽이 운영 속성에 쌓이지 않게 하려는 것이다.

const MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{4,20}$/
// 개인정보 처리방침 페이지(src/pages/privacy.vue)의 '수집 끄기' 버튼이 이 키를 localStorage에 남긴다.
const OPT_OUT_KEY = 'jerrypark:ga-optout'

// 브라우저에서 그대로 실행되는 코드다. Babel을 거치지 않으므로 IE9에서도 도는 ES3 문법만 쓰고,
// 줄바꿈에 기대지 않도록 문장마다 세미콜론을 붙인다.
const INLINE_SOURCE = [
  '(function(w,d,s){',
  // 개인정보 처리방침 페이지가 측정 ID·거부 키·이번 방문의 수집 여부를 읽는다.
  'var g=w.__jpga={id:s.id,optOutKey:s.optOutKey,debug:s.debug,active:false};',
  // 허용된 호스트에서만 동작한다(운영: jerrypark.me). www·dev 호스트, localhost, 남의 도메인에 복사된 HTML은 제외.
  'var l=w.location,ok=false,i;',
  'for(i=0;i<s.hosts.length;i++){if(s.hosts[i]===l.hostname){ok=true;}}',
  'if(!ok){return;}',
  // 자동화 브라우저(배포 뒤 헤드리스 크롬 점검, Lighthouse 등)는 기본으로 뺀다.
  'var n=w.navigator||{};',
  'if(!s.automation&&(n.webdriver||/HeadlessChrome|Chrome-Lighthouse/.test(n.userAgent||""))){return;}',
  // 개인정보 처리방침 페이지에서 '수집 끄기'를 누른 브라우저는 측정하지 않는다.
  'try{if(w.localStorage&&w.localStorage.getItem(s.optOutKey)==="1"){return;}}catch(e){}',
  'w.dataLayer=w.dataLayer||[];',
  'w.gtag=function(){w.dataLayer.push(arguments);};',
  // 반드시 gtag("js") 앞이어야 첫 페이지 조회부터 적용된다.
  'w.gtag("set",{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});',
  'w.gtag("js",new Date());',
  // 페이지 주소는 canonical 주소에 쿼리(utm 등 유입 정보)를 붙여 만든다. 같은 페이지의 대소문자·슬래시·인코딩 변형을 하나로 모은다.
  // canonical이 없으면(오류 페이지) 실제 주소에서 해시만 뗀다. 이미지 뷰어의 ?image=N과 언어 선택 ?lang=은 화면 상태라 뺀다.
  // src/plugins/analytics.client.js의 pageLocation()과 같은 규칙이다.
  'var q=l.search.replace(/^\\?/,"").split("&"),r=[],j,key;',
  'for(j=0;j<q.length;j++){key=q[j].split("=")[0];if(q[j]&&key!=="image"&&key!=="lang"){r.push(q[j]);}}',
  'var k=d.querySelector?d.querySelector("link[rel=canonical]"):null;',
  'var p=(k&&k.href?k.href.split("#")[0]:l.protocol+"//"+l.host+l.pathname)+(r.length?"?"+r.join("&"):"");',
  'g.location=p;',
  // 페이지 조회가 아닌 이벤트(인쇄, 이미지 보기, 떠날 때의 참여 시간)도 같은 주소로 모이게 한다.
  'w.gtag("set",{page_location:p});',
  'var e={page_location:p,page_title:d.title};',
  // debug_mode는 set으로는 붙지 않고 이벤트 매개변수로만 붙는다. false로 주면 꺼지지 않으므로 켤 때만 넣는다.
  'if(s.debug){e.debug_mode=true;}',
  'w.gtag("event","page_view",e);',
  'var t=d.createElement("script");',
  't.async=true;',
  't.src="https://www.googletagmanager.com/gtm.js?id="+encodeURIComponent(s.id);',
  '(d.head||d.getElementsByTagName("head")[0]).appendChild(t);',
  'g.active=true;',
  '})(window,document,__SETTINGS__);'
].join('')

function buildSnippet (settings) {
  // JSON 안의 '<'를 이스케이프해 </script>로 태그가 끝나지 않게 한다.
  const json = JSON.stringify(settings).replace(/</g, '\\u003c')
  return '<script>' + INLINE_SOURCE.replace('__SETTINGS__', json) + '</script>'
}

function splitHosts (value) {
  return String(value || '')
    .split(',')
    .map(host => host.trim().toLowerCase())
    .filter(Boolean)
}

// nuxt.config.js의 옵션에 환경 변수를 반영한다.
function resolveSettings (options, env) {
  const productionId = String(options.measurementId || '').trim()
  const measurementId = env.GA_MEASUREMENT_ID !== undefined ? String(env.GA_MEASUREMENT_ID).trim() : productionId
  const settings = {
    id: measurementId,
    hosts: (options.hosts || []).map(host => String(host).trim().toLowerCase()).filter(Boolean),
    debug: env.GA_DEBUG === '1',
    automation: false,
    optOutKey: OPT_OUT_KEY
  }
  const extraHosts = splitHosts(env.GA_EXTRA_HOSTS)
  const allowAutomation = env.GA_ALLOW_AUTOMATION === '1'
  if (extraHosts.length || allowAutomation) {
    if (measurementId && measurementId !== productionId) {
      settings.hosts = settings.hosts.concat(extraHosts)
      settings.automation = allowAutomation
    } else {
      console.warn('[analytics] GA_EXTRA_HOSTS·GA_ALLOW_AUTOMATION은 테스트용 GA_MEASUREMENT_ID와 함께 줄 때만 씁니다. 운영 속성에 검증 트래픽이 쌓이지 않도록 무시합니다.')
    }
  }
  return settings
}

module.exports = function analyticsModule (moduleOptions) {
  // 개발 서버(nuxt dev)에서는 넣지 않는다.
  if (this.options.dev) {
    return
  }
  const settings = resolveSettings(moduleOptions || {}, process.env)
  // 측정 ID가 비어 있으면 GA를 끈 것으로 본다.
  if (!settings.id) {
    return
  }
  if (!MEASUREMENT_ID_PATTERN.test(settings.id)) {
    // 서버를 멈추지 않는다. 잘못된 값이면 GA만 빠진다.
    console.warn(`[analytics] 측정 ID 형식이 올바르지 않아 GA를 넣지 않습니다: ${settings.id}`)
    return
  }
  if (!settings.hosts.length) {
    return
  }

  const snippet = buildSnippet(settings)
  this.nuxt.hook('vue-renderer:ssr:templateParams', (templateParams) => {
    // <head>의 맨 끝(제목·메타·canonical 뒤). 코드가 document.title과 canonical을 읽으므로 그보다 뒤여야 한다.
    templateParams.HEAD += snippet
  })
}

module.exports.buildSnippet = buildSnippet
module.exports.resolveSettings = resolveSettings
