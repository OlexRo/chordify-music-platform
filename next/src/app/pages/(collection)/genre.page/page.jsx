'use client'

// Hooks и компоненты из react
import { memo, useState } from 'react'
// Style-модуль для изолированных стилей
import styles from './genre.page.module.css'
// Компонент SectionComponent
import SectionComponent from '../../../../components/container.component/section.component/section.component'
// Компонент SearchInputComponent
import SearchInputComponent from '../../../../components/ui.component/ui.input.search.component/ui.input.search.component'
// Компонент ContainerSectionComponent
import ContainerSectionComponent from '../../../../components/container.component/container.section.component/container.section.component'
// Компонент NewGenreComponent
import NewGenreComponent from '../../../../components/object.component/genre.object/newGenre.component/newGenre.component'
// Компонент NewGenreComponent
import GenreComponent from '../../../../components/object.component/genre.object/genre.component/genre.component'
// Компонент ModalComponent
import ModalComponent from '@/components/modal.component/modal.component/modal.component'
// Hook для фильтрации жанров
import useFilteredGenres from '../../../../common/hooks/object.hook/genre.hook/useFilteredGenres'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// GraphQL-запросы для жанров
import CreateGenreForm from '../../../../components/object.component/genre.object/form.genre.component/form.create.genre.component/form.create.genre.component'
import { GET_ALL_GENRES, GET_ALL_GENRES_NEW } from '../../../../graphql/graphql.queries/genre.query'
// Компонент ButtonComponent
import ButtonComponent from '../../../../components/ui.component/ui.button.component/ui.button.component'
// GraphQL-запрос для текущего пользователя
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
import useAuthStore from '@/store/useAuthStore'

// Страница Жанр
const Genre = () => {
  
  const [searchQuery, setSearchQuery] = useState('');

  const { user: userAuth } = useAuthStore()
  const userId = userAuth?.id

  // Стало (правильный вариант):
  const { data } = useQuery(GET_CURRENT_USER, {
    variables: { userId: userId },
    skip: !userId,
  })

  const user = data?.user

  const isAdmin = user?.role === 'admin' || user?.role === 'superAdmin';

  const { loading: genreLoading, error: genreError, data: genresData, refetch: refetchGenres } = useQuery(GET_ALL_GENRES);

  const { loading: genreLoadingNew, error: genreErrorNew, data: genresDataNew, refetch: refetchGenresNew } = useQuery(GET_ALL_GENRES_NEW);

  const filteredGenres = useFilteredGenres(genresData, searchQuery);

  const [isOpenGenre, setIsOpenGenre] = useState(false);

  return (
    <SectionComponent flag={false}>
      <div className={styles.headerContainer}>
        <SearchInputComponent
          placeholder='Поиск по жанрам...'
          value={searchQuery}
          onChange={setSearchQuery}
        />
        {isAdmin && (
          <ButtonComponent onClick={() => setIsOpenGenre(true)}>
          Добавить
        </ButtonComponent>
        )}
      </div>

      <ContainerSectionComponent
        title='Новинки в мире жанров'
        showArrow={false}
        link='/pages/genre.page'
        className={styles.genreNewsContainer}
      >
        {genreLoadingNew ? (<p>Загрузка жанров..</p>)
          : genreErrorNew ? (<p>Ошибка загрузки жанров: {genreErrorNew.message}</p>)
            : genresDataNew?.genresNew.length > 0 ? (
              <div className={styles.newGenreGrid}>
                {genresDataNew.genresNew.slice(0, 4).map((genre) => (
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

      <ContainerSectionComponent
        title='Все жанры в одном месте'
        showArrow={false}
      >
        {genreLoading ? (<p>Загрузка жанров..</p>)
          : genreError ? (<p>Ошибка загрузки жанров: {genreError.message}</p>)
            : filteredGenres?.length > 0 ? (
              <div className={styles.genreGrid}>
                {filteredGenres.map((genre) => (
                  <GenreComponent
                    key={genre.id}
                    photoPath={genre.photoPath}
                    title={genre.titleGenre}
                    genreId={genre.id}
                    refetchGenre={refetchGenres}
                  />
                ))}
              </div>
            ) : (<p>Жанры не найдены...</p>)}
      </ContainerSectionComponent>

      <ModalComponent isOpen={isOpenGenre} onClose={() => setIsOpenGenre(false)}>
        <CreateGenreForm refetchGenres={refetchGenres} /> 
      </ModalComponent>
    </SectionComponent>
  );
};

export default memo(Genre);