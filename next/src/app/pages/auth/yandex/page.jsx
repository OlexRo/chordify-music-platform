// pages/auth/yandex.js
'use client';
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useYandexAuth } from '../../../../common/hooks/auth.hook/yandexAuth.hook/useYandexAuth.hook'
import SectionComponent from '../../../../components/container.component/section.component/section.component'
import Notification from '../../../../components/ui.component/ui.notification.component/ui.notification.component'
import './yandex.scss'

export default function YandexAuthCallback() {
  const router = useRouter();
  const { handleYandexToken } = useYandexAuth();
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const processAuth = async () => {
      setLoading(true);
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const error = urlParams.get('error');
      
      if (error) {
        setNotification({ type: 'error', message: `Ошибка авторизации: ${error}` });
        setLoading(false);
        return;
      }
      
      if (code) {
        try {
          const result = await handleYandexToken(code);
          if (result.success) {
            router.push('/');
          } else {
            setNotification({ type: 'error', message: result.error });
          }
        } catch (err) {
          setNotification({ type: 'error', message: err.message || 'Неизвестная ошибка' });
        } finally {
          setLoading(false);
        }
      } else {
        setNotification({ type: 'error', message: 'Код авторизации не получен' });
        setLoading(false);
      }
    };
    processAuth();
  }, [handleYandexToken, router]);

  return (
    <SectionComponent flag={false}>
      <div className="min-h-[700px] h-full flex flex-col justify-center items-center bg-gradient-to-br from-yandex-bg-from to-yandex-bg-to p-4">
        <div className="w-full max-w-md flex flex-col items-center">
          {/* Анимированный логотип Яндекса */}
          <div className="relative mb-8">
            <div className="yandex-loader">
              <div className="yandex-circle"></div>
              <div className="yandex-inner"></div>
            </div>
          </div>

          {/* Текст с анимацией */}
          <h3 className="text-2xl font-medium text-white mb-2 text-center">
            {loading ? (
              <span className="animate-pulse">Авторизация через Яндекс</span>
            ) : (
              "Завершение авторизации"
            )}
          </h3>
          
          <p className="text-yandex-subtext text-center mb-6">
            {loading ? "Пожалуйста, подождите..." : "Проверка данных..."}
          </p>

          {/* Прогресс-бар в стиле Яндекса */}
          {loading && (
            <div className="w-64 h-1.5 bg-yandex-progress-bg rounded-full overflow-hidden">
              <div className="yandex-progress-bar"></div>
            </div>
          )}
        </div>

        {notification && (
          <Notification 
            toast={notification} 
            setToast={setNotification} 
          />
        )}
      </div>
    </SectionComponent>
  );
}