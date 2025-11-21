// Hooks из react
import { memo, useState } from 'react'
// Style-модуль для изолированных стилей
import styles from '../trends.component/trends.module.scss'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// GraphQL-запросы для альбомов
import { GET_ALL_ALBUM } from '@/graphql/graphql.queries/album.query'
// GraphQL-запросы для исполнителей
// GraphQL-запросы для песен
// GraphQL-запросы для жанров
// GraphQL-запросы для оцененных песен
import { GET_ALL_LIKE_SONGS } from '@/graphql/graphql.queries/song.query'
// Компонент ContainerSectionComponent
import ContainerSectionComponent from '../../../container.component/container.section.component/container.section.component'
// Компонент CollectionComponent
import CollectionComponent from '../../../simple.component/collection.component/collection.component'
// Компонент AlbumComponent
import AlbumComponent from '../../album.object/album.component'
// Компонент SingerComponent
import SingerComponent from '../../../object.component/singer.object/singer.component/singer.component'
// Компонент SongComponent
import SongComponent from '../../song.object/song.component'
// Компонент NewGenreComponent
// Массив для ссылок
import { TRENDS_ARRAY } from '../trends.component/trends.array'
// Hook-zustand для работы с глобальным состоянием авторизированного пользователя
import useAuthStore from '@/store/useAuthStore'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// Компонент PlaylistSystemComponent
// GraphQL-запросы для плейлистов
import { GET_ALL_PLAYLISTS } from '@/graphql/graphql.queries/playlist.query'
import { GET_ALL_LIKE_ALBUM_GLOBAL, GET_RECOMMENDED_ALBUMS } from '../../../../graphql/graphql.queries/album.query'
import { GET_RECOMMENDED_SINGERS } from '../../../../graphql/graphql.queries/singer.query'
import { GET_RECOMMENDED_SONGS } from '../../../../graphql/graphql.queries/song.query'
// Компонент PlaylistSystemComponent
import { VscSettings } from "react-icons/vsc"
import PlaylistComponent from '../../../../components/object.component/playlist.object/playlist.component/playlist.component'
import DropdownMenu from '../../../ui.component/ui.dropdown.menu.component/ui.dropdown.menu.component'

const ForYouComponent = () => {
  // Получаем текущего пользователя из Zustand-хранилища
  const { user } = useAuthStore()

  // Извлекаем ID пользователя
  const userId = user?.id

  // Состояние для сортировки
  const [sortType, setSortType] = useState('default');

  // Опции для меню сортировки
  const sortOptions = [
    { label: 'По умолчанию', value: 'default' },
    { label: 'По названию', value: 'title' },
    { label: 'По исполнителю', value: 'singer' },
    { label: 'По дате', value: 'date' }
  ];

  // Функция для сортировки песен
  const sortSongs = (songs) => {
    if (!songs) return [];
    const sortedSongs = [...songs];
    switch (sortType) {
      case 'title':
        return sortedSongs.sort((a, b) => a.titleSong.localeCompare(b.titleSong));
      case 'singer':
        return sortedSongs.sort((a, b) => {
          const singerA = a?.Singer?.nickName || '';
          const singerB = b?.Singer?.nickName || '';
          return singerA.localeCompare(singerB);
        });
      case 'date':
        return sortedSongs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      default:
        return songs;
    }
  };

  // Вывод альбомов из GET_ALL_ALBUM
  const { loading: albumsLoading, error: albumsError, data: albumsData } = useQuery(GET_ALL_ALBUM)

  // Вывод песен из GET_RECOMMENDED_SONGS
  const { loading: recommendedSongsLoading, error: recommendedSongsError, data: recommendedSongsData } = useQuery(GET_RECOMMENDED_SONGS, {
    variables: {userId: Number(userId)},
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: !userId,
  })

  // Вывод песен из GET_RECOMMENDED_ALBUMS
  const { loading: recommendAlbumsLoading, error: recommendAlbumsError, data: recommendedAlbumsData } = useQuery(GET_RECOMMENDED_ALBUMS, {
    variables: {userId: Number(userId)},
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: !userId,
  })

  // Вывод песен из GET_RECOMMENDED_ALBUMS
  const { loading: recommendSingersLoading, error: recommendSingersError, data: recommendedSingersData } = useQuery(GET_RECOMMENDED_SINGERS, {
    variables: {userId: Number(userId)},
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: !userId,
  })

  // Вывод оцененных песен из GET_ALL_LIKE_SONGS
  const { data: songsLikeData } = useQuery(GET_ALL_LIKE_SONGS, {
    variables: {userId: Number(userId)},
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: !userId,
  })
  
  // Вывод системных плейлистов
  const { loading: playlistLoading, error: playlistError, data: playlistData } = useQuery(GET_ALL_PLAYLISTS)
  
  // Получаем количество оцененных песен
  const likedSongsCount = songsLikeData?.findAllLikeSongs?.length || 0

  // В TrendsComponent добавьте новый запрос
  const { data: likedAlbumsData } = useQuery(GET_ALL_LIKE_ALBUM_GLOBAL)

  // Функция для определения самого популярного альбома
  const getMostPopularAlbum = () => {
    if (!likedAlbumsData?.findAllLikeAlbumsGlobal || !albumsData?.albums) {
      return { title: 'Название альбома', id: null };
    }
    // Считаем количество лайков для каждого альбома
    const albumLikesCount = {};
    likedAlbumsData.findAllLikeAlbumsGlobal.forEach(like => {
      const albumId = like.albumId;
      albumLikesCount[albumId] = (albumLikesCount[albumId] || 0) + 1;
    });
    // Находим альбом с максимальным количеством лайков
    let maxLikes = 0;
    let mostPopularAlbum = null;
    albumsData.albums.forEach(album => {
      const likes = albumLikesCount[album.id] || 0;
      if (likes > maxLikes) {
        maxLikes = likes;
        mostPopularAlbum = album;
      }
    });
    return mostPopularAlbum 
      ? { title: mostPopularAlbum.titleAlbum, id: mostPopularAlbum.id }
      : { title: 'Нет еще самого популярного альбома ', id: null };
  };

  // Получаем данные о популярном альбоме
  const popularAlbum = getMostPopularAlbum();

  // Обновите trendsArray, передавая название популярного альбома
  const trendsArray = TRENDS_ARRAY(likedSongsCount, popularAlbum.title, popularAlbum.id);

  const filteredPlaylists = playlistData?.findAllPlaylist?.filter(
    (playlist) => playlist.statusPlaylist === 'private' && playlist.userId === Number(userId)
  );

  return(
    <>
      <div className={styles.trendsGrid}>
        {trendsArray.map((section) => (
          <CollectionComponent
            key={section.id}
            icon={<section.icon />}
            title={section.title}
            titleContent={section.titleContent}
            link={section.link}
          />
        ))}
      </div>
      
      <ContainerSectionComponent
        title='Все публичный плейлисты'
        showArrow={true}
        centerHeader={true}
        className={styles.songsContainer}
        classNameChildren={styles.songsChildren}
      >
        {playlistLoading ? (
          <p>Загрузка плейлистов..</p>
        ) : playlistError ? (
          <p>Ошибка загрузки плейлистов: {playlistError.message}</p>
        ) : filteredPlaylists?.length > 0 ? (
          <div className={styles.albumsWrapper}>
            {filteredPlaylists.map((playlist) => (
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
          <p>Нет плейлистов...</p>
        )}
      </ContainerSectionComponent>

      <ContainerSectionComponent
        title='Чарты на каждый день'
        showArrow={false}
        className={styles.songsContainer}
        classNameChildren={styles.songsChildren}
        childrenContent={
          <div className={styles.counterButton}>
            <DropdownMenu
              icon={VscSettings}
              items={sortOptions.map(option => ({
                label: option.label,
                onClick: () => setSortType(option.value)
              }))}
            />
          </div>
        }
      >
        {recommendedSongsLoading ? (<p>Загрузка песен...</p>) 
        : recommendedSongsError ? (<p>Ошибка загрузки песен: {recommendedSongsError.message}</p>) 
        : recommendedSongsData?.recommendedSongs?.length > 0 ? (
          <div className={styles.songsWrapper}>
            {[0, 3].map((start, index) => (
              <div
                key={index}
                className={`${styles.songColumn} ${index > 0 ? styles.songColumnRight : styles.songColumnLeft}`}
              >
                {sortSongs(recommendedSongsData.recommendedSongs).slice(start, start + 3).map((song, songIndex) => (
                  <SongComponent
                    index={`${(start + songIndex + 1).toString().padStart(2, '0')}`}
                    key={song.id}
                    song={song}
                    playlist={recommendedSongsData?.recommendedSongs ?? []}
                    image={song.photoPath}
                    filePath={`${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${song.songPath}`}
                    title={song.titleSong}
                    singer={song?.Singer?.nickName}
                    isMat={song?.isMat}
                  />
                ))}
              </div>
            ))}
          </div>
        ) : (<p>Песни не найдены...</p>)}
      </ContainerSectionComponent>
      
      <ContainerSectionComponent
        title='Звезды завтрашнего дня'
        link='/pages/singer.page'
        showArrow={true}
        centerHeader={true}
        className={styles.albumsContainer}
        classNameChildren={styles.albumsChildren}
      >
        {recommendSingersLoading ? (<p>Загрузка певцов...</p>) 
        : recommendSingersError ? (<p>Error: {recommendSingersError.message}</p>) 
        : recommendedSingersData?.recommendedSingers?.length > 0 ? (
          <div className={styles.singerWrapper}>
            {recommendedSingersData.recommendedSingers.slice(0, 5).map((singer) => (
              <SingerComponent
                key={singer.id}
                singerName={singer.nickName}
                subscribers={singer.subscribers}
                photoPath={singer.photoPath}
                singerId={singer.id}
              />
            ))}
          </div>
        ) : (<p>Певцы не найдены...</p>)}
      </ContainerSectionComponent>

      <ContainerSectionComponent
        title='Альбомы на любой вкус'
        link='/page/albums'
        centerHeader={true}
        showArrow={true}
        className={styles.albumsContainer}
        classNameChildren={styles.albumsChildren}
      >
        {recommendAlbumsLoading ? (<p>Загрузка альбомов..</p>) 
        : recommendAlbumsError ? (<p>Ошибка загрузки альбомов: {recommendAlbumsError.message}</p>) 
        : recommendedAlbumsData?.recommendedAlbums.length > 0 ? (
          <div className={styles.albumsWrapper}>
            {recommendedAlbumsData.recommendedAlbums.slice(0, 5).map((album) => (
              <AlbumComponent
                key={album.id}
                photoPath={album.photoPath}
                title={album.titleAlbum}
                singer={album.Singer.nickName}
                albumId={album.id}
                singerId={album.Singer.id}
                date={album.releaseDate}
              />
            ))}
          </div>
        ) : (<p>Нет альбомов...</p>)}
      </ContainerSectionComponent>
    </>
  )
}

export default memo(ForYouComponent)