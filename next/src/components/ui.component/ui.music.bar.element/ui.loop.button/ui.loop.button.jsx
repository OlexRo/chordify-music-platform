// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './ui.loop.button.module.scss'
// Иконки для веб-приложения
import { ArrowPathIcon } from '@heroicons/react/16/solid'

// Компонент кнопка для зацикливания песни
const LoopButton = ({ 
    isLoop, // Props текущее состояние зацикливания  
    toggleLoop // Props функция-обработчик клика по кнопке  
  }) => {

  return (
    <button
      onClick={toggleLoop}
      className={isLoop ? styles.musicBarLoopButtonActive : styles.musicBarLoopButton}
    >
      <ArrowPathIcon className={styles.arrowPathIcon} />
    </button>
  )
}

export default memo(LoopButton)
