'use client'

// Hooks из react
import { memo, useState } from 'react'
// Hook для удаления плейлиста
import { useDeletePlaylist } from '@/common/hooks/object.hook/playlist.hook/useDeletePlaylist'
// Компонент модального окна подтверждения
import ConfirmationModalComponent from '@/components/modal.component/modal.confirmation.component/modal.confirmation.component'
// Компонент для отображения уведомлений
import Notification from '@/components/ui.component/ui.notification.component/ui.notification.component'
// Компонент для клиентской навигации
import Link from 'next/link'
// Компонент модального окна
import ModalComponent from '../../../modal.component/modal.component/modal.component'
// Компонент выпадающего меню
import DropdownMenu from '../../../ui.component/ui.dropdown.menu.component/ui.dropdown.menu.component'
// Компонент формы обновления плейлиста
import UpdatePlaylistForm from '../playlist.form.component/update.playlist.form.component/update.playlist.form.component'
// Style-модуль для изолированных стилей
import styles from './playlist.module.scss'

// Компонент для отображения и управления плейлистом
const PlaylistComponent = ({
    titlePlaylist, // Название плейлиста
    singerPlaylist, // Исполнитель плейлиста
    playlistId, // ID плейлиста
    refetchPlaylists, // Функция для обновления списка плейлистов
    photos // Фотографии плейлиста
  }) => {
    
  // Отображаем первые 4 фотографии или пустой массив, если photos отсутствует
  const displayPhotos = photos?.slice(0, 4) || []
  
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

  // Пункты меню плейлиста
  const menuItems = [
    { label: 'Обновить', onClick: () => setIsOpenPlaylistUpdate(true) },
    { label: 'Удалить', onClick: () => setIsDeleteModalOpen(true) },
  ]

  const responsiveSize = 'calc((100vw - 480px) / (1280 - 480) * (205 - 130) + 130px)'
  const maxSize = '205px'

  return (
    <>
      {/* Основной контейнер плейлиста */}
      <div 
        className='relative w-[230px] h-[230px] rounded-lg bg-surfaceDimmed overflow-hidden duration-300 group border border-surfaceDimmed'
        style={{
          width: responsiveSize,
          height: responsiveSize,
          maxWidth: maxSize,
          maxHeight: maxSize
        }}
      >
        {/* Ссылка на страницу плейлиста */}
        <Link
          href={`/pages/playlist.page/${playlistId}`}
          className='absolute inset-0 z-10 cursor-pointer'
        />
        
        {/* Условный рендеринг: если фотографий 4 и более, показываем сетку */}
        {photos?.length >= 4 ? (
          <div 
            className='grid grid-cols-2 grid-rows-2 h-[230px] gap-1.5 relative'
            style={{
                width: responsiveSize,
                height: responsiveSize,
                maxWidth: maxSize,
                maxHeight: maxSize
              }}
          >
            {displayPhotos.map((photo, index) => (
              <div key={index} className='relative overflow-hidden group'>
                <img
                  src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${photo}`}
                  alt={`Песня ${index + 1}`}
                  className='w-full h-full object-cover transition-transform duration-300 group-hover:scale-105'
                />
                <div className='absolute inset-0 bg-black/0 transition-all duration-300 group-hover:bg-black/70'></div>
              </div>
            ))}
            {/* Градиентный оверлей с текстом */}
            <div className={styles.gradientOverlay}>
              <p className='text-[20px] text-neutralWhite mb-[7px] z-10'>{titlePlaylist}</p>
              <p className='text-textMuted truncate w-full max-w-[100px] text-dynamicLite z-10'>{singerPlaylist}</p>
            </div>
          </div>
        ) : (
          /* Если фотографий меньше 4, показываем стандартное изображение */
          <div className='relative overflow-hidden group'>
            <img 
              src="/assets/images/unknownPlaylist.svg" 
              alt="Фото отсутствует" 
              className='w-full h-full object-cover'
            />
            {/* Градиентный оверлей с текстом */}
            <div className={styles.gradientOverlay}>
              <p className='text-[20px] text-neutralWhite mb-[7px] z-10'>{titlePlaylist}</p>
              <p className='text-textMuted truncate w-full max-w-[100px] text-dynamicLite z-10'>{singerPlaylist}</p>
            </div>
          </div>
        )}
        
        {/* Выпадающее меню управления плейлистом */}
        <div className='absolute top-2 right-2 z-10 transition-opacity'>
          <DropdownMenu items={menuItems} />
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

export default memo(PlaylistComponent)