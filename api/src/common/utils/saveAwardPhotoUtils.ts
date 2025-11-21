// Работа с файлами в graphQL
import { FileUpload } from 'graphql-upload-minimal';
// Для работы с файловой системой
import * as fs from 'node:fs';
// Для работы с путями файловой системы
import * as path from 'node:path';
// Генерация уникальных идентификаторов
import { v4 as uuidv4 } from 'uuid';

// Вспомогательная функция для сохранения фотографии
export async function saveAwardPhotoUtils(file?: FileUpload): Promise<string | undefined> {
  if (!file) return undefined;
  const { createReadStream, filename } = file;
  const extname = path.extname(filename);
  const uniqueFileName = `Photo-award-${uuidv4()}${extname}`;
  const filePath = `./upload/award-photo/${uniqueFileName}`;
  await new Promise((resolve, reject) => {
    const writeStream = fs.createWriteStream(filePath);
    createReadStream()
      .pipe(writeStream)
      .on('finish', resolve)
      .on('error', reject);
  });
  return filePath;
}