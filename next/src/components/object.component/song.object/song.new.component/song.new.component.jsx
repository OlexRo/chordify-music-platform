'use client'

// Hooks и компоненты из react
import { memo, useState } from 'react'
// Style-модуль для изолированных стилей
import styles from './song.new.module.css'
// Hook для обработки воспроизведения песни
import { useHandlePlay } from '@/common/hooks/object.hook/song.hook/useHandlePlay'
// Hook для обработки эффектов, связанных с песней (например, длительность)
import { useSongEffects } from '@/common/hooks/object.hook/song.hook/useSongEffects'
// Hook для запросов данных о песне (лайки, дизлайки, история)
import { useSongQueries } from '@/common/hooks/object.hook/song.hook/useSongQueries'
// Hook для работы с дизлайками
import { useToggleDislike } from '@/common/hooks/object.hook/song.hook/useToggleDislike'
// Hook для работы с лайками
import { useToggleFavorite } from '@/common/hooks/object.hook/song.hook/useToggleFavorite'
// Компонент SongMenuComponent
import SongMenuComponent from '@/components/smart.component/song.menu.component/song.menu.component'
// Компонент Notification для отображения уведомлений
import Notification from '@/components/ui.component/ui.notification.component/ui.notification.component'
// Zustand-хранилище для работы с авторизацией
import useAuthStore from '@/store/useAuthStore'
// Компонент Image для оптимизированной загрузки изображений
import Image from 'next/image'
// Иконки для веб-приложения
import { TbCircleLetterEFilled } from 'react-icons/tb'

const SingerNewComponent = ({
    song = {}, // Props объект песни
    playlist = [], // Props текущий плейлист
    imageUrl, // Props порядковый номер в списке
    filePath, // Props URL обложки
    titleSong, // Props название песни
    singerName, // Props исполнитель
    isMat = false, // Props флаг указывающий на наличие мата в песне
    children, // Props дочерние элементы
  }) => {

  // Получаем текущего пользователя из Zustand-хранилища
  const { user } = useAuthStore()

  // Извлекаем ID пользователя
  const userId = user?.id

  // Состояние компонента
  const [state, setState] = useState({
    toast: null, // Текущее уведомление
    songState: {
      isFavorite: false, // Флаг, указывающий, добавлена ли песня в избранное
      isDisliked: false, // Флаг, указывающий, дизлайкнута ли песня
      duration: null, // Длительность песни
      isPlaying: false, // Флаг, указывающий, воспроизводится ли песня
    },
    isOpenModal: false, // Флаг, указывающий, открыто ли меню песни
  })

    // Запросы данных о лайках, дизлайках и истории прослушиваний
  const { likeData, refetchLikes, dislikeData, refetchDislikes, refetchHistory, refetchSongs } = useSongQueries()

  // Hook функция воспроизведения песни
  const handlePlay = useHandlePlay(song, playlist, userId, refetchHistory)

  // Hook функция лайков
  const handleToggleFavorite = useToggleFavorite()

  // Hook функция дизлайков
  const handleToggleDislike = useToggleDislike()

  // Hook для получения длительности аудио и обновления состояния песни
  useSongEffects(filePath, song, likeData, dislikeData, setState)

  // Hook функция для переключения состояния избранное
  const toggleFavorite = async () => {
    if (!song.id) return
    await handleToggleFavorite(song, userId, state.songState, refetchLikes, refetchDislikes, setState)
  }

  // Hook функция для переключения состояния дизлайк
  const toggleDislike = async () => {
    if (!song.id) return
    await handleToggleDislike(song, userId, state.songState, refetchLikes, refetchDislikes, setState)
  }

  return (
    <div 
      className={styles.singerNewCover} 
      onClick={handlePlay}
      style={{
        width: 'calc((100vw - 480px) / (1280 - 480) * (210 - 140) + 140px)',
        maxWidth: '200px'
      }}
    >
      <Image
        src={imageUrl 
          ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${imageUrl}` 
          : '/assets/images/unknownSong.svg'}
        alt={titleSong}
        title={titleSong}
        width={1980}
        height={1080}
        priority
        className={styles.songImage}
        style={{
          width: 'calc((100vw - 480px) / (1280 - 480) * (210 - 140) + 140px)',
          height: 'calc((100vw - 480px) / (1280 - 480) * (210 - 140) + 140px)',
          maxWidth: '200px',
          maxHeight: '200px'
        }}
      />
      <div className={styles.singerContainerContent}>
        <div className={styles.songDetails}>
          <h3 className={styles.singerTitle}>
            <span>{titleSong}</span>
            <span>{isMat && <TbCircleLetterEFilled />}</span>
          </h3>
          <h2 className={styles.singerTitleBottom}>
            {singerName}
          </h2>
        </div>
        <Notification toast={state.toast} setToast={setState} />
        <SongMenuComponent
          song={song}
          userId={userId}
          refetchHistory={refetchHistory}
          refetchSongs={refetchSongs}
          setToast={setState}
          songState={state.songState}
          toggleDislike={toggleDislike}
          toggleFavorite={toggleFavorite}
          isOpenModal={state.isOpenModal}
          setIsOpenModal={(isOpen) => setState(prev => ({...prev, isOpenModal: isOpen}))}
          children={children}
        />
      </div>
    </div>
  )
}

export default memo(SingerNewComponent)