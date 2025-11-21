import { useMutation, useQuery } from '@apollo/client'
import { useState } from 'react'
import { CREATE_BLOCK_USER, DELETE_BLOCK_USER } from '../../../../graphql/graphql.mutations/user.mutation'
import { FIND_ALL_BLOCKED_USER, GET_ALL_MESSAGE_USER, GET_ALL_USERS } from '../../../../graphql/graphql.queries/user.query'

export const useUserActions = (userId, BlockedUser, refetchMessages) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const isBlocked = BlockedUser?.length > 0;
  const blockId = isBlocked ? BlockedUser[0]?.id : null;
  const [createBlock] = useMutation(CREATE_BLOCK_USER, {
    refetchQueries: [
      { query: GET_ALL_USERS },
      { query: FIND_ALL_BLOCKED_USER } // Добавляем этот запрос
    ],
    awaitRefetchQueries: true
  });
  const [deleteBlock] = useMutation(DELETE_BLOCK_USER, {
    refetchQueries: [
      { query: GET_ALL_USERS },
      { query: FIND_ALL_BLOCKED_USER } // Добавляем этот запрос
    ],
    awaitRefetchQueries: true
  });

  const { refetch: refetchUsers } = useQuery(GET_ALL_USERS);

  const handleBlockToggle = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      if (isBlocked) {
        if (!blockId) {
          throw new Error('ID блокировки не найден');
        }
        await deleteBlock({
          variables: { 
            id: parseInt(blockId) 
          }
        });
      } else {
        await createBlock({
          variables: {
            input: {
              userId: parseInt(userId)
            }
          }
        });
      }
      await refetchUsers()
      await refetchMessages();
    } catch (error) {
      console.error('Error toggling block:', error);
      alert(error.message || 'Произошла ошибка при изменении статуса блокировки');
    } finally {
      setIsProcessing(false);
    }
  };
  return {
    isProcessing,
    isBlocked,
    handleBlockToggle
  };
};

export const useUserMessages = () => {
  return useQuery(GET_ALL_MESSAGE_USER);
};