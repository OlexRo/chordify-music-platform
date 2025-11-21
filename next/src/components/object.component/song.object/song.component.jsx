'use client'

import { useHandlePlay } from '@/common/hooks/object.hook/song.hook/useHandlePlay'
import { useSongEffects } from '@/common/hooks/object.hook/song.hook/useSongEffects'
import { useSongQueries } from '@/common/hooks/object.hook/song.hook/useSongQueries'
import { useToggleDislike } from '@/common/hooks/object.hook/song.hook/useToggleDislike'
import { useToggleFavorite } from '@/common/hooks/object.hook/song.hook/useToggleFavorite'
import { GET_DOWNLOAD_SONG } from '@/graphql/graphql.queries/download.query'
import useAuthStore from '@/store/useAuthStore'
import { useQuery } from '@apollo/client'
import Image from 'next/image'
import { memo, useEffect, useState } from 'react'
import { BiDotsVerticalRounded } from 'react-icons/bi'
import { FaHeart, FaRegHeart } from 'react-icons/fa'
import { TbCircleLetterEFilled } from 'react-icons/tb'
import SongMenuComponent from '../../smart.component/song.menu.component/song.menu.component'
import Notification from '../../ui.component/ui.notification.component/ui.notification.component'
// GraphQL-запрос для текущего пользователя
import { GET_CURRENT_USER } from '../../../graphql/graphql.queries/user.query'
import styles from './song.module.scss'

const SongComponent = ({
    song,
    playlist,
    index,
    image,
    filePath,
    title,
    singer,
    singerId,
    isMat,
    children,
    hideFavorite = false
  }) => {

  const { user: userAuth } = useAuthStore()
  const userId = userAuth?.id

  // Получаем пользователя из GET_CURRENT_USER
  const { loading, error, data } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    skip: !userId,
  })

  const user = data?.user

  const isAdmin = user?.role === 'admin' || user?.role === 'superAdmin';
  
  const [state, setState] = useState({
    toast: null,
    songState: {
      isFavorite: false,
      isDisliked: false,
      duration: null,
      isPlaying: false,
    },
    isOpenModal: false,
    isDownloaded: false,
    statusSong: song?.statusSong || false,
  })

  useEffect(() => {
    // Если альбом заблокирован, блокируем и песню
    if (song?.Album?.statusAlbum === false) {
      setState(prev => ({
        ...prev,
        statusSong: false
      }));
    } else {
      setState(prev => ({
        ...prev,
        statusSong: song?.statusSong || false
      }));
    }
  }, [song?.statusSong, song?.Album?.statusAlbum]);

  const { likeData, refetchLikes, dislikeData, refetchDislikes, refetchHistory, refetchSongs } = useSongQueries()

  const handlePlay = useHandlePlay(song, playlist, userId, refetchHistory)

  const handleClick = (e) => {
    if (state?.statusSong) {
      return;
    }
    handlePlay(e);
  };

  const handleToggleFavorite = useToggleFavorite()
  const handleToggleDislike = useToggleDislike()

  useSongEffects(filePath, song, likeData, dislikeData, setState)

  const toggleFavorite = async () => {
    if (!state?.songState) {
      console.error('songState is not available');
      return;
    }
    await handleToggleFavorite(song, userId, state.songState, refetchLikes, refetchDislikes, setState);
  }

  const toggleDislike = async () => {
    if (!state?.songState) {
      console.error('songState is not available');
      return;
    }
    await handleToggleDislike(song, userId, state.songState, refetchLikes, refetchDislikes, setState);
  }

  const { data: downloadData } = useQuery(GET_DOWNLOAD_SONG, {
    variables: { userId: userId },
    skip: !userId
  })

  useEffect(() => {
    if (downloadData?.findAllDownload) {
      const isSongDownloaded = downloadData.findAllDownload.some(
        download => download.songId === song.id && download.flag
      )
      setState(prev => ({...prev, isDownloaded: isSongDownloaded}))
    }
  }, [downloadData, song.id])

  useEffect(() => {
    setState(prev => ({
      ...prev,
      statusSong: song?.statusSong || false
    }));
  }, [song?.statusSong]);

  const getSingersString = (mainSinger, collaborators) => {
    if (!collaborators || collaborators.length === 0) {
      return mainSinger;
    }
    
    const collaboratorNames = collaborators.map(c => c.singerName);
    return `${mainSinger}, ${collaboratorNames.join(', ')}`;
  };

  return (
    <div className={styles.songContainer} onClick={handleClick}>
      <div className={styles.songInfo}>
        <span className={styles.songIndex}>
          {index}
        </span>
        <Image
          src={image 
            ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${image}` 
            : '/assets/images/unknownSong.svg'}
          alt={title}
          title={title}
          width={250}
          height={250}
          priority
          className={styles.songImage}
        />
        <div className={styles.songDetails}>
          <div className={styles.songTitle}>
            <div>{title}</div>
            {isMat && <TbCircleLetterEFilled />}
            {state?.statusSong &&
              <div className={styles.songStatus}>
                {state?.statusSong ? 'Заблокирована' : ''}
              </div>
            }
          </div>
          <span className={styles.songSinger}>
            {getSingersString(singer, song?.Collaborators)}
          </span>
          {state?.songState?.isDisliked && (<span className={styles.songDisliked}>Не нравится</span>)}
        </div>
      </div>

      <div className={styles.songControls}>
        <span className={styles.songDuration}>
          {state?.songState?.duration}
        </span>

        {(!state?.statusSong && !hideFavorite) ? (
          <span
            onClick={(e) => {
              e.stopPropagation()
              toggleFavorite().catch(err => console.log(`Ошибка вывода ${err}`))
            }}
            className={styles.favoriteIcon}
          >
            {state?.songState?.isFavorite 
              ? (<FaHeart size={22} className={styles.favoriteIconActive} />) 
              : (<FaRegHeart size={22} />)}
          </span>
        ) : !hideFavorite && <div className={styles.favoriteIcon}><FaRegHeart size={22}/></div>}

        <Notification toast={state?.toast} setToast={setState} />
        
        {(isAdmin || !state?.statusSong) ? (
          <SongMenuComponent
            song={song}
            singerId={singerId}
            userId={userId}
            refetchHistory={refetchHistory}
            refetchSongs={refetchSongs}
            setToast={setState}
            songState={state.songState}
            toggleDislike={toggleDislike}
            toggleFavorite={toggleFavorite}
            isOpenModal={state?.isOpenModal}
            setIsOpenModal={(isOpen) => setState(prev => ({...prev, isOpenModal: isOpen}))}
            children={children}
            isAuthenticated={!!user}
            currentStatus={state.statusSong}
            onStatusChange={(newStatus) => setState(prev => ({...prev, statusSong: newStatus}))}
          />
        ) :  <div className={styles.menuButton}><BiDotsVerticalRounded size={22} /></div> }
      </div>
    </div>
  )
}

export default memo(SongComponent)