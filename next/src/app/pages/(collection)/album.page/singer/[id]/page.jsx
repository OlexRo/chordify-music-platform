'use client'

import ContainerSectionComponent from '@/components/container.component/container.section.component/container.section.component'
import { GET_SINGER_BY_ID } from '@/graphql/graphql.queries/singer.query'
import { useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useParams } from 'next/navigation'
import { memo } from 'react'
import SectionComponent from '../../../../../../components/container.component/section.component/section.component'
import AlbumComponent from '../../../../../../components/object.component/album.object/album.component'
import styles from './singer.album.page.module.css'

const AlbumSingerPage = () => {
  const params = useParams()
  const singerId = params.id

  const { loading, error, data } = useQuery(GET_SINGER_BY_ID, {
    variables: { singerId: Number(singerId) },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: !singerId,
  })

  // Добавляем проверку на наличие данных
  const singer = data?.singer
  const albums = singer?.Album || []

  return(
    <SectionComponent flag={false}>
      <ContainerSectionComponent
        title='Альбомы на любой вкус'
        link={`/pages/album.page/singer/${singer?.id}`}
        showArrow={true}
        className={styles.albumsContainer}
        classNameChildren={styles.albumsChildren}
      >
        {loading ? (<p>Загрузка альбомов...</p>) 
          : error ? (<p>Ошибка загрузки альбомов: {error.message}</p>) 
          : albums.length > 0 ? (
            <div className={styles.albumsWrapper}>
              {albums.map((album) => (
                <AlbumComponent
                  key={album.id}
                  photoPath={album.photoPath}
                  title={album.titleAlbum}
                  singer={singer?.nickName || singer?.singerName}
                  albumId={album.id}
                  statusAlbum={album.statusAlbum}
                  singerId={album.singer?.id}
                  date={album.releaseDate}
                />
              ))}
            </div>
          ) : (<p>Нет альбомов</p>)}
      </ContainerSectionComponent>
    </SectionComponent>
  )
}

export default memo(AlbumSingerPage)