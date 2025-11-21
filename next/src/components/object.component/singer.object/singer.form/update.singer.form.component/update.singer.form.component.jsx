import { useUpdateSinger } from '@/common/hooks/object.hook/singer.hook/useUpdateSinger.hook'
import ConfirmationModal from '@/components/modal.component/modal.confirmation.component/modal.confirmation.component'
import ButtonComponent from '@/components/ui.component/ui.button.component/ui.button.component'
import InputComponent from '@/components/ui.component/ui.input.component/ui.inputComponent'
import Notification from '@/components/ui.component/ui.notification.component/ui.notification.component'
import { memo } from 'react'
import { FaCheckCircle, FaUpload } from 'react-icons/fa'
import { UPDATE_SINGER_ARRAY } from './update.singer.form.array'
import styles from './update.singer.form.module.scss'

const UpdateSingerForm = () => {
  const {
    register,
    handleSubmit,
    errors,
    watch,
    file,
    fileInputRef,
    onSubmit,
    handleConfirmUpdate,
    state,
    setState,
    setToast,
    currentUser,
    userLoading,
    userError,
    loading,
    setValue
  } = useUpdateSinger()

  // Начальные данные певца из currentUser
  const initialData = currentUser?.Singer?.[0] ?? {}

  // Получение массива полей формы
  const formFields = UPDATE_SINGER_ARRAY

  // Вывод загрузки
  if (userLoading) return <div>Загрузка...</div>

  // Вывод ошибки загрузки
  if (userError) return <div>Ошибка загрузки данных пользователя</div>

  // Группировка полей
  const groupedFields = formFields
    .filter(field => field.gridClass === 'halfWidth')
    .reduce((acc, curr, index, arr) => {
      if (index % 2 === 0) acc.push(arr.slice(index, index + 2))
      return acc
    }, [])

  return (
    <div className={styles.container}>
      <form 
        onSubmit={handleSubmit(onSubmit)} 
        className={styles.form}
      >
        <h2 className={styles.title}>
          Обновить информацию о певце
        </h2>

        {/* Блок с полями, которые идут в две колонки */}
        <div className={styles.gridContainer}>
          {groupedFields.map((group, i) => (
            <div key={i} className={styles.gridRow}>
              {group.map(field => (
                <div key={field.id} className={styles.inputWrapper}>
                  {field.type === 'date' ? (
                    <label className={styles.dateLabel}>
                      <span className={styles.dateLabelText}>{field.labelText}</span>
                      <InputComponent
                        type="text"
                        {...register(field.id, {
                          ...field.validation,
                          validate: (value) => {
                            // Общие валидации для всех полей дат
                            if (value) {
                              // Проверка, начинается ли дата с нуля
                              if (value.startsWith('0')) {
                                return "Дата не может начинаться с 0"
                              }
                              // Проверка, что дата не раньше 1400 года
                              const year = parseInt(value)
                              if (year < 1400) {
                                return "Дата не может быть раньше 1400 года"
                              }
                              // Специфичные валидации для полей
                              if (field.id === 'deathDate') {
                                const birthDate = watch('birthDate')
                                if (birthDate && year < parseInt(birthDate)) {
                                  return "Дата смерти не может быть раньше даты рождения"
                                }
                                if (birthDate && year > parseInt(birthDate) + 200) {
                                  return "Дата смерти не может быть более чем на 200 лет позже даты рождения"
                                }
                              }
                              if (field.id === 'careerStart') {
                                const birthDate = watch('birthDate')
                                if (birthDate) {
                                  const birthYear = parseInt(birthDate)
                                  const careerYear = parseInt(value)
                                  
                                  // Проверка, что дата начала карьеры не раньше даты рождения
                                  if (careerYear < birthYear) {
                                    return "Дата начала карьеры не может быть раньше даты рождения"
                                  }
                                  // Проверка, что дата начала карьеры не более чем на 100 лет позже даты рождения
                                  if (careerYear > birthYear + 100) {
                                    return "Дата начала карьеры не может быть более чем на 100 лет позже даты рождения"
                                  }
                                  // Проверка, что дата начала карьеры не позже даты смерти (если смерть указана)
                                  const deathDate = watch('deathDate')
                                  if (deathDate && careerYear > parseInt(deathDate)) {
                                    return "Дата начала карьеры не может быть позже даты смерти"
                                  }
                                }
                              }
                              if (field.id === 'careerEnd') {
                                const careerStart = watch('careerStart')
                                if (careerStart && year < parseInt(careerStart)) {
                                  return "Дата конца карьеры не может быть раньше даты начала"
                                }
                                const birthDate = watch('birthDate')
                                if (birthDate && year < parseInt(birthDate)) {
                                  return "Дата конца карьеры не может быть раньше даты рождения"
                                }
                                const deathDate = watch('deathDate')
                                if (deathDate && year > parseInt(deathDate)) {
                                  return "Дата конца карьеры не может быть позже даты смерти"
                                }
                              }
                            }
                            
                            // Дополнительная проверка на обязательность для birthDate и careerStart
                            if ((field.id === 'birthDate' || field.id === 'careerStart') && !value) {
                              return "Это поле обязательно"
                            }
                            
                            return true
                          }
                        })}
                        value={watch(field.id) || ''}
                        onChange={(e) => {
                          // Разрешаем только цифры
                          const value = e.target.value.replace(/\D/g, '')
                          // Ограничиваем до 4 цифр
                          if (value.length <= 4) {
                            e.target.value = value
                            // Триггерим onChange react-hook-form
                            const { onChange } = register(field.id)
                            onChange(e)
                          }
                        }}
                      />
                      {/* Отображение ошибок валидации для полей дат */}
                      {errors[field.id] && (
                        <p className={styles.errorMessage}>{errors[field.id].message}</p>
                      )}
                    </label>
                  ) : (
                    <>
                      <InputComponent
                        label={field.label}
                        {...register(field.id, field.validation)}
                        value={watch(field.id) || ''}
                      />
                      {errors[field.id] && (
                        <p className={styles.errorMessage}>{errors[field.id].message}</p>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Блок с полями во всю ширину */}
        <div className={styles.fullWidthSection}>
          {formFields.filter(f => f.gridClass === 'fullWidth').map(field => (
            <div key={field.id} className={styles.inputWrapper}>
              {field.type === 'textarea' ? (
                <label className={styles.textareaLabel}>
                  <span className={styles.textareaPlaceholder}>
                    {field.placeholder}
                  </span>
                  <textarea
                    {...register(field.id, field.validation)}
                    value={watch(field.id) || ''}
                    className={styles.textarea}
                    rows={4}
                  />
                </label>
              ) : field.type === 'file' ? (
                <>
                  <label className={styles.fileLabel}>
                    <input
                      type={field.type}
                      accept={field.accept}
                      {...register(field.id)}
                      ref={(e) => {
                        register(field.id).ref(e)
                        fileInputRef.current = e
                      }}
                      className={styles.hiddenFileInput}
                    />
                    <span className={styles.fileCustomInput}>
                      <FaUpload className={styles.uploadIcon} />
                      {fileInputRef.current?.files?.[0]?.name || 'Выберите файл'}
                    </span>
                  </label>
                  {file?.length > 0 && (
                    <div className={styles.fileAdded}>
                      <FaCheckCircle className={styles.checkIcon} />
                      <span>Файл добавлен</span>
                    </div>
                  )}
                </>
              ) : field.type === 'checkbox' ? (
                <div className={styles.checkboxContainer}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type={field.type}
                      {...register(field.id)}
                      checked={watch(field.id) || false}
                      className={styles.checkboxInput}
                    />
                    <span className={styles.checkboxCustom}>
                      {field.label}
                    </span>
                  </label>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        {/* Кнопка отправки */}
        <ButtonComponent
          type='submit'
          className={styles.submitButton}
          fullWidth
          disabled={loading}
        >
          {loading ? 'Обновление...' : 'Обновить'}
        </ButtonComponent>
      </form>

      {/* Уведомление */}
      <Notification 
        toast={state.toast} 
        setToast={setToast} 
      />

      {/* Модальное окно подтверждения */}
      <ConfirmationModal
        isOpen={state.isModalOpen}
        onClose={() => setState(prev => ({ ...prev, isModalOpen: false }))}
        onConfirm={handleConfirmUpdate}
        title='Вы уверены, что хотите обновить информацию о певце?'
      />
    </div>
  )
}

export default memo(UpdateSingerForm)