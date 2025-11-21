'use client';

// Hooks и компоненты из react
import { memo, useState } from 'react'
// Модуль стилей
import styles from './register.form.module.scss'
// Hook для отправки данных для регистрации пользователя
import { useRegisterForm } from '@/common/hooks/auth.hook/register.hook/useRegisterForm'
// Компонент Image
import Image from 'next/image'
// Использование react-hook-form
import { useForm } from 'react-hook-form'
// Компонент ButtonComponent
import ButtonComponent from '../../../../ui.component/ui.button.component/ui.button.component'
// Компонент InputComponent
import InputComponent from '../../../../ui.component/ui.input.component/ui.inputComponent'
// Компонент ToastNotification
import Notification from '../../../../ui.component/ui.notification.component/ui.notification.component'
// Массив для полей авторизации
import { REGISTER_ARRAY } from './register.form.array'
// Иконки для веб-приложения
import { Eye, EyeOff } from 'lucide-react'

// Компонент форма регистрации
const RegisterFormComponent = () => {
  // Инициализация формы с использованием react-hook-form
  const { register, handleSubmit, formState: { errors }, watch } = useForm()

  // Hook для обработки отправки формы, статус загрузки и toast уведомления
  const { onSubmit, isLoading, toast, setToast } = useRegisterForm()
  
  // State для показа и сокрытия пароля
  const [showPasswords, setShowPasswords] = useState(false)
  
  // Массив для полей формы авторизации
  const registerFormArray = REGISTER_ARRAY(showPasswords, () => setShowPasswords(!showPasswords))

  return (
    <div className={styles.container}>
      {/* Основная форма регистрации */}
      <form 
        onSubmit={handleSubmit(onSubmit)} 
        className={styles.formCover}
      >
        {/* Блок с логотипом и описанием */}
        <div className={styles.header}>
          <div className={styles.logoContainer}>
            <Image
              src='/assets/images/logo.svg'
              alt='Логотип Chordify'
              title='Логотип Chordify'
              width={40}
              height={40}
              loading={`eager`}
              priority
            />
            <span className={styles.logoText}>
              Chordify
            </span>
          </div>
          <span className={styles.description}>
            Идеальное пространство для музыки
          </span>
          <span className={styles.descriptionLite}>
            Где каждая нота находит свое место
          </span>
        </div>
                
        {/* Динамическое отображение полей формы */}
        {registerFormArray.map((field) => (
          <div key={field.id} className={styles.inputWrapper}>
            <div className={styles.inputContainer}>
              <InputComponent
                type={field.type}
                label={field.label}
                {...register(field.id, field.validation)}
                value={watch(field.id) || ''}
              />
              {/* Кнопка переключения видимости только для поля пароля */}
              {field.id === 'password' && (
                <button 
                  type="button" 
                  className={styles.passwordToggle}
                  onClick={field.togglePasswords}
                  aria-label={showPasswords ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  {showPasswords ? (
                    <EyeOff size={18} className={styles.eyeIcon} />
                  ) : (
                    <Eye size={18} className={styles.eyeIcon} />
                  )}
                </button>
              )}
            </div>
            {/* Отображение ошибок валидации */}
            {errors[field.id] && (
              <p className={styles.errorMessage}>
                {errors[field.id]?.message}
              </p>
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
          {isLoading ? 'Регистрация...' : 'Создать аккаунт'}
        </ButtonComponent>

        {/* Разделитель для социальных сетей */}
        <div className={styles.socialDivider}>
          <div className={styles.dividerLine}>
            <div className={styles.line}></div>
            <span className={styles.dividerText}>Или</span>
            <div className={styles.line}></div>
          </div>
        </div>
      </form>
      
      {/* Компонент для отображения уведомлений */}
      <Notification 
        toast={toast} 
        setToast={setToast} 
      />
    </div>
  );
};

export default memo(RegisterFormComponent)