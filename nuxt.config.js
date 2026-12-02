module.exports = {
  telemetry: false,
  srcDir: 'src',
  /*
  ** Headers of the page
  */
  head: {
    htmlAttrs: {
      lang: 'ko',
    },
    title: 'JERRYPARK.ME',
    meta: [
      {charset: 'utf-8'},
      {name: 'viewport', content: 'width=device-width, initial-scale=1'},
      {hid: 'description', name: 'description', content: 'JerryPark'}
    ],
    link: [
      {rel: 'icon', type: 'image/x-icon', href: '/favicon.ico'},
      {rel: 'stylesheet', href: '/static/css/layout.css'}
    ]
  },
  /*
  ** Customize the progress bar color
  */
  loading: {color: '#3B8070'},
  /*
  ** Build configuration
  */
  build: {
    /*
    ** Run ESLint on save
    */
    extend(config, {isDev, isClient}) {
      if (isDev && isClient) {
        config.module.rules.push({
          enforce: 'pre',
          test: /\.(js|vue)$/,
          loader: 'eslint-loader',
          exclude: /(node_modules)/
        })
      }
      if (isClient) {
        // axios(0.27+)의 toFormData가 Node 전용 분기에서 Buffer를 참조해서, webpack 4가 Buffer 폴리필을
        // 클라이언트 번들에 자동으로 넣는다(초기 JS가 min 22KB 늘어남). 브라우저에서는 Blob 분기만 타고
        // 이 사이트는 JSON만 보내므로 그 분기는 실행되지 않는다. 폴리필을 넣지 않는다.
        config.node = Object.assign({}, config.node, {Buffer: false})
      }
    }
  },
  modules: [
    'nuxt-material-design-icons',
    /*
    ** Google 애널리틱스 4. 측정 ID는 페이지 소스에 그대로 나가는 공개 값이다(GA 속성 'JerryPark - GA4').
    ** `nuxt start` 때 읽으므로 바꿀 때 다시 빌드하지 않아도 된다. 환경 변수와 동작은 src/modules/analytics.js 참고.
    */
    ['~/modules/analytics', {
      measurementId: 'G-LP9CR8XT0T',
      hosts: ['jerrypark.me']
    }]
  ],
  /*
  ** /sitemap.xml은 요청 때 백엔드 글 목록으로 만든다. 같은 이름의 파일을 src/static/에 두면 그 파일이 먼저 나가므로 두지 않는다.
  */
  serverMiddleware: [
    {path: '/sitemap.xml', handler: '~/serverMiddleware/sitemap.js'}
  ],
  plugins: [
    // 한국어·영어 전환($t, $lp). 언어는 store.state.lang(서버 렌더링 때 nuxtServerInit에서 정함).
    {src: '~/plugins/i18n.js', ssr: true},
    {src: '~/plugins/markdown.js', ssr: true},
    {src: '~/plugins/analytics.client.js', mode: 'client'}
  ],
  router: {
    middleware: ['https']
  }
}

