// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './ui.input.search.module.scss'
// Иконки для веб-приложения
import { IoSearch } from 'react-icons/io5'

// Компонент для поискового поля
const SearchInputComponent = ({
    value, // Props текущее значение поля
    onChange, // Props обработчик изменения значения
    placeholder = 'Поиск...' // Props подсказка в пустом поле
  }) => {

  return (
    // Контейнер для поискового поля
    <div className={styles.searchContainer}>
      {/* Иконка поиска */}
      <IoSearch size={22} />
      {/* Текстовое поле ввода */}
      <input
        type='text'
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)} 
        className={styles.searchInput}
      />
    </div>
  )
}

export default memo(SearchInputComponent)