// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  pages: true,
  devtools: { enabled: true },
  telemetry: { enabled: false },
  modules: ['@nuxt/icon', '@nuxtjs/tailwindcss'],
  runtimeConfig: {
    // Приватная конфигурация - доступна только на сервере
    partnerToken: process.env.PARTNER_TOKEN || '',
    public: {
      apiUrl: 'https://info-hit.ru',
    },
  },
});