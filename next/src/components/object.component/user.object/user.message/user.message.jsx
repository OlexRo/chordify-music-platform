'use client'

import ModalComponent from '@/components/modal.component/modal.component/modal.component'
import Image from 'next/image'
import { memo, useState } from 'react'
import { useDeleteMessage } from '../../../../common/hooks/object.hook/user.hook/useDeleteMessage'
import { formatDateToRussian } from '../../../../common/utils/formatTime.util/formatTime'
import ButtonComponent from '../../../ui.component/ui.button.component/ui.button.component'
import styles from './user.message.module.scss'

const UserMessage = ({
    id,
    photoUser,
    userName,
    role,
    date,
    message
  }) => {
  const [isUserEditModalOpen, setIsUserEditModalOpen] = useState(false)
  const { deleteMessage, loading: deleteLoading } = useDeleteMessage()

  const handleDeleteMessage = async () => {
    await deleteMessage(id, {
      type: 'success',
      message: 'Сообщение успешно удалено!'
    })
    setIsUserEditModalOpen(false)
  }

  return (
    <div className={styles.container}>
      <div 
        className={styles.userInfo}
        onClick={() => setIsUserEditModalOpen(true)}
      >
        <Image
          src={photoUser 
            ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${photoUser}` 
            : '/assets/images/unknownUser.svg'
          }
          alt={userName}
          title={userName}
          width={250}
          height={250}
          priority
          className={styles.avatar}
        />
        <div className={styles.userDetails}>
          <span className={styles.userName}>{userName}</span>
          <span className={styles.userRole}>
            {role === 'user' 
              ? 'Пользователь' 
              : role === 'admin' 
                ? 'Админ' 
                : role === 'singer' 
                  ? 'Певец' 
                  : role === 'superAdmin' 
                    ? 'Супер-админ' 
                    : 'Неизвестная роль'}
          </span>
        </div>
      </div>
      <span className={styles.date}>{formatDateToRussian(date)}</span>
      <ModalComponent
        isOpen={isUserEditModalOpen}
        onClose={() => setIsUserEditModalOpen(false)}
      >
        <h2 className={styles.modalTitle}>
          Сообщение от {userName}
        </h2>
        <p className={styles.message}>
          {message}
        </p>
        <span className={styles.modalDate}>
          Дата обращения {formatDateToRussian(date)}
        </span>
        <div className={styles.modalActions}>
          <ButtonComponent
            onClick={handleDeleteMessage}
            disabled={deleteLoading}
            variant="danger"
          >
            {deleteLoading ? 'Удаление...' : 'Удалить сообщение'}
          </ButtonComponent>
        </div>
      </ModalComponent>
    </div>
  )
}

export default memo(UserMessage)