'use client'

import { useUpdateSong } from '@/common/hooks/object.hook/song.hook/useUpdateSong'
import ConfirmationModal from '@/components/modal.component/modal.confirmation.component/modal.confirmation.component'
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FaCheckCircle } from 'react-icons/fa'
import MultiSelectDropdown from '../../../../ui.component/MultiSelectDropdown/MultiSelectDropdown'
import ButtonComponent from '../../../../ui.component/ui.button.component/ui.button.component'
import InputComponent from '../../../../ui.component/ui.input.component/ui.inputComponent'
import DropdownList from '../../../../ui.component/ui.list.dropdown.component/ui.list.dropdown.component'
import Notification from '../../../../ui.component/ui.notification.component/ui.notification.component'
import { UPDATE_SONG_ARRAY } from './update.song.form.array'
import styles from './update.song.form.module.scss'

const UpdateSongForm = ({ songId, onClose, refetchSongs }) => {
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [formData, setFormData] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const fileInputRef = useRef(null)

  const {
    genres,
    albums,
    singers,
    register,
    handleSubmit,
    errors,
    isSingle,
    setIsSingle,
    toast,
    setToast,
    loading,
    onSubmit,
    setValue,
    watch,
    songData,
    photoFile,
    setPhotoFile,
    photoInputRef,
    handlePhotoUpload,
    currentSingerId,
  } = useUpdateSong(songId, refetchSongs)

  const handleConfirmSubmit = useCallback(async () => {
    setShowConfirmation(false)
    if (formData) {
      try {
        await onSubmit({ ...formData, songFile: selectedFile })
        if (onClose) onClose(false)
      } catch (error) {
        console.error('Ошибка при обновлении:', error)
      }
    }
  }, [formData, onSubmit, onClose, selectedFile])

  const handleFormSubmit = useCallback((data) => {
    setFormData(data)
    setShowConfirmation(true)
  }, [])

  const handleFileChange = useCallback((e) => {
    const file = e.target.files?.[0]
    setSelectedFile(file)
    setValue('songPath', file)
  }, [setValue])

  const [selectedGenre, setSelectedGenre] = useState(null)
  const [selectedAlbum, setSelectedAlbum] = useState(null)
  const [isDataLoaded, setIsDataLoaded] = useState(false)


  useEffect(() => {
    if (songData) {
      setValue('titleSong', songData.titleSong || '')
      setValue('releaseDate', songData.releaseDate?.split('T')[0] || '')
      setValue('isSingle', songData.isSingle ?? false)
      setValue('isMat', songData.isMat ?? false)
      setValue('genreId', songData.genreId?.toString() || '')
      setValue('albumId', songData.albumId?.toString() || '')
      setValue('collaboratorIds', songData.Collaborators?.map(c => c.singerId) || [])
      
      // Устанавливаем начальные значения для выбранных жанра и альбома
      if (songData.Genre) {
        setSelectedGenre({ id: songData.Genre.id, title: songData.Genre.titleGenre })
      }
      if (songData.Album && !songData.isSingle) {
        setSelectedAlbum({ id: songData.Album.id, title: songData.Album.titleAlbum })
      }
    }
  }, [songData, setValue])

  const availableCollaborators = useMemo(() => {
    return singers.filter(singer => singer.id !== currentSingerId)
  }, [singers, currentSingerId])

  const formFields = UPDATE_SONG_ARRAY
  const groupedFields = formFields
    .filter(field => field.gridClass === 'halfWidth')
    .reduce((acc, curr, index, arr) => {
      if (index % 2 === 0) acc.push(arr.slice(index, index + 2))
      return acc
    }, [])

  return (
    <div className={styles.container}>
      <form onSubmit={handleSubmit(handleFormSubmit)} className={styles.form}>
        <h2 className={styles.title}>Редактирование песни</h2>
        <div className={styles.gridContainer}>
          {groupedFields.map((group, i) => (
            <div key={`group-${i}`} className={styles.gridRow}>
              {group.map(field => (
                <div key={`field-${field.id}`} className={styles.inputWrapper}>
                  {field.type === 'dropdown' ? (
                    <div className='mb-[30px]'>
                      <label className={styles.label}>{field.label}</label>
                      <DropdownList
                        options={field.id === 'genreId' ? genres : albums}
                        selectedOption={field.id === 'genreId' ? selectedGenre : selectedAlbum}
                        setSelectedOption={(option) => {
                          if (field.id === 'genreId') {
                            setSelectedGenre(option)
                          } else {
                            setSelectedAlbum(option)
                          }
                          setValue(field.id, option?.id || null)
                        }}
                        name={field.id}
                        error={errors[field.id]}
                        disabled={field.id === 'albumId' && isSingle}
                        className={`${styles.dropdown} ${
                          field.id === 'albumId' && isSingle ? styles.disabled : ''
                        }`}
                      />
                      {errors[field.id] && (
                        <p className={styles.errorMessage}>{errors[field.id].message}</p>
                      )}
                    </div>
                  ) : field.type === 'multiselect' ? (
                    <div className='mb-[30px]'>
                      <label className={styles.label}>{field.label}</label>
                      <MultiSelectDropdown
                        options={availableCollaborators.map(s => ({ 
                          id: s.id, 
                          title: s.nickName 
                        }))}
                        selectedOptions={
                          (watch('collaboratorIds') || [])
                            .map(id => ({
                              id,
                              title: availableCollaborators.find(c => c.id === id)?.nickName || ''
                            }))
                            .filter(opt => opt.title)
                        }
                        onChange={(selected) => {
                          const newIds = selected.map(opt => opt.id)
                          setValue('collaboratorIds', newIds, {
                            shouldValidate: true,
                            shouldDirty: true,
                            shouldTouch: true
                          })
                        }}
                        placeholder="Выберите соавторов"
                      />
                      {errors[field.id] && (
                        <p className={styles.errorMessage}>{errors[field.id].message}</p>
                      )}
                    </div>
                  ) : field.type === 'date' ? (
                    <label className={styles.dateLabel}>
                      <span className={styles.dateLabelText}>{field.label}</span>
                      <InputComponent
                        type={field.type}
                        max={new Date().toISOString().split('T')[0]}
                        {...register(field.id, field.validation)}
                        error={errors[field.id]}
                        value={watch(field.id) || ''}
                      />
                    </label>
                  ) : field.type === 'checkbox-group' ? (
                    <div className={styles.checkboxGroup}>
                      {field.checkboxes.map(checkbox => (
                        <label key={`checkbox-${checkbox.id}`} className={styles.checkboxLabel}>
                          <input
                            type="checkbox"
                            {...register(checkbox.id)}
                            onChange={e => {
                              if (checkbox.id === 'isSingle') {
                                setIsSingle(e.target.checked)
                              }
                              setValue(checkbox.id, e.target.checked)
                            }}
                            className={styles.checkboxInput}
                          />
                          <span className={styles.checkboxCustom}>{checkbox.label}</span>
                        </label>
                      ))}
                    </div>
                  ) : field.type === 'file' ? (
                    <>
                      <label>
                        <input
                          type="file"
                          accept="audio/*"
                          onChange={handleFileChange}
                          ref={fileInputRef}
                          className={styles.hiddenFileInput}
                        />
                        <span className={styles.fileCustomInput}>
                          {selectedFile?.name || songData?.songPath}
                        </span>
                        {selectedFile && (
                          <div key={`file-added-${field.id}`} className={styles.fileAdded}>
                            <FaCheckCircle className={styles.checkIcon} />
                            <span>Новый файл выбран</span>
                          </div>
                        )}
                      </label>
                    </>
                  ) : (
                    <InputComponent
                      label={field.label}
                      {...register(field.id, field.validation)}
                      error={errors[field.id]}
                      value={watch(field.id) || ''}
                      className='mt-[45px]'
                    />
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className={styles.photoUploadContainer}>
            <label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                ref={photoInputRef}
                className={styles.hiddenFileInput}
              />
              <span className={styles.fileCustomInput}>
                {photoFile?.name || songData?.photoPath || 'Выберите файл'}
              </span>
            </label>
          
          {photoFile && (
            <ButtonComponent
              onClick={handlePhotoUpload}
              className={styles.uploadPhotoButton}
              loading={loading}
            >
              Загрузить фото
            </ButtonComponent>
          )}
          
          {photoFile && (
            <div className={styles.fileAdded}>
              <FaCheckCircle className={styles.checkIcon} />
              <span>Новый файл выбран</span>
            </div>
          )}
        </div>

        <div className={styles.buttonsContainer}>
          <ButtonComponent
            type="submit"
            className={styles.submitButton}
            loading={loading}
          >
            {loading ? 'Сохранение...' : 'Сохранить изменения'}
          </ButtonComponent>
        </div>
      </form>

      <ConfirmationModal
        isOpen={showConfirmation}
        onClose={() => setShowConfirmation(false)}
        onConfirm={handleConfirmSubmit}
        title="Подтвердите сохранение изменений"
        confirmText="Сохранить"
        cancelText="Отмена"
      />

      <Notification toast={toast} setToast={setToast} />
    </div>
  )
}

export default memo(UpdateSongForm)