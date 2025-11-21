// Импорт hooks из React
import { useEffect } from 'react'
// Функция util для обработки и вывода времени
import { formatTime } from '@/common/utils/formatTime.util/formatTime'

export const useSongEffects = (
    filePath,
    song,
    likeData,
    dislikeData,
    setState
  ) => {
    
  useEffect(() => {
    if (!filePath) return;
    const audio = new Audio(filePath);
    audio.addEventListener('loadedmetadata', () => {
      setState(prev => ({
        ...prev,
        songState: {
          ...(prev.songState || {}), 
          duration: formatTime(audio.duration)
        }
      }));
    });
    return () => audio.removeEventListener('loadedmetadata', () => {});
  }, [filePath, setState]);

  useEffect(() => {
    setState(prev => ({
      ...prev,
      songState: {
        ...(prev.songState || {}),
        isFavorite: likeData?.findAllLikeSongs?.some(
          like => like.songId === song.id && like.flag
        ) || false,
        isDisliked: dislikeData?.findAllDislikeSongs?.some(
          dislike => dislike.songId === song.id && dislike.flag
        ) || false
      }
    }));
  }, [likeData, dislikeData, song.id, setState]);
};