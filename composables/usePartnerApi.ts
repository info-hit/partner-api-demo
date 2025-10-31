import type { CoursesResponse, AuthorsResponse, SectionsResponse } from '../types/partnerApi'

export type Query = Record<string, string | number | boolean | string[] | number[] | undefined>

type PartnerApiResponse = CoursesResponse | AuthorsResponse | SectionsResponse

function buildQuery(params?: Query): string {
  if (!params) return ''
  const sp = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined) continue
    if (Array.isArray(v)) {
      sp.set(k, v.join(','))
    } else {
      sp.set(k, String(v))
    }
  }
  return sp.toString()
}

/**
 * Выполняет запрос к локальному proxy-серверу, который проксирует запросы к ИнфоХит Partner API.
 * Токен добавляется на сервере, поэтому он не передается в этом запросе.
 * 
 * @param path - Путь к эндпоинту API (например, '/courses/' или '/authors/')
 * @param params - Query параметры для запроса
 * @returns Промис с ответом от API
 */
export async function partnerRequest<T extends PartnerApiResponse>(
  path: string,
  params?: Query
): Promise<T> {
  // Убираем префикс /api/partner/ из пути, если он есть (proxy добавит его автоматически)
  const cleanPath = path.startsWith('/api/partner/') 
    ? path.replace('/api/partner/', '') 
    : path.startsWith('/api/partner') 
    ? path.replace('/api/partner', '') 
    : path.startsWith('/') 
    ? path.slice(1)
    : path
  
  // Формируем URL для локального proxy
  const qs = buildQuery(params)
  const proxyUrl = `/api/partner/${cleanPath}${qs ? (cleanPath.includes('?') ? '&' : '?') + qs : ''}`

  // Запрос идет к локальному proxy-серверу (без токена - токен добавляется на сервере)
  const res = await $fetch<T>(proxyUrl, {
    headers: {
      'Accept': 'application/json',
    },
    method: 'GET',
  })

  return res
}

// === High-level helpers ===
export async function getCourses(params?: Query): Promise<CoursesResponse> {
  return partnerRequest<CoursesResponse>('courses/', params)
}

export async function getAuthors(params?: Query): Promise<AuthorsResponse> {
  return partnerRequest<AuthorsResponse>('authors/', params)
}

export async function getCompanies(params?: Query): Promise<AuthorsResponse> {
  return partnerRequest<AuthorsResponse>('companies/', params)
}

export async function getSections(params?: Query): Promise<SectionsResponse> {
  return partnerRequest<SectionsResponse>('sections/', params)
}
