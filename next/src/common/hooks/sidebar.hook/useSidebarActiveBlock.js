// Hooks и компоненты из react
import { useEffect, useRef } from 'react'

// Hook для изменения размера Sidebar при нажатии на кнопку
export const useActiveBlock = (
  activeIndex, // Индекс активного элемента
  isCollapsed, // Флаг, указывающий, свернут ли блок
  itemRefs // Ссылки на все элементы в боковой панели
) => {

  // Ссылка на активный элемент для отслеживания его положения и размера
  const activeRef = useRef(null);

  useEffect(() => {
    // Проверка на наличие активного индекса и валидных элементов в itemRefs
    if (
      activeIndex !== null &&
      itemRefs.current[activeIndex] &&
      activeRef.current
    ) {
      const activeElement = itemRefs.current[activeIndex]; // Получаем активный элемент
      const { offsetTop, offsetHeight } = activeElement; // Получаем позицию и высоту элемента
      
      // Добавляем плавный переход для изменения положения и размера
      activeRef.current.style.transition = 'top 0.3s ease, height 0.3s ease';
      activeRef.current.style.top = `${offsetTop}px`; // Устанавливаем новое положение
      activeRef.current.style.height = `${offsetHeight}px`; // Устанавливаем новую высоту
    }
  }, [activeIndex, isCollapsed, itemRefs]); // Перезапуск эффекта при изменении активного индекса или состояния сворачивания

  // Возвращаем ссылку на активный элемент
  return activeRef;
};