'use client'

// Функция для отправки формы
import DropdownList from '@/components/ui.component/ui.list.dropdown.component/ui.list.dropdown.component'
// Импорт hooks из React
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './form.create.language.singer.module.scss'

// Компонент LanguageSingerModalCreate
const LanguageSingerModalCreate = ({
    languagesData, // Данные о странах
    selectedLanguage, // Выбранная страна
    setSelectedLanguage, // Функция для установки выбранной страны
    handleSubmitLanguage, // Обработчик отправки формы
    onClose // Функция закрытия модального окна
  }) => {
  return (
    <div className={styles.languageModal}>
      <h3>Выберите язык</h3>
      <DropdownList
        options={languagesData?.languages?.map(language => ({
          id: language.id,
          title: language.titleLanguage
        }))}
        selectedOption={selectedLanguage}
        setSelectedOption={setSelectedLanguage}
        name='languageId'
        placeholder='Выберите язык'
      />
      <div className={styles.buttonsContainer}>
        <button 
          onClick={onClose}
          className={styles.cancelButton}
        >
          Отмена
        </button>
        <button 
          onClick={handleSubmitLanguage}
          disabled={!selectedLanguage}
          className={styles.submitButton}
        >
          Сохранить
        </button>
      </div>
    </div>
  )
}

export default memo(LanguageSingerModalCreate)