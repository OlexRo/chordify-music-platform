import UpdatePasswordComponent from '@/components/auth.component/auth.component/form.component/update.password.form.component/update.password.form.component'
import UpdateUserForm from '@/components/auth.component/auth.component/form.component/update.user.form.component/update.user.form.component'
import ModalComponent from '@/components/modal.component/modal.component/modal.component'
import UpdateSingerFormComponent from '@/components/object.component/singer.object/singer.form/update.singer.form.component/update.singer.form.component'
import Image from 'next/image'
import { memo, useState } from 'react'
import { FaMicrophone } from "react-icons/fa"
import { MdModeEdit } from "react-icons/md"
import { TbLockPassword } from "react-icons/tb"
// Компонент LogoutButtonComponent
import LogoutButtonComponent from '@/components/ui.component/ui.logout.button.component/ui.logout.button.component'

const SingerProfileComponent = ({ user }) => {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [isUserEditModalOpen, setIsUserEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isSingerEditModalOpen, setIsSingerEditModalOpen] = useState(false);
  
  // Собираем все доступные фотографии в массив
  const photos = [];
  
  if (user.Singer?.[0]?.photoPath) {
    photos.push({
      src: `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${user.Singer[0].photoPath}`,
      alt: 'Фотография исполнителя',
      title: 'Фотография исполнителя'
    });
  }
  
  if (user.photoPath) {
    photos.push({
      src: `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${user.photoPath}`,
      alt: 'Фотография пользователя',
      title: 'Фотография пользователя'
    });
  }
  
  // Если нет фотографий, добавляем заглушку
  if (photos.length === 0) {
    photos.push({
      src: '/assets/images/unknownSong.svg',
      alt: 'Фотография отсутствует',
      title: 'Фотография отсутствует'
    });
  }
  
  const nextPhoto = () => {
    setCurrentPhotoIndex((prevIndex) => 
      prevIndex === photos.length - 1 ? 0 : prevIndex + 1
    );
  };
  
  const prevPhoto = () => {
    setCurrentPhotoIndex((prevIndex) => 
      prevIndex === 0 ? photos.length - 1 : prevIndex - 1
    );
  };

  return (
    <>
      <div className='w-full xl:w-[19%] 2xl:w-[20%] h-[300px] rounded-[10px] bg-surfaceDimmed order-1 lg:order-1'>
        <div className='h-full flex flex-col justify-center items-center'>
          <div className='flex justify-center items-center gap-2 mb-[5px]'>
            <span className='text-dynamicBase'>
              {user.userName}
            </span>
            <MdModeEdit 
              className='cursor-pointer' 
              onClick={() => setIsUserEditModalOpen(true)}
            />
            <TbLockPassword 
              className='cursor-pointer' 
              onClick={() => setIsPasswordModalOpen(true)}
            />
            {user.Singer?.[0] && (
              <FaMicrophone 
                className='cursor-pointer'
                onClick={() => setIsSingerEditModalOpen(true)}
              />
            )}
            <LogoutButtonComponent />
          </div>
          <span className='text-dynamicLite mb-[10px]'>{user.email}</span>
          <div className='flex items-center justify-center gap-4 mb-[10px]'>
            {photos.length > 1 && (
              <button 
                onClick={prevPhoto}
                className='w-[30px] h-[30px] bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition'
              >
              </button>
            )}
            <div className='w-[150px] h-[155px]'>
              <Image
                src={photos[currentPhotoIndex].src}
                alt={photos[currentPhotoIndex].alt}
                title={photos[currentPhotoIndex].title}
                width={250}
                height={250}
                priority
                className='w-[150px] h-[155px] rounded-full border-2 object-cover border-primaryAccent'
              />
            </div>
            {photos.length > 1 && (
              <button 
                onClick={nextPhoto}
                className='w-[30px] h-[30px] bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition'
              >
              </button>
            )}
          </div>
          {(user.Singer?.[0]?.nickName || user.Singer?.[0]?.group) && (
            <div className='flex flex-col justify-center items-center'>
              <span className='text-dynamicBase mb-[5px]'>{(user.Singer[0].nickName || user.Singer?.[0]?.group)}</span>
              <span className='text-center text-dynamicLite'>Ваше имя, сделавшее вас знаменитыми</span>
            </div>
          )}
        </div>
      </div>

      {/* Модальное окно редактирования пользователя */}
      <ModalComponent
        isOpen={isUserEditModalOpen}
        onClose={() => setIsUserEditModalOpen(false)}
      >
        <UpdateUserForm 
          onClose={() => setIsUserEditModalOpen(false)}
        />
      </ModalComponent>

      {/* Модальное окно смены пароля */}
      <ModalComponent
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      >
        <UpdatePasswordComponent 
          onClose={() => setIsPasswordModalOpen(false)}
        />
      </ModalComponent>

      {/* Модальное окно редактирования певца */}
      <ModalComponent
        isOpen={isSingerEditModalOpen}
        onClose={() => setIsSingerEditModalOpen(false)}
      >
        <UpdateSingerFormComponent 
          onClose={() => setIsSingerEditModalOpen(false)}
        />
      </ModalComponent>
    </>
  );
};

export default memo(SingerProfileComponent)