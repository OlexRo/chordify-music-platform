'use client'

// GraphQL-запрос для получения лайков певцов пользователя
import { GET_ALL_LIKE_SINGER_USER } from '@/graphql/graphql.queries/singer.query'
// GraphQL-запрос для получения данных текущего пользователя
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// Hooks и компоненты из react
import { useState } from 'react'
// Данные для карточек профиля
import { dataCart2, dataCart3 } from '../../../../app/pages/(collection)/profile.page/profile.singer.page/profile.singer.array'
// Hook для добавления страны у певца
import { useAddSingerCountry } from '../country.singer.hook/useAddSingerCountry'
// Hook для удаления страны у певца
import { useDeleteSingerCountry } from '../country.singer.hook/useDeleteSingerCountry'
// Hook для добавления награды певцу
import { useAddSingerAward } from '../../../hooks/object.hook/award.hook/useAddSingerAward'
// Hook для удаления награды у певца
import { useDeleteSingerAward } from '../../../hooks/object.hook/award.hook/useDeleteSingerAward'
// Hook для добавления языка певцу
import { useAddSingerLanguage } from '../../../hooks/object.hook/language.singer.hook/useAddSingerLanguage'
// Hook для удаления языка у певца
import { useDeleteSingerLanguage } from '../../../hooks/object.hook/language.singer.hook/useDeleteSingerLanguage'

// Основной хук для логики профиля
export const useProfileLogic = () => {

  // Состояние открытия/закрытия модального окна управления песнями
  const [isOpenSong, setIsOpenSong] = useState(false)

  // Состояние открытия/закрытия модального окна управления исполнителем
  const [isOpenSinger, setIsOpenSinger] = useState(false)

  // Состояние открытия/закрытия модального окна обновления данных исполнителя
  const [isOpenSingerUpdate, setIsOpenSingerUpdate] = useState(false)

  // Состояние открытия/закрытия модального окна обновления данных пользователя
  const [isOpenUserUpdate, setIsOpenUserUpdate] = useState(false)

  // Состояние открытия/закрытия модального окна смены пароля пользователя
  const [isOpenPasswordUpdate, setIsOpenPasswordUpdate] = useState(false)

  // Состояние открытия/закрытия модального окна создания нового альбома
  const [isOpenCreateAlbum, setIsOpenCreateAlbum] = useState(false)

  // Состояние открытия/закрытия модального окна создания нового плейлиста
  const [isOpenCreatePlaylist, setIsOpenCreatePlaylist] = useState(false)

  // Используем хук для добавления страны
  const {
    isOpenAddCountry,
    selectedCountry,
    countriesData,
    setIsOpenAddCountry,
    setSelectedCountry,
    handleSubmitCountry
  } = useAddSingerCountry()

  // Используем хук для удаления страны
  const { handleDeleteCountry } = useDeleteSingerCountry()

  // Добавляем хуки для работы с языками
  const {
    isOpenAddLanguage,
    selectedLanguage,
    languagesData,
    setIsOpenAddLanguage,
    setSelectedLanguage,
    handleSubmitLanguage
  } = useAddSingerLanguage()

  // Используем хук для удаления языка
  const { handleDeleteLanguage } = useDeleteSingerLanguage()

  // Добавляем хуки для работы с наградами
  const {
    isOpenAddAward,
    selectedAward,
    awardsData,
    setIsOpenAddAward, 
    setSelectedAward,
    handleSubmitAward
  } = useAddSingerAward() 

  // Используем хук для удаления награды
  const { handleDeleteAward } = useDeleteSingerAward()
  
  // Получаем данные авторизованного пользователя
  const { user: authUser } = useAuthStore()

  // ID пользователя
  const userId = authUser?.id

  // Запрос данных текущего пользователя
  const { loading: userLoading, error: userError, data: userData } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    skip: !userId,
  })

  // Запрос данных о лайках певцов
  const { loading: likesLoading, error: likesError, data: likesData } = useQuery(GET_ALL_LIKE_SINGER_USER)

  // Извлекаем информацию о пользователе
  const user = userData?.user

  // Извлекаем информацию о певце
  const singer = user?.Singer?.[0]

  // Получаем страны певца
  const singerCountries = singer?.SingerCountry || []

  // Получаем языки певца
  const singerLanguages = singer?.SingerLanguage || []

  // Получаем награды певца
  const singerAwards = singer?.SingerAward || []

  // Получаем ID певца
  const singerId = singer?.id

  // Подсчет количества песен
  const songsCount = singer?.Song?.length || 0

  // Подсчет количества альбомов
  const albumsCount = singer?.Album?.length || 0

  // Подсчет количества плейлистов
  const playlistsCount = user?.Playlist?.length || 0

  // Подсчет количества подписчиков
  const subscribersCount = singerId
    ? likesData?.findUserAllSingers?.filter(like => 
        like.Singer?.id === singerId && like.flag === true
      ).length || 0
    : 0

  // Подготавливаем данные для второй карточки
  const cart2Data = dataCart2(
    singerCountries, 
    setIsOpenAddCountry, 
    singerLanguages, 
    setIsOpenAddLanguage,
    singerAwards, 
    setIsOpenAddAward
  )

  return {
    isOpenSong, // Флаг открытия окна работы с песнями
    isOpenSinger, // Флаг открытия окна работы с исполнителем
    isOpenSingerUpdate, // Флаг открытия окна обновления данных исполнителя
    isOpenUserUpdate, // Флаг открытия окна обновления данных пользователя
    isOpenPasswordUpdate, // Флаг открытия окна смены пароля
    isOpenCreateAlbum, // Флаг открытия окна создания альбома
    isOpenCreatePlaylist, // Флаг открытия окна создания плейлиста
    isOpenAddCountry, // Флаг открытия окна добавления страны
    isOpenAddLanguage, // Флаг открытия окна добавления языка
    isOpenAddAward, // Флаг открытия окна добавления награды
    selectedCountry, // Выбранная страна для добавления
    selectedLanguage, // Выбранный язык для добавления
    selectedAward, // Выбранная награда для добавления
    user, // Данные текущего пользователя
    singerCountries, // Массив стран, связанных с исполнителем
    singerLanguages, // Массив языков, связанных с исполнителем
    singerAwards, // Массив наград, связанных с исполнителем
    countriesData, // Данные всех доступных стран
    languagesData, // Данные всех доступных языков
    awardsData, // Данные всех доступных наград
    songsCount, // Количество песен исполнителя
    albumsCount, // Количество альбомов исполнителя
    playlistsCount, // Количество плейлистов пользователя
    subscribersCount, // Количество подписчиков исполнителя
    dataCart2: cart2Data, // Данные для второй карточки профиля (страны)
    dataCart3, // Данные для третьей карточки профиля
    userLoading, // Флаг загрузки данных пользователя
    userError, // Ошибка загрузки данных пользователя
    likesLoading, // Флаг загрузки данных о лайках
    likesError, // Ошибка загрузки данных о лайках
    setIsOpenSong, // Управление видимостью окна песен
    setIsOpenSinger, // Управление видимостью окна исполнителя
    setIsOpenSingerUpdate, // Управление видимостью окна обновления исполнителя
    setIsOpenUserUpdate, // Управление видимостью окна обновления пользователя
    setIsOpenPasswordUpdate, // Управление видимостью окна смены пароля
    setIsOpenCreateAlbum, // Управление видимостью окна создания альбома
    setIsOpenCreatePlaylist, // Управление видимостью окна создания плейлиста
    setIsOpenAddCountry, // Управление видимостью окна добавления страны
    setIsOpenAddLanguage, // Управление видимостью окна добавления языка
    setIsOpenAddAward, // Управление видимостью окна добавления награды
    setSelectedCountry, // Установка выбранной страны
    setSelectedLanguage, // Установка выбранного языка
    setSelectedAward, // Установка выбранной награды
    handleSubmitCountry, // Обработчик добавления страны
    handleSubmitLanguage, // Обработчик добавления языка
    handleSubmitAward, // Обработчик добавления награды
    handleDeleteCountry: (countryId) => singerId && handleDeleteCountry(singerId, countryId), // Обработчик удаления страны
    handleDeleteLanguage: (languageId) => singerId && handleDeleteLanguage(singerId, languageId), // Обработчик удаления языка
    handleDeleteAward: (awardId) => singerId && handleDeleteAward(singerId, awardId), // Обработчик удаления награды
  }
}