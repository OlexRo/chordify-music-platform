'use client'

// Hooks из react
import { memo, useMemo, useState } from 'react'
// Style-модуль для изолированных стилей
import styles from './playlist.page.module.scss'
// Компонент SongComponent
import SectionComponent from '@/components/container.component/section.component/section.component'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// GraphQL-запросы для плейлистов
import { GET_ALL_PLAYLISTS } from '../../../../graphql/graphql.queries/playlist.query'
import { GET_CURRENT_USER } from '../../../../graphql/graphql.queries/user.query'
// Hook-zustand для работы с глобальным состоянием авторизированного пользователя
import useAuthStore from '@/store/useAuthStore'
// Компонент ContainerSectionComponent
import ContainerSectionComponent from '../../../../components/container.component/container.section.component/container.section.component'
// Компонент PlaylistSystemComponent
import PlaylistComponent from '../../../../components/object.component/playlist.object/playlist.component/playlist.component'
import PlaylistSystemComponent from '../../../../components/object.component/playlist.object/playlist.system.component/playlist.system.component'
// Компоненты UI
import ModalComponent from '@/components/modal.component/modal.component/modal.component'
import ButtonComponent from '@/components/ui.component/ui.button.component/ui.button.component'
import SearchInputComponent from '@/components/ui.component/ui.input.search.component/ui.input.search.component'
import CreatePlaylistForm from '../../../../components/object.component/playlist.object/playlist.form.component/create.playlist.form.component/create.playlist.form.component'

// Страница с плейлистами
const Playlist = () => {
  // Получаем текущего пользователя из Zustand-хранилища
  const { user: userAuth } = useAuthStore()
  const userId = userAuth?.id

  // Получаем данные пользователя
  const { data } = useQuery(GET_CURRENT_USER, {
    variables: { userId: userId },
    skip: !userId,
  })
  const user = data?.user
  const isAdmin = user?.role === 'admin' || user?.role === 'superAdmin'

  // Состояния для поиска
  const [searchQueryPublic, setSearchQueryPublic] = useState('')
  const [isOpenCreateModal, setIsOpenCreateModal] = useState(false)

  // Вывод всех плейлистов
  const { loading: playlistLoading, error: playlistError, data: playlistData } = useQuery(GET_ALL_PLAYLISTS)

  // Фильтрация публичных плейлистов
  const filteredPublicPlaylists = useMemo(() => {
    if (!playlistData?.findAllPlaylist) return []
    return playlistData.findAllPlaylist
      .filter((playlist) => playlist.statusPlaylist === 'public')
      .filter((playlist) => 
        playlist.titlePlaylist.toLowerCase().includes(searchQueryPublic.toLowerCase()) ||
        (playlist.User?.Singer?.[0]?.singerName?.toLowerCase().includes(searchQueryPublic.toLowerCase()))
      )
  }, [playlistData, searchQueryPublic])

  const handlePublicSearchChange = (value) => {
    setSearchQueryPublic(value)
  }

  return (
    <SectionComponent flag={false}>
      {/* Блок публичных плейлистов с поиском */}
      <div className={styles.headerContainer}>
        <SearchInputComponent
          placeholder='Поиск по публичным плейлистам...'
          value={searchQueryPublic}
          onChange={handlePublicSearchChange}
        />
        {user && (
          <ButtonComponent onClick={() => setIsOpenCreateModal(true)}>
            Добавить
          </ButtonComponent>
        )}
      </div>
      {/* Блок системных плейлистов */}
      <ContainerSectionComponent
        title='Плейлисты от администратора'
        showArrow={true}
        link='/pages/playlist.system.page'
        className='mt-[40px]'
      >
        {playlistLoading ? (<p>Загрузка плейлистов..</p>) 
        : playlistError ? (<p>Ошибка загрузки плейлистов: {playlistError.message}</p>) 
        : playlistData?.findAllPlaylist?.filter(p => p.statusPlaylist === 'fromAdmin').length > 0 ? (
          <div className={styles.playlistWrapper}>
            {playlistData.findAllPlaylist
              .filter((playlist) => playlist.statusPlaylist === 'fromAdmin')
              .slice(0, 4)
              .map((playlist, index) => (
                <PlaylistSystemComponent
                  key={playlist.id}
                  playlistId={playlist.id}
                  titlePlaylist={playlist.titlePlaylist}
                  descriptionPlaylist={playlist.descriptionPlaylist}
                  variant={index + 1}
                />
              ))}
          </div>
        ) : (
          <p>Системные плейлисты не найдены...</p>
        )}
      </ContainerSectionComponent>
      <ContainerSectionComponent
        title='Все публичные плейлисты'
        showArrow={false}
        centerHeader={true}
        className={styles.songsContainer}
        classNameChildren={styles.songsChildren}
      >
        {playlistLoading ? (<p>Загрузка плейлистов..</p>) 
        : playlistError ? (<p>Ошибка загрузки плейлистов: {playlistError.message}</p>) 
        : filteredPublicPlaylists.length > 0 ? (
          <div className={styles.albumsWrapper}>
            {filteredPublicPlaylists.map((playlist) => (
              <PlaylistComponent
                key={playlist.id}
                playlistId={playlist.id}
                titlePlaylist={playlist.titlePlaylist}
                singerPlaylist={playlist.User?.Singer?.[0]?.singerName}
                photos={playlist.PlaylistSong?.map(ps => ps.Song?.photoPath).filter(Boolean) || []}
              />
            ))}
          </div>
        ) : (
          <p>
            {searchQueryPublic 
              ? 'Публичные плейлисты по вашему запросу не найдены...' 
              : 'Публичные плейлисты не найдены...'
            }
          </p>
        )}
      </ContainerSectionComponent>

      <ModalComponent isOpen={isOpenCreateModal} onClose={() => setIsOpenCreateModal(false)}>
        <CreatePlaylistForm />
      </ModalComponent>
    </SectionComponent>
  )
}

export default memo(Playlist)