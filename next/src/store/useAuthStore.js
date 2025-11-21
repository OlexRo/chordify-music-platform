// Функция для создания хранилища состояния
import { create } from 'zustand'

// Создание Zustand хранилища
const useAuthStore = create((set) => ({
  user: null, // Изначально нет пользователя
  isOpenAuthModal: false, // Модальное окно закрыто
  authModal: 'login', // Изначально отображается окно для входа

  // Установка пользователя
  setUser: (userData) => set({ user: userData }),

  // Очистка данных пользователя
  clearUser: () => set({ user: null }),

  // Открытие модального окна
  openAuthModal: (type) => {
    set({ isOpenAuthModal: true, authModal: type })
  },

  // Закрытие модального окна
  closeAuthModal: () => {
    set({ isOpenAuthModal: false })
  },

  // Переключение состояния модального окна
  toggleAuthModal: () => set((state) => ({ isOpenAuthModal: !state.isOpenAuthModal })),
}))

export default useAuthStore
