import { Route, Routes } from 'react-router-dom'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import DepartmentPage from '../pages/DepartmentPage'
import DepartmentsPage from '../pages/DepartmentsPage'
import ExamPage from '../pages/ExamPage'
import HomePage from '../pages/HomePage'
import NotFoundPage from '../pages/NotFoundPage'
import RanksPage from '../pages/RanksPage'

export default function App() {
  return (
    <div className="app-frame">
      <SiteHeader />
      <main className="page-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/departments" element={<DepartmentsPage />} />
          <Route path="/departments/:slug" element={<DepartmentPage />} />
          <Route path="/ranks" element={<RanksPage />} />
          <Route path="/exam" element={<ExamPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <SiteFooter />
    </div>
  )
}
