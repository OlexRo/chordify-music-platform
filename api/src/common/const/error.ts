// Константы веб-приложения
export const AppError = {
	// Пользователь
	FETCH_USERS_FAILED: 'Не удалось получить данные о пользователях',
	USER_NOT_FOUND_BY_ID: 'Пользователь с таким id не найден',
	FAILED_TO_FETCH_USER: 'Не удалось вывести пользователя',
	NO_DATA_TO_UPDATE: 'Нет данных для обновления',
	UPDATE_USER_FAILED: 'Ошибка при обновлении пользователя',
	DELETE_USER_FAILED: 'Ошибка при удалении пользователя',
	ERROR_SAVING_PHOTO: 'Ошибка при сохранении фото',
	// Авторизация
	USER_WITH_THIS_EMAIL_ALREADY_EXISTS: 'Пользователь с этим адресом электронной почты уже существует',
	USER_NOT_FOUND: 'Пользователь не найден',
	INVALID_CREDENTIALS: 'Неверные учетные данные',
	INVALID_TOKEN: 'Неверный токен',
	// Guard Auth
	MISSING_AUTH_HEADER: 'Отсутствует строка аутентификации',
	TOKEN_NOT_PROVIDED: 'Токен не предоставлен',
	// Guard Role
	ACCESS_DENIED_NO_RIGHT: 'Доступ запрещен: недостаточно прав',
	// Певец
	FETCH_SINGERS_FAILED: 'Не удалось получить данные о певцах',
	SINGER_NOT_FOUND_BY_ID: 'Певец с таким id не найден',
	CREATE_SINGER_FAILED: 'Ошибка при создании певца',
	ACCESS_DENIED: 'Доступ запрещен: только пользователи с ролью singer могут создавать певца.',
	SINGER_ALREADY_EXISTS: 'Вы уже создали певца',
	DELETE_SINGER_FAILED: 'Ошибка при удалении певца',
	UPDATE_SINGER_FAILED: 'Ошибка при обновлении певца',
	// Альбом
	FETCH_ALBUMS_FAILED: 'Не удалось получить данные об альбомах',
	ALBUM_NOT_FOUND_BY_ID: 'Альбом с таким id не найден',
	CREATE_ALBUM_FAILED: 'Ошибка при создании альбома',
	UPDATE_ALBUM_FAILED: 'Ошибка при обновлении альбома',
	DELETE_ALBUM_FAILED: 'Ошибка при удалении альбома',
	// Жанры
	FETCH_GENRE_FAILED: 'Не удалось получить данные о жанрах',
	GENRE_NOT_FOUND_BY_ID: 'Жанр с таким id не найден',
	CREATE_GENRE_FAILED: 'Ошибка при создании жанра',
	UPDATE_SONG_FAILED: 'Ошибка при обновлении жанра',
	DELETE_GENRE_FAILED: 'Ошибка при удалении жанра',
	// Песня
	FETCH_SONGS_FAILED: 'Не удалось получить данные о песнях',
	SONG_NOT_FOUND_BY_ID: 'Песня с таким id не найден',
	CREATE_SONG_FAILED: 'Ошибка при создании песни',

	USER_EXISTS: 'Пользователь с таким именем уже существует',
	USER_NOT_EXIST: 'Пользователь не существует',
	WRONG_DATA: 'Ошибка данных',
};