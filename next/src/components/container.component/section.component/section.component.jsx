// Hooks и компоненты из react
import { memo } from 'react'
// Style-модуль для изолированных стилей
import style from './section.module.scss'
// Библиотека для условного добавления классов
import classNames from 'classnames'

const SectionComponent = ({ children, flag }) => {
  const sectionClasses = classNames(style.sectionContainer, {
    'pt-[50px]': !flag,
    'lg:px-[100px]': !flag,
  });
  return(
    <section className={sectionClasses}>
      {children}
    </section>
  )
}

export default memo(SectionComponent)