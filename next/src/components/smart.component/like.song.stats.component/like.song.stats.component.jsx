'use client'

// Функция для склонения слов
// Style-модуль для изолированных стилей
import styles from './like.song.status.module.scss'
// GraphQL-запрос для получения текущего пользователя
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'
// Apollo Client для работы с GraphQL
import { useQuery } from '@apollo/client'
// Компоненты для круговой диаграммы
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
// Стили для круговой диаграммы
import 'react-circular-progressbar/dist/styles.css'
// GraphQL-запросы для песен
import { GET_ALL_DISLIKE_SONGS_GLOBAL, GET_ALL_GLOBAL_LIKE_SONG } from '../../../graphql/graphql.queries/song.query'

// Компонент статистики оценок песен
const LikedSongsStats = () => {

  // Текущий пользователь из Zustand
  const { user: authUser } = useAuthStore()

  // Получаем userId из Zustand
  const userId = authUser?.id

  // Запрос для получения текущего пользователя
  const { data: userData } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    skip: !userId
  })

  // Запросы для получения лайков и дизлайков
  const { data: likesData } = useQuery(GET_ALL_GLOBAL_LIKE_SONG)

  // Запрос для получения всех дизлайков песен в системе
  const { data: dislikesData } = useQuery(GET_ALL_DISLIKE_SONGS_GLOBAL)

  // Флаг загрузки - true, пока не загружены данные о лайках и дизлайках
  const loading = !likesData || !dislikesData

  // Флаг ошибки
  const error = false

  // Отображаем индикатор загрузки, если данные еще не получены
  if (loading) return <div className="text-center py-10">Загрузка...</div>

  // Отображаем сообщение об ошибке, если произошла ошибка
  if (error) return <div className="text-red-500">Ошибка загрузки данных</div>

  // Получаем песни пользователя
  const userSongs = userData?.user?.Singer?.[0]?.Song || []

  // Создаем массив ID песен пользователя для фильтрации оценок
  const userSongIds = userSongs.map(song => song.id)

  // Фильтруем оценки по песням пользователя
  const songLikes = likesData?.findAllLikeSongsGlobal?.filter(like => 
    like.flag === true && userSongIds.includes(like.songId)
  ) || []

  // Фильтруем дизлайки
  const songDislikes = dislikesData?.findAllDislikeSongsGlobal?.filter(dislike => 
    dislike.flag === true && userSongIds.includes(dislike.songId)
  ) || []

  // Подсчитываем общее количество лайков
  const totalLikes = songLikes.length

  // Подсчитываем общее количество дизлайков
  const totalDislikes = songDislikes.length

  // Вычисляем общее количество оценок (лайки + дизлайки)
  const totalRatings = totalLikes + totalDislikes

  // Вычисляем процент лайков 
  const likesPercentage = totalRatings > 0 ? Math.round((totalLikes / totalRatings) * 100) : 0

   // Вычисляем процент дизлайков
  const dislikesPercentage = totalRatings > 0 ? 100 - likesPercentage : 0

  return (
    <div className={styles.singerProfileSection}>
      <div className={styles.container}>
        <div className={styles.innerContainer}>
          <div className={styles.header}>
            <h3 className={styles.title}>Оценки ваших песен</h3>
          </div>
          <div className={styles.content}>
            <div className={styles.chartContainer}>
              <CircularProgressbar
                value={likesPercentage}
                text={`${likesPercentage}%`}
                styles={buildStyles({
                  pathColor: '#52AE75', 
                  trailColor: '#FD9060',
                  textColor: '#fff',
                  textSize: '24px',
                  pathTransitionDuration: 0.5,
                })}
              />
            </div>
            <div className={styles.infoBlock}>
              <div className={styles.additionalInfo}>
                Ваши оценки
              </div>
              {userSongs.length > 0 && (
                <div className={styles.legendContainer}>
                  <div className={styles.legendItem}>
                    <div className={`${styles.legendMarker} ${styles.likeMarker}`}></div>
                    Лайки: {totalLikes}
                  </div>
                  <div className={styles.legendItem}>
                    <div className={`${styles.legendMarker} ${styles.dislikeMarker}`}></div>
                    Дизлайки: {totalDislikes}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LikedSongsStats