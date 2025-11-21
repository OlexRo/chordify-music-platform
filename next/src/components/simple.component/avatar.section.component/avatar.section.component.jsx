'use client'

// Hooks и компоненты из react
import { memo, useState } from 'react'
// Style-модуль для изолированных стилей
import style from './avatar.section.module.scss'
// Компонент Image
import Image from 'next/image'
// Компонент Link
import Link from 'next/link'
// GraphQL-запрос для текущего пользователя
import { GET_CURRENT_USER } from '../../../graphql/graphql.queries/user.query'
// Компонент для работы с GraphQL
import { useQuery } from '@apollo/client'
// Компонент модального окна пользователя
import UserModal from '../../modal.component/user.modal.component/user.modal.component'

// Компонент аватарка и имя пользователя
const AvatarSectionComponent = ({
    isCollapsed, // Props флаг, указывающий свернута ли боковая панель
    onClick, // Props обработчик клика для открытия формы
    userId // Id текущего пользователя
  }) => {

  // Состояние для управления видимостью модального окна
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Получаем пользователя из GET_CURRENT_USER
  const { loading, error, data } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    skip: !userId,
  })

  // Если данные всё ещё загружаются, показываем индикатор загрузки
  if (loading) return <p className='text-purple-500'>Загрузка...</p>

  // Если произошла ошибка при загрузке данных, отображаем сообщение об ошибке
  if (error) return <p className='text-red-500'>Ошибка: {error.message}</p>

  // Защита от undefined
  const user = data?.user

  // Источник аватара пользователя
  const avatarSrc = user?.photoPath
    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${user?.photoPath}`
    : '/assets/images/unknownUser.svg'

  // Обработчик клика для пользователей с ролью 'user'
  const handleUserClick = (e) => {
    if (user?.role === 'user') {
      e.preventDefault()
      setIsModalOpen(true)
    }
  }

  // Функция для получения ссылки на профиль в зависимости от роли
  const getProfileLink = () => {
    switch(user?.role) {
      case 'singer':
        return '/pages/profile.page/profile.singer.page'
      case 'admin':
      case 'superAdmin':
        return '/pages/profile.page/profile.admin.page'
      default:
        return '#'
    }
  }

  return user ? (
    <>
      <Link 
        href={getProfileLink()}
        onClick={handleUserClick}
        className={`${isCollapsed ? style.avatarBlockContainerCollapsedActive : style.avatarBlockContainerCollapsedNone}`}
      >
        <Image
          src={avatarSrc}
          alt='Логотип Chordify'
          title='Логотип Chordify'
          width={40}
          height={40}
          className={user ? style.avatarImage : style.avatarImageDefault}
          loading='eager'
          priority
        />
        <div className='flex flex-col'>
          <span className={isCollapsed ? style.nameCollapsed : style.nameVisible}>
            {user?.userName}
          </span>
          <span className={isCollapsed ? style.nameCollapsed : style.nameVisible2}>
            {user?.email}
          </span>
        </div>
      </Link>

      {/* Модальное окно для пользователей с ролью 'user' */}
      <UserModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </>
  ) : (
    // Кнопка для неавторизованных пользователей
    <button 
      onClick={onClick} 
      className={`${isCollapsed ? style.avatarBlockContainerCollapsedActive : style.avatarBlockContainerCollapsedNone}`}
    >
      <Image
        src={avatarSrc}
        alt='Логотип Chordify'
        title='Логотип Chordify'
        width={40}
        height={40}
        className={user ? style.avatarImage : style.avatarImageDefault}
        loading='eager'
        priority
      />
      <span className={isCollapsed ? style.nameCollapsed : style.nameVisible}>
        <div>Войдите</div>
      </span>
    </button>
  )
}

export default memo(AvatarSectionComponent)