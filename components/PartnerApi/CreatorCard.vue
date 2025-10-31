<script setup lang="ts">
import RatingStars from './RatingStars.vue'
import type { AuthorItem } from '../../types/partnerApi'

interface Props {
  item: AuthorItem
}

defineProps<Props>()
</script>

<template>
  <a :href="item.link || '#'" target="_blank" class="block bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-lg transition-shadow duration-300">
    <div class="p-5 flex items-start gap-4">
      <div class="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
        <img v-if="item.previewPicture?.src || item.detailPicture?.src" :src="item.previewPicture?.src || item.detailPicture?.src" :alt="item.name" class="w-full h-full object-cover" />
        <div v-else class="w-full h-full grid place-items-center text-gray-400">
          <Icon name="mdi:account" class="text-2xl" />
        </div>
      </div>
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2 mb-1">
          <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-gray-100 text-gray-700 capitalize">{{ item.type }}</span>
          <span v-if="Array.isArray(item.services) && item.services.length" class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-700">{{ item.services[0] }}</span>
        </div>
        <h3 class="text-base font-bold leading-snug line-clamp-2 text-gray-900">{{ item.name || item.iname }}</h3>
        <p v-if="item.description" class="text-sm text-gray-600 mt-1 line-clamp-2">{{ item.description }}</p>
        <div class="flex items-center justify-between mt-3">
          <RatingStars :value="item.rating ?? 0" :reviews="item.voteCount ?? 0" />
          <div v-if="(item.coursesCount ?? 0) > 0" class="text-xs text-gray-500">{{ item.coursesCount }} курс(ов)</div>
        </div>
      </div>
    </div>
  </a>
</template>

<style scoped>
</style>
