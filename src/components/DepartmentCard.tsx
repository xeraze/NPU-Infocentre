import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Department } from '../types/department'
import DepartmentIcon from './DepartmentIcon'

export default function DepartmentCard({ department }: { department: Department }) {
  return (
    <Link className="department-card" to={`/departments/${department.slug}`}>
      <span className="department-card__icon"><DepartmentIcon name={department.icon} /></span>
      <span className="department-card__body">
        <span className="department-card__eyebrow">{department.key}</span>
        <span className="department-card__title">{department.title}</span>
        <span className="department-card__description">{department.desc}</span>
      </span>
      <ArrowRight className="department-card__arrow" size={19} />
    </Link>
  )
}
