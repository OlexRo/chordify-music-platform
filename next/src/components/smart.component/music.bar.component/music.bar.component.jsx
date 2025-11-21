// Hooks и компоненты из React
import { memo, useEffect, useRef, useState } from 'react'
// Zustand store для музыкальным баром
import usePlayerStore from '@/store/useMusicbarStore'
// Zustand store для адоптированного музыкального бара
import { useModalStore } from '@/store/mobileMusicBarModalStore'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// GraphQL-запросы для песни
import { GET_ALL_SONGS } from '@/graphql/graphql.queries/song.query'
// Компонент MobileMusicBarModalComponent
import MobileMusicBarModalComponent from '../../modal.component/mobile.music.bar.modal.component/mobile.music.bar.modal.component'
// Style-модуль для изолированных стилей
import styles from './music.bar.module.scss'
// Компонент LoopButton
import LoopButton from '../../ui.component/ui.music.bar.element/ui.loop.button/ui.loop.button'
// Компонент NextButton
import NextButton from '../../ui.component/ui.music.bar.element/ui.next.button/ui.next.button'
// Компонент PlayPauseButton
import PlayPauseButton from '../../ui.component/ui.music.bar.element/ui.playPause.button/ui.playPause.button'
// Компонент PrevButton
import PrevButton from '../../ui.component/ui.music.bar.element/ui.prev.button/ui.prev.button'
// Компонент ProgressBar
import ProgressBar from '../../ui.component/ui.music.bar.element/ui.progress.bar/ui.progress.bar'
// Компонент ShuffleButton
import ShuffleButton from '../../ui.component/ui.music.bar.element/ui.shuffle.button/ui.shuffle.button'
// Компонент SongInfo
import SongInfo from '../../ui.component/ui.music.bar.element/ui.song.Info/ui.song.Info'
// Компонент VolumeControl
import VolumeControl from '../../ui.component/ui.music.bar.element/ui.volume.control/ui.volume.control'

// Компонент для управления песней
const MusicBarComponent = () => {
  const {
    currentTrack,
    isPlaying,
    isLoop,
    togglePlay,
    toggleShuffle,
    toggleLoop,
    playNext,
    playPrev,
    audioElement,
    currentTime,
    duration,
    setCurrentTime,
    setCurrentTrack,
    initializeAudio,
    volume,
    isMuted,
    setVolume,
    toggleMute,
  } = usePlayerStore()

  // Получение состояния модального окна для мобильного плеера
  const { isModalOpen, openModal, closeModal } = useModalStore()

  // GraphQL запрос на получение всех песен
  const { data: songsData, loading, error } = useQuery(GET_ALL_SONGS)

  // Ссылка на элемент прогресс-бара
  const progressRef = useRef(null)

  // Локальное состояние, определяющее, является ли экран большим (ширина >= 1280px)
  const [isLgScreen, setIsLgScreen] = useState(false) // Изначально false

  // Эффект для отслеживания изменения размера окна и обновления состояния isLgScreen
  useEffect(() => {
    // Проверяем, что мы на клиенте
    const handleResize = () => {
      setIsLgScreen(window.innerWidth >= 1280)
    }
    // Инициализируем сразу
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  // Эффект для инициализации аудиоплеера при монтировании компонента
  useEffect(() => { initializeAudio() }, [initializeAudio])

  // Эффект для обновления прогресс-бара в зависимости от текущего времени воспроизведения
  useEffect(() => {
    if (!audioElement || !progressRef.current) return
    const updateProgress = () => {
      if (!progressRef.current) return
      const progress = (audioElement.currentTime / audioElement.duration) * 100
      progressRef.current.style.width = `${progress}%`
    }
    audioElement.addEventListener('timeupdate', updateProgress)
    return () => audioElement.removeEventListener('timeupdate', updateProgress)
  }, [audioElement])

  // Эффект для установки первой песни из списка, если список загружен
  useEffect(() => {
    if (loading || error) return
    if (songsData && songsData.songs && songsData.songs.length > 0) {
      setCurrentTrack(songsData.songs[0], songsData.songs)
    }
  }, [loading, error, songsData, setCurrentTrack])

  // Функция, вызываемая при начале перемещения ползунка прогресса
  const handleProgressStart = () => {
    if (isPlaying && audioElement) {
      audioElement.pause()
      togglePlay()
    }
  }

  // Функция, вызываемая при изменении положения ползунка прогресса
  const handleProgressChange = (e) => {
    if (!audioElement) return;
    const newTime = (e.target.valueAsNumber / 100) * audioElement.duration;
    setCurrentTime(newTime);
    audioElement.currentTime = newTime;
  };

  // Функция, вызываемая при завершении перемещения ползунка прогресса
  const handleProgressEnd = () => {
    if (!audioElement) return
    if (!isPlaying) {
      if (audioElement.currentTime >= audioElement.duration - 1 && !isLoop) {
        playNext()
      } else {
        audioElement.play()
        togglePlay()
      }
    }
  }

  // Если данные загружаются, показываем индикатор загрузки
  if (loading) return <div>Loading...</div>

  // Если возникла ошибка, показываем сообщение об ошибке
  if (error) return <div>Error: {error.message}</div>

  // Если трека нет, ничего не отображаем
  if (!currentTrack) return null

  return (
    <div className={styles.musicBarContainer}>
      <div className={styles.musicBarInnerContainer}>
        <div className={`w-full flex justify-between items-center`}>
          {/* Информация о песне */}
          <SongInfo currentTrack={currentTrack} isLgScreen={isLgScreen} openModal={openModal} />
          {/* Управление песней */}
          <div className={styles.musicBarControls}>
            <div className={`flex items-center justify-center`}>
              <ShuffleButton toggleShuffle={toggleShuffle} />
              <PrevButton playPrev={playPrev} />
              <PlayPauseButton isPlaying={isPlaying} togglePlay={togglePlay} />
              <NextButton playNext={playNext} />
              <LoopButton isLoop={isLoop} toggleLoop={toggleLoop} />
            </div>
            <ProgressBar
              currentTime={currentTime}
              duration={duration}
              handleProgressStart={handleProgressStart}
              handleProgressChange={handleProgressChange}
              handleProgressEnd={handleProgressEnd}
            />
          </div>
          <VolumeControl isMuted={isMuted} volume={volume} toggleMute={toggleMute} setVolume={setVolume} />
        </div>
        {/* Управление для маленького экрана */}
        <div className={styles.musicBarMobileControls}>
          <PrevButton playPrev={playPrev} />
          <PlayPauseButton isPlaying={isPlaying} togglePlay={togglePlay} />
          <NextButton playNext={playNext} />
        </div>
        <MobileMusicBarModalComponent isOpen={isModalOpen} onClose={closeModal} />
      </div>
    </div>
  )
}

export default memo(MusicBarComponent)
