'use client'

// Hooks и компоненты из react
import { memo, useState } from 'react'
// Style-модуль для изолированных стилей
import styles from './history.page.module.scss'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// Hook для удаления песни из истории
import useDeleteHistorySong from '../../../../common/hooks/object.hook/history.hook/useDeleteHistorySong'
// Hook для фильтрации песен а истории
import useFilteredHistory from '../../../../common/hooks/object.hook/history.hook/useFilteredHistory'
// Компонент ContainerSectionComponent
import ContainerSectionComponent from '../../../../components/container.component/container.section.component/container.section.component'
// Компонент SongComponent
import SongComponent from '../../../../components/object.component/song.object/song.component'
// Компонент SearchInputComponent
import SearchInputComponent from '../../../../components/ui.component/ui.input.search.component/ui.input.search.component'
// GraphQL-запросы для песен из истории
import { GET_HISTORY } from '../../../../graphql/graphql.queries/history.query'
// Hook-zustand для работы с глобальным состоянием авторизированного пользователя
import useAuthStore from '../../../../store/useAuthStore'
// Компонент SectionComponent
import SectionComponent from '../../../../components/container.component/section.component/section.component'

// Страница История
const History = () => {

  // Получаем текущего пользователя из Zustand-хранилища
  const { user } = useAuthStore()

  // Извлекаем ID пользователя
  const userId = user?.id

  // Состояние для хранения поискового запроса
  const [searchQuery, setSearchQuery] = useState('')

  // Состояние для активной даты в фильтре истории
  const [activeDate, setActiveDate] = useState(null)

  // Вывод песен из GET_HISTORY
  const { loading, error, data, refetch } = useQuery(GET_HISTORY, {
    variables: {userId: Number(userId)},
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: !userId,
  })

  // Функция для удаления песни из истории
  const handleDelete = useDeleteHistorySong(Number(userId), refetch)

  // Фильтрация истории по поисковому запросу
  const filteredHistory = useFilteredHistory(data, searchQuery)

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

        console.log(data)


  return (
    <SectionComponent flag={false}>

      <SearchInputComponent
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder='Поиск по истории...'
      />

      {Object.keys(filteredHistory).length > 0 && (
        <div className={styles.dateLinksContainer}>
          {Object.keys(filteredHistory).map((date, index) => {
            if (index === 0 && activeDate === null) {
              setActiveDate(date)
            }
            return (
              <a
                key={date}
                href={`#${date}`}
                onClick={() => setActiveDate(date)}
                className={`${styles.dateLink} ${activeDate === date ? styles.active : ''}`}
              >
                {date}
              </a>
            )
          })}
        </div>
      )}


      <ContainerSectionComponent
        title={`Ваша история`}
        showArrow={false}
        className={styles.historyContainer}
        classNameChildren={styles.songList}
      >
        {loading ? (<p className={styles.statusMessage}>Загрузка песен...</p>) 
        : error ? (<p className={styles.statusMessage}>Ошибка загрузки песен: {error.message}</p>) 
        : Object.keys(filteredHistory).length > 0 ? (
          <div>
            {Object.entries(filteredHistory).map(([date, songs]) => (
              <div key={date} id={date}>
                <h2 className={styles.dateHeader}>
                  {date}
                </h2>
                <div className={styles.songList}>
                  {songs.map((history, index) => (
                    <div key={history.Song.id} className={styles.songItem}>
                      <SongComponent
                        index={`${(index + 1).toString().padStart(2, '0')}`}
                        song={history.Song}
                        playlist={songs.map((h) => h.Song)}
                        image={history.Song.photoPath}
                        filePath={`http://localhost:5000/upload/${history.Song.songPath}`}
                        title={history.Song.titleSong}
                        singer={history.Song.Singer.nickName || history.Song.Singer.group}
                        singerId={history.Song.Singer.id}
                        isMat={true}
                        children={
                          <button onClick={() => handleDelete(history.Song.id)}>
                            Удалить из истории
                          </button>
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (<p className={styles.statusMessage}>Песни не найдены...</p>)}
      </ContainerSectionComponent>
    </SectionComponent>
  )
}

export default memo(History)