'use client'

import { useUpdatePlaylist } from '@/common/hooks/object.hook/playlist.hook/useUpdatePlaylist'
import ConfirmationModal from '@/components/modal.component/modal.confirmation.component/modal.confirmation.component'
import ButtonComponent from '@/components/ui.component/ui.button.component/ui.button.component'
import InputComponent from '@/components/ui.component/ui.input.component/ui.inputComponent'
import Notification from '@/components/ui.component/ui.notification.component/ui.notification.component'
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
import useAuthStore from '@/store/useAuthStore'
import { useQuery } from '@apollo/client'
import { memo, useEffect, useState } from 'react'
import DropdownList from '../../../../ui.component/ui.list.dropdown.component/ui.list.dropdown.component'
import { UPDATE_PLAYLIST_ARRAY } from './update.playlist.form.array'
import styles from './update.playlist.form.module.scss'

const UpdatePlaylistForm = ({ playlistId, refetchPlaylists }) => {
  const [selectedStatus, setSelectedStatus] = useState(null)
  
  // Получаем данные пользователя из хранилища
  const { user: userAuth } = useAuthStore()
  const userId = userAuth?.id
  
  // Получаем роль текущего пользователя
  const { data: userData } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    skip: !userId,
  })
  
  const userRole = userData?.user?.role

  const {
    register,
    handleSubmit,
    errors,
    watch,
    onSubmit,
    handleConfirmUpdate,
    setToast,
    state,
    setState,
    playlist,
    playlistLoading,
    loading,
    reset,
    setValue
  } = useUpdatePlaylist(playlistId, refetchPlaylists)

  // Генерируем массив полей с учетом роли пользователя
  const getFieldsArray = () => {
    return UPDATE_PLAYLIST_ARRAY.map(field => {
      if (field.id === 'statusPlaylist') {
        return {
          ...field,
          options: [
            { id: 'public', title: 'Публичный' },
            { id: 'private', title: 'Приватный' },
            ...(userRole === 'singer' ? [{ id: 'fromSinger', title: 'От исполнителя' }] : []),
            ...(['admin', 'superAdmin'].includes(userRole) ? [{ id: 'fromAdmin', title: 'От администратора' }] : [])
          ]
        }
      }
      return field
    })
  }

  // Инициализация выбранного статуса после загрузки данных плейлиста
  useEffect(() => {
    if (playlist) {
      const statusOptions = getFieldsArray().find(f => f.id === 'statusPlaylist')?.options
      const initialStatus = statusOptions.find(opt => opt.id === playlist.statusPlaylist)
      setSelectedStatus(initialStatus || null)
    }
  }, [playlist, userRole]) // Добавляем userRole в зависимости

  return (
    <div className={styles.container}>
      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <h2 className={styles.title}>Обновить плейлист</h2>

        <div className={styles.inputsColumn}>
          {getFieldsArray()
            .filter(field => field.gridClass === 'halfWidth')
            .map((field) => (
              <div key={field.id} className={styles.inputWrapper}>
                {field.type === 'dropdown' ? (
                  <>
                    <label className={styles.label}>{field.label}</label>
                    <DropdownList
                      options={field.options}
                      selectedOption={selectedStatus}
                      setSelectedOption={(option) => {
                        setSelectedStatus(option)
                        setValue(field.id, option.id)
                      }}
                      name={field.id}
                      error={errors[field.id]}
                      className={styles.dropdown}
                    />
                    {errors[field.id] && (
                      <p className={styles.errorMessage}>{errors[field.id].message}</p>
                    )}
                  </>
                ) : (
                  <>
                    <InputComponent
                      label={field.label}
                      type={field.type}
                      {...register(field.id, field.validation)}
                      value={watch(field.id) || ''}
                      error={errors[field.id]}
                    />
                    {errors[field.id] && (
                      <p className={styles.errorMessage}>{errors[field.id].message}</p>
                    )}
                  </>
                )}
              </div>
            ))}
        </div>

        <div className={styles.fullWidthSection}>
          {getFieldsArray()
            .filter((field) => field.gridClass === 'fullWidth')
            .map((field) => (
              <div key={field.id} className={styles.inputWrapper}>
                {field.type === 'textarea' && (
                  <label className={styles.textareaLabel}>
                    <span className={styles.textareaPlaceholder}>{field.placeholder}</span>
                    <textarea
                      {...register(field.id, field.validation)}
                      className={styles.textarea}
                      rows={4}
                    />
                  </label>
                )}
              </div>
            ))}
        </div>

        <ButtonComponent
          type="submit"
          className={styles.submitButton}
          fullWidth
          disabled={loading}
        >
          {loading ? 'Обновление...' : 'Обновить плейлист'}
        </ButtonComponent>
      </form>

      <Notification toast={state.toast} setToast={setToast} />

      <ConfirmationModal
        isOpen={state.isModalOpen}
        onClose={() => setState((prev) => ({ ...prev, isModalOpen: false }))}
        onConfirm={handleConfirmUpdate}
        title="Вы уверены, что хотите обновить этот плейлист?"
      />
    </div>
  )
}

export default memo(UpdatePlaylistForm)