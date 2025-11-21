// Функция для создания хранилища состояния
import { create } from 'zustand'

// Создание Zustand хранилища
export const useModalStore = create((set) => ({
  isModalOpen: false, // Изначально модальное окно закрыто
  openModal: () => set({ isModalOpen: true }), // Открываем модальное окно
  closeModal: () => set({ isModalOpen: false }), // Закрываем модальное окно
}))
