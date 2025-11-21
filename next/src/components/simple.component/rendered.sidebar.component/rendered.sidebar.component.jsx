'use client'

// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import style from './rendered.sidebar.module.scss'
// Компонент Link
import Link from 'next/link'

// Компонент для рендера ссылок Sidebar
const RenderedSidebarItems = ({ 
    sidebarLinksArray, // Props массив ссылок для отображения
    pathname, // Props текущий путь для выделения активной ссылки
    setActiveIndex, // Props функция для обновления индекса активной ссылки
    isCollapsed, // Props флаг, показывающий, свернута ли боковая панель
    itemRefs // Props массив ссылок на элементы
  }) => {

  return (
    <>
      {sidebarLinksArray.map((item, index) => (
        <Link
          key={item.id}
          href={item.link}
          title={item.title}
          className={`
            ${style.sidebarLink}
            ${pathname === item.link ? style.sidebarActiveLink : style.sidebarInactiveLink} 
          `}
          onClick={() => setActiveIndex(index)}
          ref={(el) => { itemRefs.current[index] = el }}
        >
          {/* Иконку в зависимости от того, активна ли ссылка */}
          <div
            className={`
              ${style.sidebarLinkContent} 
              ${isCollapsed ? style.sidebarLinkCollapsed : style.sidebarLinkExpanded}
            `}>
            <item.icon
              className={`
                ${style.sidebarSizeIcon} 
                ${pathname === item.link ? style.sidebarSizeIconActive : style.sidebarSizeIconNoneActive}
            `}/>
            {/* Подпись к иконке ссылки  */}
            <span
              className={`
                ${style.sidebarLinkText} 
                ${isCollapsed ? style.sidebarTextCollapsed : style.sidebarTextExpanded}
            `}>
              {item.title}
            </span>
          </div>
        </Link>
      ))}
    </>
  )
}

export default memo(RenderedSidebarItems)