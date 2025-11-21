'use client'

// Hooks из react
import { memo, useMemo, useState } from 'react'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// GraphQL-запросы для плейлистов
import { GET_ALL_PLAYLISTS } from '@/graphql/graphql.queries/playlist.query'
// Компонент SongComponent
import SectionComponent from '@/components/container.component/section.component/section.component'
// Компонент ContainerSectionComponent
import ContainerSectionComponent from '../../../../components/container.component/container.section.component/container.section.component'
import PlaylistSystemComponent from '../../../../components/object.component/playlist.object/playlist.system.component/playlist.system.component'
// Style-модуль для изолированных стилей
import ModalComponent from '@/components/modal.component/modal.component/modal.component'
import ButtonComponent from '@/components/ui.component/ui.button.component/ui.button.component'
import SearchInputComponent from '@/components/ui.component/ui.input.search.component/ui.input.search.component'
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
import useAuthStore from '@/store/useAuthStore'
import CreatePlaylistForm from '../../../../components/object.component/playlist.object/playlist.form.component/create.playlist.form.component/create.playlist.form.component'
import styles from './playlist.system.page.module.scss'

const SystemPlaylist = () => {

  const { user: userAuth } = useAuthStore()

  const userId = userAuth?.id

  // Стало (правильный вариант):
  const { data } = useQuery(GET_CURRENT_USER, {
    variables: { userId: userId },
    skip: !userId,
  })

  const user = data?.user

  const [searchQuery, setSearchQuery] = useState('')

  // Вывод системных плейлистов
  const { loading: playlistLoading, error: playlistError, data: playlistData } = useQuery(GET_ALL_PLAYLISTS)

  const isAdmin = user?.role === 'admin' || user?.role === 'superAdmin';

  // Фильтрация плейлистов по поисковому запросу
  const filteredPlaylists = useMemo(() => {
    if (!playlistData?.findAllPlaylist) return []
    return playlistData.findAllPlaylist
      .filter((playlist) => playlist.statusPlaylist === 'fromAdmin')
      .filter((playlist) => 
        playlist.titlePlaylist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        playlist.descriptionPlaylist?.toLowerCase().includes(searchQuery.toLowerCase())
      )
  }, [playlistData, searchQuery])

  const handleSearchChange = (value) => {
    setSearchQuery(value)
  }

  const [isOpenGenre, setIsOpenGenre] = useState(false);

  return(
    <SectionComponent flag={false}>
      <div className={styles.headerContainer}>
        <SearchInputComponent
          placeholder='Поиск по системным плейлистам...'
          value={searchQuery}
          onChange={handleSearchChange}
        />
        {isAdmin && (
          <ButtonComponent onClick={() => setIsOpenGenre(true)}>
            Добавить
          </ButtonComponent>
        )}
      </div>
      <ContainerSectionComponent
        title='Плейлисты от администратора'
        showArrow={false}
        className=' mt-[40px]'
        link='/pages/playlist.system.page'
      >
        {playlistLoading ? (<p>Загрузка плейлистов..</p>) 
        : playlistError ? (<p>Ошибка загрузки плейлистов: {playlistError.message}</p>) 
        : filteredPlaylists.length > 0 ? (
          <div className={styles.playlistWrapper}>
            {filteredPlaylists.map((playlist, index) => (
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
          <p>
            {searchQuery 
              ? 'Плейлисты по вашему запросу не найдены...' 
              : 'Плейлисты от администратора не найдены...'
            }
          </p>
        )}
      </ContainerSectionComponent>

      <ModalComponent isOpen={isOpenGenre} onClose={() => setIsOpenGenre(false)}>
        <CreatePlaylistForm />
      </ModalComponent>
    </SectionComponent>
  )
}

export default memo(SystemPlaylist)