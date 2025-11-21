// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './ui.progress.bar.module.scss'

// Компонент шкала прогресса
const ProgressBar = ({
    currentTime, // Props текущее время трека
    duration, // Props общая продолжительность трека
    handleProgressStart, // Props функция срабатывающаяся при начале изменения прогресса
    handleProgressChange, // Props функция срабатывающаяся при изменении ползунка прогресса
    handleProgressEnd,  // Props функция срабатывающаяся при завершении изменения прогресса
  }) => {
    
  return (
    <div className={styles.musicBarProgressBar}>
      {/* Ползунок для изменения прогресса, с привязкой к текущему времени и продолжительности */}
      <input
        type='range'
        min='0'
        max='100'
        value={(currentTime / duration) * 100 || 0}  // Считывание процента прогресса
        onMouseDown={(e) => handleProgressStart(e)}  // Начало изменения прогресса с мыши
        onTouchStart={(e) => handleProgressStart(e)} // Начало изменения прогресса с касания
        onChange={handleProgressChange}  // Обработчик изменения ползунка
        onMouseUp={(e) => handleProgressEnd(e)}  // Завершение изменения прогресса мышью
        onTouchEnd={(e) => handleProgressEnd(e)}  // Завершение изменения прогресса касанием
        className={styles.musicBarVolumeSlider}  // Применение стилей для ползунка
        style={{ '--progress': `${(currentTime / duration) * 100 || 0}%` }}  // Применение динамического стиля прогресса
      />
      {/* Отображение текущего времени */}
      <span className={styles.timeProgressBar}>
        {Math.floor(currentTime / 60)}:{('0' + Math.floor(currentTime % 60)).slice(-2)}
      </span>
      <span className={styles.timeProgressBar}>/</span>
      {/* Отображение продолжительности трека */}
      <span className={styles.timeProgressBar}>
        {Math.floor(duration / 60)}:{('0' + Math.floor(duration % 60)).slice(-2)}
      </span>
    </div>
  )
}

export default memo(ProgressBar)