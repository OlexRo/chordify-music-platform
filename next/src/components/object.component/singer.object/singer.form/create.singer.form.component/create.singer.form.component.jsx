// Импорт hooks из React
import { memo } from 'react'
// Hook для создания певца
import { useCreateSinger } from '../../../../../common/hooks/object.hook/singer.hook/useCreateSinger.hook'
// Компонент ConfirmationModal
import ConfirmationModal from '../../../../modal.component/modal.confirmation.component/modal.confirmation.component'
// Компонент ButtonComponent
import ButtonComponent from '../../../../ui.component/ui.button.component/ui.button.component'
// Компонент InputComponent
import InputComponent from '../../../../ui.component/ui.input.component/ui.inputComponent'
// Компонент Notification
import Notification from '../../../../ui.component/ui.notification.component/ui.notification.component'
// Массив для полей формы создания певца
import { CREATE_SINGER_ARRAY } from './create.singer.form.array'
// Style-модуль для изолированных стилей
import styles from './create.singer.form.module.scss'
// Иконки для веб-приложения
import { FaCheckCircle, FaUpload } from 'react-icons/fa'

// Компонент создания певца
const CreateSingerForm = ({ refetchSingers }) => {
  const {
    register, // функция для регистрации полей формы
    handleSubmit, // функция-обертка для submit
    errors, // объект с ошибками валидации
    watch, // хук для отслеживания значений полей формы
    file, // состояние для загруженных файлов
    fileInputRef, // реф для input type='file'
    onSubmit, // функция обработки отправки формы
    handleConfirmCreate, // функция, вызываемая при подтверждении создания
    state, // общее состояние формы 
    setState, // функция обновления состояния
    setToast, // функция для управления уведомлениями
    loading // состояние загрузки при отправке формы
  } = useCreateSinger(refetchSingers)

  // Получение массива полей формы
  const formFields = CREATE_SINGER_ARRAY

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
        <input type="hidden" {...register('statusSinger')} value={true} />
        <h2 className={styles.title}>
          Создать нового певца
        </h2>

        {/* Блок с полями, которые идут в две колонки */}
        <div className={styles.gridContainer}>
          {groupedFields.map((group, i) => (
            <div 
              key={i} 
              className={styles.gridRow}
            >
              {group.map(field => (
                <div 
                  key={field.id} 
                  className={styles.inputWrapper}
                >
                  {field.type === 'date' ? (
                  <label className={styles.dateLabel}>
                    <span className={styles.dateLabelText}>{field.labelText}</span>
                    <InputComponent
                      type="text"
                      {...register(field.id, {
                        ...field.validation,
                        validate: (value) => {
                          // Common validations for all date fields
                          if (value) {
                            // Check if date starts with zero
                            if (value.startsWith('0')) {
                              return "Дата не может начинаться с 0";
                            }
                            
                            // Check if date is before 1400
                            const year = parseInt(value);
                            if (year < 1400) {
                              return "Дата не может быть раньше 1400 года";
                            }
                            
                            // Field-specific validations
                            if (field.id === 'deathDate') {
                              const birthDate = watch('birthDate');
                              if (birthDate && year < parseInt(birthDate)) {
                                return "Дата смерти не может быть раньше даты рождения";
                              }
                              if (birthDate && year > parseInt(birthDate) + 200) {
                                return "Дата смерти не может быть более чем на 200 лет позже даты рождения";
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
                              const careerStart = watch('careerStart');
                              if (careerStart && year < parseInt(careerStart)) {
                                return "Дата конца карьеры не может быть раньше даты начала";
                              }
                              const birthDate = watch('birthDate');
                              if (birthDate && year < parseInt(birthDate)) {
                                return "Дата конца карьеры не может быть раньше даты рождения";
                              }
                              const deathDate = watch('deathDate');
                              if (deathDate && year > parseInt(deathDate)) {
                                return "Дата конца карьеры не может быть позже даты смерти";
                              }
                            }
                          }
                          
                          // Additional required validation for birthDate and careerStart
                          if ((field.id === 'birthDate' || field.id === 'careerStart') && !value) {
                            return "Это поле обязательно";
                          }
                          
                          return true;
                        }
                      })}
                      value={watch(field.id) || ''}
                      onChange={(e) => {
                        // Allow only numbers
                        const value = e.target.value.replace(/\D/g, '');
                        // Limit to 4 digits
                        if (value.length <= 4) {
                          e.target.value = value;
                          // Trigger react-hook-form's onChange
                          const { onChange } = register(field.id);
                          onChange(e);
                        }
                      }}
                    />
                    {/* Display validation errors for date fields */}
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

        <div className={styles.fullWidthSection}>
          {formFields.filter(f => f.gridClass === 'fullWidth').map(field => (
            <div 
              key={field.id} 
              className={styles.inputWrapper}
            >
              {field.type === 'textarea' ? (
                <label className={styles.textareaLabel}>
                  <span className={styles.textareaPlaceholder}>{field.placeholder}</span>
                  <textarea
                    {...register(field.id, field.validation)}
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
                      ref={e => {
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
                      defaultChecked={field.defaultChecked}
                      className={styles.checkboxInput}
                    />
                    <span className={styles.checkboxCustom}>{field.label}</span>
                  </label>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        {/* Кнопка отправки */}
        <ButtonComponent
          type="submit"
          className={styles.submitButton}
          fullWidth
          disabled={loading}
        >
          {loading ? 'Создание...' : 'Создать'}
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
        onConfirm={handleConfirmCreate}
        title="Вы уверены, что хотите создать нового певца?"
      />
    </div>
  )
}

export default memo(CreateSingerForm)