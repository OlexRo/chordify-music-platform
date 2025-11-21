// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './ui.next.button.module.scss'
// Иконки для веб-приложения
import { TbPlayerSkipForwardFilled } from 'react-icons/tb'

// Компонент кнопка для следующей песни
const NextButton = ({ playNext }) => {
  return (
    <button onClick={playNext} className={styles.musicBarNextButton}>
      <TbPlayerSkipForwardFilled size={25} />
    </button>
  )
}

export default memo(NextButton)
