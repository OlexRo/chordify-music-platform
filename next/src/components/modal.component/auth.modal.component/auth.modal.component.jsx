'use client'

// Hooks и компоненты из react
import { Fragment, memo, useCallback, useMemo, useState } from 'react'
// styles-модуль для изолированных стилей
import styles from './auth.modal.module.scss'
// Компоненты из библиотеки Zustand
import useAuthStore from '@/store/useAuthStore'
// Компоненты из библиотеки headless
import { Dialog, DialogPanel, Transition } from '@headlessui/react'
// Компонент LoginFormComponent
import LoginFormComponent from '../../auth.component/auth.component/form.component/login.form.component/loginFormComponent'
// Компонент PasswordResetReceivingTokenFormComponent
import PasswordResetReceivingTokenFormComponent from '../../auth.component/auth.component/form.component/password.reset.receiving.token.form.component/password.reset.receiving.token.form.component'
// Компонент PasswordResetTokenFormComponent
import PasswordResetTokenFormComponent from '../../auth.component/auth.component/form.component/password.reset.token.form.component/password.reset.token.form.component'
// Компонент RegisterFormComponent
import RegisterFormComponent from '../../auth.component/auth.component/form.component/register.form.component/register.form.component'

// Компонент модальное окно для авторизации/регистрации
const AuthModalComponent = () => {
  // Получение состояния из Zustand
  const {
    isOpenAuthModal, // Props модальное окно закрыто
    authModal, // Props изначально отображается окно для входа
    closeAuthModal, // Props закрытие модального окна
    openAuthModal // Props открытия модального окна
  } = useAuthStore()

  // Изначально false, сбросить после запроса
  const [isPasswordResetRequested, setIsPasswordResetRequested] = useState(false)

  // Функция для обработки успешного запроса сброса пароля
  const handlePasswordResetRequestSuccess = useCallback(() => {
    setIsPasswordResetRequested(true)
  }, [])
  
  // Функция для переключения между регистрацией и авторизацией
  const toggleAuthButton = useMemo(() => {
    return authModal === 'register' || authModal === 'login' ? (
      <button 
        onClick={() => openAuthModal(authModal === 'register' ? 'login' : 'register')}
        className='text-textMuted text-dynamicBase'
      >
        <div>
          {authModal === 'register' 
          ? <div className='flex gap-2'>
              У вас уже есть аккаунт? 
              <span className='text-primaryAccent'>
                Войдите в него...
              </span>
            </div>
          : <div className='flex gap-2'>
              У вас нет аккаунта?
              <span className='text-primaryAccent'>
                Создайте его...
              </span>
            </div>}
        </div>
      </button>
    ) : null
  }, [authModal, openAuthModal])
  
  // Функция для сброса пароля
  const resetPasswordButton = useMemo(() => {
    return authModal === 'passwordReset-request' && isPasswordResetRequested ? (
      <button onClick={() => openAuthModal('passwordReset')}>
        Сбросить пароль
      </button>
    ) : null
  }, [authModal, isPasswordResetRequested, openAuthModal])

  return (
    <Transition appear show={isOpenAuthModal} as={Fragment}>
      <Dialog as='div' className={styles.authModalDialog} onClose={closeAuthModal}>
        {/* Анимация затемнения фона */}
        <Transition.Child
          as={Fragment}
          enter={styles.enter}
          enterFrom={styles.enterFrom}
          enterTo={styles.enterTo}
          leave={styles.leave}
          leaveFrom={styles.leaveFrom}
          leaveTo={styles.leaveTo}
        >
          <div className={styles.authModalOverlay} />
        </Transition.Child>
        {/* Основной контейнер модального окна */}
        <div className={styles.authModalContainer}>
          <div className={styles.authModalInnerContainer}>
            {/* Анимация появления модального окна */}
            <Transition.Child
              as={Fragment}
              enter={styles.enter}
              enterFrom={styles.panelEnterFrom}
              enterTo={styles.panelEnterTo}
              leave={styles.leave}
              leaveFrom={styles.panelLeaveFrom}
              leaveTo={styles.panelLeaveTo}
            >
              <DialogPanel className={styles.authModalPanel}>
                {/* Кнопка закрытия модального окна */}
                {/* <button type='button' onClick={closeAuthModal} className={styles.closeButton}>
                  Закрыть окно
                </button> */}
                {/* Отображение соответствующей формы в зависимости от состояния */}
                {authModal === 'login' && <LoginFormComponent />}
                {authModal === 'register' && <RegisterFormComponent />}
                {authModal === 'passwordResetRequest' && <div>Сброс пароля</div>}
                {authModal === 'passwordReset-request' && (
                  <PasswordResetReceivingTokenFormComponent 
                    onSuccess={handlePasswordResetRequestSuccess} 
                  />
                )}
                {authModal === 'passwordReset' && (
                  <PasswordResetTokenFormComponent />
                )}
                {/* Кнопки переключения между формами */}
                {toggleAuthButton}
                {/* Кнопка 'Забыли пароль?' */}
                {authModal === 'login' && (
                  <button 
                    onClick={() => openAuthModal('passwordReset-request')} 
                    className={styles.forgotPasswordButton}
                  >
                    Забыли пароль?
                  </button>
                )}
                {/* Кнопка перехода к сбросу пароля */}
                {resetPasswordButton}
              </DialogPanel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

export default memo(AuthModalComponent)