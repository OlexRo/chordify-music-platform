'use client'

// Hooks и компоненты из react
import { memo, useState } from 'react'
// Компонент ModalComponent
import ModalComponent from '../../../modal.component/modal.component/modal.component'
// Компонент ConfirmationModalComponent
import ConfirmationModalComponent from '@/components/modal.component/modal.confirmation.component/modal.confirmation.component'
// Компонент для выпадающего меню
import DropdownMenu from '../../../ui.component/ui.dropdown.menu.component/ui.dropdown.menu.component'
// Компонент для отображения уведомлений
import Notification from '@/components/ui.component/ui.notification.component/ui.notification.component'
// Компонент формы обновления плейлиста
import UpdatePlaylistForm from '../playlist.form.component/update.playlist.form.component/update.playlist.form.component'
// Hook для удаления плейлиста
import { useDeletePlaylist } from '@/common/hooks/object.hook/playlist.hook/useDeletePlaylist'
// Иконка воспроизведения
import { PlayIcon } from '@heroicons/react/16/solid'
// Компонент для клиентской навигации
import Link from 'next/link'
// Style-модуль для изолированных стилей
import styles from './playlist.system.module.scss'

// Компонент для отображения и управления плейлистом
const PlaylistSystemComponent = ({
		titlePlaylist, // Название плейлиста
		descriptionPlaylist, // Описание плейлиста
		variant = 1, // Вариант оформления
		playlistId, // ID плейлиста
		refetchPlaylists // Функция для обновления списка плейлистов
	}) => {

  // Состояние для уведомлений
  const [toast, setToast] = useState(null)

	// Состояние для управления отображением модального окна удаления
	const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

	// Состояние для управления отображением модального окна обновления плейлиста
	const [isOpenPlaylistUpdate, setIsOpenPlaylistUpdate] = useState(false)

  // Hook для удаления плейлиста
  const deletePlaylist = useDeletePlaylist()

  // Обработчик подтверждения удаления плейлиста
  const handleConfirmDelete = async () => {
    await deletePlaylist(playlistId, refetchPlaylists, setToast)
    setIsDeleteModalOpen(false)
  }

  // Функция для получения цветовой схемы по варианту оформления
  const getColors = () => {
    switch (variant) {
      case 1: return { bg: '#363636', backCircle: '#5B5B5B', frontCircle: '#686868'}
      case 2: return {bg: '#201617', backCircle: '#331918', frontCircle: '#471D1F'}
      case 3: return {bg: '#0C1B1D', backCircle: '#132729', frontCircle: '#132B33'}
      case 4: return {bg: '#27231E', backCircle: '#322926', frontCircle: '#41332D'}
      default: return {bg: '#363636', backCircle: '#5B5B5B', frontCircle: '#686868'}
    }
  }
  
	// Получение цветовой схемы
  const colors = getColors()
  
  // Пункты меню плейлиста
  const menuItems = [
    { label: 'Обновить', onClick: () => setIsOpenPlaylistUpdate(true) },
    { label: 'Удалить', onClick: () => setIsDeleteModalOpen(true) },
  ]
  
  return (
    <>
      {/* Основной контейнер плейлиста */}
      <div className={styles.playlistSystemContainer} style={{ backgroundColor: colors.bg }}>
        {/* Выпадающее меню управления плейлистом */}
        <div className={styles.dropdownMenu}>
          <DropdownMenu items={menuItems} />
        </div>
        
        {/* Контейнер с декоративными кругами */}
        <div className={styles.circlesContainer}>
          <div className={styles.backCircle} style={{ backgroundColor: colors.backCircle }} />
          <div className={styles.frontCircle} style={{ backgroundColor: colors.frontCircle }} />
          
          {/* Основное содержимое плейлиста */}
          <div className={styles.content}>
            <h2 className={styles.title}>
              {titlePlaylist}
            </h2>
            <span className={styles.description}>
              {descriptionPlaylist}
            </span>
            
            {/* Кнопка воспроизведения плейлиста */}
            <div className='relative w-full h-full'>
              <Link
                href={`/pages/playlist.page/${playlistId}`}
                className={styles.playButton}
              >
                <PlayIcon className={styles.playIcon} />
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      {/* Компонент для отображения уведомлений */}
      <Notification toast={toast} setToast={setToast} />
      
      {/* Модальное окно редактирования плейлиста */}
      <ModalComponent 
        isOpen={isOpenPlaylistUpdate} 
        onClose={() => setIsOpenPlaylistUpdate(false)}
      >
        <UpdatePlaylistForm 
          playlistId={playlistId} 
          refetchPlaylists={refetchPlaylists} 
        />
      </ModalComponent>
      
      {/* Модальное окно подтверждения удаления */}
      <ConfirmationModalComponent
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title='Вы уверены, что хотите удалить этот плейлист?'
        confirmText='Удалить'
        cancelText='Отмена'
      />
    </>
  )
}

export default memo(PlaylistSystemComponent)