'use client'

// Hooks и компоненты из react
import { memo } from 'react'
// Модуль стилей
import styles from './password.reset.receiving.token.form.module.scss'
// Компонент InputComponent
import InputComponent from '../../../../ui.component/ui.input.component/ui.inputComponent'
// Компонент ButtonComponent
import ButtonComponent from '../../../../ui.component/ui.button.component/ui.button.component'
// Hook для сброса пароля
import { usePasswordResetReceivingTokenForm } from '@/common/hooks/auth.hook/passwordResetReceivingToken.hook/usePasswordResetReceivingTokenForm'
// Использование react-hook-form
import { useForm } from 'react-hook-form'
// Компонент ToastNotification
import Notification from '../../../../ui.component/ui.notification.component/ui.notification.component'
// Массив для полей авторизации
import { PASSWORD_RESET_ARRAY } from './password.reset.receiving.token.form.array'

// Компонент формы для сброса пароля с использованием токена
const PasswordResetReceivingTokenFormComponent = ({ onSuccess }) => {
  
  // Инициализация формы с использованием react-hook-form
  const { register, handleSubmit, formState: { errors } } = useForm()

  // Hook для обработки отправки формы, статус загрузки и toast уведомления
  const { onSubmit, isLoading, toast, setToast } = usePasswordResetReceivingTokenForm(onSuccess)
  
  // Массив для полей формы сброса пароля
  const passwordResetFormArray = PASSWORD_RESET_ARRAY()

  return (
    <div className={styles.container}>
      {/* Основная форма для запроса сброса пароля */}
      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        {/* Заголовок формы */}
        <h2 className={styles.title}>Запрос на сброс пароля</h2>
        
        {/* Динамическое отображение полей формы */}
        {passwordResetFormArray.map((field) => (
          <div key={field.id} className={styles.inputWrapper}>
            <InputComponent
              type={field.type}
              placeholder={field.placeholder}
              {...register(field.id, field.validation)} 
            />
            {/* Отображение ошибок валидации */}
            {errors[field.id] && (
              <p className={styles.errorMessage}>{errors[field.id]?.message}</p>
            )}
          </div>
        ))}

        {/* Кнопка отправки формы */}
        <ButtonComponent 
          type='submit' 
          className={styles.submitButton}
          fullWidth
          disabled={isLoading}
        >
          {isLoading ? 'Отправка токена...' : 'Отправить токен'}
        </ButtonComponent>
      </form>
      
      {/* Компонент для отображения уведомлений */}
      <Notification toast={toast} setToast={setToast} />
    </div>
  )
}

export default memo(PasswordResetReceivingTokenFormComponent)