'use client'

import { useAlbumStatus } from '@/common/hooks/object.hook/album.hook/useAlbumStatus'
import { useDeleteAlbum } from '@/common/hooks/object.hook/album.hook/useDeleteAlbum'
import { useFavoriteAlbum } from '@/common/hooks/object.hook/album.hook/useFavoriteAlbum'
import ModalComponent from '@/components/modal.component/modal.component/modal.component'
import ConfirmationModalComponent from '@/components/modal.component/modal.confirmation.component/modal.confirmation.component'
import UpdateAlbumForm from '@/components/object.component/album.object/form.update.album.component/form.update.album.component'
import DropdownMenu from '@/components/ui.component/ui.dropdown.menu.component/ui.dropdown.menu.component'
import Notification from '@/components/ui.component/ui.notification.component/ui.notification.component'
import useAuthStore from '@/store/useAuthStore'
import { useQuery } from '@apollo/client'
import { HeartIcon as OutlineHeartIcon } from '@heroicons/react/24/outline'
import { HeartIcon as SolidHeartIcon } from '@heroicons/react/24/solid'
import Link from 'next/link'
import { memo, useState } from 'react'
import { GET_CURRENT_USER } from '../../../graphql/graphql.queries/user.query'
import styles from './album.module.scss'

const AlbumComponent = ({
  photoPath,
  title,
  singer,
  albumId,
  statusAlbum,
  singerId,
  date
}) => {
  const { user: authUser } = useAuthStore();
  const userId = authUser?.id;

  const { data } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    skip: !userId
  });

  const currentUser = data?.user || authUser;
  const isAlbumCreator = currentUser?.Singer?.some(singer => singer.id === singerId);
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'superAdmin';

  const { handleAddToFavorites, isAlbumLiked, toast, setToast } = useFavoriteAlbum(albumId);
  const deleteAlbum = useDeleteAlbum();
  const { toggleAlbumStatus } = useAlbumStatus(albumId, setToast);
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isOpenAlbumUpdate, setIsOpenAlbumUpdate] = useState(false);

  const handleDeleteClick = () => setIsDeleteModalOpen(true);
  
  const handleConfirmDelete = async () => {
    await deleteAlbum(albumId, setToast);
    setIsDeleteModalOpen(false);
  };
  
  const handleCancelDelete = () => setIsDeleteModalOpen(false);
  
  const openModalAlbumUpdate = () => setIsOpenAlbumUpdate(true);
  const closeModalAlbumUpdate = () => setIsOpenAlbumUpdate(false);

  const handleToggleStatus = async (e) => {
    e.stopPropagation();
    try {
      await toggleAlbumStatus();
    } catch (error) {
      console.error('Error toggling album status:', error);
    }
  };

  const menuItems = [
    { label: 'Обновить', onClick: () => openModalAlbumUpdate() },
    { label: 'Удалить', onClick: handleDeleteClick },
  ];

  // Добавляем пункт меню для изменения статуса, если пользователь админ
  if (isAdmin) {
    menuItems.unshift({
      label: statusAlbum ? 'Не активен' : 'Активен',
      onClick: handleToggleStatus
    });
  }

  menuItems.unshift({
    label: isAlbumLiked ? 'Оценена' : 'Не оценена',
    onClick: handleAddToFavorites
  });

  return (
    <>
      <div
        className={`${styles.albumCard} ${statusAlbum ? styles.inactiveAlbum : ''}`}
        style={{ 
          backgroundImage: `url(${photoPath
            ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${photoPath}`
            : '/assets/images/unknownAlbum.svg'})`
        }}
      >
        <div className={styles.gradientOverlay} />
        <div className={styles.hoverOverlay} />
        
        <div className={styles.interactiveContainer}>
          <div className={styles.buttonsContainer}>
            {authUser && (
              <button
                onClick={handleAddToFavorites}
                type='button'
                className={styles.favoriteButton}
              >
                {isAlbumLiked
                  ? (<SolidHeartIcon className={styles.iconAlbumActive} />)
                  : (<OutlineHeartIcon className={styles.iconAlbum} />)
                }
              </button>
            )}

            {(isAdmin || isAlbumCreator) && (
              <div className={styles.counterButton}>
                <DropdownMenu items={menuItems} />
              </div>
            )}
          </div>
          
          {/* Блокируем переход, если альбом неактивен */}
          {!statusAlbum ? (
            <Link href={`/pages/album.page/${albumId}`} className={styles.albumLink}></Link>
          ) : (
            <div className={styles.albumLink}></div>
          )}
        </div>

        <div className={styles.albumInfo}>
          <span className={styles.albumTitle}>
            {title}
          </span>
          <span className={styles.albumSinger}>
            {singer}
          </span>
          <span className='text-dynamicLite mt-[5px]'>
            {date.split("-")[0]} 
          </span>
        </div>
      </div>

      <Notification toast={toast} setToast={setToast} />
      
      <ModalComponent
        isOpen={isOpenAlbumUpdate}
        onClose={closeModalAlbumUpdate}
      >
        <UpdateAlbumForm albumId={albumId} />
      </ModalComponent>
      
      <ConfirmationModalComponent
        isOpen={isDeleteModalOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title='Вы уверены, что хотите удалить этот альбом?'
        confirmText='Удалить'
        cancelText='Отмена'
      />
    </>
  );
};

export default memo(AlbumComponent);