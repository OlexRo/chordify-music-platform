'use client'

import { Listbox, Transition } from '@headlessui/react'
import { CheckIcon, MagnifyingGlassIcon } from '@heroicons/react/20/solid'
import { Fragment, memo, useEffect, useMemo, useState } from 'react'
import ReactCountryFlag from 'react-country-flag'
import styles from './ui.list.dropdown.module.scss'

const DropdownList = ({ 
    options: originalOptions,
    selectedOption,
    setSelectedOption,
    name,
    error,
    disabled,
    label,
    placeholder
  }) => {
  const [isFocused, setIsFocused] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  
  // Стабилизируем options
  const options = useMemo(() => {
    if (!originalOptions || originalOptions.length === 0) return []
    return originalOptions
  }, [originalOptions])

  const hasValue = selectedOption !== undefined && selectedOption !== null

  // Защита от сброса выбранного значения
  useEffect(() => {
    if (selectedOption && options.length > 0) {
      const optionExists = options.some(opt => opt.id === selectedOption.id)
      if (!optionExists) {
        setSelectedOption(null)
      }
    }
  }, [options, selectedOption, setSelectedOption])

  const filteredOptions = useMemo(() => {
    if (!options || options.length === 0) return []
    if (!searchQuery) return options
    
    return options.filter(option => 
      (option.title || option.titleGenre || '').toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [options, searchQuery])

  if (originalOptions === null) {
    return <div className={styles.loading}>Загрузка...</div>
  }

  return (
    <div className={`${styles.container} ${disabled ? styles.disabled : ''}`}>
      <Listbox
        value={selectedOption}
        onChange={(option) => {
          setSelectedOption(option)
          setSearchQuery('')
        }}
        disabled={disabled || options.length === 0}
      >
        {({ open }) => {
          // Синхронизируем состояние isOpen
          useEffect(() => {
            setIsOpen(open)
            if (!open) {
              setSearchQuery('')
            }
          }, [open])

          return (
            <div className={styles.inputContainer}>
              <div className={styles.inputWrapper}>
                <Listbox.Button 
                  className={styles.button}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                >
                  <span className={styles.buttonText}>
                    {selectedOption ? (
                      <div className={styles.optionContent}>
                        {selectedOption.codeCountry && (
                          <ReactCountryFlag 
                            countryCode={selectedOption.codeCountry}
                            className={styles.flag}
                            svg
                          />
                        )}
                        {selectedOption.title || selectedOption.titleGenre}
                      </div>
                    ) : (
                      placeholder || 'Выберите опцию'
                    )}
                  </span>
                </Listbox.Button>
                
                {label && (
                  <span className={`${styles.label} ${(isFocused || hasValue) ? `${styles.focused} ${styles['has-value']}` : ''}`}>
                    {label}
                  </span>
                )}
                
                <Transition
                  as={Fragment}
                  show={open}
                  leave="transition ease-in duration-100"
                  leaveFrom="opacity-100"
                  leaveTo="opacity-0"
                >
                  <Listbox.Options className={styles.optionsContainer} static>
                    <div className={styles.searchContainer}>
                      <MagnifyingGlassIcon className={styles.searchIcon} />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Поиск..."
                        className={styles.searchInput}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                    
                    {filteredOptions.length > 0 ? (
                      filteredOptions.map((option) => (
                        <Listbox.Option
                          key={option.id}
                          value={option}
                          className={({ active }) => `${styles.option} ${active ? styles.optionActive : ''}`}
                        >
                          {({ selected }) => (
                            <>
                              <div className={styles.optionContent}>
                                {option.codeCountry && (
                                  <ReactCountryFlag 
                                    countryCode={option.codeCountry}
                                    className={styles.flag}
                                    svg
                                  />
                                )}
                                <span className={`${styles.optionText} ${selected ? styles.optionSelected : ''}`}>
                                  {option.title || option.titleGenre}
                                </span>
                              </div>
                              {selected && (
                                <span className={styles.checkIcon}>
                                  <CheckIcon className={styles.checkIcon} aria-hidden="true" />
                                </span>
                              )}
                            </>
                          )}
                        </Listbox.Option>
                      ))
                    ) : (
                      <div className={styles.noResults}>
                        {options.length === 0 ? 'Нет доступных опций' : 'Ничего не найдено'}
                      </div>
                    )}
                  </Listbox.Options>
                </Transition>
              </div>
            </div>
          )
        }}
      </Listbox>
      <input
        type="hidden"
        name={name}
        value={selectedOption?.id || ''}
      />
      {error && <p className={styles.error}>{error}</p>}
    </div>
  )
}

export default memo(DropdownList)