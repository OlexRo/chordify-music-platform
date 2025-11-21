'use client'

// Импортируем хуки и компоненты из react
import { memo } from 'react'
// Модуль стилей для компонента
import styles from './password.reset.token.form.module.scss'
// Хук для обработки сброса пароля
import { usePasswordResetForm } from '@/common/hooks/auth.hook/passwordResetToken.hook/passwordResetTokenForm'
// Компонент для ввода данных
import InputComponent from '../../../../ui.component/ui.input.component/ui.inputComponent'
// Компонент для отображения уведомлений
import Notification from '../../../../ui.component/ui.notification.component/ui.notification.component'
// Импортируем useForm из react-hook-form
import { useForm } from 'react-hook-form'
// Массив для полей формы сброса пароля
import { PASSWORD_RESET_ARRAY } from './password.reset.token.form.array'
// Компонент ButtonComponent
import ButtonComponent from '../../../../ui.component/ui.button.component/ui.button.component'

// Компонент формы сброса пароля
const PasswordResetTokenFormComponent = () => {

  // Инициализация формы с использованием react-hook-form
  const { register, handleSubmit, formState: { errors } } = useForm()

  // Хук для обработки отправки формы, статуса загрузки и уведомлений
  const { onSubmit, isLoading, toast, setToast } = usePasswordResetForm()

  // Массив полей формы для сброса пароля
  const passwordResetFormArray = PASSWORD_RESET_ARRAY()

  return (
    <div className={styles.passwordResetFormComponentContainer}>
      <form onSubmit={handleSubmit(onSubmit)} className={styles.passwordResetFormComponentFormCover}>
        <h2 className='mb-[30px] text-dynamicMediumTitle'>Сброс пароля</h2>
        {passwordResetFormArray.map((field) => (
          <div key={field.id} className='w-full mb-[30px]'>
            <InputComponent
              type={field.type}
              placeholder={field.placeholder}
              {...register(field.id, field.validation)}
            />
            {errors[field.id] && (
              <p className={styles.passwordResetFormComponentErrorMessage}>{errors[field.id]?.message}</p>
            )}
          </div>
        ))}

        {/* Кнопка отправки формы */}
        <ButtonComponent 
          type='submit' 
          className='w-full'
          fullWidth
          disabled={isLoading}
        >
          {isLoading ? 'Сброс...' : 'Сбросить пароль'}
        </ButtonComponent>

      </form>
      <Notification toast={toast} setToast={setToast} />
    </div>
  )
}

export default memo(PasswordResetTokenFormComponent)
