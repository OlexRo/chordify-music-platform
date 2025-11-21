'use client'

// Импорт GraphQL запроса для получения жанра по ID
import { GET_GENRE_BY_ID } from '@/graphql/graphql.queries/genre.query'
// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'
// Apollo Client для выполнения GraphQL запросов
import { useQuery } from '@apollo/client'
// Импорт hooks из React
import { memo, useEffect, useMemo, useRef } from 'react'
// Работа с react-hook-form
import { useForm } from 'react-hook-form'
// Иконки из react-icons
import { FaCheckCircle, FaUpload } from 'react-icons/fa'
// Hook для обновления жанра
import { useUpdateGenre } from '@/common/hooks/object.hook/genre.hook/useUpdateGenre'
// Компонент ConfirmationModal
import ConfirmationModal from '../../../../modal.component/modal.confirmation.component/modal.confirmation.component'
// Компонент ButtonComponent
import ButtonComponent from '../../../../ui.component/ui.button.component/ui.button.component'
// Компонент InputComponent
import InputComponent from '../../../../ui.component/ui.input.component/ui.inputComponent'
// Компонент Notification
import Notification from '../../../../ui.component/ui.notification.component/ui.notification.component'
// Массив полей формы обновления жанра
import { UPDATE_GENRE_ARRAY } from './form.update.genre.array'
// Стили компонента
import styles from './form.update.genre.module.scss'

// Компонент для обновления жанра
const UpdateGenreForm = ({ genreId }) => { 

  // Получаем текущего пользователя из Zustand store
  const { user } = useAuthStore()
  
  // Мемоизируем ID пользователя
  const userId = useMemo(() => user?.id, [user])

  // Запрос для получения данных жанра по ID
  const { data, loading: genreLoading } = useQuery(GET_GENRE_BY_ID, {
    variables: { genreId: parseInt(genreId) },
    skip: !genreId // Пропускаем запрос если нет genreId
  })

  // Извлекаем данные жанра из ответа
  const genre = data?.genre

  // Инициализация формы с react-hook-form
  const {
    register, // функция регистрации полей формы
    handleSubmit, // обработчик отправки формы
    formState: { errors }, // объект ошибок валидации
    watch, // отслеживание значений полей
    reset // сброс значений формы
  } = useForm()

  // Сбрасываем значения формы при получении данных жанра
  useEffect(() => {
    if (genre) {
      reset({
        titleGenre: genre?.titleGenre || '',
        descriptionGenre: genre?.descriptionGenre || '',
        photoPath: genre?.photoPath || '',
      })
    }
  }, [genre, reset])

  // Ссылка на input файла
  const fileInputRef = useRef(null)
  // Отслеживаем значение файла в форме
  const file = watch('file')

  // Используем hook для обновления жанра
  const {
    state, // состояние формы и уведомлений
    onSubmit, // обработчик отправки формы
    handleConfirmUpdate, // подтверждение обновления
    setToast, // управление уведомлениями
    loading: updateLoading, // состояние загрузки
    setState // обновление состояния
  } = useUpdateGenre(genreId)

  // Состояния загрузки
  if (genreLoading) return <div>Загрузка данных жанра...</div>
  if (!genre) return <div>Жанр не найден</div>

  return (
    <div className={styles.container}>
      {/* Форма для обновления жанра */}
      <form
        onSubmit={handleSubmit((data) => onSubmit(data, userId))}
        className={styles.form}
      >
        <h2 className={styles.title}>Обновить жанр</h2>

        {/* Блок с полями формы */}
        <div className={styles.fullWidthSection}>
          {UPDATE_GENRE_ARRAY.map((field) => (
            <div key={field.id} className={styles.inputWrapper}>
              {field.type === 'file' ? (
                <>
                  {/* Поле для загрузки файла */}
                  <label className={styles.fileLabel}>
                    <input
                      type="file"
                      accept={field.accept}
                      {...register(field.id, field.validation)}
                      ref={(e) => {
                        register(field.id).ref(e)
                        fileInputRef.current = e
                      }}
                      className={styles.hiddenFileInput}
                    />
                    <span className={styles.fileCustomInput}>
                      <FaUpload className={styles.uploadIcon} />
                      {fileInputRef.current?.files?.[0]?.name || 'Выберите новое изображение'}
                    </span>
                  </label>

                  {/* Индикатор успешной загрузки файла */}
                  {file?.length > 0 && (
                    <div className={styles.fileAdded}>
                      <FaCheckCircle className={styles.checkIcon} />
                      <span>Файл добавлен</span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* Текстовые поля формы */}
                  <InputComponent
                    label={field.label}
                    {...register(field.id, field.validation)}
                    value={watch(field.id) || ''}
                  />
                  {/* Отображение ошибок валидации */}
                  {errors[field.id] && (
                    <p className={styles.errorMessage}>{errors[field.id].message}</p>
                  )}
                </>
              )}
            </div>
          ))}
        </div>

        {/* Кнопка отправки формы */}
        <ButtonComponent
          type="submit"
          className={styles.submitButton}
          fullWidth
          disabled={updateLoading}
        >
          {updateLoading ? 'Обновление...' : 'Обновить жанр'}
        </ButtonComponent>
      </form>

      {/* Компонент уведомлений */}
      <Notification toast={state.toast} setToast={setToast} />

      {/* Модальное окно подтверждения */}
      <ConfirmationModal
        isOpen={state.isModalOpen}
        onClose={() => setState((prev) => ({ ...prev, isModalOpen: false }))}
        onConfirm={handleConfirmUpdate}
        title="Вы уверены, что хотите обновить этот жанр?"
      />
    </div>
  )
}

export default memo(UpdateGenreForm)