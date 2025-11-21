import { create } from 'zustand'

// Создаем хранилище Zustand для управления состоянием аудиоплеера
const usePlayerStore = create((set, get) => ({
  currentTrack: null,
  playlist: [],
  isPlaying: false,
  isShuffle: false,
  isLoop: false,
  currentTime: 0,
  duration: 0,
  audioElement: typeof Audio !== 'undefined' ? new Audio() : null,
  volume: 1,
  isMuted: false,

  // Измененный метод - убрано автоматическое воспроизведение
  setCurrentTrack: (track, playlist) => {
    const { audioElement } = get()
    if (audioElement) {
      audioElement.pause()
      const trackPath = track.filePath || `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${track.songPath}`
      if (!trackPath) {
        console.error("Ошибка: путь к файлу отсутствует", track)
        return
      }
      audioElement.src = trackPath
      audioElement.load()
      // Теперь просто устанавливаем трек и плейлист без автоматического воспроизведения
      set({ currentTrack: track, playlist, isPlaying: false })
    }
  },

  // Остальные методы остаются без изменений
  togglePlay: () => {
    const { audioElement, isPlaying } = get()
    if (audioElement) {
      if (isPlaying) {
        audioElement.pause()
      } else {
        audioElement.play().catch(err => {
          console.error("Ошибка воспроизведения:", err)
        })
      }
      set({ isPlaying: !isPlaying })
    }
  },

  // Переключает режим случайного воспроизведения
  toggleShuffle: () => {
    const { playlist, currentTrack } = get()
    if (playlist.length === 0) return
    let randomIndex
    do {
      randomIndex = Math.floor(Math.random() * playlist.length)
    } while (playlist[randomIndex].id === currentTrack?.id) // Исключаем текущий трек
    const randomTrack = playlist[randomIndex]
    if (randomTrack) {
      get().setCurrentTrack(randomTrack, playlist)
    }
  },

  // Переключает режим повтора трека
  toggleLoop: () => set(state => ({ isLoop: !state.isLoop })),

  // Воспроизводит следующий трек в плейлисте
  playNext: () => {
    const { playlist, currentTrack, isShuffle } = get()
    if (!playlist.length || !currentTrack) return
    let nextIndex
    if (isShuffle) {
      // Выбираем случайный индекс трека
      nextIndex = Math.floor(Math.random() * playlist.length)
    } else {
      // Находим текущий индекс трека и выбираем следующий
      const currentIndex = playlist.findIndex(t => t.id === currentTrack.id)
      nextIndex = currentIndex < playlist.length - 1 ? currentIndex + 1 : 0
    }
    const nextTrack = playlist[nextIndex]
    if (!nextTrack) {
      console.error("Ошибка: следующий трек не найден.")
      return
    }
    get().setCurrentTrack(nextTrack, playlist) // Устанавливаем следующий трек
  },

  // Воспроизводит предыдущий трек в плейлисте
  playPrev: () => {
    const { playlist, currentTrack } = get()
    if (!playlist.length) return
    const currentIndex = currentTrack ? playlist.findIndex(t => t.id === currentTrack.id) : -1
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : playlist.length - 1
    get().setCurrentTrack(playlist[prevIndex], playlist) // Устанавливаем предыдущий трек
  },

  // Устанавливает текущее время воспроизведения трека
  setCurrentTime: (time) => {
    const { audioElement } = get()
    if (audioElement) {
      audioElement.currentTime = time
      set({ currentTime: time })
    }
  },

  // Устанавливает громкость
  setVolume: (volume) => {
    const { audioElement } = get()
    if (audioElement) {
      audioElement.volume = volume
      set({ volume, isMuted: volume === 0 }) // Если громкость 0, звук отключен
    }
  },

  // Переключает отключение звука
  toggleMute: () => {
    const { audioElement, isMuted, volume } = get()
    if (audioElement) {
      if (isMuted) {
        audioElement.volume = volume // Восстанавливаем громкость
      } else {
        audioElement.volume = 0 // Отключаем звук
      }
      set({ isMuted: !isMuted })
    }
  },

  // Инициализирует обработчики событий для аудиоплеера
  initializeAudio: () => {
    const { audioElement } = get()
    if (audioElement) {
      // Обновляем текущее время и длительность во время воспроизведения
      audioElement.addEventListener('timeupdate', () => {
        set({
          currentTime: audioElement.currentTime,
          duration: audioElement.duration || 0,
        })
      })
      // Устанавливаем длительность трека при загрузке метаданных
      audioElement.addEventListener('loadedmetadata', () => {
        set({ duration: audioElement.duration || 0 })
      })
      // Обрабатываем окончание трека (либо повтор, либо переход к следующему)
      audioElement.addEventListener('ended', () => {
        const { isLoop } = get()
        if (isLoop) {
          audioElement.play() // Повтор трека
        } else {
          get().playNext() // Следующий трек
        }
      })
    }
  },
}))

export default usePlayerStore