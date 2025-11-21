// form.create.genre.component.jsx
'use client'

import { useCreateGenre } from '@/common/hooks/object.hook/genre.hook/useCreateGenre'
import ConfirmationModal from '@/components/modal.component/modal.confirmation.component/modal.confirmation.component'
import ButtonComponent from '@/components/ui.component/ui.button.component/ui.button.component'
import InputComponent from '@/components/ui.component/ui.input.component/ui.inputComponent'
import Notification from '@/components/ui.component/ui.notification.component/ui.notification.component'
import useAuthStore from '@/store/useAuthStore'
import { memo, useMemo, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { FaCheckCircle, FaUpload } from 'react-icons/fa'
import { CREATE_GENRE_ARRAY } from './form.create.genre.array'
import styles from './form.create.genre.module.scss'

const CreateGenreForm = ({ refetchGenres }) => {
  const { user } = useAuthStore()
  const userId = useMemo(() => user?.id, [user])

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm()

  const fileInputRef = useRef(null)
  const file = watch('file')

  const { state, onSubmit, handleConfirmCreate, setToast, setState } = useCreateGenre(refetchGenres)

  return (
    <div className={styles.container}>
      <form
        onSubmit={handleSubmit((data) => onSubmit(data, userId))}
        className={styles.form}
      >
        <h2 className={styles.title}>Создать новый жанр</h2>

        <div className={styles.fullWidthSection}>
          {CREATE_GENRE_ARRAY.map((field) => (
            <div key={field.id} className={styles.inputWrapper}>
              {field.type === 'file' ? (
                <>
                  <label className={styles.fileLabel}>
                    <input
                      type="file"
                      accept={field.accept}
                      {...register(field.id, field.validation)}
                      ref={(e) => {
                        register(field.id).ref(e)
                        fileInputRef.current = e
                      }}
                      className={styles.hiddenFileInput}
                    />
                    <span className={styles.fileCustomInput}>
                      <FaUpload className={styles.uploadIcon} />
                      {fileInputRef.current?.files?.[0]?.name || 'Выберите изображение жанра'}
                    </span>
                  </label>

                  {file?.length > 0 && (
                    <div className={styles.fileAdded}>
                      <FaCheckCircle className={styles.checkIcon} />
                      <span>Файл добавлен</span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <InputComponent
                    label={field.label}
                    {...register(field.id, field.validation)}
                    value={watch(field.id)}
                  />
                  {errors[field.id] && (
                    <p className={styles.errorMessage}>{errors[field.id].message}</p>
                  )}
                </>
              )}
            </div>
          ))}
        </div>

        <ButtonComponent
          type="submit"
          className={styles.submitButton}
          fullWidth
          disabled={state.isLoading}
        >
          {state.isLoading ? 'Создание...' : 'Создать жанр'}
        </ButtonComponent>
      </form>

      <Notification toast={state.toast} setToast={setToast} />

      <ConfirmationModal
        isOpen={state.isModalOpen}
        onClose={() => setState(prev => ({ ...prev, isModalOpen: false }))}
        onConfirm={() => handleConfirmCreate(userId)}
        title="Вы уверены, что хотите создать новый жанр?"
      />
    </div>
  )
}

export default memo(CreateGenreForm)