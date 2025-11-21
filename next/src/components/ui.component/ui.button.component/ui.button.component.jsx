// Hooks и компоненты из React
import { forwardRef, memo } from 'react'
// Style-модуль для изолированных стилей
import classNames from 'classnames'
// Добавлен пакет classnames для удобства работы с классами
import styles from './ui.button.module.scss'

// Компонент кнопка
const ButtonComponent = forwardRef(({
    children, // Props содержимое кнопки
    onClick,  // Props событие на кнопку
    className = "", // Добавлено значение по умолчанию
    type = "button", // Добавлено значение по умолчанию
    fullWidth = false, // Новый пропс для полной ширины
    isAlternative = false, // Пропс для выбора альтернативного стиля
  }, ref) => {

  return (
    <button
      ref={ref}
      onClick={onClick}
      type={type}
      className={classNames(
        isAlternative ? styles.button2 : styles.button,
        className,
        { 'w-full': fullWidth }
      )}
    >
      {children}
    </button>
  )
})

// Задаем displayName для компонента
ButtonComponent.displayName = 'ButtonComponent'

export default memo(ButtonComponent)