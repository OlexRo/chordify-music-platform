'use client'

// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './album.id.page.module.scss'
// Компонент ContainerSectionComponent
import ContainerSectionComponent from '../../../../../components/container.component/container.section.component/container.section.component'
// Компонент SongComponent
import SongComponent from '../../../../../components/object.component/song.object/song.component'
// GraphQL-запрос для песен альбома 
import { GET_ALBUM_BY_ID } from '@/graphql/graphql.queries/album.query'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// Hook для получения id из url запроса
import { useParams } from 'next/navigation'
// Компонент SectionComponent
import SectionComponent from '../../../../../components/container.component/section.component/section.component'
// Hook для добавления альбома в избранное
import { useFavoriteAlbum } from '@/common/hooks/object.hook/album.hook/useFavoriteAlbum'
// Компонент Notification
import Notification from '@/components/ui.component/ui.notification.component/ui.notification.component'
// Компонент Image
import Image from 'next/image'
// Иконки для веб-приложения
import { HeartIcon as OutlineHeartIcon } from '@heroicons/react/24/outline'
import { HeartIcon as SolidHeartIcon } from '@heroicons/react/24/solid'

// Страница альбома
const AlbumPage = () => {

  // Hook для обращения к url страницы
  const params = useParams()

  // Получение id альбома из параметров URL
  const albumId = params.id

  // Запрос данных альбома по его id
  const { loading, error, data } = useQuery(GET_ALBUM_BY_ID, {
    variables: { albumId: Number(albumId) },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: !albumId,
  })

  // Hook для управления добавлением альбома в избранное
  const { handleAddToFavorites, isAlbumLiked, toast, setToast } = useFavoriteAlbum(Number(albumId))

  return (
    <SectionComponent flag={false}>
      {/* Контейнер для информации об альбоме */}
      <div className={styles.albumInfoContainer}>
        <Image
          src={data?.album?.photoPath 
            ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${data?.album?.photoPath}` 
            : '/assets/images/unknownSong.svg'}
          alt={data?.album?.titleAlbum || 'Обложка альбома'}
          title={data?.album?.titleAlbum || 'Обложка альбома'}
          width={250}
          height={250}
          priority
          className={styles.albumImage}
        />
        <div className={styles.albumTextContainer}>
          <h4 className={styles.albumTitle}>
            Альбом
          </h4>
          <h3 className={styles.albumName}>
            {data?.album?.titleAlbum}
          </h3>
          <p className={styles.albumDescription}>
            {data?.album?.descriptionAlbum}
          </p>
          <h4 className={styles.albumAuthor}>
            <span>Только для тебя, {data?.album?.titleAlbum},</span>
            <span>автор: {data?.album?.Singer.nickName}</span>
          </h4>
        </div>
        {/* Кнопка 'Избранное' */}
        <button 
          onClick={handleAddToFavorites} 
          type='button' 
          className={styles.favoriteButton}
        >
          {isAlbumLiked 
            ? (<SolidHeartIcon className={styles.albumIcon} />) 
            : (<OutlineHeartIcon className={styles.albumIcon} />)
          }
        </button>
      </div>

      <ContainerSectionComponent
        title='Все треки альбома'
        showArrow={false}
      >        
      {loading ? (<p>Загрузка песен...</p>)
        : error ? (<p>Ошибка загрузки песен: {error.message}</p>)
          : data?.album?.Song?.length > 0 ? (
            <div className={styles.songsGrid}>
              {data.album.Song.map((song, index) => (
                <SongComponent
                  key={song.id}
                  index={`${(index + 1).toString().padStart(2, '0')}`}
                  song={song}
                  playlist={data.album.Song}
                  image={song.photoPath}
                  filePath={`${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${song.songPath}`}
                  title={song.titleSong}
                  singer={data.album.Singer.nickName || data.album.Singer.group}
                  singerId={data.album.Singer.id}
                  isMat={true}
                />
              ))}
            </div>
          ) : (<p>Песни не найдены...</p>)}
      </ContainerSectionComponent>

      {/* Уведомление о добавлении в избранное */}
      <Notification toast={toast} setToast={setToast} />
    </SectionComponent>
  )
}

export default memo(AlbumPage)