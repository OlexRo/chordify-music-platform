// Работа с GraphQL
import { useLazyQuery, useMutation, useQuery } from '@apollo/client'
// Работа с cookie
import Cookies from 'js-cookie'
import { useCallback } from 'react'
// GraphQL-мутация для добавления песни в базу данных
import { CREATE_DOWNLOAD_SONG } from '../../../../graphql/graphql.mutations/download.mutation'
// GraphQL-мутация для скачивания песни
import { DOWNLOAD_SONG } from '../../../../graphql/graphql.mutations/song.mutations'
// GraphQL-запрос для получения скаченных песен
import { GET_DOWNLOAD_SONG } from '../../../../graphql/graphql.queries/download.query'
// Zustand-хранилище для работы с авторизацией
import { GET_RECOMMENDED_SONGS } from '@/graphql/graphql.queries/song.query'
import useAuthStore from '@/store/useAuthStore'

// Hook для скачивания песни
export const useDownloadSong = () => {

  // Получаем текущего пользователя из Zustand-хранилища
  const { user } = useAuthStore()

  // Извлекаем ID пользователя
  const userId = user?.id

  // Вывод песен из DOWNLOAD_SONG
  const [executeQuery] = useLazyQuery(DOWNLOAD_SONG)

  // Мутация для добавления песни в таблицу скаченное
  const [createDownload] = useMutation(CREATE_DOWNLOAD_SONG)

  // Запрос на получение списка скачанных песен
  const { refetch: refetchDownloads } = useQuery(GET_DOWNLOAD_SONG, {
    variables: { userId },
    skip: !userId, // Пропускаем запрос если userId не определен
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}`}}}
  )

  const { refetch: recommendedSongsRefetch } = useQuery(GET_RECOMMENDED_SONGS, {
    variables: { userId: Number(userId) },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: !userId,
  })

  // Функция для скачивания песни
  const downloadAndSaveSong = useCallback(async (songId, songTitle, userId) => {

    // Проверка на наличие токена
    if (!Cookies.get('accessToken')) throw new Error('Токен авторизации отсутствует')
    
    // Запрос на получение URL песни
    try {
      const { data } = await executeQuery({
        variables: { songId },
        context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
      })
      
      // Проверка наличия данных
      if (!data?.downloadSong) throw new Error('URL файла не получен')
      
      // Формируем полный URL для скачивания
      const fileUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${data.downloadSong}`

      // Выполняем запрос на скачивание файла
      const response = await fetch(fileUrl, { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } })
      if (!response.ok) throw new Error(`Ошибка HTTP: ${response.status}`)
      
      // Преобразуем ответ в Blob
      const blob = await response.blob()
      
      // Создаем URL для скачивания
      const downloadUrl = window.URL.createObjectURL(blob)

      // Создаем временную ссылку для скачивания
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = `${songTitle.replace(/[^\wа-яё]/gi, '_')}`

      // Добавляем ссылку в DOM и имитируем клик
      document.body.appendChild(link)
      link.click()
      
      // Удаляем ссылку после скачивания
      setTimeout(() => {
        document.body.removeChild(link)
        window.URL.revokeObjectURL(downloadUrl)
      }, 100)

      try {
        // Создаем запись о скачивании в базе данных
        await createDownload({
          variables: { createDownloadInput: { songId, userId } },
          context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
        })
        await refetchDownloads()
        await recommendedSongsRefetch()
      } catch (error) {console.log('Песня уже в загрузках, продолжаем...', error)}
      return true
    } catch (error) { console.error('Ошибка при скачивании и сохранении:', error)}
  }, [executeQuery, createDownload, refetchDownloads, recommendedSongsRefetch])

  return { downloadAndSaveSong }
}