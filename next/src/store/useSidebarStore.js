// Функция для создания хранилища состояния
import { create } from 'zustand'

export const useSidebarStore = create((set) => ({
  isCollapsed: true, // Флаг, указывающий, свернута ли боковая панель
  isLgScreen: false, // Флаг, указывающий, является ли экран большим
  activeIndex: 0, // Индекс активного элемента в боковой панели

  // Функция для установки активного элемента по индексу
  setActiveIndex: (index) => set({ activeIndex: index }),

  // Функция для переключения состояния свернутости боковой панели
  toggleSidebar: () => set((state) => ({ isCollapsed: !state.isCollapsed })),

  // Функция для установки размера экрана и автоматического сворачивания боковой панели на больших экранах
  setScreenSize: (isLg) => set((state) => ({
    isLgScreen: isLg, // Обновление флага размера экрана
    isCollapsed: isLg ? true : state.isCollapsed, // Если экран большой, сворачиваем панель
  })),
}));
