// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import style from './ui.sidebar.button.module.scss'
// Глобальный store из zustand
import { useSidebarStore } from '@/store/useSidebarStore'
// Иконки для веб-приложения
import { ChevronLeftIcon } from '@heroicons/react/16/solid'

// Компонент кнопки для свертывания и развертывания
const SidebarButton = ({ className }) => {

  // Глобальная функция для свертывания и развертывания Sidebar
  const { toggleSidebar } = useSidebarStore()

  return (
    <button
      type='button'
      onClick={toggleSidebar}
      className={style.sidebarButtonCollapseExpand}
    >
      <ChevronLeftIcon className={className} />
    </button>
  )
}

export default memo(SidebarButton)
