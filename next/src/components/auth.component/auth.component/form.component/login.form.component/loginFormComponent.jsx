'use client'

// Hooks и компоненты из react
import { memo, useState } from 'react'
// Модуль стилей
import styles from './loginForm.module.scss'
// Hook для отправки данных для авторизации пользователя
import { useLoginForm } from '@/common/hooks/auth.hook/login.hook/useLoginForm'
// Компонент InputComponent
import InputComponent from '../../../../ui.component/ui.input.component/ui.inputComponent'
// Компонент ToastNotification
import Notification from '../../../../ui.component/ui.notification.component/ui.notification.component'
// Использование react-hook-form
import { useForm } from 'react-hook-form'
// Массив для полей авторизации
import { LOGIN_ARRAY } from './loginForm.array'
// Компонент ButtonComponent
import ButtonComponent from '../../../../ui.component/ui.button.component/ui.button.component'
// Компонент Image
import Image from 'next/image'
//
import { Eye, EyeOff } from 'lucide-react'

// Компонент форма авторизации
const LoginFormComponent = () => {

  // Инициализация формы с использованием react-hook-form
  const { register, handleSubmit, formState: { errors }, watch } = useForm()

  // Hook для обработки отправки формы, статус загрузки и toast уведомления
  const { onSubmit, isLoading, toast, setToast } = useLoginForm()

  // State для показа и сокрытия пароля
  const [showPassword, setShowPassword] = useState(false)
  
  // Массив для полей формы авторизации
  const loginFormArray = LOGIN_ARRAY(showPassword, () => setShowPassword(!showPassword))

  const handleYandexLogin = () => {
    const clientId = process.env.NEXT_PUBLIC_YANDEX_CLIENT_ID;
    const redirectUri = encodeURIComponent(
      process.env.NEXT_PUBLIC_YANDEX_REDIRECT_URI || 'http://localhost:3000/pages/auth/yandex'
    );
    const yandexAuthUrl = `https://oauth.yandex.ru/authorize?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}`;
    window.location.href = yandexAuthUrl;
  };

  return (
    <div className={styles.container}>
        {/* Основная форма авторизации */}
        <form onSubmit={handleSubmit(onSubmit)} className={styles.formCover}>
        {/* Блок с логотипом и описанием */}
        <div className={styles.logoContainer}>
          <div className={styles.logoTextContainer}>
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
          <span className={styles.description_lite}>
            Где каждая нота находит свое место
          </span>
        </div>
        
        {/* Динамическое отображение полей формы */}
        {loginFormArray.map((field) => (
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
                  onClick={field.togglePassword}
                  aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  {showPassword ? (
                    <EyeOff size={18} className={styles.eyeIcon} />
                  ) : (
                    <Eye size={18} className={styles.eyeIcon} />
                  )}
                </button>
              )}
            </div>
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
          {isLoading ? 'Вход...' : 'Войти в аккаунт'}
        </ButtonComponent>

        {/* Разделитель для социальных сетей */}
        <div className={styles.socialDivider}>
          <div className={styles.dividerLine}>
            <div className={styles.line}></div>
            <span className={styles.dividerText}>Или</span>
            <div className={styles.line}></div>
          </div>
        </div>
        <button 
          type="button" 
          onClick={handleYandexLogin}
          className='border h-[45px] px-[15px] rounded-[5px] flex justify-center items-center gap-2 mb-[20px] mt-[10px] transition-all duration-500 ease-in-out hover:scale-105 text-dynamicBase'
        >
          <Image
            src='/assets/images/yandex_icon.svg'
            alt='Яндекс'
            title='Яндекс'
            width={1920}
            height={1080}
            className='w-[30px] h-[30px]'
            loading='eager'
            priority
          />
          <span>Войти через Яндекс</span>
        </button>
      </form>
      
      {/* Компонент для отображения уведомлений */}
      <Notification toast={toast} setToast={setToast} />
    </div>
  )
}

export default memo(LoginFormComponent)