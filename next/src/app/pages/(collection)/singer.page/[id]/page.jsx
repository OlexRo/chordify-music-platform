'use client'

// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './singer.id.page.module.css'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// Hook для получения id из url запроса
import { useParams } from 'next/navigation'
// GraphQL-запрос для получения лайков исполнителей
import { GET_SINGER_BY_ID } from '@/graphql/graphql.queries/singer.query'
// Компонент SingerHeaderComponent
import SingerHeaderComponent from '../../../../../components/object.component/singer.object/singer.header.component/singer.header.component'
// Компонент SingerContentComponent
import SingerContentComponent from '../../../../../components/object.component/singer.object/singer.content.component/singer.content.component'

// Динамический размер для адаптивности
const dynamicSize = 'calc((100vw - 480px) / (1280 - 480) * (200 - 150) + 150px)'

// Страница певца
const SingerPage = () => {

  // Hook для обращения к url страницы
  const params = useParams()

  // Получение id альбома из параметров URL
  const singerId = params.id

  // Запрос данных альбома по его id
  const { loading, error, data } = useQuery(GET_SINGER_BY_ID, {
    variables: { singerId: Number(singerId) },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: !singerId,
  })

  // Картинка певца
  const ImageUrl = data?.singer?.photoPath
    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${data?.singer?.photoPath}`
    : '/assets/images/unknownSinger.svg';

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div className={styles.singerContainer}>
      <div className={styles.singerFon} style={{backgroundImage: `url(${ImageUrl})`}}>
        <SingerHeaderComponent
          imageUrl={ImageUrl}
          nickName={data?.singer?.nickName}
          biography={data?.singer?.biography}
          dynamicSize={dynamicSize}
          birthDate={data?.singer?.birthDate}
          deathDate={data?.singer?.deathDate}
          careerStart={data?.singer?.careerStart}
          careerEnd={data?.singer?.careerEnd}
        />
      </div>
      <div className={styles.singerContent}>
        <SingerContentComponent 
          loading={loading} 
          error={error} 
          data={data} 
        />
      </div>
    </div>
  )
}

export default memo(SingerPage)