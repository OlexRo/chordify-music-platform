'use client'

// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './singer.content.module.scss'
// Компонент ContainerSectionComponent
import ContainerSectionComponent from '@/components/container.component/container.section.component/container.section.component'
// Компонент SongComponent
import SongComponent from '@/components/object.component/song.object/song.component'
// Компонент AlbumComponent
import AlbumComponent from '@/components/object.component/album.object/album.component'
// Компонент SingerNewComponent
import { GET_ALL_PLAYLISTS } from '@/graphql/graphql.queries/playlist.query'
import { useQuery } from '@apollo/client'
// Компонент PlaylistComponent
import { useParams } from 'next/navigation'
import PlaylistComponent from '../../playlist.object/playlist.component/playlist.component'

// Компонент для отображения данных об контенте певца
const SingerContentComponent = ({ loading, error, data }) => {

  const params = useParams();
  const singerId = params.id;

  // Вывод плейлистов певца
  const { loading: playlistLoading, error: playlistError, data: playlistData } = useQuery(GET_ALL_PLAYLISTS)

  // Фильтруем плейлисты, оставляя только те, которые принадлежат текущему певцу
  const singerPlaylists = playlistData?.findAllPlaylist?.filter(playlist => 
    playlist.User?.Singer?.[0]?.id === Number(singerId) && 
    playlist.statusPlaylist === 'fromSinger'
  ) || [];

  return (
    <>
      <div className={styles.singerContentSection}>
        <ContainerSectionComponent 
          title='Треки певца'
          showArrow={true}
          className={styles.musicNewsContainer}
          classNameChildren={styles.musicNewsChildren}
          link={`/pages/song.page/${data.singer?.id}`}
        >        
          {loading ? (<p>Загрузка песен...</p>)
            : error ? (<p>Ошибка загрузки песен: {error.message}</p>)
              : data?.singer?.Song?.length > 0 ? (
                <div className={styles.songsWrapper}>
                  {[0, 3].map((start, index) => (
                    <div
                      key={index}
                      className={`${styles.songColumn} ${index > 0 ? styles.songColumnRight : styles.songColumnLeft}`}
                    >
                      {data.singer.Song.slice(start, start + 3).map((song, songIndex) => (
                        <SongComponent
                          key={song.id}
                          index={`${(start + songIndex + 1).toString().padStart(2, '0')}`}
                          song={song}
                          playlist={data.singer.Song}
                          image={song.photoPath}
                          filePath={`${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${song.songPath}`}
                          title={song.titleSong}
                          singer={data.singer.nickName || data.singer.group}
                          singerId={song?.singer?.id}
                          isMat={song.isMat}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              ) : (<p>Песни не найдены...</p>)}
        </ContainerSectionComponent>

        {/* <ContainerSectionComponent 
          title='Недавние релизы' 
          showArrow={false}
          className={styles.songsContainer}
          classNameChildren={styles.songsChildren}
        >        
          {loading ? (<p>Загрузка песен...</p>)
            : error ? (<p>Ошибка загрузки песен: {error.message}</p>)
              : data?.singer?.Song?.length > 0 ? (
                <div className={styles.playlistWrapper}>
                  {data.singer.Song.slice(0, 2).map((song) => (
                    <SingerNewComponent
                      key={Number(song.id)}
                      song={song}  
                      playlist={data.singer.Song}  
                      imageUrl={song.photoPath}
                      filePath={`${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${song.songPath}`}
                      titleSong={song.titleSong}
                      singer={data.singer.nickName || data.singer.group}
                      singerId={song?.Singer?.id}
                      isMat={song.isMat}
                    />
                  ))}
                </div>
              ) : (<p>Недавние релизы не найдены...</p>)}
        </ContainerSectionComponent> */}
      </div>

      <ContainerSectionComponent
        title='Плейлисты от певца'
        showArrow={false}
        className={styles.albumsContainer}
        classNameChildren={styles.albumsChildren}
      >
        {playlistLoading ? (<p>Загрузка плейлистов..</p>) 
        : playlistError ? (<p>Ошибка загрузки плейлистов: {playlistError.message}</p>) 
        : (
          <>
            {singerPlaylists.length > 0 ? (
              <div className={styles.playlistWrapper}>
                {singerPlaylists.slice(0, 4).map((playlist) => (
                  <PlaylistComponent
                    key={playlist.id}
                    playlistId={playlist.id}
                    titlePlaylist={playlist.titlePlaylist}
                    singerPlaylist={playlist.User?.Singer?.[0]?.singerName}
                    photos={playlist.PlaylistSong?.map(ps => ps.Song?.photoPath).filter(Boolean) || []}
                  />
                ))}
              </div>
            ) : (<p>Плейлисты от исполнителя не найдены...</p>)}
          </>
        )}
      </ContainerSectionComponent>   

      <ContainerSectionComponent
        title='Альбомы на любой вкус'
        link={`/pages/album.page/singer/${data.singer?.id}`}
        showArrow={true}
        className={styles.albumsContainer}
        classNameChildren={styles.albumsChildren}
      >
        {loading ? (<p>Загрузка альбомов...</p>) 
          : error ? (<p>Ошибка загрузки альбомов: {error.message}</p>) 
          : data?.singer?.Album?.length > 0 ? (
            <div className={styles.albumsWrapper}>
              {data.singer.Album.slice(0, 5).map((album) => (
                <AlbumComponent
                  key={album.id}
                  photoPath={album.photoPath}
                  title={album.titleAlbum}
                  singer={data.singer.nickName || data.singer.singerName}
                  albumId={album.id}
                  statusAlbum={album.statusAlbum}
                  date={album.releaseDate}
                />
              ))}
            </div>
          ) : (<p>Альбомы не найдены...</p>)}
      </ContainerSectionComponent>
    </>
  )
}

export default memo(SingerContentComponent)