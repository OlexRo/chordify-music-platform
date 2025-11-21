'use client'

// Hooks и компоненты из react
import { memo, useState } from 'react'
// Style-модуль для изолированных стилей
import styles from './collection.page.module.scss'
// Компонент SectionComponent
import SectionComponent from '@/components/container.component/section.component/section.component'
// GraphQL-запросы для оцененных альбомов
import { GET_ALL_LIKE_ALBUM } from '@/graphql/graphql.queries/album.query'
// GraphQL-запросы для оцененных исполнителей
import { GET_ALL_LIKE_SINGER } from '@/graphql/graphql.queries/singer.query'
// GraphQL-запросы для оцененных песен
import { GET_ALL_LIKE_SONGS } from '@/graphql/graphql.queries/song.query'
// GraphQL-запрос для получения скаченных песен
import { GET_DOWNLOAD_SONG } from '@/graphql/graphql.queries/download.query'
//
import useAuthStore from '@/store/useAuthStore'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// Компонент ButtonSectionComponent
import ButtonSectionComponent from '../../../../components/smart.component/button.section.component/button.section.component'
// Компонент AlbumComponent
import AlbumComponent from '@/components/object.component/album.object/album.component'
// Компонент SongComponent
import SongComponent from '@/components/object.component/song.object/song.component'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// Компонент ContainerSectionComponent
import ContainerSectionComponent from '../../../../components/container.component/container.section.component/container.section.component'
// Компонент SingerComponent
import { FaCompactDisc, FaDownload, FaHeart, FaUserAlt } from 'react-icons/fa'
import SingerComponent from '../../../../components/object.component/singer.object/singer.component/singer.component'

const Collection = () => {

  // Получаем текущего пользователя из Zustand-хранилища
  const { user } = useAuthStore()

  // Извлекаем ID пользователя
  const userId = user?.id

  const [activeSection, setActiveSection] = useState('favoritesSongs');

  // Вывод альбомов из GET_ALL_LIKE_ALBUM
  const {data: albumsData, loading: albumsLoading, error: albumsError} = useQuery(GET_ALL_LIKE_ALBUM, {
    variables: {userId: Number(userId)},
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: !userId,
  });

  // Вывод певцов из GET_ALL_LIKE_SINGER
  const {data: singersData, loading: singersLoading, error: singersError} = useQuery(GET_ALL_LIKE_SINGER, {
    variables: {userId: Number(userId) },
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: !userId,
  });

  // Вывод песен из GET_ALL_LIKE_SONGS
  const {data: songsData, loading: songsLoading, error: songsError} = useQuery(GET_ALL_LIKE_SONGS, {
    variables: {userId: Number(userId)},
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: !userId,
  });

    // Вывод песен из GET_ALL_LIKE_SONGS
    const {data: downloadData, loading: downloadLoading, error: downloadError} = useQuery(GET_DOWNLOAD_SONG, {
      variables: {userId: Number(userId)},
      context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
      skip: !userId,
    });

  // Массив с секциями
  const sections = [
    { 
      label: 'Любимые песни', 
      value: 'favoritesSongs',
      icon: <FaHeart />
    }, 
    { 
      label: 'Скачанные', 
      value: 'downloaded',
      icon: <FaDownload />
    },
    { 
      label: 'Любимые альбомы', 
      value: 'favoritesAlbums',
      icon: <FaCompactDisc />
    },
    { 
      label: 'Лучшие певцы', 
      value: 'favoritesSingers',
      icon: <FaUserAlt />
    },
  ]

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

  return (
    <SectionComponent flag={false}>
      <ButtonSectionComponent
        sections={sections}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        showIconsOnMobile={true} 
      />
      <div className={styles.collectionContainer}>

        {activeSection === 'downloaded' && (
          <div>
            <ContainerSectionComponent
              title='Загруженные песни'
              showArrow={false}
              className='w-full mt-[25px] flex-col'
              classNameChildren='flex-col'
            >
              {downloadLoading ? (<p>Загрузка песен...</p>) 
              : downloadError ? (<p>Ошибка загрузки песен: {downloadError.message}</p>) 
              : downloadData?.findAllDownload?.length > 0 ? (
                <div>
                  {downloadData.findAllDownload.map((download, index) => (
                    <div key={download.Song.id} className='mb-[20px]'>
                      <SongComponent
                        index={`${(index + 1).toString().padStart(2, '0')}`}
                        song={download.Song}
                        playlist={downloadData.findAllDownload.map((d) => d.Song)}
                        image={download.Song.photoPath}
                        filePath={`http://localhost:5000/upload/${download.Song.songPath}`}
                        title={download.Song.titleSong}
                        singer={download.Song.Singer.singerName}
                        isMat={download.Song.isMat}
                      />
                    </div>
                  ))}
                </div>
              ) : (<p>Песни не найдены...</p>)}
            </ContainerSectionComponent>
          </div>
        )}

        {activeSection === 'favoritesAlbums' && (
          <div>
            <ContainerSectionComponent
              title='Ваши любимые альбомы'
              link='/page/albums'
              showArrow={false}
              className={styles.albumsContainer}
              classNameChildren={styles.albumsChildren}
            >
              {albumsLoading ? (<p>Загрузка альбомов...</p>) 
              : albumsError ? (<p>Ошибка загрузки альбомов: {albumsError.message}</p>) 
              : albumsData?.findAllLikeAlbums.length > 0 ? (
                <div className={styles.albumsWrapper}>
                  {albumsData.findAllLikeAlbums.map((likeAlbum) => (
                    <AlbumComponent
                      key={likeAlbum.id}
                      photoPath={likeAlbum.Album.photoPath}
                      title={likeAlbum.Album.titleAlbum}
                      singer={likeAlbum.Album.Singer.singerName}
                      albumId={likeAlbum.Album.id}
                    />
                  ))}
                </div>
              ) : (<p>Альбомы не найдены...</p>)}
            </ContainerSectionComponent>
          </div>
        )}

        {activeSection === 'favoritesSingers' && (
          <div>
            <ContainerSectionComponent
              title='Звезды завтрашнего дня'
              link='/pages/singer.page'
              showArrow={false}
              className={styles.singersContainer}
            >
              {singersLoading ? (<p>Загрузка певцов...</p>) 
              : singersError ? (<p>Ошибка: {singersError.message}</p>) 
              : singersData?.findAllLikeSingers.length > 0 ? (
                <div className={styles.singersWrapper}>
                  {singersData.findAllLikeSingers.map((likeSinger) => (
                  <SingerComponent
                    key={likeSinger.Singer.id}
                    singerName={likeSinger.Singer.singerName}
                    subscribers={likeSinger.Singer.subscribers}
                    photoPath={likeSinger.Singer.photoPath}
                    singerId={likeSinger.Singer.id}
                  />
                ))}
                </div>
              ) : (<p>Певцы не найдены...</p>)}
            </ContainerSectionComponent>
          </div>
        )}

        {activeSection === 'favoritesSongs' && (
          <div>
            <ContainerSectionComponent
              title='Любимые песни'
              showArrow={false}
              className='w-full mt-[25px] flex-col'
              classNameChildren='flex-col'
            >
              {songsLoading ? (<p>Загрузка песен...</p>) 
              : songsError ? (<p>Ошибка загрузки песен: {songsError.message}</p>) 
              : songsData?.findAllLikeSongs.length > 0 ? (
                <div>
                  {songsData.findAllLikeSongs.map((likeSong, index) => (
                    <div key={likeSong.Song.id} className='mb-[20px]'>
                      <SongComponent
                        index={`${(index + 1).toString().padStart(2, '0')}`}
                        song={likeSong.Song}
                        playlist={songsData.findAllLikeSongs.map((ls) => ls.Song)}
                        image={likeSong.Song.photoPath}
                        filePath={`http://localhost:5000/upload/${likeSong.Song.songPath}`}
                        title={likeSong.Song.titleSong}
                        singer={likeSong.Song.Singer.nickName || likeSong.Song.Singer.group}
                        singerId={likeSong.Song.Singer.id}
                        isMat={true}
                        hideFavorite={true}
                      />
                    </div>
                  ))}
                </div>
              ) : (<p>Песни не найдены...</p>)}
            </ContainerSectionComponent>
          </div>
        )}
      </div>
    </SectionComponent>
  );
};

export default memo(Collection);