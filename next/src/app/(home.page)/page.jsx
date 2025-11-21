'use client'

// Hooks и компоненты из react
import { memo, useState } from 'react'
// Style-модуль для изолированных стилей
import styles from './home.module.scss'
// Компонент SectionComponent
// Компонент ButtonSectionComponent
import ButtonSectionComponent from '../../components/smart.component/button.section.component/button.section.component'
// Компонент PlayButtonSectionComponent
import PlayButtonSectionComponent from '../../components/ui.component/ui.play.component/ui.play.component'
// Компонент TrendsComponent
import ForYouComponent from '../../components/object.component/home.object/forYou.component/forYouComponent.jsx'
import TrendsComponent from '../../components/object.component/home.object/trends.component/trends.component.jsx'
// Hook-zustand для работы с глобальным состоянием авторизированного пользователя
import useAuthStore from '@/store/useAuthStore'

// Страница Главная
const Home = () => {

  // Получаем текущего пользователя из Zustand-хранилища
  const { user } = useAuthStore()

  // Извлекаем ID пользователя
  const userId = user?.id

  // Состояние для переключения секций 'тренды' и 'для вас'
  const [activeSection, setActiveSection] = useState('trends')

  const sections = [
    { label: 'Тренды', value: 'trends' },
    { label: 'Для вас', value: 'forYou' },
  ]
  
  return (
    <div className={styles.homeContainer}>
      {/*Кнопки для переключения разделов*/}
      {user ? 
          <ButtonSectionComponent
            sections={sections}
            activeSection={activeSection}
            setActiveSection={setActiveSection}
          />
      : <div className='h-[30px]'/>}
      {/*Кнопки воспроизведения*/}
      <PlayButtonSectionComponent />
      {/*Основной контент страницы 'Главная'*/}
      <div className={styles.homeContent}>
        {/*Секция общие рекомендации*/}
        {activeSection === 'trends' && (<TrendsComponent />)}
        {/*Секция рекомендации для пользователя*/}
        {activeSection === 'forYou' && (<ForYouComponent/>)}
      </div>
    </div>
  )
}

export default memo(Home)