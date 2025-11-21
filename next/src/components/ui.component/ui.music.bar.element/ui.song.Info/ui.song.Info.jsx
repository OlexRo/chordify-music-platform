// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './ui.song.Info.module.scss'
// Компонент Image
import Image from 'next/image'

// Компонент информация о песни
const SongInfo = ({ 
    currentTrack, // Данные о текущем треке
    isLgScreen, // Флаг для большого экрана
    openModal // Функция для открытия модального окна
  }) => {

  const getSingersString = (mainSinger, collaborators) => {
    if (!collaborators || collaborators.length === 0) {
      return mainSinger?.nickName || mainSinger?.group || 'Неизвестный певец';
    }
    
    const mainSingerName = mainSinger?.nickName || mainSinger?.group;
    const collaboratorNames = collaborators.map(c => c.singerName);
    return [mainSingerName, ...collaboratorNames].filter(Boolean).join(', ') || 'Неизвестный певец';
  };
    
  return (
    <div className={styles.musicBarSongInfo} onClick={isLgScreen ? undefined : openModal}>
      {/* Компонент для отображения изображения */}
      <Image
        src={currentTrack.photoPath
          ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${currentTrack.photoPath}`
          : '/assets/images/unknownSong.svg'} 
        alt={currentTrack.titleSong || 'Неизвестное название'}
        title={currentTrack.titleSong || 'Неизвестное название'} 
        width={50} 
        height={50} 
        priority 
        className={styles.musicBarSongImage}
      />
      {/* Контейнер для текста информации о песне */}
      <div className={styles.musicBarSongText}>
        {/* Название песни */}
        <div className={styles.musicBarSongTitle}>
          {currentTrack.titleSong || 'Неизвестное название'} 
        </div>
        {/* Имя певца */}
        <div className={styles.musicBarSingerName}>
          {getSingersString(currentTrack.Singer, currentTrack.Collaborators)}
        </div>
      </div>
    </div>
  )
}

export default memo(SongInfo)