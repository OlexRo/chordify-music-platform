'use client'

// Hooks и компоненты из react
import { memo } from 'react'
// Утилита для объединения классов
import clsx from 'clsx'
// Style-модуль для изолированных стилей
import styles from './scrollable.tags.module.scss'
// Hook для тегов
import { useScrollable } from './useScrollableTags'

// Компонент тегов
const ScrollableTags = ({ 
    items, // Список тегов
    border, // Цвет границы тегов
    background, // Цвет фона тегов
    onDelete // Функция удаления тега
  }) => {

  // Обработчики событий и ссылку на контейнер из hook
  const {
    setScrollContainer,
    onMouseDown,
    onMouseMove,
    onMouseUp,
    onMouseLeave
  } = useScrollable()

  return (
    <div 
      className={styles.scrollableOuterContainer}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
    >
      <div 
        className={clsx(styles.scrollableWrapper, styles.scrollbarHide)} 
        ref={el => setScrollContainer(el)}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
      >
        <div className={styles.itemsContainer}>
          {Array.isArray(items) ? (
            items.length > 0 ? (
              items.map((val, idx) => (
                <div 
                  key={idx}
                  className={styles.languageTagContainer}
                  style={{border: `1px solid ${border}`, background: background}}
                >
                  <span className={styles.languageTagText}>{val}</span>
                  <button className={styles.deleteTagButton} onClick={(e) => {e.stopPropagation(); onDelete(idx)}}>
                    ×
                  </button>
                </div>
              ))
            ) : (<div>У вас пока нет стран</div>)
          ) : (<div className={styles.languageTag}>{items}</div>)}
        </div>
      </div>
    </div>
  )
}

export default memo(ScrollableTags)