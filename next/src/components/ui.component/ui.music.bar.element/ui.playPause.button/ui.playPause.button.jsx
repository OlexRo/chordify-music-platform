// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './ui.playPause.button.module.scss'
// Иконки для веб-приложения
import { PauseIcon, PlayIcon } from '@heroicons/react/16/solid'

// Компонент кнопка паузы
const PlayPauseButton = ({ 
    isPlaying, // Props флаг указывающий, что аудио воспроизводится в данный момент  
    togglePlay // Props функция для переключения между воспроизведением и паузой  
  }) => {

  return (
    <button onClick={togglePlay} className={styles.musicBarPlayPauseButton}>
      {isPlaying ? <PauseIcon className={styles.iconPlayPause} /> : <PlayIcon className={styles.iconPlayPause} />}
    </button>
  )
}

export default memo(PlayPauseButton)