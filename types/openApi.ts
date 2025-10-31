// Минимальные типы для OpenAPI 3.0 спецификации
// Используются только те части, которые нужны для работы с параметрами endpoints

export interface ParameterSchema {
  type?: string
  enum?: string[]
  default?: unknown
  example?: unknown
  items?: {
    type?: string
    example?: unknown
  }
  oneOf?: ParameterSchema[]
}

export interface ParameterReference {
  $ref: string
}

export interface Parameter {
  name: string
  in?: string
  description?: string
  required?: boolean
  schema?: ParameterSchema
}

export type ParameterOrRef = Parameter | ParameterReference

export interface Operation {
  summary?: string
  description?: string
  parameters?: ParameterOrRef[]
}

export interface PathItem {
  get?: Operation
  post?: Operation
  put?: Operation
  delete?: Operation
  patch?: Operation
}

export interface Paths {
  [path: string]: PathItem | undefined
}

export interface Components {
  parameters?: Record<string, Parameter>
  schemas?: Record<string, unknown>
  [key: string]: unknown
}

export interface OpenAPISpec {
  openapi?: string
  info?: {
    title?: string
    version?: string
    [key: string]: unknown
  }
  paths?: Paths
  components?: Components
  [key: string]: unknown
}

