<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import CourseCard from './CourseCard.vue'
import { getCourses } from '../../composables/usePartnerApi'
import type { Query } from '../../composables/usePartnerApi'
import type { SectionItem, CoursesResponse, CourseItem, Creator } from '../../types/partnerApi'

interface Props {
  sectionsTree: SectionItem[] | string
  realToken: string | null
}

const props = defineProps<Props>()

// Парсим sectionsTree если это JSON строка
const parsedSectionsTree = computed<SectionItem[]>(() => {
  if (typeof props.sectionsTree === 'string') {
    try {
      return JSON.parse(props.sectionsTree)
    } catch (e) {
      console.error('Failed to parse sections tree:', e)
      return []
    }
  }
  return props.sectionsTree || []
})

// Состояние компонента
const selectedRootSectionId = ref<number | null>(null)
const selectedSubSectionId = ref<number | null>(null)
const selectedFinalSectionId = ref<number | null>(null)
const courses = ref<CourseItem[]>([])
const creatorsMap = ref<Map<number, Creator>>(new Map())
const loading = ref(false)
const error = ref<string | null>(null)

// Вычисляемые свойства
const subSections = computed(() => {
  if (!selectedRootSectionId.value) return []
  const rootSection = parsedSectionsTree.value.find(s => s.id === selectedRootSectionId.value)
  return rootSection?.children || []
})

const finalSections = computed(() => {
  if (!selectedSubSectionId.value) return []
  const subSection = subSections.value.find(s => s.id === selectedSubSectionId.value)
  return subSection?.children || []
})

const selectedSection = computed(() => {
  const finalId = selectedFinalSectionId.value
  if (!finalId) return null
  
  // Ищем в финальных разделах
  const finalSection = finalSections.value.find(s => s.id === finalId)
  if (finalSection) return finalSection
  
  // Ищем в подразделах
  const subSection = subSections.value.find(s => s.id === finalId)
  if (subSection) return subSection
  
  // Ищем в корневых разделах
  const rootSection = parsedSectionsTree.value.find(s => s.id === finalId)
  return rootSection || null
})

// Метод загрузки курсов
const loadCourses = async (sectionId: number | null = null) => {
  loading.value = true
  error.value = null
  
  try {
    const params: Query = {
      limit: 12,
      includeCreators: true,
      noCache: 1
    }
    
    if (sectionId) {
      params.sectionIds = [sectionId]
    }
    
    const response = await getCourses(params)
    creatorsMap.value = new Map<number, Creator>((response?.includes?.creators || []).map((c) => [c.id, c]))
    courses.value = response.items || []
  } catch (e) {
    console.error('Failed to load courses:', e)
    error.value = 'Ошибка загрузки курсов'
    courses.value = []
  } finally {
    loading.value = false
  }
}

// Обработчики изменения категорий
const handleRootSectionChange = (sectionId: number | null) => {
  selectedRootSectionId.value = sectionId
  selectedSubSectionId.value = null
  selectedFinalSectionId.value = null
  loadCourses(sectionId)
}

const handleSubSectionChange = (sectionId: number | null) => {
  selectedSubSectionId.value = sectionId
  selectedFinalSectionId.value = null
  loadCourses(sectionId)
}

const handleFinalSectionChange = (sectionId: number | null) => {
  selectedFinalSectionId.value = sectionId
  loadCourses(sectionId)
}

const clearFilters = () => {
  selectedRootSectionId.value = null
  selectedSubSectionId.value = null
  selectedFinalSectionId.value = null
  loadCourses()
}

// Загружаем все курсы при монтировании
onMounted(() => {
  loadCourses()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Иерархический фильтр категорий -->
    <div class="bg-gray-50 rounded-lg p-4">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-gray-900">Фильтр по категориям</h3>
        <button
          @click="clearFilters"
          class="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
        >
          Сбросить фильтры
        </button>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- Корневые разделы -->
        <div>
          <label for="root-section" class="block text-sm font-semibold text-gray-700 mb-2">
            Основная категория:
          </label>
          <select
            id="root-section"
            v-model="selectedRootSectionId"
            @change="handleRootSectionChange(selectedRootSectionId)"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
          >
            <option :value="null">Выберите категорию</option>
            <option
              v-for="section in parsedSectionsTree"
              :key="section.id"
              :value="section.id"
            >
              {{ section.name }}
              <template v-if="section.countCourses !== null && section.countCourses !== undefined">
                ({{ section.countCourses }})
              </template>
            </option>
          </select>
        </div>

        <!-- Подразделы -->
        <div v-if="subSections.length > 0">
          <label for="sub-section" class="block text-sm font-semibold text-gray-700 mb-2">
            Подкатегория:
          </label>
          <select
            id="sub-section"
            v-model="selectedSubSectionId"
            @change="handleSubSectionChange(selectedSubSectionId)"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
          >
            <option :value="null">Выберите подкатегорию</option>
            <option
              v-for="section in subSections"
              :key="section.id"
              :value="section.id"
            >
              {{ section.name }}
              <template v-if="section.countCourses !== null && section.countCourses !== undefined">
                ({{ section.countCourses }})
              </template>
            </option>
          </select>
        </div>

        <!-- Финальные разделы -->
        <div v-if="finalSections.length > 0">
          <label for="final-section" class="block text-sm font-semibold text-gray-700 mb-2">
            Тематика:
          </label>
          <select
            id="final-section"
            v-model="selectedFinalSectionId"
            @change="handleFinalSectionChange(selectedFinalSectionId)"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
          >
            <option :value="null">Выберите тематику</option>
            <option
              v-for="section in finalSections"
              :key="section.id"
              :value="section.id"
            >
              {{ section.name }}
              <template v-if="section.countCourses !== null && section.countCourses !== undefined">
                ({{ section.countCourses }})
              </template>
            </option>
          </select>
        </div>
      </div>
      
      <div v-if="selectedSection" class="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
        <div class="text-sm text-emerald-700">
          <span class="font-semibold">Выбрано:</span> {{ selectedSection.name }}
          <template v-if="selectedSection.countCourses !== null && selectedSection.countCourses !== undefined">
            ({{ selectedSection.countCourses }} курсов)
          </template>
        </div>
      </div>
    </div>

    <!-- Индикатор загрузки -->
    <div v-if="loading" class="flex items-center justify-center py-8">
      <div class="flex items-center gap-2 text-gray-600">
        <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-emerald-600"></div>
        <span>Загрузка курсов...</span>
      </div>
    </div>

    <!-- Ошибка -->
    <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4">
      <div class="flex items-center gap-2 text-red-700">
        <Icon name="mdi:alert-circle" class="text-lg" />
        <span>{{ error }}</span>
      </div>
    </div>

    <!-- Список курсов -->
    <div v-else-if="courses.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <CourseCard
        v-for="course in courses"
        :key="course.id"
        :item="course"
        :creator="course.creatorId ? creatorsMap.get(course.creatorId) : undefined"
      />
    </div>

    <!-- Пустое состояние -->
    <div v-else class="text-center py-12">
      <div class="text-gray-500">
        <Icon name="mdi:package-variant" class="text-4xl mx-auto mb-3" />
        <p class="text-lg font-semibold mb-1">Курсы не найдены</p>
        <p class="text-sm">
          <template v-if="selectedSection">
            В выбранной категории пока нет курсов
          </template>
          <template v-else>
            Не удалось загрузить курсы
          </template>
        </p>
      </div>
    </div>

    <!-- Информация о количестве -->
    <div v-if="courses.length > 0" class="text-sm text-gray-600 text-center">
      Показано {{ courses.length }} курсов
      <template v-if="selectedSection">
        в категории "{{ selectedSection.name }}"
      </template>
    </div>
  </div>
</template>

<style scoped>
/* Дополнительные стили при необходимости */
</style>
