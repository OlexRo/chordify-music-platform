'use client'

// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './collection.module.scss'
// Компонент Link
import Link from 'next/link'

// Компонент коллекция
const CollectionComponent = ({
    icon, // Props иконка отображаемая в левом блоке
    title, // Props заголовок коллекции
    titleContent, // Props дополнительный текст или описание
    link, // Props ссылка на страницы
    onClick 
  }) => {

  const handleClick = (e) => {
    if (onClick) {
      e.preventDefault();
      onClick();
    }
    // Если нет onClick, но link === '#', предотвращаем переход
    if (!onClick && link === '#') {
      e.preventDefault();
    }
  };

  return (
    <Link href={link || '#'}>
      <div className={styles.container} onClick={handleClick}>
        <div className={styles.iconContainer}>
          <span className={styles.icon}>{icon}</span>
        </div>
        <div className={styles.contentContainer}>
          <h3 className={styles.title}>
            {title}
          </h3>
          <span className={styles.description}>
            {titleContent}
          </span>
        </div>
      </div>
    </Link>
  )
}

export default memo(CollectionComponent)
