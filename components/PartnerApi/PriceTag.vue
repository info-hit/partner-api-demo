<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  price?: number | null
  oldPrice?: number | null
  currency?: string
  free?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  currency: '₽',
  free: false,
})

const hasDiscount = computed(() => {
  if (props.oldPrice == null || props.price == null) return false
  return props.oldPrice > props.price
})

const discount = computed(() => {
  if (!hasDiscount.value) return 0
  if (!props.oldPrice || !props.price) return 0
  const pct = Math.round(((props.oldPrice - props.price) / props.oldPrice) * 100)
  return Math.max(0, Math.min(95, pct))
})

function format(n?: number | null): string {
  if (n == null) return ''
  return new Intl.NumberFormat('ru-RU').format(n)
}
</script>

<template>
  <div class="flex items-baseline gap-2">
    <span v-if="free || price === 0" class="px-2 py-1 rounded-md text-xs font-semibold bg-emerald-100 text-emerald-700">
      Бесплатно
    </span>

    <div v-else class="flex items-center gap-2">
      <span class="text-xl font-bold text-gray-900">{{ format(price) }} {{ currency }}</span>
      <span v-if="hasDiscount" class="text-sm text-gray-500 line-through">{{ format(oldPrice) }} {{ currency }}</span>
      <span v-if="hasDiscount" class="px-1.5 py-0.5 text-xs rounded bg-rose-100 text-rose-700">-{{ discount }}%</span>
    </div>
  </div>
  
</template>

<style scoped>
</style>
