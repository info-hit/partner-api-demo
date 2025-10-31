<script setup lang="ts">
import CourseCard from '../../components/PartnerApi/CourseCard.vue'
import CreatorCard from '../../components/PartnerApi/CreatorCard.vue'
import SectionCard from '../../components/PartnerApi/SectionCard.vue'
import ApiExample from '../../components/PartnerApi/ApiExample.vue'
import ApiSpoiler from '../../components/PartnerApi/ApiSpoiler.vue'
import FilterableCourses from '../../components/PartnerApi/FilterableCourses.vue'
import { getCourses, getAuthors, getCompanies, getSections } from '../../composables/usePartnerApi'
import yaml from 'js-yaml'
import type { CoursesResponse, AuthorsResponse, SectionsResponse, Creator, SectionItem, ApiParameterValue } from '../../types/partnerApi'
import type { OpenAPISpec, ParameterOrRef, Parameter } from '../../types/openApi'

// SEO
useHead({
  title: 'ИнфоХит Partner API — примеры',
  meta: [
    { 
      name: 'description', 
      content: 'Онлайн-пример использования ИнфоХит Partner API с живыми данными: курсы, авторы, компании и разделы.' 
    }
  ]
})

// Токен теперь приватный и недоступен на клиенте
// Компоненты используют proxy-сервер для запросов, поэтому токен не нужен
const userToken: string | null = null

// Load OpenAPI spec from URL (SSR-consistent)
const { data: openApiYaml } = await useFetch<string>('https://info-hit.ru/include/openapi/partner-api.yaml', {
  server: true,
  default: () => '',
})
const openApiSpec = computed<OpenAPISpec>(() => {
  try {
    return openApiYaml.value ? (yaml.load(openApiYaml.value) as OpenAPISpec) : {}
  } catch (e) {
    console.error('Failed to parse OpenAPI spec:', e)
    return {}
  }
})

// Function to extract parameter information from OpenAPI spec
function getParametersForEndpoint(pathKey: string, method: 'get' | 'post' = 'get'): Array<{ name: string; description?: string; required?: boolean; type?: string; enum?: string[]; defaultValue?: ApiParameterValue; example?: ApiParameterValue }> {
  const paths = openApiSpec.value.paths
  const components = openApiSpec.value.components
  const endpoint = paths?.[pathKey]?.[method]
  if (!endpoint?.parameters) return []
  
  return endpoint.parameters.map((param: ParameterOrRef) => {
    const isReference = '$ref' in param
    let parameterInfo: Parameter | undefined
    
    if (isReference) {
      const refKey = param.$ref.split('/').pop()
      parameterInfo = refKey && components?.parameters?.[refKey] 
        ? components.parameters[refKey] 
        : undefined
    } else {
      parameterInfo = param as Parameter
    }
    
    if (!parameterInfo) {
      // Fallback если параметр не найден (например, неразрешённая ссылка)
      return {
        name: 'unknown',
        description: undefined,
        required: false,
        type: 'string',
        enum: undefined,
        defaultValue: undefined,
        example: undefined,
      }
    }
    
    return {
      name: parameterInfo.name,
      description: parameterInfo.description,
      required: parameterInfo.required || false,
      type: parameterInfo.schema?.type || 'string',
      enum: parameterInfo.schema?.enum,
      defaultValue: parameterInfo.schema?.default as ApiParameterValue,
      example: (parameterInfo.schema?.example ?? parameterInfo.schema?.items?.example) as ApiParameterValue,
    }
  })
}

// Fetch live data from Partner API (SSR-consistent)
const { data: coursesResp } = await useAsyncData<CoursesResponse>('pa-courses', () => getCourses({ limit: 9, includeCreators: true, noCache: 1 }), {
  server: true,
  default: () => ({ page: 1, limit: 0, count: 0, total: 0, totalPages: 1, items: [], includes: { creators: [] } }),
})
const { data: authorsResp } = await useAsyncData<AuthorsResponse>('pa-authors', () => getAuthors({ limit: 6 }), {
  server: true,
  default: () => ({ page: 1, limit: 0, count: 0, total: 0, totalPages: 1, items: [] }),
})
const { data: companiesResp } = await useAsyncData<AuthorsResponse>('pa-companies', () => getCompanies({ limit: 6, noCache: 1 }), {
  server: true,
  default: () => ({ page: 1, limit: 0, count: 0, total: 0, totalPages: 1, items: [] }),
})
const { data: sectionsResp } = await useAsyncData<SectionsResponse>('pa-sections-flat', () => getSections({ flat: 'Y' }), {
  server: true,
  default: () => ({ count: 0, items: [] }),
})
const { data: sectionsTreeResp } = await useAsyncData<SectionsResponse>('pa-sections-tree', () => getSections({ flat: 'N' }), {
  server: true,
  default: () => ({ count: 0, items: [] }),
})

// Map creators by id for courses
const creators = computed(() => new Map<number, Creator>((coursesResp.value?.includes?.creators || []).map((c: Creator) => [c.id, c])))

// Секции из API
const safeAllSections = computed<SectionItem[]>(() => Array.isArray(sectionsResp.value?.items) ? sectionsResp.value!.items : [])
const safeRootSections = computed<SectionItem[]>(() => Array.isArray(sectionsTreeResp.value?.items) ? sectionsTreeResp.value!.items : [])

// Load parameters from OpenAPI spec
const coursesGetParams = computed(() => getParametersForEndpoint('/api/partner/courses/', 'get'))
const coursesPostParams = computed(() => getParametersForEndpoint('/api/partner/courses/', 'post'))
const authorsParams = computed(() => getParametersForEndpoint('/api/partner/authors/', 'get'))
const companiesParams = computed(() => getParametersForEndpoint('/api/partner/companies/', 'get'))
const sectionsParams = computed(() => getParametersForEndpoint('/api/partner/sections/', 'get'))
</script>

<template>
  <div>
    <section class="container mx-auto px-4 mt-8 mb-8">
      <div class="rounded-3xl p-8 md:p-12 bg-gradient-to-r from-emerald-100 to-sky-100 border border-gray-200">
        <h1 class="text-3xl md:text-4xl font-extrabold leading-tight text-gray-900">ИнфоХит Partner API</h1>
        <p class="mt-3 text-gray-600 max-w-3xl">
          Ниже — примеры использования ИнфоХит Partner API: данные подгружаются напрямую из эндпоинтов с вашим токеном.
        </p>
        
        <div class="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p class="text-sm text-gray-700">
            <span class="font-bold">Аутентификация:</span> Все запросы требуют заголовок <code class="px-1.5 py-0.5 bg-yellow-100 rounded text-xs">Authorization: Bearer &lt;token&gt;</code> с вашим токеном. Примеры ниже показывают использование этого заголовка.
          </p>
          <p class="text-sm text-gray-700 mt-3">
            Чтобы получить токен, перейдите на <a href="https://info-hit.ru/account/partner/api-tokens/" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:text-blue-800 underline font-medium">страницу токенов</a> в личном кабинете InfoHit.
          </p>
        </div>
      </div>
    </section>

    <section class="container mx-auto px-4 mb-12">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-2xl font-extrabold">Курсы</h2>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <CourseCard
          v-for="c in coursesResp.items"
          :key="c.id"
          :item="c"
          :creator="c.creatorId ? creators.get(c.creatorId) : undefined"
        />
      </div>
      
      <div class="space-y-4">
        <ApiSpoiler title="Примеры API запросов для курсов">
          <div class="space-y-6 p-4">
            <ApiExample
              method="GET"
              endpoint="/api/partner/courses/"
              description="Получить список курсов с фильтрами и пагинацией"
              :params="{
                sectionIds: [10, 20],
                paid: 'Y',
                page: 1,
                limit: 20,
                includeCreators: true,
              }"
              :parameters="coursesGetParams"
              :real-token="userToken"
            />

            <ApiExample
              method="POST"
              endpoint="/api/partner/courses/"
              description="Получить курсы через POST запрос с фильтрами в теле"
              :params="{
                sectionIds: [10, 20],
                paid: 'Y',
                page: 1,
                limit: 20,
              }"
              :parameters="coursesPostParams"
              :real-token="userToken"
            />
          </div>
        </ApiSpoiler>
      </div>
    </section>

    <section class="container mx-auto px-4 mb-12">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-2xl font-extrabold">Авторы</h2>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <CreatorCard
          v-for="a in authorsResp.items"
          :key="a.id"
          :item="a"
        />
      </div>
      
      <div class="space-y-4">
        <ApiSpoiler title="Примеры API запросов для авторов">
          <div class="space-y-6 p-4">
            <ApiExample
              method="GET"
              endpoint="/api/partner/authors/"
              description="Получить список авторов"
              :params="{
                service: 'infohit',
                page: 1,
                limit: 20,
              }"
              :parameters="authorsParams"
              :real-token="userToken"
            />

            <ApiExample
              method="POST"
              endpoint="/api/partner/authors/"
              description="Получить авторов через POST запрос с фильтрами в теле"
              :params="{
                authorIds: [5, 6],
                service: 'gc',
                page: 1,
                limit: 20,
              }"
              :parameters="authorsParams"
              :real-token="userToken"
            />
          </div>
        </ApiSpoiler>
      </div>
    </section>

    <section class="container mx-auto px-4 mb-12">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-2xl font-extrabold">Компании</h2>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <CreatorCard
          v-for="a in companiesResp.items"
          :key="a.id"
          :item="a"
        />
      </div>
      
      <div class="space-y-4">
        <ApiSpoiler title="Примеры API запросов для компаний">
          <div class="space-y-6 p-4">
            <ApiExample
              method="GET"
              endpoint="/api/partner/companies/"
              description="Получить список компаний"
              :params="{
                service: 'gc',
                page: 1,
                limit: 20,
              }"
              :parameters="companiesParams"
              :real-token="userToken"
            />

            <ApiExample
              method="POST"
              endpoint="/api/partner/companies/"
              description="Получить компании через POST запрос с фильтрами в теле"
              :params="{
                companyIds: [7, 8],
                service: 'infohit',
                page: 1,
                limit: 20,
              }"
              :parameters="companiesParams"
              :real-token="userToken"
            />
          </div>
        </ApiSpoiler>
      </div>
    </section>

    <section class="container mx-auto px-4 mb-16">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-2xl font-extrabold">Разделы</h2>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
        <SectionCard
          v-for="s in safeRootSections"
          :key="s.id"
          :item="s"
        />
      </div>
      
      <div class="space-y-4">
        <ApiSpoiler title="Примеры API запросов для разделов">
          <div class="space-y-6 p-4">
            <ApiExample
              method="GET"
              endpoint="/api/partner/sections/"
              description="Получить разделы каталога (плоский список)"
              :params="{
                flat: 'Y',
              }"
              :parameters="sectionsParams"
              :real-token="userToken"
            />

            <ApiExample
              method="POST"
              endpoint="/api/partner/sections/"
              description="Получить дерево разделов через POST запрос"
              :params="{
                flat: 'N',
              }"
              :parameters="sectionsParams"
              :real-token="userToken"
            />
          </div>
        </ApiSpoiler>
      </div>
    </section>

    <section class="container mx-auto px-4 mb-16">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-2xl font-extrabold">Фильтр курсов по категориям</h2>
      </div>
      <p class="text-gray-600 mb-6">
        Интерактивный фильтр курсов по тематическим категориям. Выберите категорию из списка, чтобы увидеть курсы только по этой тематике.
      </p>
      
      <FilterableCourses
        :sections-tree="JSON.stringify(sectionsTreeResp?.items || [])"
        :real-token="userToken"
      />
    </section>
  </div>
</template>
