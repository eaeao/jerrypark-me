<template>
  <section class="home" itemscope itemtype="https://schema.org/CollectionPage">
    <header class="sr-only">
      <h1 itemprop="name">{{ $t('home.heading') }}</h1>
      <p itemprop="description">
        {{ $t('home.intro') }}
      </p>
    </header>
    <div class="seo-links sr-only">
      <ul class="seo-link-list">
        <li v-for="(portfolio, index) in portfolios" :key="`seo-link-${index}`">
          <nuxt-link
            v-if="portfolio"
            :to="articlePath(portfolio.title)"
            rel="bookmark"
            :title="`[${portfolio.category && portfolio.category.title ? portfolio.category.title : $t('home.uncategorized')}] ${$lp(portfolio).title}`"
            itemprop="hasPart"
            itemscope
            itemtype="https://schema.org/CreativeWork"
          >
            <span itemprop="name" :lang="fallbackLang($store.state.lang, portfolio.titleEn)">{{ $lp(portfolio).title }}</span>
          </nuxt-link>
        </li>
      </ul>
    </div>
  </section>
</template>

<script>
  import {mapActions} from 'vuex'
  import {SITE_NAME, listPageHead, truncateText, articlePath, fallbackLang} from '~/utils/site'

  export default {
    head() {
      // ABOUT(프로필·회사 소개)은 프로젝트가 아니므로 분야와 건수에서 뺀다.
      const count = this.portfolios
        .filter(portfolio => !(portfolio && portfolio.category && portfolio.category.title === 'ABOUT'))
        .length
      const fields = (this.$store.state.categories || [])
        .map(category => category && category.title)
        .filter(title => title && title !== 'ABOUT')
      let description = this.$t('home.description')
      if (count) {
        // 영어는 1건이면 단수(project), 그 밖에는 복수(projects)
        const plural = count === 1 ? 'one' : 'other'
        description += ' ' + (fields.length
          ? this.$t(`home.countInFields.${plural}`, {count, fields: fields.join(', ')})
          : this.$t(`home.count.${plural}`, {count}))
      }
      return listPageHead({
        title: SITE_NAME,
        description: truncateText(description, 160),
        path: '/',
        lang: this.$store.state.lang
      })
    },
    computed: {
      portfolios() {
        return this.$store.state.portfolios || [];
      }
    },
    methods: {
      // 링크 주소는 언어와 상관없이 한국어 제목으로 만든다.
      articlePath,
      fallbackLang,
      ...mapActions({
        setCategory: 'setCategory',
        getPortfolios: 'getPortfolios'
      })
    },
    mounted() {
      this.setCategory('ALL');
      if (!this.portfolios || this.portfolios.length === 0) {
        this.getPortfolios('ALL');
      }
    }
  }
</script>

<style lang="scss" scoped>
  .home {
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

      h1 {
        font-size: 2rem;
        line-height: 1.2;
        margin: 0 0 8px;
        font-weight: 700;
      }

      p {
        margin: 0;
        font-size: 1rem;
        line-height: 1.5;
      }
    }

    .seo-links {
      text-align: center;
      margin-bottom: 20px;

      .seo-link-list {
        list-style: none;
        padding: 0;
        margin: 0;

        li {
          display: inline-block;
          margin: 0 10px 10px 0;

          a {
            color: #4d4e51;
            font-size: 14px;
            text-decoration: underline;

            &:hover,
            &:focus {
              color: #333;
            }
          }
        }
      }
    }
  }
</style>
