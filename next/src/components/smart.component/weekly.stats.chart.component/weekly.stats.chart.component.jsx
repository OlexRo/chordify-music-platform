'use client'

// Hooks и компоненты из react
import { memo } from 'react'
// Компоненты для графика
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
// Hook для отображения графика
import { useWeeklyStats } from './useWeeklyStats'
import styles from './weekly.stats.chart.module.scss'

// Компонент для отображения графика
const WeeklyStatsDashboard = () => {
  
  // Получение данных статистики, состояния загрузки и общей статистики
  const { chartData, isLoading, stats } = useWeeklyStats()

  // Отображение состояния загрузки
  if (isLoading) return <div className='text-center py-10'>Загрузка данных...</div>
  
  // Компонент для отображения карточки статистики
  const StatCard = ({ title, value, color }) => (
    <div className='flex justify-center items-center gap-3'>
      <h4 className='text-dynamicLite hidden lg:flex'>{title}</h4>
      <div className={`w-3 h-3 rounded-full ${color} mr-2`}/>
    </div>
  )

  return (
    <div className={styles.statsChart}>
      <div className={styles.container}>
        <div className={styles.chartContainer}>
          <div className={styles.header}>
            <h3 className='ml-[30px]'>Ваша визуальна статистика</h3>
            <div className={styles.legend}>
              <StatCard title='Скачивания' color='bg-indigo-500' />
              <StatCard title='Лайки' color='bg-emerald-500' />
              <StatCard title='Дизлайки' color='bg-amber-500' />
              <StatCard title='Альбомы' color='bg-pink-500' />
            </div>
          </div>
          <div className={styles.chartContainer}>
            <ResponsiveContainer width='100%' height='100%'>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray='3 3' vertical={false} />
                <XAxis dataKey='name' axisLine={false} tickLine={false} tick={{ fill: '#FFFFFF' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#FFFFFF' }} ticks={[0, 20, 40, 60, 80, 100, 120]} domain={[0, 120]} />
                <Tooltip />
                <Bar dataKey='Скачивания' fill='#4F46E5' radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey='Лайки' fill='#10B981' radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey='Дизлайки' fill='#F59E0B' radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey='Альбомы' fill='#EC4899' radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}

export default memo(WeeklyStatsDashboard)