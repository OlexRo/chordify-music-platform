'use client'

import { useSidebarAdaptedStore } from '@/store/useSidebarAdaptedStore'
import { ApolloProvider } from '@apollo/client/react/context'
import { Montserrat } from 'next/font/google'
import AuthComponent from '../components/auth.component/auth.component/auth.component'
import BlockedUserCheck from '../components/object.component/user.object/BlockedUserCheck'
import AvatarSectionComponent from '../components/simple.component/avatar.section.component/avatar.section.component'
import FooterComponent from '../components/smart.component/footer.component/footer.component'
import MusicBarComponent from '../components/smart.component/music.bar.component/music.bar.component'
import SidebarAdaptedComponent from '../components/smart.component/sidebar.adapted.component/sidebar.adapted.component'
import SidebarComponent from '../components/smart.component/sidebar.component/sidebar.component'
import client from '../graphql/apollo.client'
import '../styles/globals.scss'
// Hook-zustand для работы с глобальным состоянием авторизированного пользователя
import useAuthStore from '@/store/useAuthStore'
import { useMemo } from 'react'

const montserrat = Montserrat({
  subsets: ['latin', 'cyrillic'], 
  weight: ['400', '500', '600', '700'], 
  variable: '--font-montserrat', 
})

export default function RootLayout({ children }) {
  const { isVisible } = useSidebarAdaptedStore();

  // Получаем данные пользователя из хранилища
  const { user } = useAuthStore()

  // Получение состояния из Zustand
  const { openAuthModal } = useAuthStore()

  // Мемоизируем ID пользователя
  const userId = useMemo(() => user?.id, [user])

  return (
    <html lang='ru' className={montserrat.className}>
      <head>
        <link rel="icon" type="image/png" href="/assets/favicon/favicon-96x96.png" sizes="96x96" />
        <link rel="icon" type="image/svg+xml" href="/assets/favicon/favicon.svg" />
        <link rel="shortcut icon" href="/assets/favicon/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/assets/favicon/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-title" content="MyWebSite" />
        <link rel="manifest" href="/assets/favicon/site.webmanifest" />
      </head>
      <body className='h-screen w-full flex custom-scrollbar'>
        <ApolloProvider client={client}>
          <AuthComponent />
          <BlockedUserCheck>
            <SidebarComponent/>
            <div className='w-full flex flex-col relative'>
              <main>
                {children}
                <FooterComponent/>
              </main>
              <MusicBarComponent />
              <div className='h-[80px] flex sm:hidden'></div>
              
              {/* Аватар будет показываться только когда адаптивный сайдбар виден */}
                <div className="fixed top-10 left-6 z-50 flex sm:hidden">
                  <AvatarSectionComponent 
                    isCollapsed={true} 
                    onClick={() => {openAuthModal('register')}} 
                    userId={userId}
                  />
                </div>
              <SidebarAdaptedComponent />
            </div>
          </BlockedUserCheck>
        </ApolloProvider>
      </body>
    </html>
  )
}