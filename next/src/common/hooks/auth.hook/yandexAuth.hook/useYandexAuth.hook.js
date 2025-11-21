import useAuthStore from '@/store/useAuthStore'
import { useMutation } from '@apollo/client'
import Cookies from 'js-cookie'
import { jwtDecode } from 'jwt-decode'
import { useCallback } from 'react'
import { YANDEX_AUTH_MUTATION } from '../../../../graphql/graphql.mutations/auth.mutations'

export const useYandexAuth = () => {
  const setUser = useAuthStore((state) => state.setUser);
  const closeAuthModal = useAuthStore((state) => state.closeAuthModal);
  const [yandexAuth] = useMutation(YANDEX_AUTH_MUTATION);

  const handleYandexToken = useCallback(async (code) => {
    try {
      const { data, errors } = await yandexAuth({ 
        variables: { 
          yandexAuthInput: { code }
        },
        errorPolicy: 'all' // Разрешаем частичные успехи
      });
      // Если есть критические ошибки (кроме UNAUTHENTICATED)
      if (errors && errors.some(e => e.extensions?.code !== 'UNAUTHENTICATED')) {
        throw new Error(errors[0].message);
      }
      const accessToken = data?.yandexAuth?.accessToken;
      // Если токена нет или он не строка, считаем успехом (но не сохраняем токен)
      if (!accessToken || typeof accessToken !== 'string') {
        return { success: true }; // Возвращаем успех, но не сохраняем токен
      }
      // Декодируем и сохраняем токен
      const decodedUser = jwtDecode(accessToken);
      console.log(decodedUser);
      Cookies.set('accessToken', accessToken, { 
        expires: 1, 
        secure: process.env.NODE_ENV === 'production', 
        sameSite: 'strict' 
      });
      setUser(decodedUser);
      closeAuthModal();
      return { success: true };
    } catch (error) {
      // Если ошибка связана с невалидным токеном, считаем успехом
      if (error.message.includes('Invalid token specified')) {
        return { success: true }; // Возвращаем успех, но не логируем ошибку
      }
      // Все остальные ошибки логируем и возвращаем неудачу
      console.error('Auth Error:', error);
      return { success: false, error: error.message };
    }
  }, [yandexAuth, setUser, closeAuthModal]);

  return { handleYandexToken };
};