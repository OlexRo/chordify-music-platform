'use client'

// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './profile.singer.module.scss'
// Hook для логики профиля useProfileLogic
import { useProfileLogic } from '../../../../../common/hooks/object.hook/user.hook/useProfileLogic'
// Компонент CreateSingerFormComponent
import CreateSingerFormComponent from '@/components/object.component/singer.object/singer.form/create.singer.form.component/create.singer.form.component'
// Компонент CreatePlaylistForm
import CreatePlaylistForm from '@/components/object.component/playlist.object/playlist.form.component/create.playlist.form.component/create.playlist.form.component'
// Компонент CreateAlbumForm
import CreateAlbumForm from '@/components/object.component/album.object/form.album.component/form.create.album.component'
// Компонент CountrySingerModalCreate
import CountrySingerModalCreate from '../../../../../components/object.component/country.singer.object/form.country.singer.create.component/form.country.singer.create.component'
// Компонент CreateSongFormComponent
import CreateSongFormComponent from '@/components/object.component/song.object/song.form/create.song.form.component/create.song.form.component'
// Компонент AwardSingerModalCreate
import AwardSingerModalCreate from '../../../../../components/object.component/award.singer.component/form.create.award.singer.component/form.create.award.singer.component'
// Компонент LanguageSingerModalCreate
import LanguageSingerModalCreate from '../../../../../components/object.component/language.singer.object/form.language.singer.component/form.create.language.singer.component'
// Компонент SectionComponent
import SectionComponent from '@/components/container.component/section.component/section.component'
// Компонент ModalComponent
import ModalComponent from '@/components/modal.component/modal.component/modal.component'
// Компонент SingerProfileComponent
import SingerProfileComponent from '@/components/object.component/singer.object/singer.profile.component/singer.profile.component'
// Компонент LikedSongsStats
import LikedSongsStats from '@/components/smart.component/like.song.stats.component/like.song.stats.component'
// Компонент ProfileCards
import ProfileCards from '@/components/smart.component/profile.cards.props.component/profile.cards.props.component'
// Компонент WeeklyStatsDashboard
import WeeklyStatsDashboard from '@/components/smart.component/weekly.stats.chart.component/weekly.stats.chart.component'
// Компонент LogoutButtonComponent
// Компонент CoverStatsChart
import Button from '@/components/ui.component/ui.button.component/ui.button.component'
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
import { useQuery } from '@apollo/client'
import CoverStatsChart from '../../../../../components/object.component/country.singer.object/country.singer.component'
import { exportToPdfSinger } from '../../../../../components/smart.component/exportToPdfSinger'
// GraphQL-запросы для песен
import { GET_ALL_DISLIKE_SONGS_GLOBAL, GET_ALL_GLOBAL_LIKE_SONG } from '../../../../../graphql/graphql.queries/song.query'

// Страница для личного кабинета
const ProfilePage = () => {
  const {
    isOpenSong, // Флаг открытия окна работы с песнями
    isOpenSinger, // Флаг открытия окна работы с исполнителем
    isOpenSingerUpdate, // Флаг открытия окна обновления данных исполнителя
    isOpenUserUpdate, // Флаг открытия окна обновления данных пользователя
    isOpenPasswordUpdate, // Флаг открытия окна смены пароля
    isOpenCreateAlbum, // Флаг открытия окна создания альбома
    isOpenCreatePlaylist, // Флаг открытия окна создания плейлиста
    isOpenAddCountry, // Флаг открытия окна добавления страны
    isOpenAddLanguage, // Флаг открытия окна добавления языка
    isOpenAddAward, // Флаг открытия окна добавления награды
    selectedCountry, // Выбранная страна для добавления
    selectedLanguage, // Выбранный язык для добавления
    selectedAward, // Выбранная награда для добавления
    user, // Данные текущего пользователя
    countriesLoading, // Идет загрузка данных о странах
    countriesError, // Ошибка загрузки данных о странах
    singerCountries, // Массив стран, связанных с исполнителем
    singerLanguages, // Массив языков, связанных с исполнителем
    singerAwards, // Массив наград, связанных с исполнителем
    countriesData, // Данные всех доступных стран
    languagesData, // Данные всех доступных языков
    awardsData, // Данные всех доступных наград
    songsCount, // Количество песен исполнителя
    albumsCount, // Количество альбомов исполнителя
    playlistsCount, // Количество плейлистов пользователя
    subscribersCount, // Количество подписчиков исполнителя
    dataCart2, // Данные для второй карточки профиля (страны)
    dataCart3, // Данные для третьей карточки профиля
    userLoading, // Флаг загрузки данных пользователя
    userError, // Ошибка загрузки данных пользователя
    likesLoading, // Флаг загрузки данных о лайках
    likesError, // Ошибка загрузки данных о лайках
    setIsOpenSong, // Управление видимостью окна песен
    setIsOpenSinger, // Управление видимостью окна исполнителя
    setIsOpenSingerUpdate, // Управление видимостью окна обновления исполнителя
    setIsOpenUserUpdate, // Управление видимостью окна обновления пользователя
    setIsOpenPasswordUpdate, // Управление видимостью окна смены пароля
    setIsOpenCreateAlbum, // Управление видимостью окна создания альбома
    setIsOpenCreatePlaylist, // Управление видимостью окна создания плейлиста
    setIsOpenAddCountry, // Управление видимостью окна добавления страны
    setIsOpenAddLanguage, // Управление видимостью окна добавления языка
    setIsOpenAddAward, // Управление видимостью окна добавления награды
    setSelectedCountry, // Установка выбранной страны
    setSelectedLanguage, // Установка выбранного языка
    setSelectedAward, // Установка выбранной награды
    handleSubmitCountry, // Обработчик добавления страны
    handleSubmitLanguage, // Обработчик добавления языка
    handleSubmitAward, // Обработчик добавления награды
    handleDeleteCountry, // Обработчик удаления страны
    handleDeleteLanguage, // Обработчик удаления языка
    handleDeleteAward // Обработчик удаления награды
  } = useProfileLogic()

  const userId = user?.id;

  const { data: userData } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    skip: !userId
  });

  // Запросы для получения лайков и дизлайков
  const { data: likesData } = useQuery(GET_ALL_GLOBAL_LIKE_SONG)

  // Запрос для получения всех дизлайков песен в системе
  const { data: dislikesData } = useQuery(GET_ALL_DISLIKE_SONGS_GLOBAL)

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

  // Вывод если пользователь певец
  if (!['singer'].includes(userData?.user?.role)) return (
    <SectionComponent flag={false}>
      <div className="min-h-[700px] h-full flex flex-col justify-center items-center">
        <h3 className="text-xl">
          Доступ ограничен
        </h3>
        <p className="mt-[20px]">
          Эта страница доступна только певцам
        </p>
      </div>
    </SectionComponent>
  )

  // Отображаем индикатор загрузки, если идет загрузка пользователя, лайков или стран
  if (userLoading || likesLoading || countriesLoading) 
    return <p className={styles.loadingMessage}>Загрузка...</p>

  // Отображаем ошибку, если возникла проблема с загрузкой данных пользователя
  if (userError) 
    return <p className={styles.errorMessage}>Ошибка: {userError.message}</p>

  // Отображаем ошибку, если возникла проблема с загрузкой лайков
  if (likesError) 
    return <p className={styles.errorMessage}>Ошибка: {likesError.message}</p>

  // Отображаем ошибку, если возникла проблема с загрузкой данных о странах
  if (countriesError) 
    return <p className={styles.errorMessage}>Ошибка стран: {countriesError.message}</p>

  if (!user) {
    return <p className={styles.loadingMessage}>Загрузка данных пользователя...</p>;
  }

  // В компоненте ProfilePage добавим обработчик:
  const handleExport = () => {
    const pdfData = {
      singerName: user.Singer?.[0]?.singerName || user.userName,
      songsCount: songsCount,
      albumsCount: albumsCount,
      subscribersCount: subscribersCount,
      playlistsCount: playlistsCount,
      countriesCount: singerCountries.length,
      languagesCount: singerLanguages.length,
      awardsCount: singerAwards.length,
      likesCount: totalLikes,
      dislikesCount: totalDislikes,
      topSongs: 123,
      countries: singerCountries.map(sc => ({ name: sc.Country.titleCountry })),
      languages: singerLanguages.map(sl => ({ name: sl.Language.titleLanguage })),
      awards: singerAwards.map(sa => ({ 
        name: sa.Award?.titleAward
      }))
    }
    console.log(pdfData)
    exportToPdfSinger(pdfData)
  }

  return (
    <SectionComponent flag={false}>
      <div className={styles.topSection}>
        {user.Singer && user.Singer[0] && (<SingerProfileComponent user={user} />)}
        <LikedSongsStats />
        <ProfileCards 
          songsCount={songsCount}
          playlistsCount={playlistsCount}
          albumsCount={albumsCount}
          subscribersCount={subscribersCount}
        />
      </div>
      {/* Середина секция */}
      <div className={styles.middleSection}>
        <WeeklyStatsDashboard/>
        <CoverStatsChart 
          dataCart2={dataCart2}
          singerCountries={singerCountries}
          singerLanguages={singerLanguages}
          singerAwards={singerAwards} 
          handleDeleteCountry={handleDeleteCountry}
          handleDeleteLanguage={handleDeleteLanguage}
          handleDeleteAward={handleDeleteAward}
        />
      </div>
      <div className='flex justify-center gap-5 flex-wrap mt-[30px]'>
        <Button type='button' onClick={() => setIsOpenCreateAlbum(true)}>
          Добавить альбом
        </Button>

        <Button type='button' onClick={() => setIsOpenSong(true)}>
          Добавить песню
        </Button>

        <Button type='button' onClick={() => setIsOpenCreatePlaylist(true)}>
          Создать плейлист
        </Button>

        <Button type='button' onClick={handleExport}>
          Скачать PDF отчет
        </Button>
      </div>

      {/* Модальное окно для выбора страны */}
      <ModalComponent
        isOpen={isOpenAddCountry}
        onClose={() => setIsOpenAddCountry(false)}
      >
        <CountrySingerModalCreate
          countriesData={countriesData}
          selectedCountry={selectedCountry}
          singerAwards={singerAwards}
          setSelectedCountry={setSelectedCountry}
          handleSubmitCountry={handleSubmitCountry}
          onClose={() => setIsOpenAddCountry(false)}
        />
      </ModalComponent>

      {/* Модальное окно для выбора языка */}
      <ModalComponent
        isOpen={isOpenAddLanguage}
        onClose={() => setIsOpenAddLanguage(false)}
      >
        <LanguageSingerModalCreate
          languagesData={languagesData}
          selectedLanguage={selectedLanguage}
          setSelectedLanguage={setSelectedLanguage}
          handleSubmitLanguage={handleSubmitLanguage}
          onClose={() => setIsOpenAddLanguage(false)}
        />
      </ModalComponent>

      {/* Модальное окно для выбора награды */}
      <ModalComponent
        isOpen={isOpenAddAward}
        onClose={() => setIsOpenAddAward(false)}
      >
        <AwardSingerModalCreate
          awardsData={awardsData}
          selectedAward={selectedAward}
          setSelectedAward={setSelectedAward}
          handleSubmitAward={handleSubmitAward}
          onClose={() => setIsOpenAddAward(false)}
        />
      </ModalComponent>

      {/* Кнопки и модальные окна */}
      {/* <button type='button' onClick={() => setIsOpenSinger(true)}>
        Открыть окно для добавления певца
      </button> */}
      <ModalComponent isOpen={isOpenSinger} onClose={() => setIsOpenSinger(false)}>
        <CreateSingerFormComponent />
      </ModalComponent>


      <ModalComponent isOpen={isOpenCreateAlbum} onClose={() => setIsOpenCreateAlbum(false)}>
        <CreateAlbumForm />
      </ModalComponent>


      <ModalComponent isOpen={isOpenSong} onClose={() => setIsOpenSong(false)}>
        <CreateSongFormComponent />
      </ModalComponent>

 
      <ModalComponent isOpen={isOpenCreatePlaylist} onClose={() => setIsOpenCreatePlaylist(false)}>
        <CreatePlaylistForm />
      </ModalComponent>
    </SectionComponent>
  )
}

export default memo(ProfilePage)