// Hooks и компоненты из react
import { useCallback, useEffect, useState } from 'react'

// Hook для реализации скроллинга с помощью мыши
export const useScrollable = () => {

  // Состояние для хранения контейнера скроллинга
  const [scrollContainer, setScrollContainer] = useState(null)

  // Состояние для отслеживания нажатия кнопки мыши
  const [isMouseDown, setIsMouseDown] = useState(false)

  // Состояние для хранения начальной позиции мыши по оси X
  const [startX, setStartX] = useState(0)

  // Состояние для отслеживания текущего положения скроллинга
  const [scrollLeft, setScrollLeft] = useState(0)

  // Состояние для хранения последнего положения скроллинга
  const [lastScrollLeft, setLastScrollLeft] = useState(0)

  // Функция для проверки положения скроллинга
  const checkScroll = useCallback(() => {
    if (scrollContainer) {
      const { scrollLeft } = scrollContainer
      setScrollLeft(scrollLeft)
    }
  }, [scrollContainer])

  // Используем эффект для добавления события scroll
  useEffect(() => {
    if (!scrollContainer) return
    checkScroll()
    scrollContainer.addEventListener('scroll', checkScroll)
    return () => {scrollContainer.removeEventListener('scroll', checkScroll)}
  }, [scrollContainer, checkScroll])

  // Обработчик события нажатия кнопки мыши
  const onMouseDown = (e) => {
    setIsMouseDown(true)
    setStartX(e.clientX)
    setLastScrollLeft(scrollLeft)
  }

  // Обработчик события движения мыши
  const onMouseMove = (e) => {
    if (!isMouseDown || !scrollContainer) return
    const distance = e.clientX - startX
    const scrollAmount = lastScrollLeft - distance
    scrollContainer.scrollLeft = scrollAmount
  }

  // Обработчик события отпускания кнопки мыши
  const onMouseUp = () => setIsMouseDown(false)

  // Обработчик события выхода мыши из области контейнера
  const onMouseLeave = () => setIsMouseDown(false)

  return {
    scrollContainer, // Ссылка на контейнер скроллинга
    setScrollContainer, // Функция для установки контейнера
    onMouseDown, // Обработчик нажатия мыши
    onMouseMove, // Обработчик движения мыши
    onMouseUp, // Обработчик отпускания кнопки мыши
    onMouseLeave // Обработчик выхода мыши из области контейнера
  }
}