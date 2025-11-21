// Style-модуль для изолированных стилей
import styles from './modal.module.scss'
// Компоненты из библиотеки headless
import { Dialog, Transition } from '@headlessui/react'
// Общая обертка для DOM элементов
import { Fragment } from 'react'

const Modal = ({
    isOpen, // Props для управления состоянием видимости модального окна
    onClose, // Props для закрытия модального окна
    children // Props для вставки контента в модальное окно
  }) => {

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as='div' className={styles.modalDialog} onClose={onClose}>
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
              <Dialog.Panel className={styles.modalPanel}>
                {children}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

export default Modal