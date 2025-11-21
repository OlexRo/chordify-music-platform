'use client'

import useAuthStore from '@/store/useAuthStore'
import { memo, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { useCreateMessage } from '../../../../common/hooks/object.hook/user.hook/useCreateMessage'
import ConfirmationModal from '../../../modal.component/modal.confirmation.component/modal.confirmation.component'
import ButtonComponent from '../../../ui.component/ui.button.component/ui.button.component'
import InputComponent from '../../../ui.component/ui.input.component/ui.inputComponent'
import Notification from '../../../ui.component/ui.notification.component/ui.notification.component'
import styles from './form.create.message.module.scss'

const CreateMessageForm = () => {
  const { user } = useAuthStore()
  const userId = useMemo(() => user?.id, [user])

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset
  } = useForm()

  const {
    state,
    onSubmit,
    handleConfirmCreate,
    setToast,
  } = useCreateMessage(reset)

  return (
    <div className={styles.container}>
      <form
        onSubmit={handleSubmit((data) => onSubmit(data, userId))}
        className={styles.form}
      >
        <div className={styles.fullWidthSection}>
          <div className={styles.inputWrapper}>
            <InputComponent
              label="Текст сообщения"
              {...register('textMassage', { 
                required: 'Текст сообщения обязателен',
                maxLength: {
                  value: 500,
                  message: 'Сообщение не должно превышать 500 символов'
                }
              })}
              value={watch('textMassage') || ''}
              multiline
              rows={4}
            />
            {errors.textMassage && (
              <p className={styles.errorMessage}>{errors.textMassage.message}</p>
            )}
          </div>
        </div>

        <ButtonComponent
          type="submit"
          className={styles.submitButton}
          fullWidth
          disabled={state.isLoading}
        >
          {state.isLoading ? 'Отправка...' : 'Отправить сообщение'}
        </ButtonComponent>
      </form>

      <Notification toast={state.toast} setToast={setToast} />

      <ConfirmationModal
        isOpen={state.isModalOpen}
        onClose={() => setState((prev) => ({ ...prev, isModalOpen: false }))}
        onConfirm={() => handleConfirmCreate(userId)}
        title="Вы уверены, что хотите отправить это сообщение?"
      />
    </div>
  )
}

export default memo(CreateMessageForm)