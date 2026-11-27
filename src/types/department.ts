export type DepartmentIconName =
  | 'car'
  | 'shield'
  | 'search'
  | 'scale'
  | 'users'
  | 'badge'
  | 'landmark'
  | 'building'

export interface Department {
  key: string
  slug: string
  icon: DepartmentIconName
  title: string
  desc: string
  funcs: string[]
  rights: string[]
  special: string
  start: number
  requirements: Partial<Record<number, string>>
}
