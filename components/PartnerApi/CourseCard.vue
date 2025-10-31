<script setup lang="ts">
import { computed } from 'vue'
import RatingStars from './RatingStars.vue'
import PriceTag from './PriceTag.vue'
import type { CourseItem, Creator } from '../../types/partnerApi'

interface Props {
  item: CourseItem
  creator?: Creator | null
}

const props = defineProps<Props>()

// Преобразуем валюту из кода (RUB) в символ (₽)
const displayCurrency = computed(() => {
  const currency = props.item.currency
  if (!currency) return '₽'
  // Преобразование кодов валют в символы
  const currencyMap: Record<string, string> = {
    'RUB': '₽',
    'USD': '$',
    'EUR': '€',
  }
  return currencyMap[currency.toUpperCase()] || currency
})
</script>

<template>
  <a :href="item.link || '#'" target="_blank" class="block bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-xl transition-all duration-300">
    <div class="relative aspect-[16/9] bg-gray-100 rounded-t-2xl overflow-hidden">
      <img
        v-if="item.picture"
        :src="item.picture"
        :alt="item.title || item.name"
        class="absolute inset-0 w-full h-full object-cover object-center rounded-t-2xl border-b border-gray-100"
      />
      <div v-else class="absolute inset-0 flex items-center justify-center text-emerald-100 bg-gray-100 rounded-t-2xl">
        <Icon name="mdi:image-area" class="text-5xl opacity-70" />
      </div>
      <div class="absolute left-4 top-4 flex gap-2 z-10">
        <span v-if="item.service" class="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-emerald-100 text-emerald-700 shadow">{{ item.service }}</span>
        <span v-if="item.free" class="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-sky-100 text-sky-700 shadow">Бесплатно</span>
      </div>
    </div>
    <div class="p-5">
      <h3 class="text-base font-bold leading-snug line-clamp-2 text-gray-900 mb-1.5">{{ item.title || item.name }}</h3>
      <div class="mb-2 text-sm text-gray-600 line-clamp-1 min-h-[1.5em]">
        <template v-if="creator && creator.type === 'author'">{{ creator.name }}</template>
        <template v-if="creator && creator.type === 'company'">{{ creator.name }}</template>
      </div>
      <div class="mb-3 flex items-center justify-between">
        <RatingStars :value="creator?.rating ?? 0" :reviews="creator?.voteCount ?? 0" />
        <PriceTag :price="item.price ?? undefined" :old-price="item.oldPrice ?? undefined" :currency="displayCurrency" :free="item.free ?? false" />
      </div>
      <div class="flex flex-wrap items-center gap-2 text-xs text-gray-600">
        <div v-if="item.durationHours" class="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-50">
          <Icon name="mdi:timer-outline" /> <span>{{ item.durationHours }} часов</span>
        </div>
        <div v-if="item.lessonsCount" class="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-50">
          <Icon name="mdi:play-circle-outline" /> <span>{{ item.lessonsCount }} урок(ов)</span>
        </div>
      </div>
    </div>
  </a>
</template>

<style scoped>
</style>
