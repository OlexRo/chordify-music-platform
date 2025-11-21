'use client';

import { LockClosedIcon, LockOpenIcon } from '@heroicons/react/24/outline'
import Image from 'next/image'
import { memo } from 'react'
import { useUserActions, useUserMessages } from '../../../../common/hooks/object.hook/user.hook/useUserMassage'
import RoleDropdown from '../../../ui.component/RoleDropdown'
import styles from './user.component.module.scss'

const UserComponent = ({
    index,
    photoUser,
    userName,
    singerName,
    role,
    userId,
    BlockedUser,
    currentUserRole 
  }) => {

  const { refetch: refetchMessages } = useUserMessages();
  
  const { isProcessing, isBlocked, handleBlockToggle } = useUserActions(
    userId, 
    BlockedUser, 
    refetchMessages
  );

  // Добавьте эту функцию в UserComponent
  const getRoleStyles = (role) => {
    switch(role) {
      case 'user':
        return {
          borderColor: '#2A7D71',
          backgroundColor: 'rgba(42, 125, 113, 0.08)'
        }
      case 'admin':
        return {
          borderColor: '#548AFD',
          backgroundColor: 'rgba(84, 137, 253, 0.11)'
        }
      case 'singer':
        return {
          borderColor: '#FFBB5A',
          backgroundColor: 'rgba(255, 187, 90, 0.18)'
        }
      case 'superAdmin':
        return {
          borderColor: '#FF6665',
          backgroundColor: 'rgba(255, 102, 101, 0.19)'
        }
      default:
        return {
          borderColor: '#2A7D71',
          backgroundColor: 'rgba(42, 125, 113, 0.08)'
        }
    }
  }

    // Функция для перевода ролей
  const translateRole = (role) => {
    switch(role) {
      case 'user':
        return 'пользователь';
      case 'singer':
        return 'певец';
      case 'admin':
        return 'админ';
      case 'superAdmin':
        return 'супер-админ';
      default:
        return role;
    }
  };

  console.log(translateRole(role))

  return (
    <div className={styles.container}>
      <div className={styles.userInfo}>
        <span className={styles.index}>{index}</span>
        <div className='w-[50px] h-[50px]'>
          <Image
            src={photoUser 
              ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${photoUser}` 
              : '/assets/images/unknownUser.svg'
            }
            alt={userName}
            title={singerName}
            width={250}
            height={250}
            priority
            className={styles.avatar}
          />
        </div>
      </div>
      <span className={styles.userName}>{userName}</span>
      {currentUserRole === 'superAdmin' ? (
        <RoleDropdown userId={userId} currentRole={role} />
      ) : (
        <span 
          className="border-2 w-[110px] text-center rounded-[20px] px-[10px] py-[2px] text-dynamicLite"
          style={{
            borderColor: getRoleStyles(role).borderColor,
            backgroundColor: getRoleStyles(role).backgroundColor
          }}
        >
          {translateRole(role)}
        </span>
      )}
      <span className={styles.banStatus}>
        {isBlocked ? 'В блоке' : 'Не в блоке'}
      </span>
      {role !== 'superAdmin' ? (
        <button 
          onClick={handleBlockToggle}
          disabled={isProcessing || role === 'superAdmin'}
          className={styles.blockButton}
          title={isBlocked ? 'Разблокировать' : 'Заблокировать'}
        >
          {isBlocked ? (
            <LockClosedIcon className={`${styles.lockIcon} ${styles.lockClosed}`} />
          ) : (
            <LockOpenIcon className={`${styles.lockIcon} ${styles.lockOpen}`} />
          )}
        </button>
      ) : (
        <div className={styles.blockButton} title="Нельзя заблокировать супер-админа">
          <LockOpenIcon 
            className={`${styles.lockIcon} ${styles.lockOpen}`} 
            style={{ opacity: 0.5, cursor: 'not-allowed' }} 
          />
        </div>
      )}
    </div>
  );
};

export default memo(UserComponent);