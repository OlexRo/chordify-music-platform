// Импорт hooks из React
import { memo, useMemo, useRef } from 'react'
// Использование react-hook-form
import { useForm } from 'react-hook-form'
// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'
// Hook для создания альбома
import { useCreateAlbum } from '@/common/hooks/object.hook/album.hook/useCreateAlbum'
// Компонент ConfirmationModal
import ConfirmationModal from '@/components/modal.component/modal.confirmation.component/modal.confirmation.component'
// Компонент ButtonComponent
import ButtonComponent from '@/components/ui.component/ui.button.component/ui.button.component'
// Компонент InputComponent
import InputComponent from '@/components/ui.component/ui.input.component/ui.inputComponent'
// Компонент Notification
import Notification from '@/components/ui.component/ui.notification.component/ui.notification.component'
// Массив для полей формы создания альбома
import { CREATE_ALBUM_ARRAY } from './form.create.album.array'
// Style-модуль для изолированных стилей
import styles from './form.create.album.module.scss'
// Иконки для веб-приложения
import { FaCheckCircle, FaUpload } from 'react-icons/fa'

// Компонент создания альбома
const CreateAlbumForm = ({ refetchAlbums }) => {

  // Текущий пользователь из Zustand
  const { user } = useAuthStore()

  // Получаем ID текущего пользователя через useMemo
  const userId = useMemo(() => user?.id, [user])

  // Используем react-hook-form для управления формой
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm()
  
  // Ссылка на file input для возможности программного взаимодействия
  const fileInputRef = useRef(null)

  // Наблюдение за полем file (фото альбома)
  const file = watch('file')

  // Используем hook для создания альбома
  const { state, onSubmit, handleConfirmCreate, setToast, setState } = useCreateAlbum(refetchAlbums)

  return (
    <div className={styles.container}>
      {/* Форма для создания альбома */}
      <form
        onSubmit={handleSubmit((data) => onSubmit(data, userId))}
        className={styles.form}
      >
        <h2 className={styles.title}>
          Создать новый альбом
        </h2>

        {/* Поля с классом halfWidth */}
        <div className={styles.inputsColumn}>
          {CREATE_ALBUM_ARRAY.filter(field => field.gridClass === 'halfWidth').map(field => (
            <div key={field.id} className={styles.inputWrapper}>
              {/* Поле типа date оформляется по-другому */}
              {field.type === 'date' ? (
                <label className={styles.dateLabel}>
                  <span className={styles.dateLabelText}>{field.label}</span>
                  <InputComponent
                    type={field.type}
                    {...register(field.id, field.validation)}
                    value={watch(field.id) || ''}
                  />
                </label>
              ) : (
                <>
                  {/* Стандартное поле */}
                  <InputComponent
                    label={field.label}
                    {...register(field.id, field.validation)}
                    value={watch(field.id) || ''}
                  />
                  {/* Отображение ошибки, если она есть */}
                  {errors[field.id] && (
                    <p className={styles.errorMessage}>{errors[field.id].message}</p>
                  )}
                </>
              )}
            </div>
          ))}
        </div>

        {/* Поля с классом fullWidth */}
        <div className={styles.fullWidthSection}>
          {CREATE_ALBUM_ARRAY.filter(f => f.gridClass === 'fullWidth').map(field => (
            <div 
              key={field.id} 
              className={styles.inputWrapper}
            >
              {/* Поле типа textarea */}
              {field.type === 'textarea' ? (
                <label className={styles.textareaLabel}>
                  <span className={styles.textareaPlaceholder}>{field.placeholder}</span>
                  <textarea
                    {...register(field.id, field.validation)}
                    className={styles.textarea}
                    rows={4}
                  />
                </label>
              ) : field.type === 'file' ? (
                <>
                  {/* Поле для загрузки файла */}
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
                      <FaUpload className={styles.uploadIcon} />
                      {fileInputRef.current?.files?.[0]?.name || 'Выберите файл'}
                    </span>
                  </label>

                  {/* Отображение иконки подтверждения, если файл добавлен */}
                  {file?.length > 0 && (
                    <div className={styles.fileAdded}>
                      <FaCheckCircle className={styles.checkIcon} />
                      <span>Файл добавлен</span>
                    </div>
                  )}
                </>
              ) : null}
            </div>
          ))}
        </div>

        {/* Кнопка отправки формы */}
        <ButtonComponent
          type='submit'
          className={styles.submitButton}
          fullWidth
          disabled={state.isLoading}
        >
          {state.isLoading ? 'Создание...' : 'Создать'}
        </ButtonComponent>
      </form>

      {/* Уведомление о результате */}
      <Notification
        toast={state.toast}
        setToast={setToast}
      />

      {/* Модальное окно подтверждения создания */}
      <ConfirmationModal
        isOpen={state.isModalOpen}
        onClose={() => setState(prev => ({ ...prev, isModalOpen: false }))}
        onConfirm={() => handleConfirmCreate(userId)}
        title='Вы уверены, что хотите создать новый альбом?'
      />
    </div>
  )
}

export default memo(CreateAlbumForm)