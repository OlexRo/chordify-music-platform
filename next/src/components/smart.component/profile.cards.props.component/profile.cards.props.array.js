import { declension } from '@/common/utils/formatSongCount.util/formatSongCount'

export const getProfileCardsData = ({
  songsCount,
  playlistsCount,
  albumsCount,
  subscribersCount
}) => [
  {
    type: 'songs',
    count: songsCount,
    title: `Ваш${declension(songsCount, ['а', 'и', 'их'])} пес${declension(songsCount, ['ня', 'ни', 'ен'])}`,
    description: 'Ваше творческое наследие',
    image: '/assets/images/songSinger.svg',
    countColor: 'text-[#FFBB5A]'
  },
  {
    type: 'playlist',
    count: playlistsCount,
    title: `Плейлист${declension(playlistsCount, ['', 'а', 'ов'])}`,
    description: 'Ваши подборки треков',
    image: '/assets/images/playlistSinger.svg',
    countColor: 'text-[#8E97F4]'
  },
  {
    type: 'albums',
    count: albumsCount,
    title: `Ваш${declension(albumsCount, ['', 'и', 'их'])} альбом${declension(albumsCount, ['', 'а', 'ов'])}`,
    description: 'Ваши музыкальные коллекции',
    image: '/assets/images/albumSinger.svg',
    countColor: 'text-[#FD9060]'
  },
  {
    type: 'subscriptions',
    count: subscribersCount,
    title: `Подписчик${declension(subscribersCount, ['', 'а', 'ов'])}`,
    description: 'Слушают ваше творчество',
    image: '/assets/images/usersSinger.svg',
    countColor: 'text-[#52AE75]'
  }
]