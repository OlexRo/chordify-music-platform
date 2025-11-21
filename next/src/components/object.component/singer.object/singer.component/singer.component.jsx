'use client'

import useAddToFavorites from '@/common/hooks/object.hook/singer.hook/useAddToFavorites'
// import { useDeleteSinger } from '@/common/hooks/object.hook/singer.hook/useDeleteSinger'
import ModalComponent from '@/components/modal.component/modal.component/modal.component'
import ConfirmationModalComponent from '@/components/modal.component/modal.confirmation.component/modal.confirmation.component'
// import UpdateSingerForm from '@/components/object.component/singer.object/form.update.singer.component/form.update.singer.component'
import DropdownMenu from '@/components/ui.component/ui.dropdown.menu.component/ui.dropdown.menu.component'
import useAuthStore from '@/store/useAuthStore'
import { useQuery } from '@apollo/client'
import Link from 'next/link'
import { memo, useMemo, useState } from 'react'
import { AiFillPushpin, AiOutlinePushpin } from 'react-icons/ai'
import { FaPlay } from 'react-icons/fa'
import { useDeleteSinger } from '../../../../common/hooks/object.hook/singer.hook/useDeleteSinger'
import { GET_CURRENT_USER } from '../../../../graphql/graphql.queries/user.query'
import Notification from '../../../ui.component/ui.notification.component/ui.notification.component'
import styles from './singer.module.scss'

const dynamicSize = 'calc((100vw - 480px) / (1280 - 480) * (200 - 130) + 130px)'

const SingerComponent = ({
  singerName,
  subscribers,
  photoPath,
  singerId,
}) => {
  const [hovered, setHovered] = useState(false);
  const { user: authUser } = useAuthStore();
  const userId = authUser?.id;

  const { data } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    skip: !userId
  })
  
  const { handleAddToFavorites, toast, setToast, isSingerLiked } = useAddToFavorites(singerId, authUser);
  const currentUser = data?.user || authUser;
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'superAdmin';

  // Состояния для модальных окон
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isOpenSingerUpdate, setIsOpenSingerUpdate] = useState(false);

  // Хук для удаления исполнителя
  const deleteSinger = useDeleteSinger();

  // Обработчики для модальных окон
  const handleDeleteClick = () => setIsDeleteModalOpen(true);
  const handleCancelDelete = () => setIsDeleteModalOpen(false);
  const openModalSingerUpdate = () => setIsOpenSingerUpdate(true);
  const closeModalSingerUpdate = () => setIsOpenSingerUpdate(false);

  // Обработчик подтверждения удаления
  const handleConfirmDelete = async () => {
    await deleteSinger(singerId, setToast);
    setIsDeleteModalOpen(false);
  };

  // Пункты меню для Dropdown
  const menuItems = [
    { label: 'Обновить', onClick: () => openModalSingerUpdate() },
    { label: 'Удалить', onClick: handleDeleteClick },
  ];

  const iconData = useMemo(() => {
    return [
      ...(authUser ? [{
        icon: isSingerLiked ? <AiFillPushpin size={20} /> : <AiOutlinePushpin size={20} />,
        bgClass: styles.singerIconGray,
        onClick: handleAddToFavorites 
      }] : []),
      { icon: <FaPlay size={18} className='text-black' />, bgClass: styles.singerIconWhite, link: true },
    ];
  }, [handleAddToFavorites, isSingerLiked, authUser]);

  return (
    <div
      className={styles.singerContainer}
      style={{ width: dynamicSize }}
    >
      <div
        className={styles.singerImageContainer}
        style={{
          width: dynamicSize,
          height: dynamicSize,
          backgroundImage: `url(${photoPath
            ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${photoPath}`
            : '/assets/images/unknownSinger.svg'
          })`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className={`${styles.singerImageOverlay} ${hovered ? styles.singerImageOverlayHovered : styles.singerImageOverlayNotHovered}`}/>
        <div className={`${styles.singerIconsContainer} ${hovered ? styles.singerIconsContainerHovered : styles.singerIconsContainerNotHovered}`}>
          {iconData.map((item, index) => ( 
            <div
              key={index}
              className={`${item.bgClass} ${styles.singerIcon}`}
              onClick={item.onClick}
            >
              {item.link ? (
                <Link href={`/pages/singer.page/${singerId}`}>
                  {item.icon}
                </Link>
              ) : (item.icon)}
            </div>
          ))}
          {/* Добавляем DropdownMenu для администраторов */}
          {isAdmin && (
            <div className={`${styles.singerIcon} ${styles.singerIconGray}`}>
              <DropdownMenu items={menuItems} />
            </div>
          )}
        </div>
      </div>

      <h2 className={styles.singerName}>
        {singerName}
      </h2>

      <span className={styles.singerSubscribers}>
        {subscribers}
      </span>

      <Notification toast={toast} setToast={setToast} />

      {/* Модальное окно для обновления исполнителя */}
      <ModalComponent
        isOpen={isOpenSingerUpdate}
        onClose={closeModalSingerUpdate}
      >
        {/* <UpdateSingerForm singerId={singerId} /> */}
      </ModalComponent>
      
      {/* Модальное окно подтверждения удаления */}
      <ConfirmationModalComponent
        isOpen={isDeleteModalOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title='Вы уверены, что хотите удалить этого исполнителя?'
        confirmText='Удалить'
        cancelText='Отмена'
      />
    </div>
  )
}

export default memo(SingerComponent)