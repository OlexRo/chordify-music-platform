'use client'

import DropdownList from '@/components/ui.component/ui.list.dropdown.component/ui.list.dropdown.component'
import { memo } from 'react'
import styles from './form.create.award.singer.module.scss'

const AwardSingerModalCreate = ({
  awardsData,
  selectedAward,
  setSelectedAward,
  handleSubmitAward,
  onClose
}) => {
  return (
    <div className={styles.awardModal}>
      <h3>Выберите награду</h3>
      <DropdownList
        options={awardsData?.findAllAwards?.map(award => ({
          id: award.id,
          title: award.titleAward,
          description: award.descriptionAward
        }))}
        selectedOption={selectedAward}
        setSelectedOption={setSelectedAward}
        name='awardId'
        placeholder='Выберите награду'
      />
      <div className={styles.buttonsContainer}>
        <button 
          onClick={onClose}
          className={styles.cancelButton}
        >
          Отмена
        </button>
        <button 
          onClick={handleSubmitAward}
          disabled={!selectedAward}
          className={styles.submitButton}
        >
          Сохранить
        </button>
      </div>
    </div>
  )
}

export default memo(AwardSingerModalCreate)