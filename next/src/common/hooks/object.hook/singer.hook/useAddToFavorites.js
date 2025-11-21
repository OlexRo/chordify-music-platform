// Импорт React-хуков
import { useCallback, useState } from 'react'
// Импорт GraphQL-мутаций для певцов
import { CREATE_LIKE_SINGER, DELETE_LIKE_SINGER } from '@/graphql/graphql.mutations/singer.mutations'
// GraphQL-запрос для получения всех избранных певцов
import { GET_ALL_LIKE_SINGER } from '@/graphql/graphql.queries/singer.query'
// Zustand store для управления аутентификацией
import { useMutation, useQuery } from '@apollo/client'
// Работа с cookie
import Cookies from 'js-cookie'

const useAddToFavorites = (singerId, user) => {
  const [toast, setToast] = useState(null);
  const [createLikeSinger] = useMutation(CREATE_LIKE_SINGER);
  const [deleteLikeSinger] = useMutation(DELETE_LIKE_SINGER);

  // Запрос для получения избранных певцов
  const { data: likeSinger, refetch: refetchSingers } = useQuery(GET_ALL_LIKE_SINGER, {
    variables: { userId: user?.id },
    skip: !user?.id,
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
  });

  // Проверяем, лайкнут ли певец (с учетом поля flag)
  const isSingerLiked = likeSinger?.findAllLikeSingers?.some(
    (favSinger) => favSinger.Singer.id === singerId && favSinger.flag === true
  );

  const handleAddToFavorites = useCallback(async () => {
    try {
      const userId = user?.id;
      const accessToken = Cookies.get('accessToken');
      
      if (isSingerLiked) {
        // Если певец уже в избранном - удаляем
        await deleteLikeSinger({
          variables: { userId, singerId },
          context: { headers: { Authorization: `Bearer ${accessToken}` } },
        });
        setToast({ type: 'success', message: 'Певец удален из избранного!' });
      } else {
        // Если не в избранном - добавляем
        await createLikeSinger({
          variables: { userId, singerId },
          context: { headers: { Authorization: `Bearer ${accessToken}` } },
        });
        setToast({ type: 'success', message: 'Певец добавлен в избранное!' });
      }
      
      await refetchSingers(); // Обновляем данные
    } catch (error) {
      setToast({ type: 'error', message: 'Ошибка при обновлении избранного', error });
    }
  }, [createLikeSinger, deleteLikeSinger, singerId, user?.id, refetchSingers, isSingerLiked]);

  return { handleAddToFavorites, toast, setToast, isSingerLiked };
};

export default useAddToFavorites