<script setup lang="ts">
import type { SectionItem } from '../../types/partnerApi'

interface Props {
  item: SectionItem
}

defineProps<Props>()
</script>

<template>
  <div class="block bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
    <div class="p-4">
      <div class="text-xs text-gray-500" v-if="item.depthLevel && item.depthLevel > 1">&nbsp;</div>
      <h3 class="text-sm font-semibold leading-snug mt-0.5 line-clamp-2 text-gray-900">{{ item.name }}</h3>
      <div class="mt-1 text-xs text-gray-500">{{ item.countCourses || 0 }} курс(ов)</div>
    </div>
  </div>
</template>

<style scoped>
</style>
