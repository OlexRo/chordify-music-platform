'use client'

// Hooks и компоненты из react
import { memo, useCallback, useMemo } from 'react'
// Style-модуль для изолированных стилей
import styles from './modal.confirmation.module.scss'
// Компоненты из библиотеки Headless
import { Dialog, Transition } from '@headlessui/react'
//
import { Fragment } from 'react'

// Компонент модального окна подтверждения
const ConfirmationModalComponent = ({
    isOpen, // Props флаг указывающий открыто ли модальное окно
    onClose, // Props функция вызываемая при закрытии окна
    onConfirm, // Props Функция вызываемая при подтверждении действия
    title, // Props заголовок окна
    confirmText = 'Подтвердить', // Props текст кнопки подтверждения
    cancelText = 'Отмена' // Props текст кнопки отмены
  }) => {

  // Текст кнопки отмены 
  const memoizedCancelText = useMemo(() => cancelText, [cancelText])

  // Текст кнопки подтверждения
  const memoizedConfirmText = useMemo(() => confirmText, [confirmText])

  // Функция для закрытия модального окна
  const handleClose = useCallback(() => {onClose()}, [onClose])

  // Функция для подтверждения действия
  const handleConfirm = useCallback(() => {onConfirm()}, [onConfirm])

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className={styles.modalDialog} onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter={styles.enter}
          enterFrom={styles.enterFrom}
          enterTo={styles.enterTo}
          leave={styles.leave}
          leaveFrom={styles.leaveFrom}
          leaveTo={styles.leaveTo}
        >
          <div className={styles.modalOverlay} />
        </Transition.Child>

        <div className={styles.modalContainer}>
          <div className={styles.modalInnerContainer}>
            <Transition.Child
              as={Fragment}
              enter={styles.enter}
              enterFrom={styles.panelEnterFrom}
              enterTo={styles.panelEnterTo}
              leave={styles.leave}
              leaveFrom={styles.panelLeaveFrom}
              leaveTo={styles.panelLeaveTo}
            >
              <Dialog.Panel className={styles.modalContent}>
                <h2 className={styles.modalTitle}>
                  {title}
                </h2>
                <div className={styles.buttonsContainer}>
                  <button
                    onClick={handleClose}
                    className={styles.cancelButton}
                  >
                    {memoizedCancelText}
                  </button>
                  <button
                    onClick={handleConfirm}
                    className={styles.confirmButton}
                  >
                    {memoizedConfirmText}
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

export default memo(ConfirmationModalComponent)