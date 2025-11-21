import { DELETE_SINGER_AWARD } from '@/graphql/graphql.mutations/award.mutation'
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
import { useMutation } from '@apollo/client'
import Cookies from 'js-cookie'
// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'

// Хук для удаления наград певца 
export const useDeleteSingerAward = () => {

    // Получаем данные авторизованного пользователя из хранилища
    const { user: authUser } = useAuthStore()
  
    // Получаем ID пользователя
    const userId = authUser?.id

  // Мутация для удаления награды
  const [deleteSingerAward] = useMutation(DELETE_SINGER_AWARD, {
    variables: { userId: Number(userId) },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: !userId, 
    refetchQueries: [{ query: GET_CURRENT_USER, variables: { userId } }]
  })

  // Обработчик удаления награды
  const handleDeleteAward = async (singerId, awardId) => {
    if (!singerId || !awardId) {
      console.error('Отсутствует singerId или awardId')
      return
    }
    try {
      await deleteSingerAward({
        variables: { 
          singerId: Number(singerId), 
          awardId: Number(awardId) 
        }
      })
    } catch (error) {
      console.error('Ошибка при удалении награды:', error)
    }
  }

  return { handleDeleteAward }
}
