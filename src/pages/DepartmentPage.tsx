import { ArrowLeft, Clock, FileText, ShieldCheck } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import DepartmentIcon from '../components/DepartmentIcon'
import { departments, getRankRequirement, rankNames, rankTimes } from '../data/departments'

export default function DepartmentPage() {
  const { slug } = useParams()
  const department = departments.find(item => item.slug === slug)

  if (!department) return <Navigate to="/not-found" replace />

  return (
    <div className="page-content">
      <div className="breadcrumbs">
        <Link to="/">ДОВІДКОВИЙ ЦЕНТР</Link><span className="breadcrumbs__separator">/</span>
        <Link to="/departments">ПІДРОЗДІЛИ</Link><span className="breadcrumbs__separator">/</span><span>{department.key}</span>
      </div>

      <section className="department-hero">
        <div className="department-hero__icon"><DepartmentIcon name={department.icon} size={31} /></div>
        <div className="department-hero__content">
          <h1>{department.title}</h1>
          <p>{department.desc}</p>
        </div>
        <div className="department-hero__number">{String(departments.findIndex(item => item.slug === slug) + 1).padStart(2, '0')}</div>
      </section>

      <div className="detail-grid">
        <section className="detail-panel">
          <div className="panel-heading"><span className="panel-heading__icon"><FileText size={18} /></span><div><h2>Основні функції</h2></div></div>
          <ul className="feature-list">{department.funcs.map(item => <li key={item}>{item}</li>)}</ul>
        </section>
        <section className="detail-panel">
          <div className="panel-heading"><span className="panel-heading__icon"><ShieldCheck size={18} /></span><div><h2>Повноваження</h2></div></div>
          <ul className="feature-list">{department.rights.map(item => <li key={item}>{item}</li>)}</ul>
        </section>
      </div>

      <section className="special-note">
        <div><span>Унікальна особливість</span><p>{department.special}</p></div>
      </section>

      <section className="section-block section-block--ranks">
        <div className="section-heading section-heading--detail">
          <div><h2>Сходи звань та вимоги підвищення</h2></div>
        </div>
        <div className="rank-list">
          {rankNames.slice(department.start - 1).map((rank, index) => {
            const rankNumber = department.start + index
            return (
              <article className="rank-row" key={rank}>
                <span className="rank-row__number">{String(rankNumber).padStart(2, '0')}</span>
                <div className="rank-row__main"><h3>{rank}</h3><p>{getRankRequirement(department, rankNumber)}</p></div>
                <span className="rank-row__time"><Clock size={14} />{rankTimes[rankNumber - 1]}</span>
              </article>
            )
          })}
        </div>
      </section>

      <Link className="back-link" to="/departments"><ArrowLeft size={16} /> Повернутися до всіх підрозділів</Link>
    </div>
  )
}