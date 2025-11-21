import useAuthStore from '@/store/useAuthStore'
import { useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import CreateMessageForm from '../../../components/object.component/user.object/user.form/form.create.message'
import { FIND_ALL_BLOCKED_USER, FIND_BY_ID_BLOCKED_USER } from '../../../graphql/graphql.queries/user.query'

const BlockedUserCheck = ({ children }) => {
  const { user: authUser, clearUser } = useAuthStore()
  const userId = authUser?.id
  const router = useRouter()
  const [showForm, setShowForm] = useState(true)

  // Запрос статуса блокировки с автообновлением
  const { data: blockedUsersData, loading: blockedLoading, error: blockedError } = useQuery(FIND_ALL_BLOCKED_USER, {
    skip: !userId,
    fetchPolicy: 'network-and-cache',
    pollInterval: 5000,
  })

  // Запрос сообщений пользователя с автообновлением
  const { data: messagesData, loading: messagesLoading, startPolling, stopPolling } = useQuery(FIND_BY_ID_BLOCKED_USER, {
    skip: !userId,
    variables: { userId },
    fetchPolicy: 'network-and-cache'
  })

  // Автоматическое управление опросом
  useEffect(() => {
    if (userId) {
      startPolling(5000)
      return () => stopPolling()
    }
  }, [userId, startPolling, stopPolling])

  // Проверка блокировки
  const isBlocked = blockedUsersData?.findAllBlockedUsers?.some(
    blockedUser => blockedUser.User?.id === userId
  )

  // Проверка существующих сообщений
  const hasExistingMessages = messagesData?.findMessagesByUserId?.length > 0

  // Динамическое управление формой
  useEffect(() => {
    setShowForm(!hasExistingMessages)
  }, [hasExistingMessages])

  const handleLogout = async () => {
    Cookies.remove('accessToken')
    await clearUser()
    window.location.href = '/'
  }

  if (!userId) return <>{children}</>

  if (blockedLoading || messagesLoading) return (
    <div className="flex justify-center items-center min-h-screen bg-gray-900">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
    </div>
  )

  if (blockedError) return (
    <div className="text-red-400 text-center p-4 bg-gray-800 rounded-lg max-w-md mx-auto mt-10">
      Ошибка при проверке статуса пользователя
    </div>
  )

  return isBlocked ? (
    <div className="w-full flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black px-4 py-12">
      <div className="max-w-md w-full bg-gray-800 rounded-2xl shadow-2xl overflow-hidden p-8 animate-fade-in border border-gray-700/50 hover:border-gray-700 transition-all duration-300 relative">
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-red-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        <div className="relative z-10">
          <div className="text-center mb-8">
            <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-red-900/20 mb-4 animate-bounce-in">
              <svg 
                className="h-12 w-12 text-red-400 animate-pulse" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={1.5} 
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
                />
              </svg>
            </div>
            
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-red-400 to-purple-400 bg-clip-text text-transparent mb-3 animate-title-slide">
              Доступ ограничен
            </h1>
            
            <p className="text-gray-400/90 mt-4 leading-relaxed font-light text-sm md:text-base animate-text-fade">
              {hasExistingMessages 
                ? "Ваше обращение уже получено. Мы рассмотрим его в течение 24 часов."
                : "Ваш аккаунт был временно заблокирован. Если это ошибка, отправьте обращение администратору."}
            </p>
          </div>

          <div className="space-y-6">
            {/* Динамическое отображение формы */}
            {showForm && <CreateMessageForm onSuccess={() => setShowForm(false)} />}
            
            <div className="flex justify-center animate-button-rise">
              <button 
                type='button'
                onClick={handleLogout}
                className="px-5 py-2.5 text-sm font-medium flex items-center gap-2 border border-red-400/30 hover:border-red-400/50 bg-red-400/10 hover:bg-red-400/20 text-red-300 hover:text-red-200 transition-all duration-200 rounded-xl"
              >
                <svg 
                  className="w-4 h-4" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" 
                  />
                </svg>
                Выйти из системы
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  ) : (
    <>{children}</>
  )
}

export default BlockedUserCheck