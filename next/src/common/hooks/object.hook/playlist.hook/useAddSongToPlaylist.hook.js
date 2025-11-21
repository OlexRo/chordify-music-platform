// Импорт hooks из React
import { useCallback, useState } from 'react'
// Работа с GraphQL
import { useMutation, useQuery } from '@apollo/client'
// Hook для работы с формами
import { useForm } from 'react-hook-form'
// Работа с cookie
import Cookies from 'js-cookie'
// GraphQL-запрос для получения всех песен
import { GET_ALL_SONGS } from '@/graphql/graphql.queries/song.query'
// GraphQL-мутация для добавления песни в плейлист
import { CREATE_SONG_IN_PLAYLIST } from '@/graphql/graphql.mutations/playlist.mutation'
// GraphQL-запрос для получения всех плейлистов
import { GET_ALL_PLAYLISTS, GET_ID_PLAYLISTS } from '../../../../graphql/graphql.queries/playlist.query'

// Hook для добавления песни в плейлист
export const useAddSongToPlaylist = (playlistId, onClose) => {
	
	// Инициализация формы с использованием react-hook-form
	const {
		register,
		handleSubmit,
		watch,
		setValue,
		formState: { errors }
	} = useForm()
	
	// Состояние компонента
	const [state, setState] = useState({
		isModalOpen: false, // Флаг открытия модального окна подтверждения
		toast: null, // Сообщение Toast (уведомление)
		selectedSong: null // Выбранная песня
	})
	
	// Запрос на получение всех песен
	const { data: songsData, loading: songsLoading } = useQuery(GET_ALL_SONGS, {
		context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
	})
	
	// Запрос на получение всех плейлистов с возможностью повторного запроса
	const { refetch: playlistSongsRefetch } = useQuery(GET_ALL_PLAYLISTS, {
		context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
	})
	
	// Мутация для добавления песни в плейлист
	const [createPlaylistSong, { loading: mutationLoading }] = useMutation(CREATE_SONG_IN_PLAYLIST, {
		context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
	})
	
	const { data: playlistData, refetch: refetchPlaylist } = useQuery(GET_ID_PLAYLISTS, {
		variables: { playlistId: Number(playlistId) },
		context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
		skip: !playlistId
	});

  // Получаем ID песен, которые уже есть в плейлисте
  const existingSongIds = playlistData?.findPlaylist?.PlaylistSong?.map(
    playlistSong => playlistSong.Song.id
  ) || [];

  // Подготовка данных для выбора песен, исключая уже добавленные
  const songs = songsData?.songs || [];
  const songOptions = songs
    .filter(song => !existingSongIds.includes(song.id)) // фильтруем песни
    .map(song => ({
      id: song.id,
      title: `${song.titleSong} - ${song.Singer?.singerName || 'Неизвестный исполнитель'}`
    }));
	
	// Обработчик подтверждения добавления песни в плейлист
	const handleConfirmAdd = useCallback(async () => {
		try {
			const formData = watch()
			await createPlaylistSong({
				variables: {
					songId: parseInt(formData.songId),
					playlistId: parseInt(playlistId)
				}
			});
			// Обновляем данные плейлистов после успешного добавления
			await playlistSongsRefetch()
			await refetchPlaylist()
			setState(prev => ({
				...prev,
				isModalOpen: false,
				toast: { show: true, type: 'success', message: 'Песня успешно добавлена в плейлист!'}
			}))
		} catch (error) {
			setState(prev => ({
				...prev,
				isModalOpen: false,
				toast: { show: true, type: 'error', message: `Ошибка: ${error.message}`}
			}))
		}
	}, [watch, createPlaylistSong, playlistId, playlistSongsRefetch, refetchPlaylist])
	
	// Обработчики состояния
	const setToast = useCallback((toast) => {
		setState(prev => ({ ...prev, toast }))
	}, [])
	
	// Установка выбранной песни
const setSelectedSong = useCallback((song) => {
  if (!song) return; // или if (!song?.id) return;
  setValue('songId', song.id)
  setState(prev => ({ ...prev, selectedSong: song }))
}, [setValue])
	
	// Основной обработчик отправки формы
	const onSubmit = useCallback(() => {
		setState(prev => ({ ...prev, isModalOpen: true }))
	}, [])
	
	return {
		register, // Функция для регистрации полей формы
		handleSubmit, // Функция для обработки отправки формы
		errors, // Ошибки валидации формы
		setValue, // Функция для установки значений полей формы
		watch, // Функция для отслеживания значений полей формы
		songsLoading, // Состояние загрузки списка песен (true/false)
		loading: mutationLoading, // Состояние загрузки мутации (true/false)
		songOptions, // Список песен для выбора
		selectedSong: state.selectedSong, // Выбранная песня
		isModalOpen: state.isModalOpen, // Флаг открытия модального окна подтверждения
		toast: state.toast, // Сообщение Toast (уведомление)
		onSubmit, // Функция для обработки отправки формы
		handleConfirmAdd, // Функция для подтверждения добавления песни
		setSelectedSong, // Функция для установки выбранной песни
		setToast, // Функция для установки сообщения Toast
		setIsModalOpen: (value) => setState(prev => ({...prev, isModalOpen: value})) // Функция для управления состоянием модального окна
	}
}