// Вспомогательная функция для склонения слова "песня"
export const formatSongCount = (number) => {
  if (number % 10 === 1 && number % 100 !== 11) {
    return `${number} песня`;
  } else if ([2, 3, 4].includes(number % 10) && ![12, 13, 14].includes(number % 100)) {
    return `${number} песни`;
  } else {
    return `${number} песен`;
  }
}

// Функция для склонения слова "альбом"
export const formatAlbumCount = (number) => {
  if (number % 10 === 1 && number % 100 !== 11) {
    return `${number} альбом`;
  } else if ([2, 3, 4].includes(number % 10) && ![12, 13, 14].includes(number % 100)) {
    return `${number} альбома`;
  } else {
    return `${number} альбомов`;
  }
}

// Функция для склонения слова "плейлист"
export const formatPlaylistCount = (number) => {
  if (number % 10 === 1 && number % 100 !== 11) {
    return `${number} плейлист`;
  } else if ([2, 3, 4].includes(number % 10) && ![12, 13, 14].includes(number % 100)) {
    return `${number} плейлиста`;
  } else {
    return `${number} плейлистов`;
  }
}

// Функция для склонения слова "подписчик"
export const formatSubscriberCount = (number) => {
  if (number % 10 === 1 && number % 100 !== 11) {
    return `${number} подписчик`;
  } else if ([2, 3, 4].includes(number % 10) && ![12, 13, 14].includes(number % 100)) {
    return `${number} подписчика`;
  } else {
    return `${number} подписчиков`;
  }
}

// Универсальная функция для склонения слов
export const declension = (number, words) => {
  const cases = [2, 0, 1, 1, 1, 2];
  return words[
    number % 100 > 4 && number % 100 < 20 ? 2 : cases[Math.min(number % 10, 5)]
  ];
}