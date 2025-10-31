<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  value?: number
  reviews?: number
}

const props = withDefaults(defineProps<Props>(), {
  value: 0,
  reviews: 0,
})

const stars = computed(() => {
  const v = Number(props.value ?? 0)
  const normalizedValue = Number.isNaN(v) ? 0 : Math.max(0, Math.min(5, v))
  const full = Math.floor(normalizedValue)
  const half = normalizedValue - full >= 0.5
  const empty = Math.max(0, 5 - full - (half ? 1 : 0))
  return { full, half, empty }
})
</script>

<template>
  <div v-if="value && value > 0" class="flex items-center gap-0.5">
    <template v-for="i in stars.full" :key="`full-${i}`">
      <span class="text-amber-400 text-base">★</span>
    </template>
    <span v-if="stars.half" class="text-amber-400 text-base">⯨</span>
    <template v-for="i in stars.empty" :key="`empty-${i}`">
      <span class="text-gray-300 text-base">★</span>
    </template>
    <span class="text-xs text-gray-700 font-semibold ml-1.5">{{ value.toFixed(1) }}</span>
    <span v-if="reviews && reviews > 0" class="text-xs text-gray-500 ml-0.5">({{ reviews }})</span>
  </div>
  <div v-else class="text-xs text-gray-400">Нет оценок</div>
</template>

<style scoped>
</style>
