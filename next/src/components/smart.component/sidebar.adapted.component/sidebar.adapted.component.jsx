'use client'

// Hooks и компоненты из react
import { memo, useCallback, useEffect, useRef } from 'react'
// Style-модуль для изолированных стилей
import style from './sidebar.adapted.module.scss'
// Hook для получения пути из url
import { usePathname } from 'next/navigation'
// Style-модуль для изолированных стилей
import { useSidebarAdaptedStore } from '@/store/useSidebarAdaptedStore'
// Массив для меню со ссылками
import { SIDEBAR_ADAPTED_ARRAY } from './sidebar.adapted.array'
// Компонент для рендеринга элементов меню
import RenderedSidebarAdaptedItems from '../../simple.component/rendered.sidebar.adapted.component/rendered.sidebar.adapted.component'
// Hook для получения пути из url
import { useSidebarAdaptedActiveBlock } from '@/common/hooks/sidebar.hook/useSidebarAdaptedActiveBlock'

// Компонент адаптированный нижний бар
const SidebarAdaptedComponent = () => {

  // Получение состояния из Zustand
  const {
    isCollapsed, // Props флаг указывающий свернута ли боковая панель
    activeIndex, // Props индекс активного элемента в боковой панели
    setActiveIndex  // Props функция для установки активного элемента по индексу
  } = useSidebarAdaptedStore();

  // Получение текущего пути
  const pathname = usePathname();

  // Массив для меню 
  const sidebarAdaptedLinksArray = SIDEBAR_ADAPTED_ARRAY(pathname);

  // Ref для хранения ссылок на элементы sidebar
  const itemRefs = useRef([]);

  // Hook для указания ссылки на активный блок
  const activeRef = useSidebarAdaptedActiveBlock(activeIndex, isCollapsed, itemRefs);

  // Hook для установки активного элемента по индексу
  const handleSetActiveIndex = useCallback((index) => {
    setActiveIndex(index);
  }, [setActiveIndex])

  // Hook для установки активного индекса в боковой панели при изменении пути
  useEffect(() => {
    const index = sidebarAdaptedLinksArray.findIndex(item => item.link === pathname);
    if (index !== -1) {
      setActiveIndex(index);
    }
  }, [pathname, setActiveIndex, sidebarAdaptedLinksArray]);

  return(
    <aside className={style.sidebarAdaptedContainer}>
      {/* Блок с иконками и ссылками на страницы */}
      <div className={style.sidebarAdaptedContainerMenu}>
        {/* Активный блок при выборе ссылки  */}
        <div
          ref={activeRef}
          className={`
            ${style.sidebarAdaptedActiveBlock}  
            ${isCollapsed ? style.sidebarAdaptedActiveBlockCollapsed : style.sidebarAdaptedActiveExpanded}
        `}/>
        {/*Массив со ссылками и иконками*/}
          <RenderedSidebarAdaptedItems
            sidebarAdaptedLinksArray={sidebarAdaptedLinksArray}
            pathname={pathname}
            setActiveIndex={handleSetActiveIndex}
            isCollapsed={isCollapsed}
            itemRefs={itemRefs} 
        />
      </div>
    </aside>
  )
}

export default memo(SidebarAdaptedComponent)