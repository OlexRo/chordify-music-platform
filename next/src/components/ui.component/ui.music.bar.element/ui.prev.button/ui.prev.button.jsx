// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './ui.prev.button.module.scss'
// Иконки для веб-приложения
import { TbPlayerSkipBackFilled } from 'react-icons/tb'

// Компонент кнопка для предыдущей песни
const PrevButton = ({ playPrev }) => {
  return (
    <button onClick={playPrev} className={styles.musicBarPrevButton}>
      <TbPlayerSkipBackFilled size={25} />
    </button>
  )
}

export default memo(PrevButton)
