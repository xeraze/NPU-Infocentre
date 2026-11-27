import {
  Building2,
  CarFront,
  Landmark,
  Scale,
  Search,
  ShieldCheck,
  ShieldEllipsis,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { DepartmentIconName } from '../types/department'

const icons: Record<DepartmentIconName, LucideIcon> = {
  car: CarFront,
  shield: ShieldCheck,
  search: Search,
  scale: Scale,
  users: Users,
  badge: ShieldEllipsis,
  landmark: Landmark,
  building: Building2,
}

interface DepartmentIconProps {
  name: DepartmentIconName
  size?: number
}

export default function DepartmentIcon({ name, size = 21 }: DepartmentIconProps) {
  const Icon = icons[name]
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" />
}

