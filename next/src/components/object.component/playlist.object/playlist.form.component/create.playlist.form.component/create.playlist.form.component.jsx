// Импорт hooks из React
import { memo, useEffect, useState } from 'react'
// Hook для создания плейлиста
import { useCreatePlaylist } from '@/common/hooks/object.hook/playlist.hook/useCreatePlaylist'
// Компонент ConfirmationModal
import ConfirmationModal from '../../../../modal.component/modal.confirmation.component/modal.confirmation.component'
// Компонент ButtonComponent
import ButtonComponent from '../../../../ui.component/ui.button.component/ui.button.component'
// Компонент InputComponent
import InputComponent from '../../../../ui.component/ui.input.component/ui.inputComponent'
// Компонент Notification
import Notification from '../../../../ui.component/ui.notification.component/ui.notification.component'
// Массив с конфигурацией полей формы создания плейлиста
import { CREATE_PLAYLIST_ARRAY } from './create.playlist.form.array'
// Style-модуль для изолированных стилей
import styles from './create.playlist.form.module.scss'
// Компонент выпадающего списка
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
import useAuthStore from '@/store/useAuthStore'
import { useQuery } from '@apollo/client'
import DropdownList from '../../../../ui.component/ui.list.dropdown.component/ui.list.dropdown.component'

// Компонент создания плейлиста
const CreatePlaylistForm = () => {
  const [selectedStatus, setSelectedStatus] = useState(null)

  const {
    register, // функция для регистрации полей формы
    handleSubmit, // функция-обертка для submit
    errors, // объект с ошибками валидации
    watch, // хук для отслеживания значений полей формы
    onSubmit, // функция обработки отправки формы
    handleConfirmCreate, // функция, вызываемая при подтверждении создания
    state, // общее состояние формы
    setState, // функция обновления состояния
    setToast, // функция для управления уведомлениями
    loading, // состояние загрузки при отправке формы
    setValue // функция для программного задания значений полей формы
  } = useCreatePlaylist()

  const { user: userAuth } = useAuthStore()
  const userId = userAuth?.id

  // Получаем пользователя из GET_CURRENT_USER
  const { data } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    skip: !userId,
  })

  const userRole = data?.user?.role;

  // Инициализация статуса по умолчанию
  useEffect(() => {
    const statusField = CREATE_PLAYLIST_ARRAY(userRole).find(f => f.id === 'statusPlaylist');
    const initialStatus = statusField.options.find(opt => opt.id === 'public');
    setSelectedStatus(initialStatus);
    setValue('statusPlaylist', initialStatus.id);
  }, [setValue, userRole]);

  return (
    <div className={styles.container}>
      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <h2 className={styles.title}>Создать новый плейлист</h2>

        {/* Контейнер с полями формы */}
        <div className={styles.gridContainer}>
            {CREATE_PLAYLIST_ARRAY(userRole).map(field => (
            <div key={field.id} className={styles.inputWrapper}>
              {/* Текстовое поле (textarea) */}
              {field.type === 'textarea' ? (
                <label className={styles.textareaLabel}>
                  <span className={styles.textareaPlaceholder}>{field.placeholder}</span>
                  <textarea
                    {...register(field.id, field.validation)}
                    className={styles.textarea}
                    rows={4}
                  />
                </label>
              ) : field.type === 'dropdown' ? (
                // Выпадающий список
                <>
                  <label className={styles.label}>{field.label}</label>
                  <DropdownList
                    options={field.options}
                    selectedOption={selectedStatus}
                    setSelectedOption={(option) => {
                      setSelectedStatus(option)
                      setValue(field.id, option.id)
                    }}
                    name={field.id}
                    error={errors[field.id]}
                    className={styles.dropdown}
                  />
                  {errors[field.id] && (
                    <p className={styles.errorMessage}>{errors[field.id].message}</p>
                  )}
                </>
              ) : (
                // Поля ввода (текстовые, числовые и т.д.)
                <>
                  <InputComponent
                    label={field.label}
                    type={field.type}
                    {...register(field.id, field.validation)}
                    value={watch(field.id) || ''}
                    error={errors[field.id]}
                  />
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
          disabled={loading}
        >
          {loading ? 'Создание...' : 'Создать'}
        </ButtonComponent>
      </form>

      {/* Уведомление */}
      <Notification
        toast={state.toast}
        setToast={setToast}
      />

      {/* Модальное окно подтверждения */}
      <ConfirmationModal
        isOpen={state.isModalOpen}
        onClose={() => setState(prev => ({ ...prev, isModalOpen: false }))}
        onConfirm={handleConfirmCreate}
        title="Вы уверены, что хотите создать новый плейлист?"
      />
    </div>
  )
}

export default memo(CreatePlaylistForm)