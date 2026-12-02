# jerrypark-me

> 개인 웹사이트 프로젝트

## 프로젝트 소개
이 프로젝트는 Nuxt.js를 기반으로 한 개인 웹사이트입니다.

## 사용 기술 및 라이브러리
- **프레임워크**: Nuxt.js (v2.15.8)
- **언어**: JavaScript, HTML, CSS/SCSS
- **주요 라이브러리**:
  - axios (0.21.1): HTTP 클라이언트
  - vue-carousel (0.18.0): 이미지 슬라이더 컴포넌트
  - nuxt-material-design-icons: 머티리얼 디자인 아이콘
  - striptags: HTML 태그 제거 유틸리티

## 개발 환경 설정
- Node.js (버전은 .nvmrc 참조)
- Yarn 패키지 매니저

## 설치 및 실행 방법
1. 프로젝트 클론
```bash
git clone [repository-url]
cd jerrypark-me
```

2. 의존성 설치
```bash
yarn install
```

3. 개발 서버 실행
```bash
yarn dev
```

4. 프로덕션 빌드
```bash
yarn build
yarn start
```

5. 정적 사이트 생성
```bash
yarn generate
```

## 프로젝트 구조
```
jerrypark-me/
├── src/
│   ├── assets/      # 이미지, 스타일시트 등 정적 자원
│   ├── components/  # 재사용 가능한 Vue 컴포넌트
│   ├── layouts/     # 페이지 레이아웃 템플릿
│   ├── middleware/  # 라우트 미들웨어
│   ├── modules/     # 로컬 Nuxt 모듈(Google 애널리틱스 설치 코드)
│   ├── pages/       # 페이지 컴포넌트
│   ├── plugins/     # Vue 플러그인
│   ├── serverMiddleware/ # 서버 미들웨어(/sitemap.xml)
│   ├── static/      # 정적 파일
│   └── store/       # Vuex 스토어
├── .nuxt/           # Nuxt 빌드 결과물
├── node_modules/    # 의존성 패키지
├── .eslintrc.js     # ESLint 설정
├── .gitignore       # Git 무시 파일 목록
├── nuxt.config.js   # Nuxt 설정
├── package.json     # 프로젝트 메타데이터 및 의존성
└── yarn.lock        # Yarn 의존성 잠금 파일
```

## sitemap
- `/sitemap.xml`은 정적 파일이 아니다. `src/serverMiddleware/sitemap.js`가 요청 때 백엔드 API(홈 화면과 같은 카테고리·글 목록)로 만들고, 프로세스마다 10분 동안 메모리에 둔다. 글을 Django 관리 화면에서 추가·수정해도 다시 배포할 필요가 없다.
- 홈(`/`), `/privacy/`, 카테고리 페이지, 모든 글이 들어간다. 인쇄용 `/articles/`는 noindex라 넣지 않는다.
- 글 주소는 카드 링크·canonical과 같은 `articlePath()`(`src/utils/site.js`)로 만든다.
- static 파일이 serverMiddleware보다 먼저 응답하므로 `src/static/sitemap.xml`을 다시 두면 안 된다. `robots.txt`의 `Sitemap:` 줄은 이 주소를 가리킨다.

## Google 애널리틱스 4
- 측정 ID(`G-LP9CR8XT0T`)와 측정할 호스트는 `nuxt.config.js`의 `modules` 항목 한 곳에서 정한다. 측정 ID는 페이지 소스에 그대로 나가는 공개 값이다.
- `src/modules/analytics.js`: 서버 렌더링 HTML의 `<head>` 끝에 GA 관리 화면이 주는 최신 설치 코드(`gtm.js?id=G-…`)를 넣고 첫 페이지 조회를 보낸다. 운영 호스트(`jerrypark.me`)에서만, 자동화 브라우저가 아닐 때만 동작하고 `nuxt dev`에서는 넣지 않는다.
  - `gtm.js`에서는 `gtag('config')`가 무시되므로 설정은 `gtag('js')`보다 앞의 `gtag('set')`으로 준다(첫 페이지 조회 자동 전송 끄기, Google 신호·광고 개인화 끄기).
- `src/plugins/analytics.client.js`: 라우트 경로가 바뀔 때 새 페이지의 제목과 canonical 주소로 페이지 조회를 보낸다(쿼리·해시만 바뀌면 보내지 않음). 이미지 뷰어 열기(`select_content`)와 인쇄(`print`)도 보낸다.
  - 페이지 주소는 canonical 주소에 쿼리(utm 등)를 붙여 만들고, 이미지 뷰어의 `?image=N`과 언어 선택 `?lang=`은 뺀다. 같은 페이지의 대소문자·슬래시·인코딩 변형이 한 주소로 모인다.
- GA 관리 화면의 향상된 측정 > 페이지 조회 > '브라우저 방문 기록 이벤트를 토대로 한 페이지 변경사항'은 꺼 둬야 한다. 켜면 페이지 조회가 두 번씩 집계된다.
- `src/pages/privacy.vue`(`/privacy/`): GA 사용을 알리는 개인정보 처리방침과 '이 브라우저에서 수집 끄기' 버튼. 본인 방문을 빼고 싶을 때도 이 버튼을 쓴다.
- 환경 변수(`nuxt start` 때 읽음, 다시 빌드할 필요 없음)
  - `GA_MEASUREMENT_ID`: 측정 ID를 덮어쓴다. 빈 값이면 GA를 넣지 않는다.
  - `GA_DEBUG=1`: 코드가 보내는 이벤트(페이지 조회, `select_content`, `print`)에 `debug_mode`를 붙여 DebugView에 보이게 한다. Google 태그가 스스로 보내는 `user_engagement`에는 붙지 않는다.
  - `GA_EXTRA_HOSTS`(쉼표 구분), `GA_ALLOW_AUTOMATION=1`: 로컬 검증용. 운영 ID가 아닌 테스트용 `GA_MEASUREMENT_ID`와 함께 줄 때만 적용된다.
- 로컬 검증 예: `GA_MEASUREMENT_ID=G-TEST000001 GA_EXTRA_HOSTS=127.0.0.1 GA_ALLOW_AUTOMATION=1 nuxt start`로 띄우고, 헤드리스 크롬의 CDP Fetch로 `/g/collect` 요청을 가로채 확인한다(실제 전송은 막는다).

## 한국어·영어
- 오른쪽 아래 국기 버튼(`src/components/langSwitch`)으로 한국어·영어를 고른다. 누르면 새로 고침 없이 바뀌고, 쿠키 `jp_lang`(1년)에 저장하며, 주소의 `?lang=`은 지운다(이미 고른 국기를 다시 눌러도 지운다).
- 언어는 서버 렌더링 때 정한다(`src/utils/i18n.js`의 `resolveLang`, `src/store/index.js`의 `nuxtServerInit`).
  1. 주소의 `?lang=ko|en`: 그 화면에만 적용하고 쿠키에는 저장하지 않는다. 영어 링크를 공유할 때 쓴다.
  2. 쿠키 `jp_lang`
  3. 검색엔진·링크 미리보기 봇(User-Agent, 목록은 `src/utils/i18n.js`의 `BOT_PATTERN`)이면 한국어. X(트위터)·Slack·Pinterest 앱 안의 브라우저는 봇이 아니다.
  4. `Accept-Language`: q값 순서로 한국어·영어 중 먼저 나오는 쪽. 둘 다 없으면 영어, 헤더가 없거나 `*`뿐이면 한국어.
- SPA 이동 중에는 `?lang=`을 보지 않는다. 브라우저 기록으로 `?lang=en` 화면에 돌아와도 국기로 고른 언어가 뒤집히지 않는다.
- 같은 주소의 HTML이 언어마다 다르므로 응답에 `Cache-Control: private, no-cache`와 `Vary: Accept-Language`를 붙인다. `Cookie`는 `Vary`에 넣지 않는다(GA 쿠키가 매번 바뀌어 재검증을 못 쓴다).
- 화면 문구는 `src/utils/messages.js`(ko·en)에 있고, 컴포넌트에서 `this.$t('키', {이름: 값})`로 쓴다(`src/plugins/i18n.js`). 영어에 없는 키는 한국어로 보인다.
- 글의 영어 제목·본문은 Django 관리 화면의 '영어 제목'·'영어 본문(Markdown)' 칸(`title_en`·`con_en`, GraphQL `titleEn`·`conEn`)에 직접 넣는다. 컴포넌트에서는 `this.$lp(글)`로 언어에 맞는 `{title, con, untranslated}`를 받는다.
  - 영어 칸이 비어 있으면(공백만 있어도) 칸마다 따로 한국어를 대신 보여 주고 그 요소에 `lang="ko"`를 붙인다. 본문이 한국어로 대체되면 글 화면에 아직 번역되지 않았다는 안내를 달고, `og:locale`·JSON-LD `inLanguage`도 한국어로 둔다.
  - 글 주소(`/article/<제목>`)·canonical·sitemap은 언어와 관계없이 늘 한국어 `title`로 만든다. 영어 제목을 바꿔도 주소는 그대로다.
- GA로 보내는 페이지 주소에서는 `?lang=`을 뺀다(`?image=`와 같다). 언어만 다른 같은 페이지가 GA에서 한 주소로 모인다.
- 개인정보 처리방침(`src/pages/privacy.vue`)은 한국어·영어 두 벌을 한 파일에 둔다. 한국어판을 고치면 영어판도 같이 고친다(두 판이 다르면 한국어판이 우선한다고 영어판에 적혀 있다).

## 스크립트 명령어
- `yarn dev`: 개발 서버 실행
- `yarn build`: 프로덕션 빌드
- `yarn start`: 프로덕션 서버 실행
- `yarn generate`: 정적 사이트 생성
- `yarn lint`: 코드 린트 실행

## 개발 환경 설정
- ESLint를 사용한 코드 스타일 검사
- EditorConfig를 사용한 에디터 설정 통일
- SASS/SCSS 지원
