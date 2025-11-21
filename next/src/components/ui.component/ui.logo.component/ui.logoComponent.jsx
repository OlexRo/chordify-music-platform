// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import style from './ui.logo.module.scss'
// Компонент Link
import Link from 'next/link'
// Компонент Image
import Image from 'next/image'

const LogoComponent = ({ isCollapsed }) => {
  return(
    <Link href={'/'} className={style.logoContainer}>
      <div className={style.logoImageCover}>
        <Image
          src='/assets/images/logo.svg'
          alt='Логотип Chordify'
          title='Логотип Chordify'
          width={40}
          height={40}
          loading={`eager`}
          className='w-[40px] h-[40px]'
          priority
        />
      </div>
      <h2 className={`
        ${style.logoTitle}
        ${isCollapsed ? style.logoTitleHidden : style.logoTitleBlock}
      `}>
        Chordify
      </h2>
    </Link>
  )
}

export default memo(LogoComponent)