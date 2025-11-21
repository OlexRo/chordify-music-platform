// Хуки и компоненты из React
import {
  useEffect,
  useRef,
  useState
} from 'react'
// Zustand store для адоптированного музыкального бара
import { useModalStore } from '@/store/mobileMusicBarModalStore'
// Zustand store для музыкальным баром
import usePlayerStore from '@/store/useMusicbarStore'
// Анимация framer-motion
import {
  AnimatePresence,
  motion
} from 'framer-motion'
// Компонент Image
import Image from 'next/image'
// Иконки для веб-приложения из react-icons
import {
  FaPauseCircle,
  FaPlayCircle
} from 'react-icons/fa'
import {
  TbPlayerSkipBackFilled,
  TbPlayerSkipForwardFilled
} from 'react-icons/tb'

const MobileMusicBarModalComponent = ({
    isOpen, // Открыто ли модальное окно
    onClose // Функция для закрытия модального окна
  }) => {

  const {
    currentTrack, // Текущий трек
    isPlaying, // Флаг, указывающий, играет ли трек
    isLoop, // Флаг, указывающий, включен ли режим повтора
    togglePlay, // Функция для переключения состояния воспроизведения
    playNext, // Функция для переключения на следующий трек
    playPrev, // Функция для переключения на предыдущий трек
    audioElement, // Ссылка на HTML-элемент аудиоплеера
    currentTime, // Текущее время воспроизведения трека
    duration, // Длительность текущего трека
    setCurrentTime, // Функция для установки текущего времени воспроизведения
    playlist
  } = usePlayerStore();

  // Получение состояния модального окна для мобильного плеера
  const { isModalOpen } = useModalStore();

  // Создаем ссылку на элемент шкалы прогресса
  const progressRef = useRef(null);

  // Добавляем состояние для отслеживания направления анимации
  const [animationDirection] = useState('right');

  useEffect(() => {
    // Функция для закрытия модального окна при увеличении экрана
    const handleResize = () => {
      if (window.innerWidth >= 1280) {
        onClose();
      }
    };
    // Функция обновления прогресса трека
    const updateProgress = () => {
      if (!audioElement || !progressRef.current) return;
      const progress = (audioElement.currentTime / audioElement.duration) * 100;
      progressRef.current.style.width = `${progress}%`;
    };
    // Добавляем слушатели событий
    window.addEventListener('resize', handleResize);
    audioElement?.addEventListener('timeupdate', updateProgress);
    handleResize();
    // Убираем слушатели при размонтировании
    return () => {
      window.removeEventListener('resize', handleResize);
      audioElement?.removeEventListener('timeupdate', updateProgress);
    };
  }, [onClose, audioElement]);

  // Если модальное окно закрыто или нет текущего трека, ничего не рендерим
  if (!isOpen || !isModalOpen || !currentTrack) return null;

  // Функция для обработки начала изменения шкалы прогресса
  const handleProgressStart = () => {
    if (isPlaying && audioElement) {
      audioElement.pause();
      togglePlay();
    }
  };

  // Функция для обработки изменения шкалы прогресса
  const handleProgressChange = (e) => {
    if (!audioElement) return;
    const newTime = (e.target.value / 100) * audioElement.duration;
    setCurrentTime(newTime);
    audioElement.currentTime = newTime;
  };

  // Функция для обработки завершения изменения шкалы прогресса
  const handleProgressEnd = () => {
    if (!audioElement) return;
    if (!isPlaying) {
      if (audioElement.currentTime >= audioElement.duration - 1 && !isLoop) {
        playNext();
      } else {
        audioElement.play();
        togglePlay();
      }
    }
  };

  // Функция для получения следующего трека
  const getNextTrack = () => {
    const currentIndex = playlist.findIndex(track => track.id === currentTrack.id);
    return playlist[(currentIndex + 1) % playlist.length];
  };

  // Функция для получения предыдущего трека
  const getPrevTrack = () => {
    const currentIndex = playlist.findIndex(track => track.id === currentTrack.id);
    return playlist[(currentIndex - 1 + playlist.length) % playlist.length];
  };

  // Анимация для обложек
  const coverVariants = {
    initial: (direction) => ({
      x: direction === 'right' ? 100 : -100,
      opacity: 0,
      scale: 0.8
    }),
    animate: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: { duration: 0.3 }
    },
    exit: (direction) => ({
      x: direction === 'right' ? -100 : 100,
      opacity: 0,
      scale: 0.8,
      transition: { duration: 0.3 }
    })
  };

  return (
    <AnimatePresence>
      <div className='fixed inset-0 bg-blackTransparent backdrop-blur-lg flex flex-col justify-center items-center'>
        <button
          onClick={onClose}
          className='mt-4 border border-white text-white px-4 py-2 rounded'
        >
          Закрыть
        </button>
        <div className='flex items-center justify-center gap-4 h-[300px]'>
          {/* Предыдущая обложка */}
          <motion.div
            className='w-[200px] h-[200px] relative'
            initial={{ opacity: 0.4, scale: 0.85 }}
            animate={{ opacity: 0.6, scale: 0.9 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
          >
            <Image
              src={getPrevTrack().photoPath ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${getPrevTrack().photoPath}` : '/assets/images/unknownGenre.svg'}
              alt={getPrevTrack().titleSong}
              layout='fill'
              className='rounded-[10px]'
            />
          </motion.div>

          {/* Основная обложка с анимацией */}
          <div className='relative w-[250px] h-[250px]'>
            <AnimatePresence initial={false} custom={animationDirection}>
              <motion.div
                key={currentTrack.id}
                custom={animationDirection}
                variants={coverVariants}
                initial='initial'
                animate='animate'
                exit='exit'
                className='absolute w-full h-full'
              >
                <Image
                  src={currentTrack.photoPath ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${currentTrack.photoPath}` : '/assets/images/unknownGenre.svg'}
                  alt={currentTrack.titleSong}
                  layout='fill'
                  className='rounded-[10px] mb-[50px]'
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Следующая обложка */}
          <motion.div
            className='w-[200px] h-[200px] relative'
            initial={{ opacity: 0.4, scale: 0.85 }}
            animate={{ opacity: 0.6, scale: 0.9 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
          >
            <Image
              src={getNextTrack().photoPath ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${getNextTrack().photoPath}` : '/assets/images/unknownGenre.svg'}
              alt={getNextTrack().titleSong}
              layout='fill'
              className='rounded-[10px] '
            />
          </motion.div>
        </div>

        <div className={`w-full px-[30px] mb-[20px] flex flex-col`}>
          <div className={`mb-[3px] text-white font-semibold text-[13px] sm:text-base sm:mb-[5px]`}>
            {currentTrack.titleSong}
          </div>
          <div className={`text-grayText text-[12px] sm:text-base`}>
            {currentTrack.Singer.singerName}
          </div>
        </div>

        {/*Шкала песни*/}
        <div className={`w-full px-[30px] flex flex-col items-center gap-3 text-grayText`}>
          <input
            type={`range`}
            min={`0`}
            max={`100`}
            value={(currentTime / duration) * 100 || 0}
            onMouseDown={handleProgressStart}
            onTouchStart={handleProgressStart}
            onChange={handleProgressChange}
            onMouseUp={handleProgressEnd}
            onTouchEnd={handleProgressEnd}
            className='custom-range'
            style={{ '--progress': `${(currentTime / duration) * 100 || 0}%` }}
          />
          <div className={`w-full flex justify-between`}>
            {/*Время песни*/}
            <span className='text-sm'>
                {Math.floor(currentTime / 60)}:{('0' + Math.floor(currentTime % 60)).slice(-2)}
              </span>
            <span className='text-sm'>
                {Math.floor(duration / 60)}:{('0' + Math.floor(duration % 60)).slice(-2)}
              </span>
          </div>
        </div>

        <div className={`flex justify-center items-center`}>
          {/*Кнопка предыдущая песня*/}
          <button
            onClick={playPrev}
            className={`ml-[25px] text-white`}
          >
            <TbPlayerSkipBackFilled size={30} />
          </button>
          {/*Кнопка играть*/}
          <button
            onClick={togglePlay}
            className={`mx-[20px] text-white`}
          >
            {isPlaying
              ? <FaPauseCircle size={55} color={`text-white`} />
              : <FaPlayCircle size={55} color='bg-purple' />
            }
          </button>
          {/*Кнопка следующая песня*/}
          <button
            onClick={playNext}
            className={`mr-[25px] text-white`}
          >
            <TbPlayerSkipForwardFilled size={30} />
          </button>
        </div>
      </div>
    </AnimatePresence>
  );
};

export default MobileMusicBarModalComponent;
