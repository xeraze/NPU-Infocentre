import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import DepartmentCard from '../components/DepartmentCard'
import { departments } from '../data/departments'

export default function DepartmentsPage() {
  const [query, setQuery] = useState('')
  const filteredDepartments = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('uk')
    if (!normalizedQuery) return departments

    return departments.filter(department =>
      [department.key, department.title, department.desc, ...department.funcs, ...department.rights]
        .some(value => value.toLocaleLowerCase('uk').includes(normalizedQuery)),
    )
  }, [query])

  return (
    <div className="page-content">
      <div className="breadcrumbs"><span>ДОВІДКОВИЙ ЦЕНТР</span><span className="breadcrumbs__separator">/</span><span>ПІДРОЗДІЛИ</span></div>
      <section className="page-heading">
        <div>
          <h1>Наша структура</h1>
          <p>Поліція Одеси розділена на 8 спеціалізованих департаментів. Кожен гравець починає з УПП, а вже з сержанта обирає свій професійний шлях.</p>
        </div>
        <div className="page-heading__index"><span>{String(departments.length).padStart(2, '0')}</span><small>ПІДРОЗДІЛІВ</small></div>
      </section>

      <section className="catalog-tools">
        <div className="search-field">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Пошук підрозділу"
            aria-label="Пошук підрозділів"
          />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Очистити пошук">×</button>}
        </div>
        <span className="catalog-count">{filteredDepartments.length} / {departments.length}</span>
      </section>

      {filteredDepartments.length > 0 ? (
        <div className="department-grid department-grid--catalog">
          {filteredDepartments.map(department => <DepartmentCard key={department.slug} department={department} />)}
        </div>
      ) : (
        <div className="empty-state"><h2>Нічого не знайдено</h2></div>
      )}
    </div>
  )
}
