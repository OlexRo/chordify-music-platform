'use client'

import Link from 'next/link'
import { memo } from 'react'

const FooterComponent = () => {
  return (
    <footer className='mb-[20px] flex flex-col lg:flex-row justify-between items-start lg:items-center w-full bg-surfaceDark px-[20px] py-[30px] lg:px-[100px] lg:py-[40px] gap-6 lg:gap-0'>
      <div className='w-full lg:w-auto'>
        <Link href="/pages/about.page">
          <h2 className='mb-[10px] text-dynamicBase font-medium'>
            Справка
          </h2>
        </Link>
        <p className='w-full max-w-[600px] leading-normal md:leading-[30px] text-textMuted text-base'>
          Сервис Chordify может содержать информацию, 
          не предназначенную для несовершеннолетних
        </p>
      </div>
      <div className='flex flex-col items-start lg:items-end w-full lg:w-auto'>
        <p className='mb-[5px] text-dynamicBase'>
          © 2023 Chordify
        </p>
        <p className='w-full text-dynamicBase flex'>
          Проект Романченко А.А.
        </p>
      </div>
    </footer>
  )
}

export default memo(FooterComponent)