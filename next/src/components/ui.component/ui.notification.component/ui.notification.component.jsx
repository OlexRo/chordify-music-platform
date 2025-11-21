'use client'

// Хуки и компоненты из React
import { memo, useEffect } from 'react'
// Style-модуль для изолированных стилей
import style from './ui.notification.module.scss'
// Для анимаций
import { motion } from 'framer-motion'

// Компонент уведомления
const Notification = ({ toast, setToast }) => {

  // useEffect срабатывает, когда появляется уведомление
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [toast, setToast])

  // Если нет уведомления, ничего не отображаем
  if (!toast) return null

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }} // Начальное состояние
      animate={{ opacity: 1, x: 0 }} // Анимация
      exit={{ opacity: 0, x: 50 }} // Анимация выхода
      className={` 
        ${style.toastNotificationContainer}
        ${toast.type === 'success' ? style.toastNotificationContainerOkay : style.toastNotificationContainerNotOkay}`}
      >
      <div className={style.toastNotificationAnimate} />
      <p>{toast.message}</p>
    </motion.div>
  )
}

export default memo(Notification)