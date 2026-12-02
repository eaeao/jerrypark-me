// 화면 문구 사전(2026-12-02). 컴포넌트에서는 this.$t('키', {이름: 값})로 쓴다(utils/i18n.js의 translate).
// - {이름} 자리는 params로 채운다. 영어에 없는 키는 한국어 문구로 대신 보인다.
// - 영어 단수·복수는 키를 '.one' / '.other'로 나눈다(한국어는 두 키가 같은 문구).
// - Material Icons 합자 글자(print, arrow_back, close)와 카테고리 이름(WEB 등), 사이트 이름은 여기 넣지 않는다.
// - 글 제목·본문은 여기가 아니라 API의 titleEn·conEn을 쓴다(this.$lp).

export default {
  ko: {
    // 오른쪽 아래 국기 버튼 묶음(components/langSwitch)
    'lang.switch': '언어 선택',

    // 여러 화면에서 같이 쓰는 버튼
    'common.back': '뒤로',
    'common.print': '인쇄',
    'common.close': '닫기',

    // 푸터(layouts/default.vue)
    'footer.label': '사이트 정보',
    'footer.privacy': '개인정보 처리방침',

    // 오류 페이지(layouts/error.vue)
    'error.home': '전체 포트폴리오 보기',
    'error.notFound.title': '페이지를 찾을 수 없어요',
    'error.notFound.message': '주소가 바뀌었거나 삭제된 페이지입니다.',
    'error.general.title': '문제가 발생했어요',
    'error.general.message': '잠시 후 다시 시도해 주세요.',

    // 헤더(components/header)
    'header.printLink': '인쇄 페이지로 이동',

    // 목록 카드(components/list/card.vue)
    'card.featured': '추천 포트폴리오',
    'card.link': '{title} - 상세 보기',
    'card.linkWithCategory': '[{category}] {title} - 상세 보기',
    'card.coverAlt': '{title} 대표 이미지',

    // 글 본문(components/article)
    'article.categoryLink': '{category} 카테고리 목록 보기',
    'article.imageButton': '{title} 이미지 {n} 크게 보기',
    'article.imageAlt': '{title} 이미지 {n}',
    'article.sectionAnchor': '{text} 섹션으로 이동',
    'article.untranslated': '이 글은 아직 영어로 번역되지 않았습니다. 아래에 한국어 원문을 보여 드립니다.',

    // 큰 사진 보기(components/imageViewer)
    'imageViewer.imageAlt': '이미지 {n}',

    // 홈(pages/index.vue)
    'home.heading': '포트폴리오 전체 목록',
    'home.intro': 'Jerry Park의 최신 포트폴리오 카드 목록입니다. 각 카드는 상세 페이지로 이동하는 크롤링 가능한 링크를 제공합니다.',
    'home.uncategorized': '카테고리 미정',
    'home.description': 'Jerry Park(박동혁)의 포트폴리오 전체 목록입니다.',
    'home.count.one': '프로젝트 {count}건을 모았습니다.',
    'home.count.other': '프로젝트 {count}건을 모았습니다.',
    'home.countInFields.one': '{fields} 분야 프로젝트 {count}건을 모았습니다.',
    'home.countInFields.other': '{fields} 분야 프로젝트 {count}건을 모았습니다.',

    // 카테고리 목록(pages/_category.vue)
    'category.heading': '{category} 포트폴리오',
    'category.description': 'Jerry Park(박동혁)의 {category} 포트폴리오입니다.',
    'category.about.heading': 'Jerry Park 소개',
    'category.about.description': 'Jerry Park(박동혁) 소개 페이지입니다.',
    'category.count.one': '프로젝트 {count}건: {names}',
    'category.count.other': '프로젝트 {count}건: {names}',
    'category.count.more': '프로젝트 {count}건: {names} 등',

    // 전체 인쇄(pages/articles)
    'articles.title': 'DongHyuk Park\'s Portfolio',
    'articles.description': 'Jerry Park(박동혁)의 포트폴리오 전체를 인쇄용으로 모은 페이지입니다.',
    'articles.preparing': '인쇄 준비 중…'
  },
  en: {
    'lang.switch': 'Language',

    'common.back': 'Back',
    'common.print': 'Print',
    'common.close': 'Close',

    'footer.label': 'Site information',
    'footer.privacy': 'Privacy Policy',

    'error.home': 'View all projects',
    'error.notFound.title': 'Page not found',
    'error.notFound.message': 'This page may have been moved or deleted.',
    'error.general.title': 'Something went wrong',
    'error.general.message': 'Please try again in a moment.',

    'header.printLink': 'Open print view',

    'card.featured': 'Featured project',
    'card.link': '{title} - View details',
    'card.linkWithCategory': '[{category}] {title} - View details',
    'card.coverAlt': 'Cover image: {title}',

    'article.categoryLink': 'View {category} projects',
    'article.imageButton': 'Enlarge image {n} of {title}',
    'article.imageAlt': '{title} – image {n}',
    'article.sectionAnchor': 'Jump to section: {text}',
    'article.untranslated': 'This project hasn\'t been translated into English yet. The original Korean is shown below.',

    'imageViewer.imageAlt': 'Image {n}',

    'home.heading': 'All projects',
    'home.intro': 'Jerry Park\'s latest portfolio projects. Each card links to its detail page.',
    'home.uncategorized': 'Uncategorized',
    'home.description': 'All portfolio projects by Jerry Park (DongHyuk Park).',
    'home.count.one': '{count} project in total.',
    'home.count.other': '{count} projects in total.',
    'home.countInFields.one': '{count} project in {fields}.',
    'home.countInFields.other': '{count} projects in {fields}.',

    'category.heading': '{category} Projects',
    'category.description': '{category} projects by Jerry Park (DongHyuk Park).',
    'category.about.heading': 'About Jerry Park',
    'category.about.description': 'About Jerry Park (DongHyuk Park).',
    'category.count.one': '{count} project: {names}',
    'category.count.other': '{count} projects: {names}',
    'category.count.more': '{count} projects: {names}, and more',

    'articles.title': 'DongHyuk Park\'s Portfolio',
    'articles.description': 'All of Jerry Park\'s (DongHyuk Park\'s) portfolio projects on one printable page.',
    'articles.preparing': 'Preparing to print…'
  }
}
