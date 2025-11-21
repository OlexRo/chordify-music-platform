// Импорт hooks из React
import { memo } from 'react'
// Компонент InputComponent
import InputComponent from '@/components/ui.component/ui.input.component/ui.inputComponent'
// Компонент Notification
import Notification from '@/components/ui.component/ui.notification.component/ui.notification.component'
// Компонент ConfirmationModal
import ConfirmationModal from '@/components/modal.component/modal.confirmation.component/modal.confirmation.component'
// Style-модуль для изолированных стилей
import styles from './update.user.form.module.scss'
// Hook для обновления пользователя
import { useUpdateUser } from '@/common/hooks/object.hook/user.hook/useUpdateUser'
// Компонент ButtonComponent
import ButtonComponent from '@/components/ui.component/ui.button.component/ui.button.component'
// Массив для полей формы обновления пользователя
import { UPDATE_USER_ARRAY } from './update.user.form.array'
// Иконки для веб-приложения
import { FaCheckCircle, FaUpload } from 'react-icons/fa'

// Компонент формы обновления пользователя
const UpdateUserForm = () => {

  // Используем hook для обновления пользователя
  const {
    register, // функция для регистрации полей формы
    handleSubmit, // функция-обертка для submit
    errors, // объект с ошибками валидации
    watch, // хук для отслеживания значений полей формы
    file, // состояние для загруженных файлов
    fileInputRef, // реф для input type='file'
    onSubmit, // функция обработки отправки формы
    handleConfirmUpdate, // функция, вызываемая при подтверждении обновления
    state, // общее состояние формы 
    setState, // функция обновления состояния
    setToast, // функция для управления уведомлениями
    userLoading, // состояние загрузки пользователя
    userError, // ошибка при загрузке пользователя
    loading // состояние загрузки при отправке формы
  } = useUpdateUser()

  // Вывод загрузки
  if (userLoading) return <div>Загрузка...</div>

  // Вывод ошибки загрузки
  if (userError) return <div>Ошибка загрузки данных пользователя</div>

  return (
    <div className={styles.container}>
      {/* Форма обновления пользователя */}
      <form 
        onSubmit={handleSubmit(onSubmit)}
        className={styles.form}
      >
        {/* Заголовок формы */}
        <h2 className={styles.title}>
          Обновить данные пользователя
        </h2>

        {/* Блок полей формы */}
        <div className={styles.fullWidthSection}>
          {UPDATE_USER_ARRAY.map(field => (
            <div 
              key={field.id} 
              className={styles.inputWrapper}
            >
              {/* Поле для загрузки файла */}
              {field.type === 'file' ? (
                <>
                  {/* Стилизованный input для загрузки файла */}
                  <label className={styles.fileLabel}>
                    <input
                      type={field.type}
                      accept={field.accept}
                      {...register(field.id)}
                      ref={(e) => {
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

                  {/* Иконка подтверждения, если файл добавлен */}
                  {file?.length > 0 && (
                    <div className={styles.fileAdded}>
                      <FaCheckCircle className={styles.checkIcon} />
                      <span>Файл добавлен</span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* Поля для текста, email и т.д. */}
                  <InputComponent
                    label={field.label}
                    {...register(field.id, field.validation)}
                    value={watch(field.id)}
                  />

                  {/* Вывод сообщения об ошибке */}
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
          type='submit'
          className={styles.submitButton}
          fullWidth
          disabled={loading}
        >
          {loading ? 'Обновление...' : 'Обновить пользователя'}
        </ButtonComponent>
      </form>

      {/* Уведомление после отправки */}
      <Notification
        toast={state.toast}
        setToast={setToast}
      />

      {/* Модальное окно подтверждения действия */}
      <ConfirmationModal
        isOpen={state.isModalOpen}
        onClose={() => setState(prev => ({ ...prev, isModalOpen: false }))}
        onConfirm={handleConfirmUpdate}
        title='Вы уверены, что хотите обновить данные пользователя?'
      />
    </div>
  )
}

export default memo(UpdateUserForm)