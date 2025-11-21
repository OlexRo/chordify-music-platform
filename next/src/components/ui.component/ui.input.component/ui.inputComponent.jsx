'use client'
import { forwardRef, memo, useEffect, useState } from 'react'
import style from './ui.input.module.scss'

const InputComponent = forwardRef(({
  icon,
  className,
  type = 'text',
  label,
  value = '',
  onChange,
  onBlur,
  name,
  placeholder,
  ...props
}, ref) => {
  const [isFocused, setIsFocused] = useState(false)
  const [yearValue, setYearValue] = useState('1600') // Установлено значение по умолчанию 1600
  const currentYear = new Date().getFullYear(); // Получаем текущий год
  
  const hasValue = value !== undefined && value !== null && value !== ''
  const shouldShowLabel = label && type !== 'date' && type !== 'file'

  useEffect(() => {
    if (type === 'date') {
      if (value) {
        // Извлекаем год из полной даты (формат YYYY-MM-DD)
        const year = value.split('-')[0]
        setYearValue(year)
      } else {
        // Если значение не передано, устанавливаем 1600 по умолчанию
        setYearValue('1600')
        onChange?.({ target: { value: '1600-01-01', name } })
      }
    }
  }, [value, type, onChange, name])

  const handleYearChange = (e) => {
    let newYear = e.target.value
    
    // Удаляем ведущие нули
    newYear = newYear.replace(/^0+/, '')
    
    // Если строка пустая или начинается с нуля (после удаления), игнорируем ввод
    if (newYear === '' || (e.target.value.length > 0 && e.target.value[0] === '0')) {
      return
    }
    
    // Ограничиваем длину до 4 символов
    if (newYear.length > 4) {
      newYear = newYear.slice(0, 4)
    }
    
    // Проверяем минимальное (1600) и максимальное (текущий год) значения
    if (newYear.length === 4) {
      const yearNum = parseInt(newYear)
      if (yearNum < 1600) {
        newYear = '1600'
      } else if (yearNum > currentYear) {
        newYear = currentYear.toString()
      }
    }
    
    setYearValue(newYear)
    
    // Если год полный (4 цифры), создаем полную дату (первое января выбранного года)
    if (newYear.length === 4) {
      const fullDate = `${newYear}-01-01`
      onChange?.({ target: { value: fullDate, name } })
    } else if (newYear === '') {
      onChange?.({ target: { value: '', name } })
    }
  }

  return (
    <div className={`${style.inputContainer} ${className}`}>
      {icon && <span className={style.icon}>{icon}</span>}
      <div className={style.inputWrapper}>
        {type === 'date' ? (
          <input
            ref={ref}
            type="number"
            className={style.input}
            onFocus={() => setIsFocused(true)}
            onBlur={(e) => {
              setIsFocused(false)
              onBlur?.(e)
              if (yearValue.length > 0 && yearValue.length < 4) {
                setYearValue('1600')
                onChange?.({ target: { value: '1600-01-01', name } })
              }
            }}
            onChange={handleYearChange}
            value={yearValue}
            name={name}
            placeholder={placeholder || `Год (1600-${currentYear})`}
            min="1600"
            max={currentYear}
            {...props}
          />
        ) : (
          <input
            ref={ref}
            type={type}
            className={style.input}
            onFocus={() => setIsFocused(true)}
            onBlur={(e) => {
              setIsFocused(false)
              onBlur?.(e)
            }}
            onChange={onChange}
            value={value}
            name={name}
            placeholder={placeholder}
            {...props}
          />
        )}
        {placeholder && (
          <span className={`${style['placeholder-top']} ${(isFocused || hasValue) ? style['has-value'] : ''}`}>
            {placeholder}
          </span>
        )}
        {shouldShowLabel && (
          <span className={`${style.label} ${(isFocused || hasValue) ? `${style.focused} ${style['has-value']}` : ''}`}>
            {label}
          </span>
        )}
      </div>
    </div>
  )
})

InputComponent.displayName = 'InputComponent'

export default memo(InputComponent)