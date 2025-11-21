'use client'

// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './newGenre.module.scss'
// Компонент Image для оптимизированной загрузки изображений
import Image from 'next/image'
// Компонент Link
import Link from 'next/link'
// Самодельная функция для склонения слова песня
import { formatSongCount } from '@/common/utils/formatSongCount.util/formatSongCount'

// Компонент для отображения информации об жанре
const NewGenreComponent = ({
    photoPath, // Props путь к фото жанра
    title, // Props название альбома
    numberSong, // Props количество песен
    genreId // Props id жанра
  }) => {

  return(
    <Link 
      href={`/pages/genre.page/${genreId}`}
      className={styles.genreCard}
    >
      {/* Изображение жанра */}
      <Image
        src={photoPath 
          ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${photoPath}` 
          : '/assets/images/unknownGenre.svg'}
        alt={title}
        title={title}
        width={60}
        height={60}
        priority
        className={styles.genreImage}
      />
      <div className={styles.genreInfo}>
        <h3 className={styles.genreName}>
          {title}
        </h3>
        <span className={styles.genreSongCount}>
          {formatSongCount(numberSong)}
        </span>
      </div>
    </Link>
  )
}

export default memo(NewGenreComponent)