<script setup lang="ts">
import { ref } from 'vue'

interface Props {
  title: string
  defaultOpen?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  defaultOpen: false
})

const isOpen = ref(props.defaultOpen)

const toggle = () => {
  isOpen.value = !isOpen.value
}
</script>

<template>
  <div class="border border-gray-200 rounded-lg overflow-hidden">
    <button
      @click="toggle"
      class="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left flex items-center justify-between"
    >
      <span class="font-semibold text-gray-900">{{ props.title }}</span>
      <div class="flex items-center gap-2">
        <span class="text-sm text-gray-600">
          {{ isOpen ? 'Скрыть' : 'Показать' }}
        </span>
        <div 
          class="transition-transform duration-200"
          :class="{ 'rotate-180': isOpen }"
        >
          <Icon name="mdi:chevron-down" class="text-gray-500" />
        </div>
      </div>
    </button>
    
    <div 
      v-show="isOpen"
      class="border-t border-gray-200"
    >
      <slot />
    </div>
  </div>
</template>

<style scoped>
/* Дополнительные стили при необходимости */
</style>
