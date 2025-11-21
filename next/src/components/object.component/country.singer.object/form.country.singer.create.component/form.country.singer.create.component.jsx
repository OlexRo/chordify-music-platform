'use client'

// Компонент DropdownList
import DropdownList from '@/components/ui.component/ui.list.dropdown.component/ui.list.dropdown.component'
// Импорт hooks из React
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './form.country.singer.create.module.scss'

// Компонент  CountrySingerModalCreate
const CountrySingerModalCreate = ({
    countriesData, // Данные о странах
    selectedCountry, // Выбранная страна
    setSelectedCountry, // Функция для установки выбранной страны
    handleSubmitCountry, // Обработчик отправки формы
    onClose // Функция закрытия модального окна
  }) => {
  return (
    <div className={styles.countryModal}>
      <h3>Выберите страну</h3>
      <DropdownList
        options={countriesData?.countries?.map(country => ({
          id: country.id,
          title: country.titleCountry,
          codeCountry: country.codeCountry
        }))}
        selectedOption={selectedCountry}
        setSelectedOption={setSelectedCountry}
        name='countryId'
        placeholder='Выберите страну'
      />
      <div className={styles.buttonsContainer}>
        <button 
          onClick={onClose}
          className={styles.cancelButton}
        >
          Отмена
        </button>
        <button 
          onClick={handleSubmitCountry}
          disabled={!selectedCountry}
          className={styles.submitButton}
        >
          Сохранить
        </button>
      </div>
    </div>
  )
}

export default memo(CountrySingerModalCreate)