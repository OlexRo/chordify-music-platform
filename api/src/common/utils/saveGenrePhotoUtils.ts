import { FileUpload } from 'graphql-upload-minimal'
import * as fs from 'node:fs'
import * as path from 'node:path'
import { v4 as uuidv4 } from 'uuid'

// Вспомогательная функция для сохранения фотографии жанра
export async function saveGenrePhotoUtils(file?: FileUpload): Promise<string | undefined> {
	if (!file) return undefined;
	const { createReadStream, filename } = file;
	const extname = path.extname(filename);
	const uniqueFileName = `Photo-genre-${uuidv4()}${extname}`;
	// Сохраняем файлы в папку upload в корне проекта
	const uploadRoot = path.join(process.cwd(), 'upload');
	const filePath = path.join(uploadRoot, 'genre-photo', uniqueFileName);
	// Создаем папку, если её нет
	if (!fs.existsSync(path.dirname(filePath))) {
		fs.mkdirSync(path.dirname(filePath), { recursive: true });
	}
	await new Promise((resolve, reject) => {
		const writeStream = fs.createWriteStream(filePath);
		createReadStream()
			.pipe(writeStream)
			.on('finish', resolve)
			.on('error', reject);
	});
	return `genre-photo/${uniqueFileName}`;
}