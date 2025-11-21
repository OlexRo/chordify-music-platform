// Hooks и компоненты из react
import { useEffect, useRef } from 'react'

// Hook для изменения размера Sidebar при нажатии на кнопку
export const useSidebarAdaptedActiveBlock = (
  activeIndex, // Индекс активного элемента
  isCollapsed, // Флаг, указывающий, свернут ли блок
  itemRefs // Ссылки на все элементы в боковой панели
) => {

  // Ссылка на активный элемент для отслеживания его положения и размера
  const activeRef = useRef(null)

  useEffect(() => {
    // Функция для обновления позиции и ширины активного элемента
    const updatePosition = () => {
      // Проверка на наличие активного индекса и валидных элементов в itemRefs
      if (
        activeIndex !== null &&
        itemRefs.current[activeIndex] &&
        activeRef.current
      ) {
        const activeElement = itemRefs.current[activeIndex] // Получаем активный элемент
        const { offsetLeft, offsetWidth } = activeElement // Получаем позицию и ширину элемента

        // Добавляем плавный переход для изменения положения и ширины
        activeRef.current.style.transition = 'left 0.5s ease, width 0.5s ease'
        activeRef.current.style.left = `${offsetLeft}px` // Устанавливаем новое положение
        activeRef.current.style.width = `${offsetWidth}px` // Устанавливаем новую ширину
      }
    }

    // Обновляем позицию при монтировании компонента
    updatePosition()

    // Добавляем слушатель события для обновления позиции при изменении размера окна
    window.addEventListener('resize', updatePosition)
    
    // Очистка слушателя при размонтировании компонента
    return () => window.removeEventListener('resize', updatePosition)
  }, [activeIndex, isCollapsed, itemRefs]) 

  return activeRef
}