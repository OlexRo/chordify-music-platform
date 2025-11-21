// Импорт React и memo для оптимизации компонента
import { memo } from 'react'
// Хук для добавления песни в плейлист
import { useAddSongToPlaylist } from '@/common/hooks/object.hook/playlist.hook/useAddSongToPlaylist.hook'
// Компонент кнопки
import ButtonComponent from '@/components/ui.component/ui.button.component/ui.button.component'
// Компонент выпадающего списка
import DropdownList from '@/components/ui.component/ui.list.dropdown.component/ui.list.dropdown.component'
// Компонент уведомлений
import Notification from '@/components/ui.component/ui.notification.component/ui.notification.component'
// Компонент модального окна подтверждения
import ConfirmationModal from '@/components/modal.component/modal.confirmation.component/modal.confirmation.component'
// Стили компонента
import styles from './create.playlistSongs.form.module.scss'

// Компонент формы добавления песни в плейлист
const CreatePlaylistSongsForm = ({ playlistId, onClose }) => {
  
  // Получение данных и методов из хука добавления песни в плейлист
  const {
    handleSubmit, // функция-обертка для submit
    errors, // объект с ошибками валидации
    songsLoading, // состояние загрузки списка песен
    mutationLoading, // состояние загрузки мутации
    songOptions, // список песен для выбора
    selectedSong, // выбранная песня
    setSelectedSong, // функция выбора песни
    isModalOpen, // флаг открытия модального окна
    toast, // состояние уведомления
    onSubmit, // функция обработки отправки формы
    handleConfirmAdd, // функция подтверждения добавления
    setToast, // функция управления уведомлениями
    setIsModalOpen // функция управления состоянием модального окна
  } = useAddSongToPlaylist(playlistId, onClose)
  
  return (
    <div className={styles.container}>
      {/* Форма добавления песни */}
      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <h2 className={styles.title}>Добавить песню в плейлист</h2>
        
        {/* Поле выбора песни */}
        <div className={styles.inputWrapper}>
          <label className={styles.label}>Песня</label>
          <DropdownList
            options={songOptions} // список доступных песен
            selectedOption={selectedSong} // выбранная песня
            setSelectedOption={setSelectedSong} // функция выбора песни
            name="songId" // имя поля формы
            error={errors.songId} // ошибка валидации
            disabled={songsLoading} // блокировка во время загрузки
            className={styles.dropdown} // класс стилей
            placeholder="Выберите песню"
          />
          {/* Отображение ошибки валидации */}
          {errors.songId && (
            <p className={styles.errorMessage}>{errors.songId.message}</p>
          )}
        </div>
        
        {/* Кнопки формы */}
        <div className={styles.buttonsContainer}>
          {/* Кнопка отмены */}
          <ButtonComponent
            type="button"
            variant="outlined"
            onClick={onClose}
            className={styles.cancelButton}
          >
            Отмена
          </ButtonComponent>
          {/* Кнопка отправки формы */}
          <ButtonComponent
            type="submit"
            disabled={mutationLoading || songsLoading}
            className={styles.submitButton}
          >
            {mutationLoading ? 'Добавление...' : 'Добавить'}
          </ButtonComponent>
        </div>
      </form>
      
      {/* Компонент уведомлений */}
      <Notification
        toast={toast}
        setToast={setToast}
      />
      
      {/* Модальное окно подтверждения */}
      <ConfirmationModal
        isOpen={isModalOpen} // состояние видимости модального окна
        onClose={() => setIsModalOpen(false)} // функция закрытия
        onConfirm={handleConfirmAdd} // функция подтверждения
        title="Вы уверены, что хотите добавить эту песню в плейлист?"
      />
    </div>
  )
}

export default memo(CreatePlaylistSongsForm)