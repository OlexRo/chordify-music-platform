'use client'

import { memo, useEffect } from 'react'
import { FaCheckCircle, FaUpload } from 'react-icons/fa'

import ConfirmationModal from '@/components/modal.component/modal.confirmation.component/modal.confirmation.component'
import ButtonComponent from '@/components/ui.component/ui.button.component/ui.button.component'
import InputComponent from '@/components/ui.component/ui.input.component/ui.inputComponent'
import Notification from '@/components/ui.component/ui.notification.component/ui.notification.component'

import { useUpdateAlbum } from '@/common/hooks/object.hook/album.hook/useUpdateAlbum'

import { UPDATE_ALBUM_ARRAY } from './form.update.album.array'
import styles from './form.update.album.module.scss'

// Компонент обновления альбома
const UpdateAlbumForm = ({ albumId, refetchAlbums }) => {
	const {
		register,
		handleSubmit,
		errors,
		watch,
		file,
		fileInputRef,
		onSubmit,
		handleConfirmUpdate,
		setToast,
		state,
		setState,
		album,
		albumLoading,
		loading: updateLoading,
		reset
	} = useUpdateAlbum(albumId, refetchAlbums)
	
	// Обновляем значения формы, когда приходят данные альбома
	useEffect(() => {
		if (album) {
			reset({
				titleAlbum: album?.titleAlbum || '',
				releaseDate: album?.releaseDate?.split('T')[0] || '',
				descriptionAlbum: album?.descriptionAlbum || '',
			})
		}
	}, [album, reset])
	
	if (albumLoading) return <div>Загрузка данных альбома...</div>
	if (!album) return <div>Альбом не найден</div>
	
	return (
		<div className={styles.container}>
			<form
				onSubmit={handleSubmit(onSubmit)}
				className={styles.form}
			>
				<h2 className={styles.title}>Обновить альбом</h2>
				
				{/* Поля с классом halfWidth */}
				<div className={styles.inputsColumn}>
					{UPDATE_ALBUM_ARRAY.filter(field => field.gridClass === 'halfWidth').map(field => (
						<div key={field.id} className={styles.inputWrapper}>
							{field.type === 'date' ? (
								<label className={styles.dateLabel}>
									<span className={styles.dateLabelText}>{field.label}</span>
									<InputComponent
										type={field.type}
										{...register(field.id, field.validation)}
										value={watch(field.id) || ''}
									/>
								</label>
							) : (
								<>
									<InputComponent
										label={field.label}
										max={new Date().toISOString().split('T')[0]}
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
				
				{/* Поля с классом fullWidth */}
				<div className={styles.fullWidthSection}>
					{UPDATE_ALBUM_ARRAY.filter(f => f.gridClass === 'fullWidth').map(field => (
						<div key={field.id} className={styles.inputWrapper}>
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
											{fileInputRef.current?.files?.[0]?.name || 'Выберите новое изображение'}
                    </span>
									</label>
									
									{file?.length > 0 && (
										<div className={styles.fileAdded}>
											<FaCheckCircle className={styles.checkIcon} />
											<span>Файл добавлен</span>
										</div>
									)}
								</>
							) : null}
						</div>
					))}
				</div>
				
				<ButtonComponent
					type="submit"
					className={styles.submitButton}
					fullWidth
					disabled={updateLoading}
				>
					{updateLoading ? 'Обновление...' : 'Обновить альбом'}
				</ButtonComponent>
			</form>
			
			<Notification toast={state.toast} setToast={setToast} />
			
			<ConfirmationModal
				isOpen={state.isModalOpen}
				onClose={() => setState((prev) => ({ ...prev, isModalOpen: false }))}
				onConfirm={handleConfirmUpdate}
				title="Вы уверены, что хотите обновить этот альбом?"
			/>
		</div>
	)
}

export default memo(UpdateAlbumForm)
