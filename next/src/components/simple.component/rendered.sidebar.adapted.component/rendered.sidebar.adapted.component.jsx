'use client'

// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import style from './rendered.sidebar.adapted.module.scss'
// Компонент Link
import Link from 'next/link'

// Компонент для рендера ссылок адаптированного Sidebar
const RenderedSidebarAdaptedItems = ({
    sidebarAdaptedLinksArray, // Props массив ссылок для отображения
    pathname, // Props текущий путь для выделения активной ссылки
    setActiveIndex, // Props функция для обновления индекса активной ссылки
    itemRefs // Props массив ссылок на элементы
  }) => {

  return(
    <>
      {sidebarAdaptedLinksArray.map((item, index) => (
        <Link
          key={item.id}
          href={item.link}
          title={item.title}
          className={`
            ${style.sidebarAdaptedLink}
            ${pathname === item.link ? style.sidebarAdaptedActiveLink : style.sidebarAdaptedInactiveLink}
          `}
          onClick={() => setActiveIndex(index)}
          ref={(el) => { itemRefs.current[index] = el }}
        >
          <item.icon  
            className={`
              ${style.sidebarAdaptedSizeIcon} 
              ${pathname === item.link ? style.sidebarAdaptedSizeIconActive : style.sidebarAdaptedSizeIconNoneActive}
          `}/>
        </Link>
      ))}
    </>
  )
}

export default memo(RenderedSidebarAdaptedItems)