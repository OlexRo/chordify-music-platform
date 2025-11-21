// Hooks из react
import { memo, useEffect, useRef, useState } from 'react'
// Style-модуль для изолированных стилей
import styles from './song.menu.module.scss'
// Hook для удаления песни
import { useDeleteSong } from '@/common/hooks/object.hook/song.hook/useDeleteSong'
// Hook для скачивания песни
import { useDownloadSong } from '@/common/hooks/object.hook/song.hook/useDownloadSong'
// Работа с GraphQL
import { useMutation, useQuery } from '@apollo/client'
// GraphQL-мутации для песен
import { CREATE_STATUS_SONG } from '@/graphql/graphql.mutations/song.mutations'
// GraphQL-запросы для скачиваний
import { GET_DOWNLOAD_SONG } from '@/graphql/graphql.queries/download.query'
// Компоненты для выпадающего меню
import { Menu, Transition } from '@headlessui/react'
// Компоненты UpdateSongForm
import UpdateSongForm from '../../../components/object.component/song.object/song.form/update.song.form.component/update.song.form.component'
// Компонент Modal
import Modal from '@/components/modal.component/modal.component/modal.component'
// Компонент ConfirmationModalComponent
import ConfirmationModalComponent from '../../modal.component/modal.confirmation.component/modal.confirmation.component'
// GraphQL-запрос для текущего пользователя
import { GET_CURRENT_USER } from '../../../graphql/graphql.queries/user.query'
// Иконки для веб-приложения
import { GET_RECOMMENDED_SONGS } from '@/graphql/graphql.queries/song.query'
import Cookies from 'js-cookie'
import Link from 'next/link'
import { BiDotsVerticalRounded } from 'react-icons/bi'
import { FaHeart, FaRegHeart } from 'react-icons/fa'
import { HiOutlineStatusOffline, HiOutlineStatusOnline } from "react-icons/hi"
import { IoIosHeartDislike } from "react-icons/io"
import { IoHeartDislikeOutline } from 'react-icons/io5'
import { LuHeadphones } from "react-icons/lu"
import { MdDelete, MdEdit } from "react-icons/md"
import { RiFolderDownloadFill, RiFolderDownloadLine } from "react-icons/ri"

// Компонент меню песни
const SongMenuComponent = ({
    song, // Объект песни с данными
    singerId,
    userId, // ID текущего пользователя
    refetchHistory, // Функция для перезагрузки истории прослушиваний
    refetchSongs, // Функция для перезагрузки списка песен
    setToast, // Функция для отображения уведомлений
    songState, // Состояние песни
    toggleDislike, // Функция переключения дизлайка
    toggleFavorite, // Функция переключения избранного
    isOpenModal, // Флаг открытия модального окна
    setIsOpenModal, // Функция управления состоянием модального окна
    children, // Дочерние элементы компонента
    isAuthenticated, 
  }) => {

  // Получаем пользователя из GET_CURRENT_USER
  const { loading, error, data } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    skip: !userId,
  })

  const user = data?.user

  // Состояние открытия меню
  const [isOpen, setIsOpen] = useState(false)

  // Состояние статуса песни
  const [status, setStatus] = useState(song?.statusSong)

  // Состояние скачивания песни
  const [isDownloaded, setIsDownloaded] = useState(false)

  // Состояние модального окна удаления
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  // Ref для меню
  const menuRef = useRef(null)

  // Функция для закрытия модального окна
  const closeModal = () => setIsOpenModal(false)

  // Функция для открытия модального окна
  const openModal = () => setIsOpenModal(true)

  // Hook для удаления песни
  const handleDeleteSong = useDeleteSong()

  // Hook для скачивания песни
  const { downloadAndSaveSong } = useDownloadSong()

  // Проверяем, является ли текущий пользователь создателем песни
  const isSongCreator = userId === song?.Singer?.User?.id;

  const isAdmin = user?.role === 'admin' || user?.role === 'superAdmin';
  const isSuperAdmin = user?.role === 'superAdmin';

  // Стало (правильный вариант):
  const { data: downloadData } = useQuery(GET_DOWNLOAD_SONG, {
    variables: { userId: userId },
    skip: !userId,
  })

  // Добавляем useEffect для обработки данных
  useEffect(() => {
    if (downloadData?.findAllDownload) {
      const isSongDownloaded = downloadData.findAllDownload.some(
        download => download.songId === song.id && download.flag
      )
      setIsDownloaded(isSongDownloaded)
    }
  }, [downloadData, song.id])

    // Вывод песен из GET_RECOMMENDED_SONGS
  const { refetch: recommendedSongsRefetch } = useQuery(GET_RECOMMENDED_SONGS, {
    variables: {userId: Number(userId)},
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: !userId,
  })

  // Мутация для обновления статуса песни
  const [updateSongStatus] = useMutation(CREATE_STATUS_SONG, {
    onCompleted: (data) => {
      setStatus(data.createSongStatus.statusSong)
      refetchSongs()
      recommendedSongsRefetch()
    },
    onError: (error) => {
      setToast(prev => ({
        ...(prev || {}),
        toast: { message: 'Ошибка при обновлении статуса', type: 'error' }
      }))
    }
  })

  // Функция изменения статуса песни
  const toggleSongStatus = async (e) => {
    e.stopPropagation()
    if (!song?.id) return
    try {
      await updateSongStatus({ variables: { songId: song.id } })
    } catch (error) {
      console.error('Error updating song status:', error)
    }
  }

  // Функция скачивания песни
  const handleDownload = async (e) => {
    e.stopPropagation()
    try {
      await downloadAndSaveSong(song.id, song.titleSong, userId)
      setIsDownloaded(true)
    } catch (error) {
      console.error('Ошибка скачивания:', error)
    }
  }

  // Hook для закрытия меню при клике вне его области
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Hook для закрытия меню при открытии модального окна
  useEffect(() => {
    if (isOpenModal) setIsOpen(false)
  }, [isOpenModal])

  return (
    <Menu as='div' className={styles.menuContainer} ref={menuRef}>
      {/* Кнопка открытия меню */}
      <Menu.Button
        onClick={(e) => {
          e.stopPropagation();
          if (!isAuthenticated) {
            return;
          }
          setIsOpen(!isOpen);
        }}
        className={styles.menuButton}
      >
        <BiDotsVerticalRounded size={22} />
      </Menu.Button>

      {/* Анимация выпадающего меню */}
      <Transition
        show={isOpen}
        enter='transition ease-out duration-100'
        enterFrom='transform opacity-0 scale-95'
        enterTo='transform opacity-100 scale-100'
        leave='transition ease-in duration-75'
        leaveFrom='transform opacity-100 scale-100'
        leaveTo='transform opacity-0 scale-95'
        className={styles.menuTransition}
      >
        {/* Элементы меню */}
        <Menu.Items
          static
          className={styles.menuItems}
          onClick={(e) => e.stopPropagation()}
        >
          <div className='px-1 py-1'>
            {/* Пункт меню 'Скачать' */}
            {user && (
              <Menu.Item>
                {({ active }) => (
                  <button
                    className={`${active ? styles.menuItemActive : ''} ${styles.menuItem}`}
                    onClick={handleDownload}
                  >
                    {isDownloaded 
                      ? <div className='flex justify-center items-center'> 
                          <RiFolderDownloadFill /> Скачено 
                        </div>
                      : <div className='flex justify-center items-center'> 
                        <RiFolderDownloadLine  /> 
                        Скачать 
                      </div>
                    }
                  </button>
                )}
              </Menu.Item>
            )}

            <Menu.Item>
              {({ active }) => (
                <button 
                  className={`${active ? styles.menuItemActive : ''} ${styles.menuItem}`}
                >
                  <Link href={`/pages/singer.page/${singerId}`}>
                    <div className='flex justify-center items-center'> 
                      <LuHeadphones size={15}/> Перейти к певцу 
                    </div>
                  </Link>
                </button>
              )}
            </Menu.Item>
            
            {/* Пункт меню 'Редактировать' - показываем только создателю песни */}
            {(isSongCreator || isSuperAdmin) && (
              <Menu.Item>
                {({ active }) => (
                  <button
                    className={`${active ? styles.menuItemActive : ''} ${styles.menuItem}`}
                    onClick={openModal}
                  >
                    <MdEdit />
                    Редактировать
                  </button>
                )}
              </Menu.Item>
            )}

            {/* Пункт меню 'Удалить' - показываем только создателю песни */}
            {(isSongCreator || isSuperAdmin) && (
              <Menu.Item>
                {({ active }) => (
                  <button
                    className={`${active ? styles.menuItemActive : ''} ${styles.menuItem}`}
                    onClick={() => setIsDeleteModalOpen(true)}
                  >
                    <MdDelete />
                    Удалить
                  </button>
                )}
              </Menu.Item>
            )}

            {/* Пункт меню 'Статус песни' - показываем только создателю песни */}
            {isAdmin && (
              <Menu.Item>
                {({ active }) => (
                  <button
                    className={`${active ? styles.menuItemActive : ''} ${styles.menuItem}`}
                    onClick={toggleSongStatus}
                  >
                    {status 
                      ? <div className='flex justify-center items-center'>
                          <HiOutlineStatusOffline />
                          Не активна 
                        </div> 
                      : <div className='flex justify-center items-center'>
                          <HiOutlineStatusOnline />
                          Активна
                        </div>
                      }
                  </button>
                )}
              </Menu.Item>
            )}

            {/* Пункт меню 'Дизлайк' */}
            {user && (
              <Menu.Item>
                {({ active }) => (
                  <button
                    className={`${active ? styles.menuItemActive : ''} ${styles.menuItem}`}
                    onClick={() => {
                      if (!songState) return;
                      toggleDislike();
                    }}
                  >
                    {songState?.isDisliked 
                      ? <div className='flex justify-center items-center'>
                          <IoIosHeartDislike />
                          Не нравиться 
                        </div> 
                      : <div className='flex justify-center items-center'>
                          <IoHeartDislikeOutline />
                          Не нравиться
                        </div>
                      }
                  </button>
                )}
              </Menu.Item>
            )}
            

            {/* Пункт меню 'Избранное' */}
            {user && (
              <Menu.Item>
                {({ active }) => (
                  <button
                    className={`${active ? styles.menuItemActive : ''} ${styles.menuItem}`}
                    onClick={() => {
                      if (!songState) return;
                      toggleFavorite();
                    }}
                  >
                    {songState?.isFavorite
                      ? (<FaHeart size={20} />)
                      : (<FaRegHeart size={20} />)}
                    {' '}Нравиться
                  </button>
                )}
              </Menu.Item>
            )}

            {user && children && (
              <Menu.Item>
                {({ active }) => (
                  <div className={`${active ? styles.menuItemActive : ''} ${styles.menuItem}`}>
                    {children}
                  </div>
                )}
              </Menu.Item>
            )}
            
          </div>
        </Menu.Items>
      </Transition>

      {/* Модальное окно для редактирования песни */}
      <Modal isOpen={isOpenModal} onClose={closeModal} className={styles.modalContainer}>
        <UpdateSongForm 
          songId={song.id} 
          refetchSongs={refetchSongs} />
      </Modal>

      {/* Модальное окно подтверждения удаления */}
      <ConfirmationModalComponent
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => {
          handleDeleteSong(song.id, userId, refetchHistory, refetchSongs, setToast)
          setIsDeleteModalOpen(false)
        }}
        title='Вы уверены, что хотите удалить эту песню?'
        confirmText='Удалить'
        cancelText='Отмена'
      />
    </Menu>
  )
}

export default memo(SongMenuComponent)