import { SONG_UPDATE, UPLOAD_PHOTO_SONG_MUTATION } from '@/graphql/graphql.mutations/song.mutations'
import { GET_ALL_ALBUM } from '@/graphql/graphql.queries/album.query'
import { GET_ALL_GENRES } from '@/graphql/graphql.queries/genre.query'
import { GET_ALL_SINGER } from '@/graphql/graphql.queries/singer.query'
import { GET_SONG_BY_ID } from '@/graphql/graphql.queries/song.query'
import { useMutation, useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useCallback, useMemo, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'

export const useUpdateSong = (songId, refetchSongs) => {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
  defaultValues: {
    titleSong: '',
    isSingle: false,
    releaseDate: new Date().toISOString(),
    genreId: '',
    albumId: '',
    isMat: false,
    statusSong: false,
    collaboratorIds: []
  }
})
  const fileInputRef = useRef(null)

  const [state, setState] = useState({
    isSingle: false,
    toast: null,
    loading: false,
  })

  const { data: songData } = useQuery(GET_SONG_BY_ID, {
    variables: { songId: Number(songId) },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  const { data: genresData } = useQuery(GET_ALL_GENRES)
  const { data: singersData } = useQuery(GET_ALL_SINGER)
  const currentSingerId = songData?.song?.singerId
  const { data: albumsData } = useQuery(GET_ALL_ALBUM)

  const albums = useMemo(() => {
    return (albumsData?.albums || []).filter(album => 
      album.Singer?.id === currentSingerId
    ).map(a => ({
      id: a.id,
      title: a.titleAlbum
    }))
  }, [albumsData?.albums, currentSingerId])

  const singers = useMemo(() => {
    return singersData?.singers || []
  }, [singersData?.singers])

  const [updateSongMutation] = useMutation(SONG_UPDATE)
  const [uploadPhotoSongMutation] = useMutation(UPLOAD_PHOTO_SONG_MUTATION, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  const [photoFile, setPhotoFile] = useState(null)
  const photoInputRef = useRef(null)

  const handlePhotoUpload = useCallback(async () => {
    if (!photoFile) {
      setState(prev => ({
        ...prev,
        toast: { type: 'error', message: 'Файл не выбран' }
      }))
      return
    }
    try {
      setState(prev => ({ ...prev, loading: true }))
      await uploadPhotoSongMutation({
        variables: {
          songId: Number(songId),
          file: photoFile
        },
        context: {
          headers: {
            'x-apollo-operation-name': 'uploadSingerPhoto',
            Authorization: `Bearer ${Cookies.get('accessToken')}`,
          }
        }
      })
      
      setState(prev => ({
        ...prev,
        toast: { type: 'success', message: 'Фото успешно загружено!' },
        loading: false
      }))
      setPhotoFile(null)
      if (photoInputRef.current) {
        photoInputRef.current.value = ''
      }
      await refetchSongs()
    } catch (error) {
      console.error('Ошибка при загрузке фото:', error)
      setState(prev => ({
        ...prev,
        toast: { 
          type: 'error', 
          message: error.message || 'Ошибка при загрузке фото' 
        },
        loading: false
      }))
    }
  }, [photoFile, refetchSongs, songId, uploadPhotoSongMutation])

  const onSubmit = useCallback(async (data) => {
  try {
    setState(prev => ({ ...prev, loading: true }))
    
    // Проверка обязательных полей
    if (!data.titleSong || !data.releaseDate) {
      setState(prev => ({
        ...prev,
        toast: { type: 'error', message: 'Заполните все обязательные поля' },
        loading: false
      }))
      return
    }

    const variables = {
      songId: Number(songId),
      singerId: songData.song.singerId,
      genreId: Number(data.genreId),
      albumId: data.isSingle ? null : (data.albumId ? Number(data.albumId) : null),
      titleSong: data.titleSong,
      isSingle: Boolean(data.isSingle),
      releaseDate: new Date(data.releaseDate).toISOString(), 
      isMat: Boolean(data.isMat),
      statusSong: data.statusSong || songData.song.statusSong,
      collaboratorIds: data.collaboratorIds || []
    }

      if (data.songFile) {
        variables.file = data.songFile
      }

      await updateSongMutation({
        variables,
        context: {
          headers: {
            'x-apollo-operation-name': 'uploadUserPhoto',
            Authorization: `Bearer ${Cookies.get('accessToken')}`
          }
        }
      })

      setState(prev => ({
        ...prev,
        toast: { type: 'success', message: 'Песня успешно обновлена!' },
        loading: false
      }))
      
      await refetchSongs()
    } catch (error) {
      console.error('Ошибка при обновлении песни:', error)
      setState(prev => ({
        ...prev,
        toast: { type: 'error', message: 'Ошибка при обновлении песни' },
        loading: false
      }))
    }
  }, [songId, songData, updateSongMutation, refetchSongs])

  const setIsSingle = useCallback((value) => {
    setState(prev => ({ ...prev, isSingle: value }))
  }, [])

  const setToast = useCallback((value) => {
    setState(prev => ({ ...prev, toast: value }))
  }, [])

  return {
    genres: genresData?.genres?.map(g => ({ 
      id: g.id, 
      title: g.titleGenre 
    })) || [],
    albums,
    singers,
    register,
    handleSubmit,
    errors,
    isSingle: state.isSingle,
    setIsSingle,
    toast: state.toast,
    setToast,
    loading: state.loading,
    onSubmit,
    setValue,
    watch,
    fileInputRef,
    songData: songData?.song,
    photoFile,
    setPhotoFile,
    photoInputRef,
    handlePhotoUpload,
    currentSingerId,
  }
}