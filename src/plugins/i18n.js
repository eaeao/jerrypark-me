// 한국어·영어 전환 도우미(2026-12-02). 서버·브라우저 모두에서 쓴다.
// - this.$t('키', {이름: 값}): 화면 문구(utils/messages.js). store.state.lang을 읽으므로 언어를 바꾸면 화면이 다시 그려진다.
// - this.$lp(글): 글의 언어별 {title, con, untranslated}(utils/i18n.js의 localizePortfolio).
// ?lang=은 서버가 첫 요청 때만 반영한다. SPA 이동 중에는 보지 않는다: 앱 안 링크에는 ?lang이 붙지 않고,
// 브라우저 기록으로 ?lang=en이 남은 화면에 돌아왔을 때 사용자가 국기로 고른 언어가 뒤집히면 안 되기 때문이다.
import {localizePortfolio, translate} from '~/utils/i18n'

export default function ({store}, inject) {
  inject('t', function (key, params) {
    return translate(store.state.lang, key, params)
  })
  inject('lp', function (portfolio) {
    return localizePortfolio(portfolio, store.state.lang)
  })
}
