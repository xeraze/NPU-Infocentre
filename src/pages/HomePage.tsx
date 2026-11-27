import { ArrowRight, Network, Award } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
    <div className="page-content page-content--home">
      <div className="breadcrumbs"><span>ДОВІДКОВИЙ ЦЕНТР</span><span className="breadcrumbs__separator">/</span><span>ГОЛОВНА</span></div>

      <section className="home-intro">
        <div className="home-intro__heading">
          <h1>ГУНП м. Одеса</h1>
        </div>
        <p className="home-intro__lead">
          Вас вітає офіційний інформаційний ресурс Національної Поліції м. Одеса. Тут ви знайдете вимоги до служби, структуру підрозділів та систему кар'єрного росту від курсанта до генерала.
        </p>
      </section>

      <section className="overview-section" aria-label="Основні розділи">
        <Link className="overview-card" to="/departments">
          <span className="overview-card__icon"><Network size={22} strokeWidth={1.6} /></span>
          <span className="overview-card__body">
            <span className="overview-card__title">Наша структура</span>
            <span className="overview-card__description">Поліція Одеси розділена на 8 спеціалізованих департаментів. Кожен гравець починає з УПП, а вже з сержанта обирає свій професійний шлях.</span>
          </span>
          <ArrowRight className="overview-card__arrow" size={20} />
        </Link>

        <Link className="overview-card" to="/ranks">
          <span className="overview-card__icon"><Award size={22} strokeWidth={1.6} /></span>
          <span className="overview-card__body">
            <span className="overview-card__title">Кар'єрна драбина</span>
            <span className="overview-card__description">Ми цінуємо досвід. Чим вище ваше звання, тим складніші завдання та вища відповідальність перед особовим складом.</span>
          </span>
          <ArrowRight className="overview-card__arrow" size={20} />
        </Link>
      </section>
    </div>
  )
}
