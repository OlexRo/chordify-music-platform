'use client'

// Hooks из react
import { memo, useMemo, useState } from 'react'
// Style-модуль для изолированных стилей
import styles from './myPlaylist.module.scss'
// Компонент SongComponent
import SectionComponent from '@/components/container.component/section.component/section.component'
// Hook-zustand для работы с глобальным состоянием авторизированного пользователя
import useAuthStore from '@/store/useAuthStore'
// Компонент ContainerSectionComponent
import ContainerSectionComponent from '../../../../components/container.component/container.section.component/container.section.component'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// GraphQL-запросы для плейлистов
import { GET_ALL_PLAYLISTS } from '@/graphql/graphql.queries/playlist.query'
// Компонент PlaylistSystemComponent
import PlaylistComponent from '../../../../components/object.component/playlist.object/playlist.component/playlist.component'
// Компоненты UI
import ModalComponent from '@/components/modal.component/modal.component/modal.component'
import ButtonComponent from '@/components/ui.component/ui.button.component/ui.button.component'
import SearchInputComponent from '@/components/ui.component/ui.input.search.component/ui.input.search.component'
import CreatePlaylistForm from '../../../../components/object.component/playlist.object/playlist.form.component/create.playlist.form.component/create.playlist.form.component'

const MyPlaylist = () => {
  const { user } = useAuthStore()
  const userId = user?.id

  // Состояния для поиска и модального окна
  const [searchQuery, setSearchQuery] = useState('')
  const [isOpenCreateModal, setIsOpenCreateModal] = useState(false)

  const { loading: playlistLoading, error: playlistError, data: playlistData } = useQuery(GET_ALL_PLAYLISTS)

  // Фильтрация плейлистов пользователя с учетом поиска
  const filteredPlaylists = useMemo(() => {
    if (!playlistData?.findAllPlaylist) return []
    return playlistData.findAllPlaylist
      .filter(playlist => 
        (playlist.userId === userId && (playlist.statusPlaylist === 'private' || playlist.statusPlaylist === 'public')) &&
        (playlist.titlePlaylist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (playlist.User?.Singer?.[0]?.singerName?.toLowerCase().includes(searchQuery.toLowerCase())))
      )
  }, [playlistData, userId, searchQuery])

  const handleSearchChange = (value) => {
    setSearchQuery(value)
  }

  console.log(playlistData)

  // Вывод если пользователь не авторизован
  if (!user) return (
    <SectionComponent flag={false}>
      <div className="min-h-[700px] h-full flex flex-col justify-center items-center">
        <h3 className="text-xl">
          Доступ ограничен
        </h3>
        <p className="mt-[20px]">
          Необходимо авторизоваться
        </p>
      </div>
    </SectionComponent>
  )

  return(
    <SectionComponent flag={false}>
      {/* Блок с поиском и кнопкой добавления */}
      <div className={styles.headerContainer}>
        <SearchInputComponent
          placeholder='Поиск по вашим плейлистам...'
          value={searchQuery}
          onChange={handleSearchChange}
        />
        <ButtonComponent onClick={() => setIsOpenCreateModal(true)}>
          Добавить
        </ButtonComponent>
      </div>

      <ContainerSectionComponent
        title='Мои Приватные плейлисты'
        showArrow={false}
        centerHeader={true}
        className='mt-[40px]'
        classNameChildren={styles.songsChildren}
      >
        {playlistLoading ? (<p>Загрузка плейлистов..</p>) 
        : playlistError ? (<p>Ошибка загрузки плейлистов: {playlistError.message}</p>) 
        : filteredPlaylists.length > 0 ? (
          <div className={styles.albumsWrapper}>
            {filteredPlaylists.map((playlist, index) => (
              <PlaylistComponent
                key={playlist.id}
                playlistId={playlist.id}
                titlePlaylist={playlist.titlePlaylist}
                singerPlaylist={playlist.User?.Singer?.[0]?.nickname || playlist.User?.Singer?.[0]?.group || playlist.User?.email }
                photos={playlist.PlaylistSong?.map(ps => ps.Song?.photoPath).filter(Boolean) || []}
              />
            ))}
          </div>
        ) : (
          <p>
            {searchQuery 
              ? 'Ваши плейлисты по вашему запросу не найдены...' 
              : 'У вас пока нет плейлистов...'
            }
          </p>
        )}
      </ContainerSectionComponent>

      {/* Модальное окно создания плейлиста */}
      <ModalComponent isOpen={isOpenCreateModal} onClose={() => setIsOpenCreateModal(false)}>
        <CreatePlaylistForm />
      </ModalComponent>
    </SectionComponent>
  )
}

export default memo(MyPlaylist)