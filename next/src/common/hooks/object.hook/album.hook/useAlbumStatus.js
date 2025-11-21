// В файле useAlbumStatus.js
import { CREATE_ALBUM_STATUS } from '@/graphql/graphql.mutations/album.mutations'
import { useMutation } from '@apollo/client'
import Cookies from 'js-cookie'

export const useAlbumStatus = (albumId, setToast) => {
  const [updateAlbumStatus] = useMutation(CREATE_ALBUM_STATUS, {
    variables: { albumId },
    context: {
      headers: {
        Authorization: `Bearer ${Cookies.get('accessToken')}`
      }
    },
    onCompleted: (data) => {
    if (setToast) {
      setToast({
        type: 'success',
        message: `Альбом ${data.createAlbumStatus.statusAlbum ? 'заблокирован' : 'активен'}`
      });
    }
  },
  onError: (error) => {
    if (setToast) {
      const errorMessage = error.networkError 
        ? 'Проблема с сетью' 
        : error.graphQLErrors?.[0]?.message || 'Неизвестная ошибка';
      setToast({
        type: 'error',
        message: `Ошибка: ${errorMessage}`
      });
    }
  },
    // Добавьте refetchQueries если нужно обновить список песен
    refetchQueries: ['GetAllSongs', 'GetAlbum']
  });

  const toggleAlbumStatus = async () => {
    try {
      const result = await updateAlbumStatus();
      return result;
    } catch (error) {
      console.error('Mutation failed:', error);
      throw error;
    }
  };

  return { toggleAlbumStatus };
};