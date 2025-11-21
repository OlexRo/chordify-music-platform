// React hooks
import { useEffect, useState } from 'react'

// Хук для управления аудиоплеером
const useAudioPlayer = ({
    audioElement, // Ссылка на HTMLAudioElement
    isPlaying, // Флаг воспроизведения
    isLoop, // Флаг зацикливания
    togglePlay, // Функция переключения состояния воспроизведения
    playNext, // Функция переключения на следующий трек
    setCurrentTime, // Функция установки текущего времени
    progressRef, // Ref для прогресс-бара
  }) => {
    
  // Состояние для определения большого экрана (>= 1280px)
  const [isLgScreen, setIsLgScreen] = useState(window.innerWidth >= 1280)

  // Эффект для отслеживания изменения размера окна
  useEffect(() => {
    const handleResize = () => {
      setIsLgScreen(window.innerWidth >= 1280)
    }
    // Добавляем слушатель события resize
    window.addEventListener('resize', handleResize)
    // Удаляем слушатель при размонтировании
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Эффект для автоматического воспроизведения при изменении audioElement
  useEffect(() => {
    if (audioElement) {
      audioElement.play()
    }
  }, [audioElement])

  // Эффект для обновления прогресс-бара
  useEffect(() => {
    if (!audioElement || !progressRef.current) return
    
    const updateProgress = () => {
      if (!progressRef.current) return
      // Рассчитываем прогресс в процентах
      const progress = (audioElement.currentTime / audioElement.duration) * 100
      // Обновляем ширину прогресс-бара
      progressRef.current.style.width = `${progress}%`
    }
    
    // Добавляем слушатель события timeupdate
    audioElement.addEventListener('timeupdate', updateProgress)
    // Удаляем слушатель при размонтировании
    return () => audioElement.removeEventListener('timeupdate', updateProgress)
  }, [audioElement, progressRef])

  // Обработчик начала перемещения ползунка прогресса
  const handleProgressStart = () => {
    if (isPlaying && audioElement) {
      // Приостанавливаем воспроизведение при начале перемещения
      audioElement.pause()
      togglePlay()
    }
  }

  // Обработчик изменения положения ползунка прогресса
  const handleProgressChange = (e) => {
    if (!audioElement) return
    // Рассчитываем новое время на основе значения ползунка
    const newTime = (e.target.value / 100) * audioElement.duration
    // Устанавливаем новое время
    setCurrentTime(newTime)
    audioElement.currentTime = newTime
  }

  // Обработчик завершения перемещения ползунка прогресса
  const handleProgressEnd = () => {
    if (!audioElement) return
    if (!isPlaying) {
      // Если трек почти закончился и нет зацикливания - переключаем на следующий
      if (audioElement.currentTime >= audioElement.duration - 1 && !isLoop) {
        playNext()
      } else {
        // Иначе продолжаем воспроизведение
        audioElement.play()
        togglePlay()
      }
    }
  }

  // Возвращаемые значения хука
  return {
    isLgScreen, // Флаг большого экрана
    handleProgressStart, // Функция начала перемещения ползунка
    handleProgressChange, // Функция изменения положения ползунка
    handleProgressEnd, // Функция завершения перемещения ползунка
  }
}

export default useAudioPlayer