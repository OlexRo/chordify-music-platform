// Hooks из react
import { memo, useState } from 'react'
// Style-модуль для изолированных стилей
import styles from './trends.module.scss'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// GraphQL-запросы для альбомов
import { GET_ALL_ALBUM } from '@/graphql/graphql.queries/album.query'
// GraphQL-запросы для исполнителей
import { GET_ALL_SINGER } from '@/graphql/graphql.queries/singer.query'
// GraphQL-запросы для песен
import { GET_ALL_SONGS, GET_ALL_SONGS_NEW } from '@/graphql/graphql.queries/song.query'
// GraphQL-запросы для жанров
import { GET_ALL_GENRES } from '@/graphql/graphql.queries/genre.query'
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
import NewGenreComponent from '../../genre.object/newGenre.component/newGenre.component'
// Массив для ссылок
import { TRENDS_ARRAY } from './trends.array'
// Hook-zustand для работы с глобальным состоянием авторизированного пользователя
import useAuthStore from '@/store/useAuthStore'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// Компонент PlaylistSystemComponent
import PlaylistSystemComponent from '../../playlist.object/playlist.system.component/playlist.system.component'
// GraphQL-запросы для плейлистов
import { GET_ALL_PLAYLISTS } from '@/graphql/graphql.queries/playlist.query'
import { VscSettings } from "react-icons/vsc"
import { GET_ALL_LIKE_ALBUM_GLOBAL } from '../../../../graphql/graphql.queries/album.query'
import DropdownMenu from '../../../ui.component/ui.dropdown.menu.component/ui.dropdown.menu.component'

// Компонент где выводятся тренды
const TrendsComponent = () => {

  // Получаем текущего пользователя из Zustand-хранилища
  const { user } = useAuthStore()

  // Извлекаем ID пользователя
  const userId = user?.id

  // Вывод альбомов из GET_ALL_ALBUM
  const { loading: albumsLoading, error: albumsError, data: albumsData } = useQuery(GET_ALL_ALBUM)

  // Вывод песен из GET_ALL_SONGS
  const { loading: songsLoading, error: songsError, data: songsData } = useQuery(GET_ALL_SONGS)

  const { loading: songsLoadingNew, error: songsErrorNew, data: songsDataNew } = useQuery(GET_ALL_SONGS_NEW)

  // Вывод певцов из GET_ALL_SINGER
  const { loading: singerLoading, error: singerError, data: singersData } = useQuery(GET_ALL_SINGER)

  // Вывод жанров из GET_ALL_GENRES
  const { loading: genreLoading, error: genreError, data: genresData } = useQuery(GET_ALL_GENRES)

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

  const [sortType, setSortType] = useState('default');

  // Опции для меню сортировки
  const sortOptions = [
    { label: 'По умолчанию', value: 'default' },
    { label: 'По названию', value: 'title' },
    { label: 'По исполнителю', value: 'singer' },
    { label: 'По дате', value: 'date' }
  ];

  const sortSongs = (songs) => {
    if (!songs) return [];
    const sortedSongs = [...songs];
    switch (sortType) {
      case 'title':
        return sortedSongs.sort((a, b) => a.titleSong.localeCompare(b.titleSong));
      case 'singer':
        return sortedSongs.sort((a, b) => {
          const singerA = a?.Singer?.nickName || a?.Singer?.group || '';
          const singerB = b?.Singer?.nickName || b?.Singer?.group || '';
          return singerA.localeCompare(singerB);
        });
      case 'date':
        return sortedSongs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      default:
        return songs;
    }
  };
  
  return (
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
        title='Новинки в плейлистах'
        showArrow={false}
        className={styles.songsContainer}
        classNameChildren={styles.songsChildren}
      >
        {playlistLoading ? (<p>Загрузка плейлистов..</p>) 
        : playlistError ? (<p>Ошибка загрузки плейлистов: {playlistError.message}</p>) 
        : playlistData?.findAllPlaylist?.length > 0 ? (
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
        ) : (<p>Плейлисты не найдены...</p>)}
      </ContainerSectionComponent>

      <ContainerSectionComponent
        title='Музыкальные новинки'
        showArrow={false}
        className={styles.musicNewsContainer}
        classNameChildren={styles.musicNewsChildren}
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
        {songsLoading ? (<p>Загрузка песен...</p>) 
        : songsError ? (<p>Ошибка загрузки песен: {songsError.message}</p>) 
        : songsData?.songs?.length > 0 ? (
          <div className={styles.songsWrapper}>
            {[0, 3].map((start, index) => (
              <div
                key={index}
                className={`${styles.songColumn} ${index > 0 ? styles.songColumnRight : styles.songColumnLeft}`}
              >
                {sortSongs(songsData.songs).slice(start, start + 3).map((song, songIndex) => (
                  <SongComponent
                    index={`${(start + songIndex + 1).toString().padStart(2, '0')}`}
                    key={song.id}
                    song={song}
                    playlist={songsData?.songs ?? []}
                    image={song.photoPath}
                    filePath={`${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${song.songPath}`}
                    title={song.titleSong}
                    singer={song?.Singer?.nickName || song?.Singer?.group}
                    singerId={song?.Singer?.id}
                    isMat={song?.isMat}
                  />
                ))}
              </div>
            ))}
          </div>
        ) : (<p>Песни не найдены...</p>)}
      </ContainerSectionComponent>

      <ContainerSectionComponent
        title='Альбомы на любой вкус'
        link='/page/albums'
        centerHeader={true}
        showArrow={false}
        className={styles.albumsContainer}
        classNameChildren={styles.albumsChildren}
      >
        {albumsLoading ? (<p>Загрузка альбомов..</p>) 
        : albumsError ? (<p>Ошибка загрузки альбомов: {albumsError.message}</p>) 
        : albumsData?.albums.length > 0 ? (
          <div className={styles.albumsWrapper}>
            {albumsData.albums.slice(0, 5).map((album) => (
              <AlbumComponent
                key={album.id}
                photoPath={album.photoPath}
                title={album.titleAlbum}
                singer={album.Singer.nickName}
                albumId={album.id}
                statusAlbum={album.statusAlbum} 
                singerId={album.Singer.id}
                date={album.releaseDate}
              />
            ))}
          </div>
        ) : (<p>Альбомы не найдены...</p>)}
      </ContainerSectionComponent>

      <ContainerSectionComponent
        title='Звезды завтрашнего дня'
        link='/pages/singer.page'
        showArrow={true}
        centerHeader={true}
        className={styles.albumsContainer}
        classNameChildren={styles.albumsChildren}
      >
        {singerLoading ? (<p>Загрузка певцов...</p>) 
        : singerError ? (<p>Error: {singerError.message}</p>) 
        : singersData.singers && singersData.singers.length > 0 ? (
          <div className={styles.singerWrapper}>
            {singersData.singers.slice(0, 5).map((singer) => (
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
        title='Музыкальные новинки'
        showArrow={false}
        className={styles.musicNewsContainer}
        classNameChildren={styles.musicNewsChildren}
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
        {songsLoadingNew ? (<p>Загрузка песен...</p>) 
        : songsErrorNew ? (<p>Ошибка загрузки песен: {songsErrorNew.message}</p>) 
        : songsDataNew?.songsNew?.length > 0 ? (
          <div className={styles.songsWrapper}>
            {[0, 3].map((start, index) => (
              <div
                key={index}
                className={`${styles.songColumn} ${index > 0 ? styles.songColumnRight : styles.songColumnLeft}`}
              >
                {sortSongs(songsDataNew.songsNew).slice(start, start + 3).map((song, songIndex) => (
                  <SongComponent
                    index={`${(start + songIndex + 1).toString().padStart(2, '0')}`}
                    key={song.id}
                    song={song}
                    playlist={songsDataNew?.songsNew ?? []}
                    image={song.photoPath}
                    filePath={`${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${song.songPath}`}
                    title={song.titleSong}
                    singer={song?.Singer?.nickName || song?.Singer?.group}
                    singerId={song?.Singer?.id}
                    isMat={song?.isMat}
                  />
                ))}
              </div>
            ))}
          </div>
        ) : (<p>Песни не найдены...</p>)}
      </ContainerSectionComponent>

      <ContainerSectionComponent
        title='Категории, которые ты оценишь'
        showArrow={true}
        link='/pages/genre.page'
        className={styles.genreNewsContainer}
      >
        {genreLoading ? (<p>Загрузка жанров..</p>) 
        : genreError ? (<p>Ошибка загрузки жанров: {genreError.message}</p>) 
        : genresData?.genres.length > 0 ? (
          <div className={styles.genreGrid}>
            {genresData.genres.slice(0, 4).map((genre) => (
              <NewGenreComponent
                key={genre.id}
                photoPath={genre.photoPath}
                title={genre.titleGenre}
                genreId={genre.id}
                numberSong={genre.Song?.length || 0}
              />
            ))}
          </div>
        ) : (<p>Жанры не найдены...</p>)}
      </ContainerSectionComponent>
    </>
  )
}

export default memo(TrendsComponent)