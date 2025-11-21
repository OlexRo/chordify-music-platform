'use client'

import Image from 'next/image'
import { memo } from 'react'
import styles from './singer.header.module.scss'

// Функция для форматирования даты (возвращает только год)
const formatDate = (dateString) => {
  if (!dateString) return 'н.в.';
  const date = new Date(dateString);
  return date.getFullYear();
};

const SingerHeaderComponent = ({ 
  imageUrl, 
  nickName, 
  biography, 
  dynamicSize,
  birthDate,
  deathDate,
  careerStart,
  careerEnd
}) => {
  return (
    <div className={styles.singerContentOverlay}>
      <div className={styles.singerContentBlock}>
        <div className={styles.songImageCover}>
          <Image
            src={imageUrl}
            alt={nickName}
            title={nickName}
            width={1980}
            height={1080}
            priority
            className={styles.songImage}
            style={{width: dynamicSize, height: dynamicSize}}
          />
        </div>
        <div className={styles.singerData}>
          <h3 className={styles.singerText}>
            Исполнитель
          </h3>
          <div className='gap-5 items-center hidden lg:flex'>
            <h2 className={styles.singerTitle}>
              {nickName}
            </h2>
            <div className={styles.singerDates}>
              {birthDate && (
                <p>
                  <span>Годы жизни: </span>
                  {formatDate(birthDate)}
                  {deathDate && ` - ${formatDate(deathDate)}`}
                  {!deathDate && ' - н.в.'}
                </p>
              )}
            </div>
            <div className={styles.singerDates}>
              {careerStart && (
                <p>
                  <span>Карьера: </span>
                  {formatDate(careerStart)}
                  {careerEnd ? ` - ${formatDate(careerEnd)}` : ' - н.в.'}
                </p>
              )}
            </div>
          </div>
          <h4 className={styles.singerDescription}>
            {biography}
          </h4>
        </div>
      </div>
    </div>
  )
}

export default memo(SingerHeaderComponent)