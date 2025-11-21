// Style-модуль для изолированных стилей
import styles from './user.modal.module.scss'
// Компоненты из библиотеки headless
import { Dialog, Transition } from '@headlessui/react'
// Общая обертка для DOM элементов
import Image from 'next/image'
import { Fragment, useState } from 'react'
import ButtonComponent from '../../ui.component/ui.button.component/ui.button.component'
// Zustand store для управления аутентификацией
import UpdatePasswordComponent from '@/components/auth.component/auth.component/form.component/update.password.form.component/update.password.form.component'
import UpdateUserForm from '@/components/auth.component/auth.component/form.component/update.user.form.component/update.user.form.component'
import useAuthStore from '@/store/useAuthStore'
import { useMutation, useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useRouter } from 'next/navigation'
import { FaCalendarAlt, FaLock, FaMicrophone, FaUser } from "react-icons/fa"
import { RxCross2 } from "react-icons/rx"
import { TbLogout2 } from "react-icons/tb"
import { useProfileLogic } from '../../../common/hooks/object.hook/user.hook/useProfileLogic'
import CreatePlaylistForm from '../../../components/object.component/playlist.object/playlist.form.component/create.playlist.form.component/create.playlist.form.component'
import CreateSingerFormComponent from '../../../components/object.component/singer.object/singer.form/create.singer.form.component/create.singer.form.component'
import { DELETE_USER_MUTATION } from '../../../graphql/graphql.mutations/user.mutation'
import { GET_CURRENT_USER } from '../../../graphql/graphql.queries/user.query'
import ModalComponent from '../../modal.component/modal.component/modal.component'
import ConfirmationModalComponent from '../../modal.component/modal.confirmation.component/modal.confirmation.component'

const UserModal = ({
  isOpen,
  onClose,
  children
}) => {
  const {
    isOpenUserUpdate,
    isOpenPasswordUpdate,
    setIsOpenUserUpdate,
    setIsOpenPasswordUpdate,
  } = useProfileLogic()

  const router = useRouter()
  
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
  const [isOpenCreatePlaylist, setIsOpenCreatePlaylist] = useState(false)
  const [isOpenSinger, setIsOpenSinger] = useState(false)

  const { user: authUser } = useAuthStore()
  const userId = authUser?.id

  const { loading, error, data } = useQuery(GET_CURRENT_USER, { variables: { userId } })
  const [deleteUser] = useMutation(DELETE_USER_MUTATION)

  if (loading) return <p className="text-purple-500">Загрузка...</p>
  if (error) return <p className="text-red-500">Ошибка: {error.message}</p>

  const { user } = data

  const handleDeleteUser = async () => {
    try {
      await deleteUser({
        variables: { userId: user.id },
        update: (cache) => {
          cache.evict({ id: `User:${user.id}` })
          cache.gc()
        }
      })
      
      Cookies.remove('accessToken')
      clearUser()
      onClose()
      router.push('/')
    } catch (error) {
      console.error('Ошибка при удалении пользователя:', error)
    }
  }

    // Функция для удаления данных состояния пользователя из store
    const clearUser = useAuthStore((state) => state.clearUser)

    // Функция для выхода из аккаунта
    const handleLogout = async () => {
      try {
        Cookies.remove('accessToken');
        router.push('/')
        await clearUser();
      } catch (error) {
        console.error('Logout failed:', error);
        router.push('/error');
      }
    }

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
                {/* Кнопка закрытия в правом верхнем углу */}
                <button 
                  onClick={onClose}
                  className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                  aria-label="Закрыть"
                >
                  <RxCross2 size={24} />
                </button>

                <div className="flex flex-col md:flex-row gap-6 p-6">
                  {/* Левая колонка - аватар и действия */}
                  <div className="flex flex-col items-center justify-between w-full md:w-auto">
                    <div className="relative w-32 h-32 mb-4">
                      <Image
                        src={user.photoPath 
                          ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${user.photoPath}` 
                          : '/assets/images/unknownSong.svg'}
                        alt="Фотография пользователя"
                        width={128}
                        height={128}
                        priority
                        className="w-full h-full rounded-full object-cover border-2 border-purple-500"
                      />
                      <div className="absolute -inset-2 rounded-full border-4 border-purple-500 opacity-20 pointer-events-none"></div>
                    </div>
                    <p className="text-lg font-medium text-center truncate max-w-xs">{user.userName}</p>
                    <p className="text-sm text-gray-400 mb-4">{user.email}</p>
                    <div className="w-full space-y-3">
                      <button 
                        onClick={handleLogout}
                        className="flex items-center justify-center w-full gap-2 px-4 py-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
                      >
                        <TbLogout2 /> Выйти
                      </button>
                    </div>
                  </div>

                  {/* Правая колонка - информация и основные кнопки */}
                  <div className="w-full flex flex-col justify-end items-end">
                    <div className="w-full flex flex-col gap-y-[15px]">
                      <div className="flex items-center gap-3">
                        <FaUser className="text-purple-400" />
                        <span className="text-gray-300">
                          {user.role === 'user' ? 'Пользователь' : 'Исполнитель'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <FaCalendarAlt className="text-purple-400" />
                        <span className="text-gray-300">
                          На сайте с {new Date(user.createdAt).toLocaleDateString('ru-RU', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                      <div className="flex items-center justify-center gap-3">
                        {user.role === 'user' && (
                          <button 
                            onClick={() => setIsOpenSinger(true)}
                            className="flex items-center w-full gap-3 text-purple-400 hover:text-purple-300 transition-colors"
                          >
                            <FaMicrophone /> Стать исполнителем
                          </button>
                        )}
                      </div>
                      <div className="flex items-center justify-center gap-3">
                        <button 
                          onClick={() => setIsOpenPasswordUpdate(true)}
                          className="flex items-center w-full gap-3 text-purple-400 hover:text-purple-300 transition-colors"
                        >
                        <FaLock /> Изменить пароль
                      </button>
                      </div>
                    </div>
                    <div className="w-full pt-4 space-y-3">
                      <ButtonComponent 
                        className="w-full"
                        isAlternative={true} 
                        onClick={() => setIsOpenUserUpdate(true)}
                      >
                        Редактировать профиль
                      </ButtonComponent>
                      <div className="flex gap-3">
                        <ButtonComponent 
                          className="flex-1"
                          isAlternative={true}
                          onClick={() => setIsDeleteConfirmOpen(true)}
                        >
                          Удалить аккаунт
                        </ButtonComponent>
                      </div>
                    </div>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>

      {/* Вспомогательные модальные окна */}
      <ConfirmationModalComponent 
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleDeleteUser}
        title="Вы уверены, что хотите удалить свой аккаунт?"
        confirmText="Удалить"
        cancelText="Отмена"
      />

      <ModalComponent 
        isOpen={isOpenCreatePlaylist} 
        onClose={() => setIsOpenCreatePlaylist(false)}
        title="Создать новый плейлист"
      >
        <CreatePlaylistForm onSuccess={() => setIsOpenCreatePlaylist(false)} />
      </ModalComponent>

      <ModalComponent 
        isOpen={isOpenSinger} 
        onClose={() => setIsOpenSinger(false)}
        title="Стать исполнителем"
      >
        <CreateSingerFormComponent 
          onSuccess={() => {
            setIsOpenSinger(false)
            onClose()
            router.refresh()
          }} 
        />
      </ModalComponent>

      <ModalComponent 
        isOpen={isOpenPasswordUpdate} 
        onClose={() => setIsOpenPasswordUpdate(false)}
        title="Изменение пароля"
      >
        <UpdatePasswordComponent />
      </ModalComponent>
      
      <ModalComponent 
        isOpen={isOpenUserUpdate} 
        onClose={() => setIsOpenUserUpdate(false)}
        title="Редактирование профиля"
      >
        <UpdateUserForm />
      </ModalComponent>
    </Transition>
  )
}

export default UserModal