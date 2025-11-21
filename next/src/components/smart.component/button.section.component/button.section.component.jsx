// button.section.component.jsx
'use client'

import { memo, useEffect, useRef } from 'react'
import styles from './button.section.module.scss'

const ButtonSectionComponent = ({
  sections,
  activeSection,
  setActiveSection,
  showIconsOnMobile = false
}) => {
  const buttonsRef = useRef([])
  const activeRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    const updateActivePosition = () => {
      const index = sections.findIndex(section => section.value === activeSection)
      const activeButton = buttonsRef.current[index]
      if (activeButton && activeRef.current && containerRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect()
        const buttonRect = activeButton.getBoundingClientRect()
        activeRef.current.style.left = `${buttonRect.left - containerRect.left}px`
        activeRef.current.style.width = `${buttonRect.width}px`
        activeRef.current.style.height = `${buttonRect.height}px`
      }
    }
    updateActivePosition()
    window.addEventListener('resize', updateActivePosition)
    return () => window.removeEventListener('resize', updateActivePosition)
  }, [activeSection, sections])

  return (
    <div ref={containerRef} className={styles.container}>
      <div ref={activeRef} className={styles.activeIndicator} />
      {sections.map((section, index) => (
        <button
          key={section.value}
          type='button'
          ref={el => { buttonsRef.current[index] = el }}
          onClick={() => setActiveSection(section.value)}
          className={styles.button}
        >
          {showIconsOnMobile ? (
            <>
              <span className={styles.desktopLabel}>{section.label}</span>
              {section.icon && <span className={styles.mobileIcon}>{section.icon}</span>}
            </>
          ) : section.label}
        </button>
      ))}
    </div>
  )
}

export default memo(ButtonSectionComponent)