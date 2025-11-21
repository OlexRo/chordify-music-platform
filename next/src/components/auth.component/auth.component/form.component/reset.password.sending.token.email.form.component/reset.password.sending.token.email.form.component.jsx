'use client'

// Hooks и компоненты из react
import { memo } from 'react'
// Hooks для получения токена по email
import { usePasswordResetReceivingTokenForm } from '@/common/hooks/auth.hook/resetPasswordSendingTokenEmail.hook/useResetPasswordSendingTokenEmailForm'
// Модуль стилей для компонента
import styles from './reset.password.sending.token.email.form.module.scss'
// Компонент InputComponent
import InputComponent from '../../../ui.component/ui.input.component/ui.inputComponent'
// Компонент ToastNotification
import Notification from '../../../ui.component/ui.notification.component/ui.notification.component'
// Использование react-hook-form
import { useForm } from 'react-hook-form'
// Массив для полей авторизации
import { RESET_PASSWORD_ARRAY } from './reset.password.sending.token.email.form.array'

// Компонент формы получения токена по email
const ResetPasswordFormComponent = () => {
  
  // Инициализация формы с использованием react-hook-form
  const { register, handleSubmit, formState: { errors } } = useForm()

  // Хук для обработки отправки формы, статуса загрузки и уведомлений
  const { onSubmit, isLoading, toast, setToast } = usePasswordResetReceivingTokenForm(onSuccess)

  // Массив полей формы для сброса пароля
  const resetPasswordFormArray = RESET_PASSWORD_ARRAY()

  return (
    <div className={styles.resetPasswordFormComponentContainer}>
      {/* Основная форма для запроса токена сброса пароля */}
      <form onSubmit={handleSubmit(onSubmit)} className={styles.resetPasswordFormComponentFormCover}>
        {/* Заголовок формы */}
        <h2>Получение токена для сброса пароля</h2>
        
        {/* Динамическое отображение полей формы */}
        {resetPasswordFormArray.map((field) => (
          <div key={field.id}>
            <InputComponent
              type={field.type}
              placeholder={field.placeholder}
              {...register(field.id, field.validation)}
            />
            {/* Отображение ошибок валидации */}
            {errors[field.id] && (
              <p className={styles.resetPasswordFormComponentErrorMessage}>{errors[field.id]?.message}</p>
            )}
          </div>
        ))}
        
        {/* Кнопка отправки формы */}
        <button
          type='submit'
          className={styles.resetPasswordFormComponentSubmitButton}
          disabled={isLoading}
        >
          {isLoading ? 'Отправка...' : 'Отправить токен'}
        </button>
      </form>
      
      {/* Компонент для отображения уведомлений */}
      <Notification toast={toast} setToast={setToast} />
    </div>
  )
}

export default memo(ResetPasswordFormComponent)