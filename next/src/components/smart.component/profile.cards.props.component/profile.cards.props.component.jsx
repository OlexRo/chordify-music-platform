'use client'

// Hooks из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './profile.cards.props.module.scss'
// Компонент Image
import Image from 'next/image'
// Данные для карточек профиля
import { getProfileCardsData } from './profile.cards.props.array'

const ProfileCards = ({
    songsCount, // Количество песен
    playlistsCount, // Количество плейлистов
    albumsCount, // Количество альбомов
    subscribersCount // Количество подписчиков
  }) => {

  const dataCart = getProfileCardsData({
    songsCount, // Количество песен
    playlistsCount, // Количество плейлистов
    albumsCount, // Количество альбомов
    subscribersCount // Количество подписчиков
  })

  return (
    <div className={styles.cardsContainer}>
      {dataCart.slice(0, 4).map((item, index) => (
        <div key={index} className={styles.cardItem}>
          <div className={styles.cardCircle}>
            <Image 
              src={item.image} 
              alt={item.type}
              width={50}
              height={50} 
              className={styles.imageProfileCard}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/default-image.png';
              }}
            />
          </div>
          <div className={styles.cardContent}>
            <div className={`${styles.cardCount} ${item.countColor}`}>
              {item.count}
            </div>
            <div className={styles.cardTitle}>{item.title}</div>
            <div className={styles.cardDescription}>{item.description}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default memo(ProfileCards)