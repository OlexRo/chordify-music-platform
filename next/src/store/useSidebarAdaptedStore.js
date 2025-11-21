// Функция для создания хранилища состояния
import { create } from 'zustand'

export const useSidebarAdaptedStore = create((set) => ({
  isCollapsed: true, // Флаг, указывающий, свернута ли боковая панель
  isLgScreen: false, // Флаг, указывающий, является ли экран большим
  activeIndex: 0, // Индекс активного элемента в боковой панели

  // Функция для установки активного элемента по индексу
  setActiveIndex: (index) => set({ activeIndex: index }),
}));
