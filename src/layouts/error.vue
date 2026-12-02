<template>
  <section class="error-page" role="alert">
    <p class="status">{{ statusCode }}</p>
    <h1 class="title">{{ heading }}</h1>
    <p class="message">{{ description }}</p>
    <nuxt-link class="home" to="/">{{ $t('error.home') }}</nuxt-link>
  </section>
</template>

<script>
  import {SITE_NAME} from '~/utils/site'

  export default {
    props: {
      error: {
        type: Object,
        default: () => ({})
      }
    },
    computed: {
      statusCode() {
        return (this.error && this.error.statusCode) || 500
      },
      notFound() {
        return this.statusCode === 404
      },
      heading() {
        return this.$t(this.notFound ? 'error.notFound.title' : 'error.general.title')
      },
      description() {
        return this.$t(this.notFound ? 'error.notFound.message' : 'error.general.message')
      }
    },
    head() {
      return {
        title: `${this.heading} | ${SITE_NAME}`,
        meta: [
          { hid: 'robots', name: 'robots', content: 'noindex' }
        ]
      }
    }
  }
</script>

<style lang="scss" scoped>
  .error-page {
    padding: 60px 20px 80px;
    text-align: center;
    color: #4d4e51;

    .status {
      font-size: 48px;
      font-weight: 700;
      color: #949daa;
    }

    .title {
      margin-top: 10px;
      font-size: 22px;
      font-weight: 700;
    }

    .message {
      margin-top: 10px;
      font-size: 15px;
    }

    .home {
      display: inline-block;
      margin-top: 24px;
      padding: 8px 14px;
      border-radius: 5px;
      background-color: #0264b3;
      color: #FFF;
      text-decoration: none;

      &:hover,
      &:focus {
        background-color: #01518f;
        color: #FFF;
      }
    }
  }
</style>
