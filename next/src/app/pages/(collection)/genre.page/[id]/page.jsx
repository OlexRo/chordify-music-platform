'use client'

import ContainerSectionComponent from '@/components/container.component/container.section.component/container.section.component'
import SectionComponent from '@/components/container.component/section.component/section.component'
import SongComponent from '@/components/object.component/song.object/song.component'
import DropdownMenu from '@/components/ui.component/ui.dropdown.menu.component/ui.dropdown.menu.component'
import SearchInputComponent from '@/components/ui.component/ui.input.search.component/ui.input.search.component'
import { GET_GENRE_BY_ID } from '@/graphql/graphql.queries/genre.query'
import { useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useParams } from 'next/navigation'
import { memo, useMemo, useState } from 'react'
import { VscSettings } from "react-icons/vsc"
import styles from './genre.id.page.module.css'

// Опции для сортировки
const sortOptions = [
  { label: 'По умолчанию', value: 'default' },
  { label: 'По названию', value: 'title' },
  { label: 'По исполнителю', value: 'singer' },
  { label: 'По дате', value: 'date' }
]

// Хук для фильтрации и сортировки песен
const useFilteredAndSortedSongs = (songs, searchQuery, sortType) => {
  return useMemo(() => {
    if (!songs) return [];

    // Фильтрация
    const filtered = searchQuery
      ? songs.filter(song => 
          song.titleSong.toLowerCase().includes(searchQuery.toLowerCase()))
      : songs;

    // Сортировка
    const sorted = [...filtered];
    switch (sortType) {
      case 'title':
        return sorted.sort((a, b) => a.titleSong.localeCompare(b.titleSong));
      case 'singer':
        return sorted.sort((a, b) => {
          const singerA = a?.Singer?.nickName || a?.Singer?.group || '';
          const singerB = b?.Singer?.nickName || b?.Singer?.group || '';
          return singerA.localeCompare(singerB);
        });
      case 'date':
        return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      default:
        return filtered;
    }
  }, [searchQuery, songs, sortType]);
};

const GenrePage = () => {
  const params = useParams();
  const genreId = params.id;
  const [searchQuery, setSearchQuery] = useState('');
  const [sortType, setSortType] = useState('default');

  const { loading, error, data } = useQuery(GET_GENRE_BY_ID, {
    variables: { genreId: Number(genreId) },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: !genreId,
  });

  // Фильтрация и сортировка песен
  const filteredAndSortedSongs = useFilteredAndSortedSongs(
    data?.genre?.Song, 
    searchQuery, 
    sortType
  );

  console.log(data.genre.Song[0].Singer.id)

  return (
    <SectionComponent flag={false}>
      <SearchInputComponent
        placeholder="Поиск по песням..."
        value={searchQuery}
        onChange={setSearchQuery}
      />

      <ContainerSectionComponent
        title={`Все треки жанра ${data?.genre?.titleGenre}`}
        showArrow={false}
        className={styles.genreNewsContainer}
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
        {loading ? (
          <p>Загрузка песен...</p>
        ) : error ? (
          <p>Ошибка загрузки песен: {error.message}</p>
        ) : filteredAndSortedSongs?.length > 0 ? (
          <div className={styles.songsGrid}>
            {filteredAndSortedSongs.map((song, index) => (
              <SongComponent
                key={song.id}
                index={`${(index + 1).toString().padStart(2, '0')}`}
                song={song}
                playlist={data.genre.Song}
                image={song.Album?.photoPath}
                filePath={`http://localhost:5000/upload/${song.songPath}`}
                title={song.titleSong}
                singer={song?.Singer?.nickName || song?.Singer?.group}
                singerId={song?.Singer?.id}
                isMat={true}
              />
            ))}
          </div>
        ) : (
          <p>Песни не найдены...</p>
        )}
      </ContainerSectionComponent>
    </SectionComponent>
  );
};

export default memo(GenrePage);