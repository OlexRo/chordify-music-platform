// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './ui.volume.control.module.scss'
// Иконки для веб-приложения
import { FaVolumeDown, FaVolumeMute, FaVolumeUp } from 'react-icons/fa'

// Компонент для управлением звуком
const VolumeControl = ({ 
    isMuted, // Props указывающий, включен ли mute
    volume, // Props указывающий текущий уровень громкости
    toggleMute, // Props которая переключает состояние mute
    setVolume // Props которая устанавливает новый уровень громкости 
  }) => {

  return (
    <div className={styles.musicBarVolumeControls}>
      {/* Кнопка для переключения состояния mute */}
      <button onClick={toggleMute} className={styles.musicBarMuteButton}>
        {/* Отображение иконки в зависимости от состояния mute или уровня громкости */}
        {isMuted ? (<FaVolumeMute size={20} />) 
        : volume > 0.5 ? (<FaVolumeUp size={20} />) 
        : (<FaVolumeDown size={20} />)}
      </button>

      {/* Слайдер для регулировки громкости */}
      <input
        type='range' // Используем input типа range для регулировки громкости
        min='0' // Минимальное значение слайдера
        max='1' // Максимальное значение слайдера
        step='0.01' // Шаг изменения значения слайдера
        value={isMuted ? 0 : volume} // Устанавливаем значение в зависимости от mute и громкости
        onChange={(e) => setVolume(parseFloat(e.target.value))} // Обработчик изменения значения слайдера
        className={styles.musicBarVolumeSlider}
        style={{ '--progress': `${(isMuted ? 0 : volume) * 100}%` }} // Стиль для отображения прогресса на слайдере
      />
    </div>
  )
}

export default memo(VolumeControl)