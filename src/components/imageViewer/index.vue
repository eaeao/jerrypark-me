<template>
  <div class="image_viewer">
    <transition name="slide-fade">
      <div v-show="selectedImageIndex > -1" class="container" @click="handleContainerClick">
        <div class="header">
          <p class="btn_back" @click="goBack"><i class="material-icons">close</i> {{ $t('common.close') }}</p>
        </div>
        <client-only>
          <component
            v-if="carousel"
            class="carousel-container"
            :is="carousel"
            :perPage="1"
            :navigationEnabled="true"
            :navigateTo="[selectedImageIndex, false]"
            :paginationActiveColor="'#72af2a'"
            :paginationPadding="5"
            @page-change="pageChange"
            @transition-end="transitionEnd"
          >
            <!-- slide의 title은 vue-carousel 아래 페이지 점의 이름이 된다(없으면 'Item 0'). -->
            <component
              :is="slide"
              v-for="(image, index) in images"
              :key="index"
              :data-src="`https://jerrypark.me/media/${image.src}`"
              :title="$t('imageViewer.imageAlt', {n: index + 1})"
              @slide-click="slideClick"
              @click.stop
            >
              <img
                class="image"
                :src="`https://jerrypark.me/media/${image.src}`"
                :alt="imageAlt(index)"
                loading="lazy"
              />
            </component>
          </component>
        </client-only>
      </div>
    </transition>
  </div>
</template>

<script>
    export default {
        name: "image-viewer",
        // articleTitle: 사진 alt에 넣을 글 제목(화면 언어의 제목). 없으면 '이미지 N'만 쓴다.
        props: ['images', 'selectedImageIndex', 'articleTitle'],
        data() {
            return {
                index: 0
            }
        },
        computed: {
            carousel() {
                return process.client ? require('vue-carousel').Carousel : null
            },
            slide() {
                return process.client ? require('vue-carousel').Slide : null
            }
        },
        methods: {
            imageAlt(index) {
                return this.articleTitle
                    ? this.$t('article.imageAlt', {n: index + 1, title: this.articleTitle})
                    : this.$t('imageViewer.imageAlt', {n: index + 1})
            },
            goBack() {
                this.$router.replace({query: {}})
            },
            pageChange(index) {
                this.index = index
            },
            transitionEnd() {
                this.$router.replace({query: {image: this.index}})
            },
            slideClick(dataset) {
                window.open(dataset.src, '_blank')
            },
            handleContainerClick(event) {
                // Check if the click is directly on the container (not on carousel or its children)
                if (event.target.className === "VueCarousel carousel-container") {
                    this.goBack()
                }
            }
        },
        mounted() {
            this.index = this.selectedImageIndex
        }
    }
</script>

<style lang="scss">
  $break-small: 1200px;

  .image_viewer {

    .container {
      position: fixed;
      width: 100%;
      height: 100%;
      top: 0;
      left: 0;
      background-color: #000000a8;
      display: flex;
      justify-content: center;
      align-items: center;

      .header {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        padding: 20px;
        text-align: right;
        background: black;
        background: linear-gradient(180deg, rgb(0, 0, 0) 0%, rgb(0, 0, 0) 30%, rgba(0, 0, 0, 0) 100%);
        z-index: 1;

        .btn_back {
          font-size: 22px;
          color: #FFF;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          cursor: pointer;

          &:hover {
            border-bottom: 1px solid #FFF;
          }

          i {
            font-size: 28px;
            margin-right: 5px;
          }
        }
      }

      .VueCarousel {
        width: 100%;
        height: 90%;
        padding-top: 50px;
        align-items: center;
        justify-content: center;

        .VueCarousel-inner {
          width: 100%;
          height: 100% !important;

          // 사진을 슬라이드 가운데에 놓는다(예전에는 왼쪽에 붙어 보였다).
          .VueCarousel-slide {
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .image {
            max-width: 90%;
            max-height: 100%;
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
      filter: alpha(opacity=0);
      opacity: 0;
    }
  }
</style>
