'use client'

import ScrollableTags from '@/components/smart.component/scrollable.tags.component/scrollable.tags.component'
import { memo } from 'react'
import styles from './country.singer.module.scss'

const CoverStatsChart = ({ 
  dataCart2,
  singerCountries,
  singerLanguages,
  singerAwards,
  handleDeleteCountry,
  handleDeleteLanguage,
  handleDeleteAward
}) => {
  return (
    <div className={styles.coverStatsChart}>
      {dataCart2.map((item, index) => (
        <div key={index} className={`${styles.sideCard} ${index === 0 ? '' : 'mt-5'}`}>
          <span className={styles.cardTitle}>{item.title}</span>
          <ScrollableTags 
            items={item.value} 
            border={item.border} 
            background={item.background} 
            onDelete={(idx) => {
              if (item.type === 'language') {
                const languageToDelete = singerLanguages[idx]
                if (languageToDelete) {
                  handleDeleteLanguage(languageToDelete.Language.id)
                }
              } else if (item.type === 'country') {
                const countryToDelete = singerCountries[idx]
                if (countryToDelete) {
                  handleDeleteCountry(countryToDelete.Country.id)
                }
              } else if (item.type === 'award') {
                const awardToDelete = singerAwards[idx]
                if (awardToDelete) {
                  handleDeleteAward(awardToDelete.Award.id)
                }
              }
            }}
          />
          <div className={styles.legacySection}>
            <span>{item.legacy}</span>
            <button 
              className={styles.buttonSection}
              onClick={item.onClick}
              type='button'
            >
              Добавить
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

export default memo(CoverStatsChart)