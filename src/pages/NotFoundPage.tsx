import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="empty-state empty-state--page">
      <span className="empty-state__code">404</span>
      <h1>Сторінку не знайдено</h1>
      <Link to="/" className="back-link"><ArrowLeft size={16} /> На головну</Link>
    </div>
  )
}
