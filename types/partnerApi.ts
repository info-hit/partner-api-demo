export interface PriceItem {
  name: string | null
  value: number
  currency: string
  discountVal: string | null
  discountValPercent: number | null
  hasDiscount: boolean
  discountPrice: number
  isBase: boolean
  isPeriod: boolean
}

export interface CourseItem {
  id: number
  type: string
  name: string
  title?: string
  desc?: string
  picture?: string
  link?: string
  detailPage?: string
  sectionsPath?: string
  primarySectionId?: number | null
  vendor?: string
  service?:
    | 'infohit'
    | 'gc'
    | 'salid'
    | 'edpartners'
    | 'advcake'
    | 'jc'
    | 'awo'
    | 'skillbox'
    | null
  creatorId?: number
  creatorType?: 'author' | 'company'
  free?: boolean
  prices?: PriceItem[]
  price?: number | null
  oldPrice?: number | null
  currency?: string
  allSectionIds?: number[]
  adult?: boolean
  updatedAt?: string
  pricesUpdatedAt?: string | null
  durationHours?: number | null
  lessonsCount?: number | null
  modulesCount?: number | null
  erid?: string | null
}

export interface PictureInfo {
  src: string
  width: number
  height: number
  size?: number
}

export interface AuthorItem {
  id: number
  code: string
  name: string
  iname?: string | null
  shortIname?: string | null
  description?: string
  previewPicture?: PictureInfo | null
  detailPicture?: PictureInfo | null
  type: 'author' | 'company'
  rating?: number | null
  voteCount?: number | null
  coursesCount?: number | null
  services?: string[]
  link?: string
  updatedAt?: string | null
  detailPage?: string | null
  erid?: string | null
}

export interface CreatorPicture {
  src: string
  width: number
  height: number
}

export interface Creator {
  id: number
  code: string
  name: string
  iname?: string | null
  shortIname?: string | null
  previewPicture?: number | null
  detailPicture?: number | null
  picture?: CreatorPicture | null
  type: string
  rating?: number | null
  voteCount?: number | null
  coursesCount?: number | null
}

export interface Includes {
  creators?: Creator[] | null
}

export interface PaginationMeta {
  page: number
  limit: number
  count: number
  total: number
  totalPages: number
}

export interface CoursesResponse extends PaginationMeta {
  items: CourseItem[]
  includes?: Includes
}

export interface AuthorsResponse extends PaginationMeta {
  items: AuthorItem[]
}

export interface SectionItem {
  id: number
  name: string
  code: string
  depthLevel?: number
  countCourses?: number | null
  countAuthors?: number | null
  countCompany?: number | null
  dname?: string | null
  children?: SectionItem[]
}

export interface SectionsResponse {
  count: number
  items: SectionItem[]
}

export interface ErrorResponse {
  error: string
  message?: string
}

export interface ValidationErrorResponse {
  error: string
  message: string
  details: Record<string, string[]>
}

// Тип для значений параметров API (defaultValue, example)
export type ApiParameterValue = string | number | boolean | object | null | undefined


