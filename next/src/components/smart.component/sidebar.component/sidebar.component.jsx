'use client'

// Hooks и компоненты из react
import { memo, useCallback, useEffect, useRef } from 'react'
// Style-модуль для изолированных стилей
import style from './sidebar.module.scss'
// Hook для получения пути из url
import { usePathname } from 'next/navigation'
// Массив для меню со ссылками
import { SIDEBAR_ARRAY } from './sidebar.array'
// Компонент для рендеринга элементов меню
import RenderedSidebarItems from '../../simple.component/rendered.sidebar.component/rendered.sidebar.component'
// Компонент кнопки для свертывания/развертывания Sidebar
import SidebarButton from '../../ui.component/ui.sidebar.button.component/ui.sidebar.button.component'
// Компонент AvatarSectionComponent
import AvatarSectionComponent from '../../simple.component/avatar.section.component/avatar.section.component'
// Компонент AuthModalComponent
import AuthModalComponent from '../../modal.component/auth.modal.component/auth.modal.component'
// Компонент LogoComponent
import LogoComponent from '../../ui.component/ui.logo.component/ui.logoComponent'
// Hook для работы с глобальным состоянием боковой панели через Zustand
import { useSidebarStore } from '@/store/useSidebarStore'
// Hook-zustand для работы с глобальным состоянием авторизированного пользователя
import useAuthStore from '@/store/useAuthStore'
// Hook для получения пути из url
import { useMemo } from 'react'
import { useActiveBlock } from '../../../common/hooks/sidebar.hook/useSidebarActiveBlock'

// Компонент боковой бар
const SidebarComponent = () => {

  // Получение состояния из Zustand
  const {
    isCollapsed, // Props флаг указывающий свернута ли боковая панель
    isLgScreen,  // Props флаг указывающий является ли экран большим
    activeIndex, // Props индекс активного элемента в боковой панели
    setActiveIndex,  // Props функция для установки активного элемента по индексу
    setScreenSize // Props функция для обновления информации о размере экран
  } = useSidebarStore();

  // Получаем данные пользователя из хранилища
  const { user } = useAuthStore()

  // Мемоизируем ID пользователя
  const userId = useMemo(() => user?.id, [user])

  // Получение текущего пути
  const pathname = usePathname()
  
  // Массив для меню 
  const sidebarLinksArray = SIDEBAR_ARRAY(pathname);

  // Ref для хранения ссылок на элементы sidebar
  const itemRefs = useRef([])

  // Hook для указания ссылки на активный блок
  const activeRef = useActiveBlock(activeIndex, isCollapsed, itemRefs)

  // Получение состояния из Zustand
  const { openAuthModal } = useAuthStore()
  
  // Hook для установки активного элемента по индексу
  const handleSetActiveIndex = useCallback((index) => {
    setActiveIndex(index);
  }, [setActiveIndex])

  // Функция для переключения состояния свернутости sidebar
  useEffect(() => {
    const checkScreenSize = () => setScreenSize(window.innerWidth <= 1024);
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, [setScreenSize]);

  useEffect(() => {
    // Находим индекс активной ссылки в массиве sidebarLinksArray
    const activeLinkIndex = sidebarLinksArray.findIndex(item => item.link === pathname);
    // Если активная ссылка не найдена, устанавливаем индекс для пути '/'
    if (activeLinkIndex === -1) {
      const defaultIndex = sidebarLinksArray.findIndex(item => item.link === '/');
      if (defaultIndex !== -1 && defaultIndex !== activeIndex) {
        setActiveIndex(defaultIndex);
      }
    } 
    // Если активная ссылка найдена и индекс изменился, обновляем activeIndex
    else if (activeLinkIndex !== activeIndex) {
      setActiveIndex(activeLinkIndex);
    }
  }, [pathname, sidebarLinksArray, activeIndex, setActiveIndex]);
  
  return(
    <aside
      className={`
        ${style.sidebarContainer} 
        ${isCollapsed ? style.sidebarContainerCollapsed : style.sidebarContainerExpanded}
      `}>
      {/* Модальное окно для регистрации/авторизации  */}
      <AuthModalComponent />
      {/* Кнопка для свертывая и развертывая Sidebar */}
      {!isLgScreen && (<SidebarButton className={`${isCollapsed ? style.sidebarToggleButtonRotate : 'text-neutralBlack' }`} />)}
      {/* Блок с меню */}
      <div className={`
        ${style.sidebarContainerMenu}
        ${isCollapsed ? style.sidebarContainerMenuCollapsed : style.sidebarContainerMenuExpanded}
      `}>
        {/* Блок для центрирования логотипа */}
        <div className={`
          ${style.sidebarCenterLogo}
          ${isCollapsed ? style.sidebarCenterLogoCollapsed : style.sidebarCenterLogoExpanded}
        `}>
          <LogoComponent isCollapsed={isCollapsed} />
        </div>
        {/* Блок с иконками и ссылками на страницы */}
        <div className={style.sidebarContainerLinks}>
          {/* Активный блок при выборе ссылки  */}
          <div 
            ref={activeRef} 
            className={`
              ${style.sidebarActiveBlock} 
              ${isCollapsed ? style.sidebarActiveBlockCollapsed : style.sidebarActiveBlockExpanded}`}
          />
          {/*Массив со ссылками и иконками*/}
          <RenderedSidebarItems
            sidebarLinksArray={sidebarLinksArray}
            pathname={pathname}
            setActiveIndex={handleSetActiveIndex}
            isCollapsed={isCollapsed}
            itemRefs={itemRefs} 
          />
        </div>
        {/* Блок с аватаркой и именем */}
        <div className={style.sidebarAvatarContainer}>
          <AvatarSectionComponent 
            isCollapsed={isCollapsed} 
            onClick={() => {openAuthModal('register')}} 
            userId={userId}
          />
        </div>
      </div>
    </aside>
  )
}

export default memo(SidebarComponent)
