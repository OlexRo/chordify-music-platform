import { Transition } from '@headlessui/react'
import { Fragment, useState } from 'react'
import styles from './ui.dropdown.menu.module.scss'

const MultiSelectDropdown = ({ options = [], selectedOptions = [], onChange, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false)
  
  const toggleDropdown = (e) => {
    e.preventDefault(); // Добавьте это
    e.stopPropagation(); // Предотвращаем всплытие
    setIsOpen(!isOpen)
  }
  
  const handleSelect = (e, option) => {
    e.preventDefault(); // Добавьте это
    e.stopPropagation(); // Предотвращаем всплытие
    const isSelected = selectedOptions.some(opt => opt.id === option.id)
    const newSelection = isSelected
      ? selectedOptions.filter(opt => opt.id !== option.id)
      : [...selectedOptions, option]
    onChange(newSelection)
  }

  const selectedTitles = selectedOptions
    .filter(opt => opt && opt.title)
    .map(opt => opt.title)
    .join(', ')

  return (
    <div className={styles.menuContainer}>
      <button 
        className={`${styles.menuButton} border-b border-gray-300 py-2 px-3 cursor-pointer flex justify-between items-center w-full`}
        onClick={(e) => toggleDropdown(e)}
      >
        <span className="truncate">
          {selectedTitles || placeholder}
        </span>
      </button>
      
      <Transition
        show={isOpen}
        as={Fragment}
        enter="transition ease-out duration-100"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-75"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
        className={styles.menuTransition}
      >
        <div className={styles.menuItems}>
          <div className="px-1 py-1 max-h-60 overflow-auto">
            {options.map(option => (
              <button
                key={option.id}
                onClick={(e) => handleSelect(e, option)}
                className={`${styles.menuItem} ${
                  selectedOptions.some(opt => opt?.id === option.id) ? styles.menuItemActive : ''
                }`}
              >
                {option.title}
              </button>
            ))}
          </div>
        </div>
      </Transition>
    </div>
  )
}

export default MultiSelectDropdown