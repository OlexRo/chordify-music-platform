'use client'

// Hooks и компоненты из react
import { memo, useState } from 'react'
// Style-модуль для изолированных стилей
import styles from './genre.module.scss'
// Компонент Image для оптимизированной загрузки изображений
import Image from 'next/image'
// Иконки для веб-приложения
import { ChevronRightIcon } from '@heroicons/react/16/solid'
// Компонент DropdownMenu
import DropdownMenu from '../../../ui.component/ui.dropdown.menu.component/ui.dropdown.menu.component'
// Компонент Notification для отображения уведомлений
import Notification from '../../../ui.component/ui.notification.component/ui.notification.component'
// Компонент модального окна подтверждения
import { useDeleteGenre } from '@/common/hooks/object.hook/genre.hook/useDeleteGenre'
// Компонент ConfirmationModal
import ConfirmationModal from '../../../modal.component/modal.confirmation.component/modal.confirmation.component'
// Компонент Link
import Link from 'next/link'
// Компонент ModalComponent
import ModalComponent from '@/components/modal.component/modal.component/modal.component'
// Компонент UpdateGenreForm
import UpdateGenreForm from '../../../../components/object.component/genre.object/form.genre.component/form.update.genre.component/form.update.genre.component'

// Компонент для отображения информации о жанре
const GenreComponent = ({
    photoPath, // Props путь к фото жанра
    title, // Props название жанра
    genreId, // Props id жанра
    refetchGenre, // Props функция для обновления списка жанров
  }) => {

  // Состояние для управления видимостью модального окна удаления
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  // Состояние для хранения данных toast-уведомления
  const [toast, setToast] = useState(null)

  // Hook функция для удаления жанра
  const deleteGenre = useDeleteGenre()

  // Функция подтверждения удаления жанра
  const handleConfirmDelete = () => {
    deleteGenre(genreId, setToast, refetchGenre)
    setIsDeleteModalOpen(false)
  }

  const [isOpenGenreUpdate, setIsOpenGenreUpdate] = useState(false);

  function openModalGenreUpdate() {
    setIsOpenGenreUpdate(true);
  }
  function closeModalGenreUpdate() {
    setIsOpenGenreUpdate(false);
  }

  // Элементы контекстного меню для жанра
  const menuItems = [
    { label: 'Обновить', onClick: () => openModalGenreUpdate() },
    { label: 'Удалить', onClick: () => setIsDeleteModalOpen(true) },
  ]

  return (
    <>
      <div className={styles.genreLink}>
        <Link 
          href={`/pages/genre.page/${genreId}`}
          className={styles.genreContent}
        >
          <div className={styles.genreImageContainer}>
            <Image
              src={photoPath ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${photoPath}` : '/assets/images/unknownGenre.svg'}
              alt={title}
              title={title}
              width={85}
              height={85}
              priority
              className={styles.genreImage}
            />
          </div>
          <h3 className={styles.genreTitle}>{title}</h3>
        </Link>
        <div className={styles.actionsContainer}>
          <Link href={`/pages/genre.page/${genreId}`}>
            <ChevronRightIcon className={styles.arrowIcon} />
          </Link>
          <DropdownMenu items={menuItems} />
        </div>
      </div>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title='Вы уверены, что хотите удалить жанр?'
      />

      <Notification toast={toast} setToast={setToast} />

      <ModalComponent
        isOpen={isOpenGenreUpdate}
        onClose={closeModalGenreUpdate}
      >
        <UpdateGenreForm genreId={genreId} />
      </ModalComponent>
    </>
  )
}

export default memo(GenreComponent)