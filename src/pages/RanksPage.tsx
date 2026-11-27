import { Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { rankNames, rankTimes } from '../data/departments'

export default function RanksPage() {
  return (
    <div className="page-content">
      <div className="breadcrumbs"><Link to="/">ДОВІДКОВИЙ ЦЕНТР</Link><span className="breadcrumbs__separator">/</span><span>СИСТЕМА ЗВАНЬ</span></div>
      <section className="page-heading">
        <div>
          <h1>Кар'єрна драбина</h1>
          <p>Ми цінуємо досвід. Чим вище ваше звання, тим складніші завдання та вища відповідальність перед особовим складом.</p>
        </div>
        <div className="page-heading__index"><span>{rankNames.length}</span><small>ЗВАНЬ</small></div>
      </section>
      <section className="rank-list" aria-label="Перелік звань">
        {rankNames.map((rank, index) => (
          <article className="global-rank-row" key={rank}>
            <span className="global-rank-row__number">{String(index + 1).padStart(2, '0')}</span>
            <h2>{rank}</h2>
            <span className="global-rank-row__time"><Clock3 size={15} />{rankTimes[index]}</span>
          </article>
        ))}
      </section>
    </div>
  )
}
