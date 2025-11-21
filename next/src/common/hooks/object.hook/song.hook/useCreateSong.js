// Импорт hooks из React
import { useCallback, useEffect, useState } from 'react'
// Работа с GraphQL
import { useMutation, useQuery } from '@apollo/client'
// Работа с cookie
import Cookies from 'js-cookie'
// Hook для работы с формами
import { useForm } from 'react-hook-form'
// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'
// GraphQL-мутации для песен
import { CREATE_SONG } from '@/graphql/graphql.mutations/song.mutations'
// GraphQL-запрос для получения альбомов
import { GET_ALL_ALBUM } from '@/graphql/graphql.queries/album.query'
// GraphQL-запрос для жанров
import { GET_ALL_GENRES, GET_GENRE_BY_ID } from '@/graphql/graphql.queries/genre.query'
// GraphQL-запрос для всех песен
import { GET_ALL_SONGS } from '@/graphql/graphql.queries/song.query'
// GraphQL-запрос для текущего пользователя
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
// Hook useRef
import { useRef } from 'react'
// GraphQL-запрос для получения скаченных песен
import { GET_DOWNLOAD_SONG } from '@/graphql/graphql.queries/download.query'
import { GET_RECOMMENDED_SONGS } from '@/graphql/graphql.queries/song.query'
import { useMemo } from 'react'

// Hook для создания песни
export const useCreateSong = () => {

  // Инициализация формы с использованием react-hook-form
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm()

  // Текущий пользователь из Zustand
  const { user } = useAuthStore()

  // Получаем userId из Zustand
  const userId = user?.id

  // Получаем genreId из поля жанров
  const genreId = watch('genreId')

  // Запрос на получение текущего пользователя
  const {data: currentUserData} = useQuery(GET_CURRENT_USER, {
    variables: {userId},
    context: {headers: { Authorization: `Bearer ${Cookies.get('accessToken')}`}}
  })

  // Получение данных текущего пользователя
  const currentUser = currentUserData?.user

  // Получение id певца текущего пользователя
  const currentSingerId = currentUser?.Singer?.[0]?.id

  // Запрос на получение всех жанров
  const {data: genresData} = useQuery(GET_ALL_GENRES)

  // Запрос на получение всех альбомов
  const {data: albumsData} = useQuery(GET_ALL_ALBUM)

  // Запрос на получение всех песен
  const {refetch: refetchSongs} = useQuery(GET_ALL_SONGS, {context: {headers: { Authorization: `Bearer ${Cookies.get('accessToken')}`}}})

  // Запрос на получение песен определенного жанра
  const {refetch: refetchGenre} = useQuery(GET_GENRE_BY_ID, {
    variables: {genreId: Number(genreId) },
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}}
  })

  // Запрос на получение списка скачанных песен
  const { refetch: refetchDownloads } = useQuery(GET_DOWNLOAD_SONG, {
    variables: { userId },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}`}}}
  )

  // Вывод песен из GET_RECOMMENDED_SONGS
  const { refetch: recommendedSongsRefetch } = useQuery(GET_RECOMMENDED_SONGS, {
    variables: {userId: Number(userId)},
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: !userId,
  })

  // Hook для выполнения GraphQL-мутации CREATE_SONG
  const [createSong, { loading }] = useMutation(CREATE_SONG)

  // Получение списка жанров
  const genres = genresData?.genres || []

  // Получение списка альбомов
const albums = useMemo(() => {
  if (!albumsData?.albums) return [];
  const filtered = albumsData.albums.filter(album => {
    // Проверяем, что альбом принадлежит текущему певцу
    const isSingerMatch = album.Singer?.id === currentSingerId;
    return isSingerMatch;
  });
  return filtered;
}, [albumsData?.albums, currentSingerId]);

  // Общий state
  const [state, setState] = useState({
    isSingle: false,
    toast: null
  })

  // Реф для доступа к input типа file
  const fileInputRef = useRef(null)

  // Подписка на изменения файла
  const file = watch('songPath')

  useEffect(() => {
    setValue('collaboratorIds', []);
  }, [setValue]);
  

  // Функция для обработки отправки формы
  const onSubmit = useCallback(async (data) => {
    if (!data.genreId) {
      setState((prev) => ({...prev, toast: { type: 'error', message: 'Необходимо выбрать жанр'}}));
      return;
    }
    if (!data.titleSong) {
      setState((prev) => ({...prev, toast: { type: 'error', message: 'Введите название песни'}}));
      return;
    }
    try {
      const variables = {
        singerId: parseInt(currentSingerId, 10),
        genreId: parseInt(data.genreId, 10),
        titleSong: data.titleSong, // перенесено на верхний уровень
        isSingle: data.isSingle !== undefined ? Boolean(data.isSingle) : false,
        releaseDate: data.releaseDate || new Date().toISOString(), // текущая дата по умолчанию
        albumId: data.albumId ? parseInt(data.albumId, 10) : null,
        isMat: Boolean(data.isMat),
        statusSong: false,
        songPath: '',
        file: data.songPath[0] || null,
        collaboratorIds: data.collaboratorIds 
          ? data.collaboratorIds.map(id => parseInt(id, 10)) 
          : [],
      };
      await createSong({
        variables,
        context: {
          headers: {
            'x-apollo-operation-name': 'uploadUserPhoto', 
            Authorization: `Bearer ${Cookies.get('accessToken')}`
          }
        }
      });
      setState((prev) => ({...prev, toast: { type: 'success', message: 'Песня успешно создана!'}}));
      await refetchSongs();
      await refetchGenre();
      await refetchDownloads();
      await recommendedSongsRefetch();
    } catch (error) {
      console.error('Полная ошибка:', error);
      console.error('Сетевая ошибка:', error.networkError);
      console.error('Ошибка GraphQL:', error.graphQLErrors);
      setState((prev) => ({
        ...prev, 
        toast: { 
          type: 'error', 
          message: `Ошибка при создании песни: ${error.message}`
        }
      }));
    }
  }, [currentSingerId, createSong, refetchSongs, refetchGenre, refetchDownloads, recommendedSongsRefetch]);

  // Функция для установки значения isSingle
  const setIsSingle = useCallback((value) => {setState((prev) => ({...prev, isSingle: value }))}, [])

  // Функция для установки значения toast
  const setToast = useCallback((value) => {setState((prev) => ({...prev, toast: value }))}, [])

  return {
    genres, // Список всех жанров
    albums, // Список всех альбомов
    register, // Функция для регистрации полей формы
    handleSubmit, // Функция для обработки отправки формы
    errors, // Ошибки валидации формы
    isSingle: state.isSingle, // Состояние, указывающее, является ли песня синглом
    setIsSingle, // Функция для изменения состояния isSingle
    toast: state.toast, // Сообщение Toast (уведомление)
    setToast, // Функция для установки сообщения Toast
    loading, // Состояние загрузки (true/false)
    onSubmit, // Функция для обработки отправки формы
    setValue,
    watch,
    file, 
    fileInputRef, 
  }
}
