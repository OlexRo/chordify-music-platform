// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import styles from './ui.dropdown.menu.module.scss'
// Компоненты из библиотеки Headless
import { Menu, Transition } from '@headlessui/react'
// Иконки для веб-приложения
import { FaEllipsisV } from 'react-icons/fa'

// Компонент для модального меню
const DropdownMenu = ({ 
    items, // Props массив для контента DropdownMenu
    icon: Icon = FaEllipsisV, // Props иконка для компонента DropdownMenu
    className // Props стили для компонента DropdownMenu
}) => {
    return (
        <Menu as='div' className={styles.menuContainer}>
            {({ open }) => (
                <>
                    <Menu.Button as='button' className={styles.menuButton}>
                        <Icon className={`${styles.menuIcon} ${className}`} />
                    </Menu.Button>
                    <Transition
                        show={open}
                        enter='transition ease-out duration-100'
                        enterFrom='transform opacity-0 scale-95'
                        enterTo='transform opacity-100 scale-100'
                        leave='transition ease-in duration-75'
                        leaveFrom='transform opacity-100 scale-100'
                        leaveTo='transform opacity-0 scale-95'
                        className={styles.menuTransition}
                    >
                        <Menu.Items static className={styles.menuItems}>
                            <div className='px-1 py-1'>
                                {items.map((item, index) => (
                                    <Menu.Item key={index}>
                                        {({ active }) => (
                                            <button 
                                                onClick={item.onClick} 
                                                className={`${active ? styles.menuItemActive : ''} ${styles.menuItem}`}
                                            >
                                                {item.icon && <span className="mr-3">{item.icon}</span>}
                                                {item.label}
                                            </button>
                                        )}
                                    </Menu.Item>
                                ))}
                            </div>
                        </Menu.Items>
                    </Transition>
                </>
            )}
        </Menu>
    )
}

export default memo(DropdownMenu)