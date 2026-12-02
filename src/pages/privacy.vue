<template>
  <div class="privacy">
    <transition name="slide-fade" v-on:after-leave="afterLeave">
      <div v-show="show" class="container">
        <div class="nav">
          <button type="button" class="btn_back" @click="goBack"><i class="material-icons" aria-hidden="true">arrow_back</i> {{ text.back }}</button>
        </div>
        <article class="content">
          <header class="header">
            <h1 class="title">{{ text.heading }}</h1>
            <p class="date">{{ text.effective }} <time :datetime="effectiveDate">{{ effectiveDateText }}</time></p>
            <p v-if="isEn" class="translation-note">This English version is a translation provided for convenience. If it differs from the Korean version, the Korean version prevails.</p>
          </header>
          <!-- 본문은 언어별로 따로 둔다. 수집 끄기 상자는 한 벌만 두려고 본문을 그 앞뒤 두 부분으로 나눈다. -->
          <div class="body">
            <template v-if="!isEn">
              <!-- 앞부분(도입 ~ 수집을 거부하는 방법): 한국어 -->
              <p>
                이 사이트에는 회원 가입, 로그인, 문의 양식이 없어 이름이나 연락처 같은 개인정보를 직접 받지 않습니다.
                다만 방문 통계를 내려고 Google LLC의 Google 애널리틱스를 쓰며, 이때 아래 정보가 자동으로 수집됩니다.
              </p>

              <h2>수집하는 정보</h2>
              <ul>
                <li>방문한 페이지의 주소와 제목, 직전에 본 페이지 주소(유입 경로)</li>
                <li>방문 일시, 페이지에 머문 시간, 사이트에서 한 동작(이미지 크게 보기, 인쇄)</li>
                <li>브라우저마다 무작위로 만든 식별자와 방문 횟수</li>
                <li>브라우저와 운영체제의 종류·버전, 기기 모델, 화면 해상도, 언어 설정</li>
                <li>대략적인 위치(국가·도시 수준). Google은 IP 주소로 대략적인 위치를 알아낸 뒤 IP 주소 자체는 기록하거나 저장하지 않는다고 밝히고 있습니다.</li>
              </ul>
              <p>이와 별도로, 사이트를 운영하는 웹 서버에는 보안과 장애 대응을 위해 접속 기록(IP 주소, 브라우저 정보, 요청한 주소, 시각)이 남습니다.</p>

              <h2>쿠키</h2>
              <p>
                Google 애널리틱스는 같은 브라우저의 재방문과 방문 단위를 구분하려고 <code>_ga</code>, <code>_ga_</code>로 시작하는 쿠키를 저장합니다.
                쿠키에는 무작위로 만든 식별자와 첫 방문·최근 방문 시각, 방문 횟수 같은 값만 들어 있습니다.
                마지막 방문으로부터 최대 2년 동안 남으며, 브라우저에 따라 더 일찍 지워질 수 있습니다(예: Chrome은 최대 400일).
              </p>
              <p>
                화면 오른쪽 아래의 국기 버튼으로 언어를 고르면, 고른 언어(<code>ko</code> 또는 <code>en</code>)를 기억하려고 이 사이트가 <code>jp_lang</code> 쿠키를 1년 동안 저장합니다.
                이 쿠키는 이 사이트의 서버가 페이지를 고른 언어로 보여 주는 데에만 쓰며, 방문 통계에는 쓰지 않습니다.
                버튼을 누르지 않으면 이 쿠키를 만들지 않고, 브라우저의 언어 설정에 맞춰 화면 언어를 정합니다.
              </p>

              <h2>이용 목적</h2>
              <p>
                어떤 글이 얼마나 읽히는지 파악해 사이트를 개선하는 데에만 씁니다.
                광고(맞춤형 광고 포함)나 개인 식별에는 쓰지 않으며, 이 사이트의 측정 코드에서 Google 신호 데이터와 광고 개인화를 쓰지 않도록 설정했습니다.
              </p>

              <h2>보관 기간</h2>
              <p>
                Google 애널리틱스는 개별 방문 기록(이벤트 단위 데이터)을 2개월, 브라우저 식별자에 연결된 사용자 단위 데이터를 마지막 방문 뒤 14개월 동안 보관하며,
                기간이 지나면 자동으로 지웁니다. 다만 누구인지 알 수 없는 집계 통계(일별 방문 수 등)는 이 기간과 관계없이 남습니다.
              </p>

              <h2>국외 이전</h2>
              <ul>
                <li>이전받는 자: Google LLC(1600 Amphitheatre Parkway, Mountain View, CA 94043, USA), 개인정보 문의 <a href="mailto:googlekrsupport@google.com">googlekrsupport@google.com</a></li>
                <li>이전 국가: 미국 등 Google 데이터 센터가 있는 국가</li>
                <li>이전 항목: 위 '수집하는 정보'의 항목과 Google 애널리틱스 쿠키 값, IP 주소(위치를 알아내는 데에만 쓰고 저장하지 않음)</li>
                <li>이전 시기와 방법: 사이트를 이용하는 동안 수시로(페이지를 열거나 옮길 때, 이미지를 크게 보거나 인쇄할 때, 페이지를 떠날 때) 암호화된 인터넷 연결(HTTPS)로 전송</li>
                <li>이용 목적과 보관 기간: 위에 적은 것과 같습니다.</li>
              </ul>

              <h2>수집을 거부하는 방법</h2>
              <ul>
                <li class="screen-only">아래 버튼으로 이 브라우저의 방문 통계 수집을 끌 수 있습니다. 끄면 이미 저장된 <code>_ga</code> 쿠키도 지웁니다.</li>
                <li>브라우저 설정에서 이 사이트(jerrypark.me)의 쿠키를 차단할 수 있습니다. 쿠키를 차단하면 고른 언어도 기억하지 못합니다.</li>
                <li><a href="https://tools.google.com/dlpage/gaoptout?hl=ko" target="_blank" rel="noopener">Google 애널리틱스 차단 브라우저 부가 기능</a>을 설치할 수 있습니다(PC용 Chrome·Firefox·Safari·Edge).</li>
              </ul>
              <p>수집 끄기 설정은 이 브라우저에만 저장되므로 브라우저의 사이트 데이터를 지우면 다시 켜집니다. 수집을 거부해도 사이트를 이용하는 데에는 아무 제한이 없습니다.</p>
            </template>
            <template v-else>
              <!-- 앞부분: 영어(번역본) -->
              <p>
                This site has no sign-up, login, or contact form, so it does not directly collect personal information such as your name or contact details.
                However, it uses Google Analytics, a service of Google LLC, to compile visitor statistics, and the information below is collected automatically in the process.
              </p>

              <h2>Information We Collect</h2>
              <ul>
                <li>The address and title of the pages you visit, and the address of the page you viewed just before (referral source)</li>
                <li>The date and time of your visit, how long you stay on a page, and actions you take on the site (viewing an image enlarged, printing)</li>
                <li>An identifier randomly generated for each browser, and the number of visits</li>
                <li>The type and version of your browser and operating system, your device model, screen resolution, and language setting</li>
                <li>Approximate location (country and city level). Google states that it uses the IP address to determine approximate location and does not log or store the IP address itself.</li>
              </ul>
              <p>Separately, the web server that runs this site keeps access logs (IP address, browser information, requested address, and time) for security and troubleshooting.</p>

              <h2>Cookies</h2>
              <p>
                To recognize return visits from the same browser and to group activity into visits, Google Analytics stores a cookie named <code>_ga</code> and cookies whose names begin with <code>_ga_</code>.
                These cookies contain only values such as a randomly generated identifier, the times of your first and most recent visits, and the number of visits.
                They are kept for up to two years from your last visit and may be deleted sooner depending on your browser (for example, Chrome keeps them for at most 400 days).
              </p>
              <p>
                If you choose a language with the flag buttons at the bottom right of the screen, this site stores a <code>jp_lang</code> cookie for one year to remember your choice (<code>ko</code> or <code>en</code>).
                This cookie is used only by this site's server to show pages in the language you chose, and it is not used for visitor statistics.
                If you don't use the buttons, this cookie is not created, and the display language follows your browser's language setting.
              </p>

              <h2>Purpose of Use</h2>
              <p>
                This information is used only to understand how much each article is read and to improve the site.
                It is not used for advertising (including personalized advertising) or to identify individuals, and this site's measurement code is configured not to use Google signals data or ad personalization.
              </p>

              <h2>Retention Period</h2>
              <p>
                Google Analytics keeps individual visit records (event-level data) for 2 months and user-level data linked to a browser identifier for 14 months after the last visit,
                and deletes them automatically when those periods end. However, aggregated statistics that cannot identify anyone (such as daily visit counts) remain regardless of these periods.
              </p>

              <h2>Overseas Transfer of Personal Information</h2>
              <ul>
                <li>Recipient: Google LLC (1600 Amphitheatre Parkway, Mountain View, CA 94043, USA); privacy inquiries: <a href="mailto:googlekrsupport@google.com">googlekrsupport@google.com</a></li>
                <li>Destination countries: the United States and other countries where Google has data centers</li>
                <li>Items transferred: the items listed under "Information We Collect" above, Google Analytics cookie values, and IP address (used only to determine location and not stored)</li>
                <li>Timing and method: from time to time while you use the site (when you open or move between pages, view an image enlarged or print, and when you leave a page), sent over an encrypted internet connection (HTTPS)</li>
                <li>Purpose and retention period: as described above.</li>
              </ul>

              <h2>How to Opt Out</h2>
              <ul>
                <li class="screen-only">You can turn off visitor statistics for this browser with the button below. Turning it off also deletes any <code>_ga</code> cookies already stored.</li>
                <li>You can block cookies for this site (jerrypark.me) in your browser settings. If you block cookies, your language choice won't be remembered either.</li>
                <li>You can install the <a href="https://tools.google.com/dlpage/gaoptout?hl=en" target="_blank" rel="noopener">Google Analytics Opt-out Browser Add-on</a> (for Chrome, Firefox, Safari, and Edge on desktop).</li>
              </ul>
              <p>The opt-out setting is saved only in this browser, so clearing the browser's site data turns collection back on. Opting out does not restrict your use of the site in any way.</p>
            </template>

            <div class="opt-out" aria-live="polite">
              <template v-if="analytics">
                <p class="status">{{ statusText }}</p>
                <button v-if="analytics.available" type="button" class="toggle" @click="toggleOptOut">
                  {{ analytics.optedOut ? text.turnOn : text.turnOff }}
                </button>
              </template>
              <!-- noscript 안에는 요소를 넣지 않는다. 스크립트가 켜진 브라우저는 그 안을 글자 하나로 읽어서, 요소가 있으면 하이드레이션이 깨진다. -->
              <noscript>{{ text.noscript }}</noscript>
            </div>

            <template v-if="!isEn">
              <!-- 뒷부분(이용자의 권리와 문의 ~ 처리방침의 변경): 한국어 -->
              <h2>이용자의 권리와 문의</h2>
              <p>
                Google 애널리틱스의 기록은 브라우저마다 만든 무작위 식별자로만 구분됩니다.
                자신의 기록을 열람하거나 지우기를 원하시면 브라우저의 <code>_ga</code> 쿠키 값을 함께 보내 주세요. 그 식별자의 기록을 확인하거나 지우겠습니다.
                쿠키를 지우거나 수집을 끄면 이후 방문과의 연결도 끊어집니다. 개인정보와 관련한 문의는 아래로 보내 주세요.
              </p>
              <ul>
                <li>개인정보 보호책임자: 박동혁(Jerry Park), <a href="mailto:eaeao@naver.com">eaeao@naver.com</a></li>
                <li>개인정보 침해 신고·상담: 개인정보침해신고센터(<a href="https://privacy.kisa.or.kr" target="_blank" rel="noopener">privacy.kisa.or.kr</a>, 국번 없이 118)</li>
              </ul>

              <h2>Google의 정보 처리</h2>
              <p>
                Google이 이 정보를 어떻게 처리하는지는
                <a href="https://policies.google.com/technologies/partner-sites?hl=ko" target="_blank" rel="noopener">Google이 Google 서비스를 사용하는 웹사이트 또는 앱의 정보를 사용하는 방법</a>에서 볼 수 있습니다.
              </p>

              <h2>처리방침의 변경</h2>
              <p>내용이 바뀌면 이 페이지에 반영하고 맨 위의 시행일을 고칩니다.</p>
            </template>
            <template v-else>
              <!-- 뒷부분: 영어(번역본) -->
              <h2>Your Rights and Contact</h2>
              <p>
                Google Analytics records are distinguished only by a random identifier created for each browser.
                If you would like to view or delete your records, please send us the value of your browser's <code>_ga</code> cookie, and we will check or delete the records for that identifier.
                If you delete the cookie or turn off collection, your later visits will no longer be linked to those records. Please send any privacy inquiries to the contact below.
              </p>
              <ul>
                <li>Privacy Officer: Jerry Park (<span lang="ko">박동혁</span>), <a href="mailto:eaeao@naver.com">eaeao@naver.com</a></li>
                <li>Reporting and counseling on privacy infringement: Personal Information Infringement Report Center (<span lang="ko">개인정보침해신고센터</span>; <a href="https://privacy.kisa.or.kr" target="_blank" rel="noopener">privacy.kisa.or.kr</a>, call 118 in Korea, no area code needed)</li>
              </ul>

              <h2>How Google Processes Information</h2>
              <p>
                You can find out how Google processes this information in
                <a href="https://policies.google.com/technologies/partner-sites?hl=en" target="_blank" rel="noopener">How Google uses information from sites or apps that use our services</a>.
              </p>

              <h2>Changes to This Policy</h2>
              <p>If this policy changes, we will update this page and revise the effective date at the top.</p>
            </template>
          </div>
        </article>
      </div>
    </transition>
  </div>
</template>

<script>
  import {SITE_NAME, listPageHead} from '~/utils/site'

  // 내용을 바꾸면 시행일도 바꾼다.
  const EFFECTIVE_DATE = '2026-12-02'

  const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

  // 이 페이지의 화면 문구(본문은 템플릿에 언어별로 둔다). 길어서 utils/messages.js에 넣지 않는다.
  const MESSAGES = {
    ko: {
      back: '뒤로',
      heading: '개인정보 처리방침',
      effective: '시행일',
      headTitle: `개인정보 처리방침 | ${SITE_NAME}`,
      description: 'JERRYPARK.ME의 개인정보 처리방침입니다. 방문 통계를 위한 Google 애널리틱스 사용과 언어 쿠키, 수집 거부 방법을 안내합니다.',
      turnOff: '이 브라우저에서 수집 끄기',
      turnOn: '이 브라우저에서 수집 다시 켜기',
      noscript: '이 버튼은 자바스크립트를 켜야 쓸 수 있습니다. 쿠키 차단이나 부가 기능으로도 수집을 거부할 수 있습니다.',
      status: {
        noStorage: '이 브라우저는 저장소를 쓸 수 없어 버튼으로 수집을 끌 수 없습니다. 위의 쿠키 차단이나 부가 기능을 이용해 주세요.',
        notCollecting: '지금 이 화면에서는 방문 통계를 수집하지 않고 있습니다.',
        saveFailedOff: '이 브라우저에 설정을 저장하지 못했습니다. 이 페이지에서만 수집을 멈췄으니, 쿠키 차단이나 부가 기능을 이용해 주세요.',
        saveFailedOn: '이 브라우저에 설정을 저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요.',
        turnedOff: '이 브라우저에서 방문 통계 수집을 껐습니다.',
        optedOut: '이 브라우저에서는 방문 통계를 수집하지 않습니다.',
        turnedOn: '수집을 다시 켰습니다. 다음에 페이지를 새로 열 때부터 수집합니다.',
        collecting: '지금 이 브라우저에서 방문 통계를 수집하고 있습니다.'
      }
    },
    en: {
      back: 'Back',
      heading: 'Privacy Policy',
      effective: 'Effective date:',
      headTitle: `Privacy Policy | ${SITE_NAME}`,
      description: 'Privacy policy of JERRYPARK.ME: how the site uses Google Analytics for visitor statistics and a language cookie, and how to opt out.',
      turnOff: 'Turn off collection for this browser',
      turnOn: 'Turn collection back on for this browser',
      noscript: 'This button requires JavaScript. You can also opt out by blocking cookies or using the add-on.',
      status: {
        noStorage: 'This browser can\'t use storage, so collection can\'t be turned off with the button. Please block cookies or use the add-on above.',
        notCollecting: 'Visitor statistics are not being collected on this page right now.',
        saveFailedOff: 'Couldn\'t save the setting in this browser. Collection has stopped on this page only, so please block cookies or use the add-on.',
        saveFailedOn: 'Couldn\'t save the setting in this browser. Please try again in a moment.',
        turnedOff: 'Visitor statistics collection has been turned off for this browser.',
        optedOut: 'Visitor statistics are not collected in this browser.',
        turnedOn: 'Collection has been turned back on. It will start the next time you open a page.',
        collecting: 'Visitor statistics are currently being collected in this browser.'
      }
    }
  }

  // 서버가 <head>에 넣는 GA 코드(src/modules/analytics.js)가 window.__jpga에 측정 ID, 수집 거부 키, 이번 방문의 수집 여부를 남긴다.
  // 그 코드가 없으면(개발 서버, 측정 ID 없음) 이 사이트는 방문 통계를 수집하지 않는 상태다.
  function readAnalytics () {
    const settings = window.__jpga
    if (!settings || !settings.id) {
      return {available: false, active: false, optedOut: false}
    }
    let optedOut = false
    try {
      optedOut = window.localStorage.getItem(settings.optOutKey) === '1'
    } catch (e) {
      // localStorage를 쓸 수 없는 브라우저(일부 사생활 보호 모드)에서는 버튼으로 끌 수 없다.
      return {available: false, active: !!settings.active, optedOut: false, noStorage: true}
    }
    return {available: true, active: !!settings.active, optedOut}
  }

  // 이미 저장된 GA 쿠키(_ga, _ga_<ID>)를 지운다. GA는 쿠키를 가장 넓은 도메인(.jerrypark.me)에 두므로 도메인을 바꿔 가며 지운다.
  function deleteAnalyticsCookies () {
    const host = window.location.hostname
    const domains = ['', host, `.${host}`]
    const parts = host.split('.')
    if (parts.length > 2) {
      domains.push(`.${parts.slice(-2).join('.')}`)
    }
    document.cookie.split(';')
      .map(cookie => cookie.split('=')[0].trim())
      .filter(name => /^_ga(_|$)/.test(name))
      .forEach(name => {
        domains.forEach(domain => {
          document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain ? `; domain=${domain}` : ''}`
        })
      })
  }

  export default {
    head() {
      return listPageHead({
        title: this.text.headTitle,
        description: this.text.description,
        path: '/privacy/',
        lang: this.$store.state.lang
      })
    },
    asyncData({from}) {
      // 주소로 바로 들어오면 서버 렌더링 때부터 본문을 보여 준다(자바스크립트가 돌기 전이나 없어도 읽을 수 있게).
      // 사이트 안에서 옮겨 오면 글 상세처럼 아래에서 올라오게 한다(mounted에서 켬).
      return {show: !from}
    },
    data() {
      return {
        show: false,
        // 수집 상태는 브라우저에서만 알 수 있으므로 마운트한 뒤에 채운다(서버 렌더링과 어긋나지 않게).
        analytics: null,
        changed: false,
        // 설정 저장에 실패한 동작('off' 또는 'on')
        saveFailed: '',
        effectiveDate: EFFECTIVE_DATE
      }
    },
    computed: {
      // 화면 언어는 store에서만 읽는다(서버 렌더링과 하이드레이션이 같은 언어를 그리게).
      isEn() {
        return this.$store.state.lang === 'en'
      },
      text() {
        return this.isEn ? MESSAGES.en : MESSAGES.ko
      },
      effectiveDateText() {
        // new Date()는 시간대에 따라 날짜가 하루 어긋날 수 있어 문자열을 나눠 만든다.
        const parts = EFFECTIVE_DATE.split('-')
        const month = Number(parts[1])
        const day = Number(parts[2])
        return this.isEn
          ? `${MONTHS_EN[month - 1]} ${day}, ${parts[0]}`
          : `${parts[0]}년 ${month}월 ${day}일`
      },
      category() {
        return this.$store.state.category
      },
      statusText() {
        const analytics = this.analytics
        const status = this.text.status
        if (analytics.noStorage) {
          return status.noStorage
        }
        if (!analytics.available) {
          return status.notCollecting
        }
        if (this.saveFailed === 'off') {
          return status.saveFailedOff
        }
        if (this.saveFailed === 'on') {
          return status.saveFailedOn
        }
        if (analytics.optedOut) {
          return this.changed
            ? status.turnedOff
            : status.optedOut
        }
        if (this.changed) {
          return status.turnedOn
        }
        return analytics.active
          ? status.collecting
          : status.notCollecting
      }
    },
    methods: {
      goBack() {
        this.show = false
      },
      afterLeave() {
        const navigation = this.$router.replace(this.category === 'ALL' ? '/' : `/${this.category.toLowerCase()}/`)
        // 닫히는 동안 브라우저 '뒤로'로 이미 목록에 와 있으면 같은 주소 이동이라 거부된다. 그대로 두면 된다.
        if (navigation && navigation.catch) {
          navigation.catch(() => {})
        }
      },
      toggleOptOut() {
        const settings = window.__jpga
        const turningOff = !this.analytics.optedOut
        if (turningOff) {
          // 저장에 실패해도 이 페이지에서는 바로 멈추도록 먼저 한다.
          // 이미 불러온 Google 태그가 더 보내지 않게 하는 Google의 끄기 플래그와, 이미 저장된 쿠키 삭제.
          window[`ga-disable-${settings.id}`] = true
          deleteAnalyticsCookies()
        }
        try {
          if (turningOff) {
            window.localStorage.setItem(settings.optOutKey, '1')
          } else {
            window.localStorage.removeItem(settings.optOutKey)
          }
          this.saveFailed = ''
          this.changed = true
        } catch (e) {
          // 저장소가 가득 찼거나 일부 사생활 보호 모드에서는 쓰기가 막힌다.
          this.saveFailed = turningOff ? 'off' : 'on'
        }
        this.analytics = readAnalytics()
      }
    },
    mounted() {
      this.analytics = readAnalytics()
      this.show = true
    }
  }
</script>

<style lang="scss" scoped>
  $break-small: 1200px;

  .privacy {

    .container {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: #FFF;
      box-shadow: 0 0 30px 0 rgb(255, 255, 255);
      overflow-x: hidden;
      overflow-y: auto;

      .nav {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        padding: 20px;
        z-index: 1;

        .btn_back {
          display: flex;
          align-items: center;
          float: left;
          padding: 0;
          border: 0;
          background: none;
          font: inherit;
          font-size: 22px;
          color: #767676;
          cursor: pointer;

          @media (hover: hover) {
            &:hover {
              border-bottom: 1px solid #333;
              color: #333;
            }
          }

          i {
            font-size: 28px;
            margin-right: 5px;
          }
        }
      }
    }

    .content {
      position: relative;
      width: 768px;
      left: 50%;
      margin-left: -434px;
      padding: 150px 30px 50px 30px;
      text-align: left;
      color: #333;

      @media screen and (max-width: $break-small) {
        width: auto;
        left: 0;
        margin-left: 0;
      }

      .header {
        padding-bottom: 30px;

        .title {
          font-size: 35px;
          font-weight: bold;
          margin-bottom: 10px;
        }

        .date {
          color: #666;
        }

        // 영어판이 번역본이라는 안내(인쇄본에도 남긴다)
        .translation-note {
          margin-top: 10px;
          font-size: 0.9em;
          line-height: 1.6;
          color: #666;
        }
      }

      .body {
        line-height: 1.7;
        word-break: keep-all;
        overflow-wrap: break-word;

        h2 {
          font-size: 1.3rem;
          font-weight: 700;
          margin-top: 10px;
          margin-bottom: 5px;
        }

        p {
          margin-bottom: 20px;
        }

        ul {
          list-style: disc;
          margin-left: 20px;
          margin-bottom: 20px;
        }

        a {
          color: #0264b3;
          text-decoration: underline;
        }

        code {
          font-family: monospace;
          background-color: #f5f5f5;
          padding: 0 4px;
        }

        .opt-out {
          min-height: 80px;
          margin-bottom: 30px;
          padding: 16px 20px;
          background-color: #f5f5f5;

          .status {
            margin-bottom: 10px;
          }

          .toggle {
            min-height: 44px;
            padding: 8px 14px;
            border: 1px solid #0264b3;
            background: #FFF;
            color: #0264b3;
            font: inherit;
            cursor: pointer;

            @media (hover: hover) {
              &:hover {
                background: #0264b3;
                color: #FFF;
              }
            }
          }
        }
      }
    }

    .slide-fade-enter-active {
      transition: all .4s ease;
    }

    .slide-fade-leave-active {
      transition: all .4s ease;
    }

    .slide-fade-enter, .slide-fade-leave-to {
      transform: translateY(100%);
    }
  }

  @media print {
    .privacy {
      .container {
        position: static;
        height: auto;
        box-shadow: none;
      }

      .nav, .opt-out, .screen-only {
        display: none;
      }

      .content {
        width: auto;
        left: 0;
        margin-left: 0;
        padding: 0;

        // 인쇄본에서도 링크 주소를 알 수 있게 한다.
        .body a[href^="http"]::after {
          content: " (" attr(href) ")";
        }
      }
    }
  }
</style>
