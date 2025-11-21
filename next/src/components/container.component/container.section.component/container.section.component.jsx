'use client'

import { ChevronRightIcon } from '@heroicons/react/16/solid'
import Link from 'next/link'
import { memo } from 'react'
import styles from './container.section.module.scss'

const ContainerSectionComponent = ({
    title,
    children,
    link = '#',
    className,
    classNameChildren,
    showArrow = true,
    centerHeader = false,
    childrenContent
}) => {

  const headerContent = (
    <div className='flex justify-between w-full'>
      <div className='flex justify-center items-center'>
        <h3 className={styles.containerTitle}>
          {title}
        </h3>
        {showArrow && <ChevronRightIcon className={styles.iconLink} />}
      </div>
      {childrenContent}
    </div>
  )

  // Если centerHeader=false, применяем только justify-start
  const headerClass = centerHeader 
    ? styles.containerHeader 
    : `${styles.containerHeader} ${styles.containerHeaderStart}`

  return (
    <div className={`${styles.containerSection} ${className}`}>
      {showArrow ? (
        <Link href={link} className={headerClass}>
          {headerContent}
        </Link>
      ) : (
        <div className={headerClass}>
          {headerContent}
        </div>
      )}
      <div className={`${styles.containerContent} ${classNameChildren}`}>
        {children}
      </div>
    </div>
  )
}

export default memo(ContainerSectionComponent)