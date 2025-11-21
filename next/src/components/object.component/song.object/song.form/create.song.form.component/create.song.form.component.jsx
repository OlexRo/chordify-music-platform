'use client'

// Импорт hooks из React
import { memo, useCallback, useState } from 'react'
// Hook для создания песни
import { useCreateSong } from '@/common/hooks/object.hook/song.hook/useCreateSong'
// Компонент ButtonComponent
import ButtonComponent from '../../../../ui.component/ui.button.component/ui.button.component'
// Компонент InputComponent
import InputComponent from '../../../../ui.component/ui.input.component/ui.inputComponent'
// Компонент DropdownList
import DropdownList from '../../../../ui.component/ui.list.dropdown.component/ui.list.dropdown.component'
// Компонент Notification
import Notification from '../../../../ui.component/ui.notification.component/ui.notification.component'
// Массив для полей формы создания песни
import { CREATE_SONG_ARRAY } from './create.song.form.array.js'
// Style-модуль для изолированных стилей
import styles from './create.song.form.module.scss'
// Иконки для веб-приложения
// Компонент модального окна подтверждения
import ConfirmationModal from '@/components/modal.component/modal.confirmation.component/modal.confirmation.component'
import { GET_ALL_SINGER } from '@/graphql/graphql.queries/singer.query'
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
import useAuthStore from '@/store/useAuthStore'
import { useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useEffect, useMemo } from 'react'
import MultiSelectDropdown from '../../../../ui.component/MultiSelectDropdown/MultiSelectDropdown'

// Компонент создания песни
const CreateSongForm = () => {
  // Получение данных и методов из хука создания песни
  const {
    genres, // список жанров
    albums, // список альбомов
    register, // функция для регистрации полей формы
    handleSubmit, // функция-обертка для submit
    errors, // объект с ошибками валидации
    isSingle, // состояние - является ли песня синглом
    setIsSingle, // функция изменения состояния isSingle
    toast, // состояние уведомления
    setToast, // функция управления уведомлениями
    loading, // состояние загрузки
    onSubmit, // функция обработки отправки формы
    setValue, // функция установки значений полей
    watch, // хук для отслеживания значений полей формы
    file, // загруженный аудиофайл
    fileInputRef, // реф для input type='file'
  } = useCreateSong()

    // Текущий пользователь из Zustand
    const { user } = useAuthStore()
  
    // Получаем userId из Zustand
    const userId = user?.id

  // Состояние для модального окна подтверждения
  const [showConfirmation, setShowConfirmation] = useState(false)
  // Состояние для данных формы перед подтверждением
  const [formData, setFormData] = useState(null)

  // Состояния для выбранных значений в dropdown
  const [selectedGenre, setSelectedGenre] = useState(genres[0] || null)
  const [selectedAlbum, setSelectedAlbum] = useState(() => {
  // Проверяем, есть ли сохраненное значение в форме
  const savedAlbumId = watch('albumId');
  if (savedAlbumId && albums.length > 0) {
    const foundAlbum = albums.find(a => a.id === Number(savedAlbumId));
    return foundAlbum ? { 
      id: foundAlbum.id, 
      title: foundAlbum.titleAlbum 
    } : null;
  }
  // Возвращаем первый альбом или null
  return albums.length > 0 ? { 
    id: albums[0].id, 
    title: albums[0].titleAlbum 
  } : null;
});

  // Получение массива полей формы
  const formFields = CREATE_SONG_ARRAY

  // Группировка полей по 2 в строку
  const groupedFields = formFields
    .filter(field => field.gridClass === 'halfWidth')
    .reduce((acc, curr, index, arr) => {
      if (index % 2 === 0) acc.push(arr.slice(index, index + 2))
      return acc
    }, [])

  // Обработчик отправки формы
  const handleFormSubmit = useCallback((data) => {
    setFormData(data)
    setShowConfirmation(true)
  }, [])

  // Обработчик подтверждения создания песни
  const handleConfirm = useCallback(() => {
    setShowConfirmation(false)
    onSubmit(formData)
  }, [formData, onSubmit])

  // Обработчик отмены подтверждения
  const handleCancel = useCallback(() => {
    setShowConfirmation(false)
  }, [])

  useEffect(() => {
  if (albums.length > 0 && !selectedAlbum) {
    setSelectedAlbum({ 
      id: albums[0].id, 
      title: albums[0].titleAlbum 
    });
    setValue('albumId', albums[0].id);
  }
}, [albums, selectedAlbum, setValue]);

useEffect(() => {
  if (genres.length > 0 && !selectedGenre) {
    const firstGenre = genres[0];
    setSelectedGenre({ 
      id: firstGenre.id, 
      title: firstGenre.titleGenre 
    });
    setValue('genreId', firstGenre.id);
  }

  if (albums.length > 0 && !selectedAlbum) {
    setSelectedAlbum({ 
      id: albums[0].id, 
      title: albums[0].titleAlbum 
    });
    setValue('albumId', albums[0].id);
  }
}, [genres, albums, selectedGenre, selectedAlbum, setValue]);

  // Запрос на получение текущего пользователя
  const {data: currentUserData} = useQuery(GET_CURRENT_USER, {
    variables: {userId},
    context: {headers: { Authorization: `Bearer ${Cookies.get('accessToken')}`}}
  })

  // Получение данных текущего пользователя
  const currentUser = currentUserData?.user

  // Получение id певца текущего пользователя
  const currentSingerId = currentUser?.Singer?.[0]?.id

  // In your CreateSongForm component:
  const { data: singersData } = useQuery(GET_ALL_SINGER);
  const singers = singersData?.singers || [];

  // Filter out current singer from collaborators list
  const availableCollaborators = useMemo(() => {
    return singers.filter(singer => singer.id !== currentSingerId);
  }, [singers, currentSingerId]);


  return (
    <div className={styles.container}>
      <form onSubmit={handleSubmit(handleFormSubmit)} className={styles.form}>
        <h2 className={styles.title}>Создание новой песни</h2>

        {/* Основная сетка формы */}
        <div className={styles.gridContainer}>
          {groupedFields.map((group, i) => (
            <div key={`group-${i}`} className={styles.gridRow}>
              {group.map(field => (
                <div key={`field-${field.id}`} className={styles.inputWrapper}>
                  {/* Рендер dropdown для жанра/альбома */}
                  {field.type === 'dropdown' ? (
                    <div className='mb-[30px]'>
                      <label className={styles.label}>
                        {field.label}
                      </label>
                      <DropdownList
                        options={
                          field.id === 'genreId' 
                            ? genres.map(g => ({ id: g.id, title: g.titleGenre })) 
                            : albums.map(a => ({ 
                                id: a.id, 
                                title: a.titleAlbum,
                                __typename: a.__typename 
                              }))
                        }
                        selectedOption={field.id === 'genreId' ? selectedGenre : selectedAlbum}
                        setSelectedOption={(option) => {
                          if (field.id === 'genreId') {
                            if (!option) {
                              const firstGenre = genres[0];
                              setSelectedGenre(firstGenre ? { 
                                id: firstGenre.id, 
                                title: firstGenre.titleGenre 
                              } : null);
                              setValue('genreId', firstGenre?.id || null);
                            } else {
                              setSelectedGenre(option);
                              setValue('genreId', option.id);
                            }
                          } else {
                            setSelectedAlbum(option);
                            setValue('albumId', option?.id || null);
                          }
                        }}
                        name={field.id}
                        error={errors[field.id]}
                        disabled={field.id === 'albumId' && isSingle}
                        className={`${styles.dropdown} ${
                          field.id === 'albumId' && isSingle ? styles.disabled : ''
                        }`}
                      />
                      {errors[field.id] && (
                        <p className={styles.errorMessage}>{errors[field.id].message}</p>
                      )}
                    </div>
                  ) :
                  field.type === 'multiselect' ? (
                    <div className='mb-[30px]'>
                      <label className={styles.label}>{field.label}</label>
                      <MultiSelectDropdown
                        options={availableCollaborators.map(s => ({ 
                          id: s.id, 
                          title: s.nickName 
                        }))}
                        selectedOptions={
                          (watch('collaboratorIds') || [])
                            .map(id => availableCollaborators.find(c => c.id === id))
                            .filter(Boolean)
                            .map(c => ({ id: c.id, title: c.nickName }))
                        }
                        onChange={(selected) => {
                          // Добавьте проверку, что это именно выбор пользователя
                          if (selected.length !== (watch('collaboratorIds')?.length || 0)) {
                            setValue('collaboratorIds', selected.map(opt => opt.id), {
                              shouldValidate: true,
                              shouldDirty: true,
                              shouldTouch: true
                            });
                          }
                        }}
                        placeholder="Выберите соавторов"
                      />
                      {errors[field.id] && (
                        <p className={styles.errorMessage}>{errors[field.id].message}</p>
                      )}
                    </div>
                  ) : field.type === 'date' ? (
                    <label className={styles.dateLabel}>
                      <span className={styles.dateLabelText}>{field.label}</span>
                      <InputComponent
                        type={field.type}
                        max={new Date().toISOString().split('T')[0]}
                        {...register(field.id, field.validation)}
                        error={errors[field.id]}
                        value={watch(field.id) || ''}
                      />
                    </label>
                  ) : field.type === 'checkbox-group' ? (
                    // Рендер группы чекбоксов
                    <div className={styles.checkboxGroup}>
                      {field.checkboxes.map(checkbox => (
                        <label key={`checkbox-${checkbox.id}`} className={styles.checkboxLabel}>
                          <input
                            type="checkbox"
                            {...register(checkbox.id)}
                            onChange={e => checkbox.id === 'isSingle' && setIsSingle(e.target.checked)}
                            className={styles.checkboxInput}
                          />
                          <span className={styles.checkboxCustom}>{checkbox.label}</span>
                        </label>
                      ))}
                    </div>
                  ) : field.type === 'file' ? (
                    <>
                      <label className={styles.fileLabel}>
                        <input
                          type={field.type}
                          accept={field.accept}
                          {...register(field.id)}
                          ref={e => {
                            register(field.id).ref(e)
                            fileInputRef.current = e
                          }}
                          className={styles.hiddenFileInput}
                        />
                        <span className={styles.fileCustomInput}>
                          {fileInputRef.current?.files?.[0]?.name || 'Выберите файл'}
                        </span>
                      </label>
                      {file?.length > 0 && (
                        <div className={styles.fileAdded}>
                          <span>Файл добавлен</span>
                        </div>
                      )}
                    </>
                  ) : (
                    // Рендер обычного input поля
                    <InputComponent
                      label={field.label}
                      {...register(field.id, field.validation)}
                      error={errors[field.id]}
                      value={watch(field.id) || ''}
                      className='mt-[45px]'
                    />
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Кнопка отправки формы */}
        <ButtonComponent
          type="submit"
          className={styles.submitButton}
          fullWidth
          disabled={loading}
        >
          {loading ? 'Создание...' : 'Создать песню'}
        </ButtonComponent>
      </form>

      {/* Модальное окно подтверждения */}
      <ConfirmationModal
        isOpen={showConfirmation}
        onClose={handleCancel}
        onConfirm={handleConfirm}
        title="Подтверждение создания песни"
        confirmText="Создать"
        cancelText="Отмена"
      />

      {/* Компонент уведомлений */}
      <Notification toast={toast} setToast={setToast} />
    </div>
  )
}

export default memo(CreateSongForm)