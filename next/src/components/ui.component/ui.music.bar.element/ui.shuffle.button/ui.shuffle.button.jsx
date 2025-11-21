// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './ui.shuffle.button.module.scss'
// Компонент Image
import Image from 'next/image'

// Компонент кнопка для выбора любой песни
const ShuffleButton = ({ toggleShuffle }) => {
  return (
    <button onClick={toggleShuffle} className={styles.musicBarControlButton}>
      <Image
        src='/assets/images/random.icon.svg'
        alt='Иконка рандом'
        title='Иконка рандом'
        width={60}
        height={60}
        priority
        className={styles.iconShuffleButton}
      />
    </button>
  )
}

export default memo(ShuffleButton)
