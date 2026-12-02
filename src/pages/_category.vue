<template>
  <section class="category-page">
    <h1 class="sr-only">{{ heading }}</h1>
  </section>
</template>

<script>
  import {mapActions} from 'vuex'
  import {SITE_NAME, listPageHead, resolveCategoryTitle, hasCategories, truncateText, categoryPath} from '~/utils/site'

  // ABOUT은 프로필·회사 소개라 '포트폴리오'·'프로젝트'라고 부르지 않는다.
  const ABOUT = 'ABOUT'

  export default {
    validate({params, store}) {
      if (!hasCategories(store.state.categories)) {
        // 카테고리 API 장애: 아무 주소나 200 페이지가 되지 않도록 503(일시적 오류)으로 응답한다.
        const error = new Error('Categories are temporarily unavailable')
        error.statusCode = 503
        throw error
      }
      // 없는 카테고리 주소는 빈 목록(200) 대신 404를 돌려준다.
      return resolveCategoryTitle(store.state.categories, params.category) !== null
    },
    head() {
      const title = this.categoryTitle
      if (!title) {
        return {}
      }
      const items = (this.$store.state.portfolios || [])
        .filter(portfolio => portfolio && portfolio.category && portfolio.category.title === title)
      // 제목은 화면 언어로(영어가 없는 글은 한국어 제목이 섞인다).
      const names = items.slice(0, 3).map(portfolio => this.$lp(portfolio).title).join(' · ')
      let description
      if (title === ABOUT) {
        description = `${this.$t('category.about.description')}${names ? ` ${names}` : ''}`
      } else {
        description = this.$t('category.description', {category: title})
        if (items.length) {
          let countKey = items.length === 1 ? 'category.count.one' : 'category.count.other'
          if (items.length > 3) {
            countKey = 'category.count.more'
          }
          description += ` ${this.$t(countKey, {count: items.length, names})}`
        }
      }
      return listPageHead({
        title: `${this.heading} | ${SITE_NAME}`,
        ogTitle: this.heading,
        description: truncateText(description, 160),
        path: categoryPath(title),
        lang: this.$store.state.lang
      })
    },
    computed: {
      categoryTitle() {
        return resolveCategoryTitle(this.$store.state.categories, this.$route.params.category)
      },
      heading() {
        if (!this.categoryTitle) {
          return ''
        }
        return this.categoryTitle === ABOUT
          ? this.$t('category.about.heading')
          : this.$t('category.heading', {category: this.categoryTitle})
      }
    },
    methods: {
      ...mapActions({
        setCategory: 'setCategory'
      })
    },
    mounted() {
      if (this.categoryTitle) {
        this.setCategory(this.categoryTitle)
      }
    }
  }
</script>

<style lang="scss" scoped>
  .category-page {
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
  }
</style>
