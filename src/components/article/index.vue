<template>
  <div
    class="content"
    v-if="portfolio"
    itemscope
    itemtype="https://schema.org/CreativeWork"
    itemprop="mainEntity"
  >
    <div class="header">
      <H1 class="title" itemprop="headline" :lang="titleLang">{{ localized.title }}</H1>
      <div class="info">
        <button
          class="category"
          type="button"
          @click="clickCategory ? clickCategory() : null"
          :aria-label="$t('article.categoryLink', {category: categoryTitle})"
        >
          {{ portfolio.category && portfolio.category.title }}
        </button>
        <p class="date">
          <time :datetime="isoDate" itemprop="datePublished">{{ portfolio.date }}</time>
        </p>
      </div>
      <!-- 영어 화면인데 영어 번역이 없으면 한국어 원문을 보여 준다는 안내(인쇄에도 남긴다) -->
      <p v-if="localized.untranslated" class="untranslated">{{ $t('article.untranslated') }}</p>
    </div>
    <div class="images" itemprop="image">
      <div class="images_bg"></div>
      <div class="images_content">
        <button
          v-for="(_img, idx) in portfolioImages"
          :key="idx"
          class="image_button"
          type="button"
          @click="clickImage ? clickImage(idx) : null"
          :aria-label="$t('article.imageButton', {n: idx + 1, title: localized.title})"
        >
          <img
            :src="`https://jerrypark.me/media/${_img.src}`"
            :alt="$t('article.imageAlt', {n: idx + 1, title: localized.title})"
            :loading="eagerImages ? 'eager' : 'lazy'"
            @load="_loadedImage(_img.src)"
            @error="_loadedImage(_img.src)"
          />
        </button>
      </div>
    </div>
    <div class="body" v-html="contents" itemprop="articleBody" :lang="bodyLang"></div>
  </div>
  <div class="content loading" v-else>
    <div class="header">
      <H1 class="title"></H1>
      <div class="info">
        <span class="category"></span>
        <p class="date"></p>
      </div>
    </div>
    <div class="images">
      <div class="images_bg"></div>
    </div>
    <div class="body">
      <p style="width: 200px"></p>
      <p style="width: 400px"></p>
      <p style="width: 300px"></p>
      <p style="width: 100px"></p>
    </div>
  </div>
</template>

<script>
  import {translate} from '~/utils/i18n'
  import {fallbackLang} from '~/utils/site'

  export default {
      inheritAttrs: false,
      // eagerImages: 인쇄 페이지처럼 모든 이미지가 로드돼야 하는 곳에서 lazy loading을 끈다.
      props: ['portfolio', 'clickImage', 'clickCategory', 'loadedImage', 'eagerImages'],
      computed: {
          // 화면 언어의 제목·본문(영어가 비면 한국어). 언어를 바꾸면 이미 받은 titleEn·conEn으로 다시 계산된다.
          localized() {
              return this.$lp(this.portfolio)
          },
          titleLang() {
              return this.portfolio ? fallbackLang(this.$store.state.lang, this.portfolio.titleEn) : null
          },
          bodyLang() {
              return this.portfolio ? fallbackLang(this.$store.state.lang, this.portfolio.conEn) : null
          },
          categoryTitle() {
              return this.portfolio && this.portfolio.category && this.portfolio.category.title
                  ? this.portfolio.category.title
                  : ''
          },
          contents() {
              if (!this.portfolio) {
                  return ""
              }
              return this.addAnchors(this.$markdown.toHTML(this.localized.con))
          },
          portfolioImages() {
              return this.portfolio ? this.portfolio.PortfolioImages.filter(ele => !ele.isHidden) : []
          },
          isoDate() {
              if (!this.portfolio || !this.portfolio.date) {
                  return ''
              }
              const date = new Date(this.portfolio.date)
              if (isNaN(date.getTime())) {
                  return this.portfolio.date
              }
              return date.toISOString().split('T')[0]
          }
      },
      methods: {
          _loadedImage(url) {
              if(this.loadedImage) this.loadedImage(url)
          },
          addAnchors(html) {
              if (!html) return ""
              const slugStore = {}
              // 앵커 aria-label은 본문과 같은 언어로 쓴다(한국어 대체 본문은 lang="ko"라 안내도 한국어로).
              const labelLang = this.bodyLang || this.$store.state.lang
              const sectionLabel = text => translate(labelLang, 'article.sectionAnchor', {text})
              const hasHeading = /<h2(\s|>)/i.test(html)
              if (hasHeading) {
                  return html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (match, attrs = '', inner) => {
                      const pureText = this.stripHtml(inner).trim()
                      if (!pureText) {
                          return match
                      }
                      let existingIdMatch = attrs.match(/\sid\s*=\s*["']([^"']+)["']/i)
                      let slug = existingIdMatch ? existingIdMatch[1] : this.slugify(pureText, slugStore)
                      if (existingIdMatch) {
                          slugStore[slug] = true
                      } else {
                          attrs = `${attrs} id="${slug}"`
                      }
                      const normalizedAttrs = attrs.trim().replace(/\s+/g, ' ')
                      const attrString = normalizedAttrs ? ` ${normalizedAttrs}` : ''
                      return `<h2${attrString}><a class="body-anchor" href="#${slug}" aria-label="${sectionLabel(pureText)}">${inner}</a></h2>`
                  })
              }
              return html.replace(/<strong>([\s\S]*?)<\/strong>/gi, (match, text) => {
                  const pureText = this.stripHtml(text).trim()
                  if (!pureText) {
                      return match
                  }
                  const slug = this.slugify(pureText, slugStore)
                  return `<a id="${slug}" class="body-anchor" href="#${slug}" aria-label="${sectionLabel(pureText)}"><strong>${text}</strong></a>`
              })
          },
          slugify(text, store) {
              // NFD로 라틴 문자의 악센트를 떼어 낸 뒤 NFC로 다시 합친다.
              // (NFC로 되돌리지 않으면 한글이 자모로 분해된 채 아래 정규식에서 지워져 모든 앵커가 'section'이 된다.)
              const base = text
                  .normalize('NFD')
                  .replace(/[\u0300-\u036f]/g, '')
                  .normalize('NFC')
                  .toLowerCase()
                  .replace(/[^a-z0-9가-힣]+/g, '-')
                  .replace(/^-+|-+$/g, '') || 'section'
              let slug = base
              let counter = 2
              while (store[slug]) {
                  slug = `${base}-${counter++}`
              }
              store[slug] = true
              return slug
          },
          stripHtml(value) {
              return `${value}`.replace(/<[^>]*>?/gm, '')
          }
      }
  }
</script>

<style lang="scss" scoped>
  $break-small: 1200px;

  .content {
    position: relative;
    width: 768px;
    left: 50%;
    margin-left: -434px;
    padding: 150px 30px 50px 30px;
    text-align: left;
    color: #333;
    z-index: 0;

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

      .info {
        display: inline-flex;
        color: #666;

        .category {
          margin-right: 20px;
          font-weight: bold;
          background: transparent;
          border: none;
          color: #0264b3;
          cursor: pointer;
          padding: 0;
          font: inherit;
          text-decoration: underline;
        }
      }

      .untranslated {
        margin-top: 20px;
        padding: 12px 16px;
        border-left: 3px solid #949daa;
        background-color: #f5f5f7;
        color: #4d4e51;
        font-size: 14px;
        line-height: 1.6;
      }
    }

    .images {
      position: relative;
      width: 100%;
      min-height: 250px;
      margin-bottom: 30px;
      padding: 20px 0 0 0;

      .images_bg {
        position: absolute;
        top: 0;
        left: 0;
        width: 3000px;
        height: 100%;
        margin-left: -1500px;
        background-color: #f5f5f5;
      }

      .images_content {
        position: relative;
        width: 100%;
        height: 100%;
        display: inline-table;

        .image_button {
          max-width: 362px;
          max-height: 234px;
          margin-right: 20px;
          margin-bottom: 20px;
          border: 0;
          padding: 0;
          background: transparent;
          float: left;
          cursor: pointer;
          font: inherit;

          img {
            width: 100%;
            max-height: 234px;
            border: 1px solid #e6e6e6;
          }

          @media screen and (max-width: $break-small) {
            max-width: 100%;
          }
        }
      }
    }

    &.loading {

      .header {

        .title {
          width: 300px;
          height: 42px;
          background-color: #f0f0f0;
        }

        .info {

          .category {
            width: 80px;
            height: 19px;
            background-color: #f0f0f0;
          }

          .date {
            width: 100px;
            height: 19px;
            background-color: #f0f0f0;
          }
        }
      }

      .body {

        p {
          height: 21px;
          background-color: #f0f0f0;
          margin-bottom: 5px;
        }
      }
    }
  }
</style>
<style lang="scss">
  .body-anchor {
    color: #333;
    cursor: default;
    text-decoration: none;
    position: relative;

    &:hover,
    &:focus {
      color: #333;
      text-decoration: none;
    }
  }
</style>
