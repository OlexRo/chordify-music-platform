'use client'

// Импорт hooks из React
import { memo, useCallback } from 'react'
// Использование react-hook-form
import { useForm } from 'react-hook-form'
// Hook для обновления пароля
import { useUpdatePassword } from '../../../../../common/hooks/auth.hook/update.password.hook/useUpdatePassword'
// Компонент ConfirmationModal
import ConfirmationModal from '../../../../modal.component/modal.confirmation.component/modal.confirmation.component'
// Компонент ButtonComponent
import ButtonComponent from '../../../../ui.component/ui.button.component/ui.button.component'
// Компонент InputComponent
import InputComponent from '../../../../ui.component/ui.input.component/ui.inputComponent'
// Компонент Notification
import Notification from '../../../../ui.component/ui.notification.component/ui.notification.component'
// Массив для полей формы обновления пароля
import { getPasswordFields } from './update.password.form.array'
// Style-модуль для изолированных стилей
import styles from './update.password.form.module.scss'
// Иконки для веб-приложения
import { Eye, EyeOff } from 'lucide-react'

// Компонент для обновления пароля
const UpdatePasswordFormComponent = () => {

  // Инициализация формы через react-hook-form
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setError
  } = useForm()

  // Получение методов и состояния из hook обновления пароля
  const { 
    state, // Общее состояние формы
    onSubmit, // Обработка отправки данных
    handleConfirmUpdate, // Подтверждение обновления пароля
    setToast, // Установка уведомлений
    toggleCurrentPassword, // Переключение отображения текущего пароля
    toggleNewPassword, // Переключение отображения нового пароля
    toggleConfirmPassword // Переключение отображения подтверждения пароля
  } = useUpdatePassword()
  
  // Получение массива с параметрами для полей ввода
  const passwordFields = getPasswordFields(watch, {
    showCurrentPassword: state.showCurrentPassword,
    showNewPassword: state.showNewPassword,
    showConfirmPassword: state.showConfirmPassword,
    toggleCurrentPassword,
    toggleNewPassword,
    toggleConfirmPassword
  })

  // Функция отправки формы с проверкой совпадения паролей
  const handleFormSubmit = useCallback((data) => {
    if (data.newPassword !== data.confirmPassword) {
      setError('confirmPassword', {
        type: 'manual',
        message: 'Пароли не совпадают'
      })
      return
    }
    onSubmit(data)
  }, [onSubmit, setError])

  return (
    <div className={styles.container}>
      {/* Форма обновления пароля */}
      <form 
        onSubmit={handleSubmit(handleFormSubmit)} 
        className={styles.form}
      >
        <h2 className={styles.title}>
          Обновление пароля
        </h2>
        {/* Динамическое отображение полей формы */}
        <div className={styles.inputsColumn}>
          {passwordFields.map(field => (
            <div 
              key={field.id} 
              className={styles.inputWrapper}
            >
              <div className={styles.inputContainer}>
                <InputComponent
                  type={field.type}
                  label={field.label}
                  {...register(field.id, field.validation)}
                  value={watch(field.id) || ''}
                />
                {(field.id === 'currentPassword' || field.id === 'newPassword' || field.id === 'confirmPassword') && (
                  <button 
                    type='button'
                    className={styles.passwordToggle}
                    onClick={field.togglePassword}
                    aria-label={field.showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                  >
                    {field.showPassword 
                    ? (<EyeOff size={18} className={styles.eyeIcon} />) 
                    : (<Eye size={18} className={styles.eyeIcon} />)}
                  </button>
                )}
              </div>
              {errors[field.id] && (
                <p className={styles.errorMessage}>{errors[field.id].message}</p>
              )}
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
          {state.isLoading ? 'Обновление...' : 'Обновить пароль'}
        </ButtonComponent>
      </form>

      {/* Компонент для отображения уведомлений */}
      <Notification 
        toast={state.toast} 
        setToast={setToast} 
      />

      <ConfirmationModal
        isOpen={state.isModalOpen}
        onClose={() => setState(prev => ({ ...prev, isModalOpen: false }))}
        onConfirm={handleConfirmUpdate}
        title='Вы уверены, что хотите обновить пароль?'
      />
    </div>
  )
}

export default memo(UpdatePasswordFormComponent)