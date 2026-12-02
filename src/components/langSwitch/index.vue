<template>
  <!-- 오른쪽 아래 언어 전환(2026-12-02). 고른 언어는 쿠키(jp_lang)에 1년 저장한다(utils/i18n.js). -->
  <div class="lang-switch" role="group" :aria-label="$t('lang.switch')">
    <button
      type="button"
      class="lang-button"
      :class="{active: lang === 'ko'}"
      :aria-pressed="lang === 'ko' ? 'true' : 'false'"
      lang="ko"
      title="한국어"
      @click="choose('ko')"
    >
      <!-- 태극기(3:2). 태극 지름 = 세로의 1/2, 괘는 태극에서 지름의 1/4 떨어져 길이 = 지름의 1/2, 효 굵기 = 지름의 1/12. -->
      <svg class="flag" viewBox="-36 -24 72 48" aria-hidden="true" focusable="false">
        <rect x="-36" y="-24" width="72" height="48" fill="#fff"/>
        <g transform="rotate(33.69)">
          <circle r="12" fill="#0047a0"/>
          <path d="M-12 0A12 12 0 0 1 12 0A6 6 0 0 0 0 0A6 6 0 0 1-12 0Z" fill="#cd2e3a"/>
          <!-- 건(☰, 왼쪽 위) -->
          <path d="M-26-6h2v12h-2zM-23-6h2v12h-2zM-20-6h2v12h-2z"/>
          <!-- 곤(☷, 오른쪽 아래) -->
          <path d="M18-6h2v5.5h-2zM18 0.5h2v5.5h-2zM21-6h2v5.5h-2zM21 0.5h2v5.5h-2zM24-6h2v5.5h-2zM24 0.5h2v5.5h-2z"/>
        </g>
        <g transform="rotate(-33.69)">
          <!-- 감(☵, 오른쪽 위) -->
          <path d="M18-6h2v5.5h-2zM18 0.5h2v5.5h-2zM21-6h2v12h-2zM24-6h2v5.5h-2zM24 0.5h2v5.5h-2z"/>
          <!-- 리(☲, 왼쪽 아래) -->
          <path d="M-26-6h2v12h-2zM-23-6h2v5.5h-2zM-23 0.5h2v5.5h-2zM-20-6h2v12h-2z"/>
        </g>
      </svg>
      <span class="sr-only">한국어</span>
    </button>
    <button
      type="button"
      class="lang-button"
      :class="{active: lang === 'en'}"
      :aria-pressed="lang === 'en' ? 'true' : 'false'"
      lang="en"
      title="English"
      @click="choose('en')"
    >
      <!-- 성조기(1.9:1). 줄 13개, 파란 칸은 줄 7개 높이·너비 0.76, 별 50개(6개 줄 5번과 5개 줄 4번 엇갈림). -->
      <!-- 태극기와 같은 3:2 칸에 맞추려고 파란 칸이 있는 왼쪽을 기준으로 오른쪽 끝을 조금 자른다(xMinYMid slice). -->
      <svg class="flag" viewBox="0 0 7410 3900" preserveAspectRatio="xMinYMid slice" aria-hidden="true" focusable="false">
        <defs>
          <path id="lang-switch-star" d="M0 -120.1L27 -37.1L114.2 -37.1L43.6 14.2L70.6 97.2L0 45.9L-70.6 97.2L-43.6 14.2L-114.2 -37.1L-27 -37.1Z" fill="#fff"/>
          <pattern id="lang-switch-stars-a" width="491.4" height="421.2" patternUnits="userSpaceOnUse">
            <use href="#lang-switch-star" xlink:href="#lang-switch-star" x="245.7" y="210.6"/>
          </pattern>
          <!-- 원점을 반 칸 옮겨 별이 타일 가운데에 오게 한다(타일 모서리에 그리면 경계에서 잘림). -->
          <pattern id="lang-switch-stars-b" x="245.7" y="210.6" width="491.4" height="421.2" patternUnits="userSpaceOnUse">
            <use href="#lang-switch-star" xlink:href="#lang-switch-star" x="245.7" y="210.6"/>
          </pattern>
        </defs>
        <rect width="7410" height="3900" fill="#b22234"/>
        <path d="M0 450h7410M0 1050h7410M0 1650h7410M0 2250h7410M0 2850h7410M0 3450h7410" stroke="#fff" stroke-width="300"/>
        <rect width="2964" height="2100" fill="#3c3b6e"/>
        <!-- 홀수 행·홀수 열(6×5=30개), 짝수 행·짝수 열(5×4=20개) -->
        <rect width="2948.4" height="2106" fill="url(#lang-switch-stars-a)"/>
        <rect x="245.7" y="210.6" width="2457" height="1684.8" fill="url(#lang-switch-stars-b)"/>
      </svg>
      <span class="sr-only">English</span>
    </button>
  </div>
</template>

<script>
  import {saveLangCookie} from '~/utils/i18n'

  export default {
    computed: {
      lang() {
        return this.$store.state.lang
      }
    },
    methods: {
      choose(lang) {
        saveLangCookie(lang)
        if (lang !== this.lang) {
          this.$store.commit('setLang', lang)
        }
        // 주소에 ?lang=이 남아 있으면 뺀다. 이미 고른 언어의 국기를 다시 눌러도 뺀다:
        // 뒤로 가기로 돌아온 ?lang=en 화면이 한국어로 보일 때, 그대로 두면 새로 고침에서 다시 영어가 되기 때문이다.
        // 다른 쿼리(utm, image 등)와 #해시는 그대로 두고, 경로가 같아 페이지 조회(GA)·스크롤도 바뀌지 않는다.
        const query = this.$route.query
        if (query && query.lang !== undefined) {
          const next = {}
          Object.keys(query).forEach(function (key) {
            if (key !== 'lang') {
              next[key] = query[key]
            }
          })
          const result = this.$router.replace({query: next, hash: this.$route.hash})
          if (result && result.catch) {
            result.catch(function () {})
          }
        }
      }
    }
  }
</script>

<style lang="scss" scoped>
  .lang-switch {
    position: fixed;
    // 이 사이트는 body가 스크롤되므로 스크롤바(Chrome 10px, Windows Firefox 약 17px)를 피해 띄운다.
    right: 22px;
    right: calc(22px + env(safe-area-inset-right));
    bottom: 16px;
    bottom: calc(16px + env(safe-area-inset-bottom));
    // 종이비행기 오버레이(z-index 9999, pointer-events: none)보다 위에 둔다.
    z-index: 10000;
    display: flex;
    padding: 2px;
    border-radius: 24px;
    background-color: rgba(255, 255, 255, 0.92);
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
  }

  .lang-button {
    // 국기는 22×15로 작게, 누르는 영역은 사이트 기준인 44×44(layouts/default.vue 푸터 링크와 같음)
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 22px;
    background: transparent;
    cursor: pointer;
    opacity: 0.45;

    &.active {
      opacity: 1;
      background-color: #ececf0;
    }

    @media (hover: hover) {
      &:hover {
        opacity: 1;
      }
    }

    &:focus {
      outline: 2px solid #3b6fd8;
      outline-offset: -2px;
    }

    &:focus:not(:focus-visible) {
      outline: none;
    }
  }

  .flag {
    display: block;
    width: 22px;
    height: 15px;
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.15);
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  @media print {
    .lang-switch {
      display: none;
    }
  }
</style>
