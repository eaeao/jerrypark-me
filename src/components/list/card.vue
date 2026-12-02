<template>
  <article class="card" itemscope itemtype="https://schema.org/CreativeWork">
    <nuxt-link
      class="card_link"
      :to="articlePath"
      rel="bookmark"
      :title="linkTitle"
      :aria-label="linkTitle"
      itemprop="url"
    >
      <div class="container" :class="{'is-loaded': isImageLoaded}" :title="localized.title">
        <img
          v-if="portfolio.isMain"
          class="is_main_image"
          src="/static/img/tab.png"
          :alt="$t('card.featured')"
          :title="$t('card.featured')"
          itemprop="award"
        />
        <div class="hiddenWrapper">
          <img
            class="preview_image"
            :src="coverSrc"
            :alt="imageAlt"
            loading="lazy"
            width="255"
            height="220"
            @load="handleImgLoad"
            @error="handleImgError"
            itemprop="image"
          >
          <div class="card_body">
            <p class="title" itemprop="headline" :lang="titleLang">{{ localized.title }}</p>
            <p class="date">
              <time :datetime="isoDate" itemprop="datePublished">{{ portfolio.date }}</time>
            </p>
            <div class="category">
              <p class="title" itemprop="about">{{ categoryTitle }}</p>
            </div>
          </div>
        </div>
      </div>
    </nuxt-link>
  </article>
</template>

<script>
    import {articlePath as articlePathOf, fallbackLang} from '~/utils/site'

    export default {
        name: "card",
        props: {
            portfolio: {
                type: Object,
                required: true
            }
        },
        data() {
            return {
                isImageLoaded: false,
                hasImageError: false
            }
        },
        computed: {
            articlePath() {
                // 주소는 언어와 상관없이 한국어 제목으로 만든다(sitemap·canonical과 같은 주소).
                return articlePathOf(this.portfolio.title)
            },
            // 화면 언어의 제목(영어가 비면 한국어). 언어를 바꾸면 이미 받은 titleEn으로 다시 계산된다.
            localized() {
                return this.$lp(this.portfolio)
            },
            titleLang() {
                return fallbackLang(this.$store.state.lang, this.portfolio.titleEn)
            },
            linkTitle() {
                if (this.categoryTitle) {
                    return this.$t('card.linkWithCategory', {category: this.categoryTitle, title: this.localized.title})
                }
                return this.$t('card.link', {title: this.localized.title})
            },
            categoryTitle() {
                return this.portfolio.category && this.portfolio.category.title ? this.portfolio.category.title : ''
            },
            imageAlt() {
                return this.$t('card.coverAlt', {title: this.localized.title})
            },
            coverSrc() {
                if (this.hasImageError || !this.portfolio.cover) {
                    return 'https://jerrypark.me/static/img/jerrypark_cap.png'
                }
                return `https://jerrypark.me/media/${this.portfolio.cover}`
            },
            isoDate() {
                const date = new Date(this.portfolio.date)
                return isNaN(date.getTime()) ? this.portfolio.date : date.toISOString().split('T')[0]
            }
        },
        methods: {
            handleImgLoad() {
                this.isImageLoaded = true
            },
            handleImgError() {
                this.hasImageError = true
                this.isImageLoaded = true
            }
        }
    }
</script>

<style lang="scss" scoped>
  .card {
    position: relative;
    width: 255px;
    padding: 0 15px 40px;
    display: inline-block;

    .card_link {
      display: block;
      text-decoration: none;
    }

    .container {
      position: relative;
      width: 255px;
      height: 380px;
      background-color: #FFF;
      border: 1px solid rgba(0, 0, 0, 0.08);
      border-radius: 10px;
      box-shadow: 0 0 40px 0 rgba(0, 0, 0, 0.03);
      cursor: pointer;
      transform: scale(1, 1);
      transition: box-shadow 0.2s ease, transform 0.2s ease;

      &.is-loaded {
        box-shadow: 0 0 40px 0 rgba(0, 0, 0, 0.05);
      }

      &:hover {
        box-shadow: 0 0 40px 0 rgba(0, 0, 0, 0.1);
        transform: scale(1.04, 1.04);

        .preview_image {
          transform: scale(1.05, 1.05);
        }
      }

      .hiddenWrapper {
        overflow: hidden;
      }

      .is_main_image {
        position: absolute;
        right: 10px;
        top: -23px;
        z-index: 1;
      }

      .preview_image {
        position: relative;
        width: 100%;
        height: 220px;
        z-index: 0;
        object-fit: cover;
        transition: transform 0.2s ease;
      }

      .card_body {
        position: absolute;
        top: 220px;
        left: 0;
        right: 0;
        bottom: 0;
        padding: 20px;
        background-color: #FFF;
        box-shadow: 0 0 20px 0 rgba(0, 0, 0, 0.09);
        text-align: left;
        z-index: 1;

        > .title {
          height: 50px;
          font-weight: bold;
          color: #4d4e51;
          line-height: 1.5rem;
          word-break: break-all;
          display: block;
          display: -webkit-box;
          overflow: hidden;
          text-overflow: ellipsis;
          /* autoprefixer: off */
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;

          // 영어 제목은 단어 중간에서 끊지 않는다(한국어 대체 제목은 lang="ko"라 위 break-all 그대로).
          &:lang(en) {
            word-break: normal;
            word-wrap: break-word;
            overflow-wrap: break-word;
          }
        }

        .date {
          font-size: 14px;
          color: #4d4e51;
          padding: 10px 0;
          border-bottom: 1px solid #eaeaea;
        }

        .category {

          .title {
            font-size: 14px;
            color: #4d4e51;
            padding: 10px 0;
          }
        }
      }
    }
  }
</style>
