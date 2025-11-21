'use client'

// Hooks и компоненты из react
import { memo, useState } from 'react'
// Style-модуль для изолированных стилей
import styles from './singer.module.css'
// Компонент SectionComponent
import SectionComponent from '../../../../components/container.component/section.component/section.component'
// Компонент SearchInputComponent
import SearchInputComponent from '../../../../components/ui.component/ui.input.search.component/ui.input.search.component'
// Компонент ContainerSectionComponent
import ContainerSectionComponent from '../../../../components/container.component/container.section.component/container.section.component'
// Компонент SingerComponent
import SingerComponent from '../../../../components/object.component/singer.object/singer.component/singer.component'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// GraphQL-запросы для певцов
import { GET_ALL_SINGER } from '../../../../graphql/graphql.queries/singer.query'

// Страница Певца
const Singer = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const { data: singersData, loading: singerLoading, error: singerError } = useQuery(GET_ALL_SINGER);

  // Фильтрация певцов по поисковому запросу
  const filteredSingers = searchQuery
    ? singersData?.singers.filter(singer =>
        singer.singerName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : singersData?.singers;

  return (
    <SectionComponent flag={false}>
      {/* Поле поиска */}
      <SearchInputComponent
        placeholder='Поиск по певцам...'
        value={searchQuery}
        onChange={setSearchQuery}
      />

      {/* Отображение всех певцов */}
      <ContainerSectionComponent
        title='Все певцы'
        showArrow={false}
        className={styles.albumsContainer}
        classNameChildren={styles.albumsChildren}
      >
        {singerLoading ? (<p>Загрузка певцов...</p>) 
        : singerError ? (<p>Ошибка загрузки певцов: {singerError.message}</p>) 
        : filteredSingers?.length > 0 ? (
          <div className={styles.singersWrapper}>
            {filteredSingers.map(singer => (
              <SingerComponent
                key={singer.id}
                singerName={singer.nickName}
                subscribers={singer.subscribers}
                photoPath={singer.photoPath}
                singerId={singer.id}
              />
            ))}
          </div>
        ) : (<p>{searchQuery ? "Певцы не найдены..." : "Нет певцов"}</p>)}
      </ContainerSectionComponent>
    </SectionComponent>
  );
};

export default memo(Singer);