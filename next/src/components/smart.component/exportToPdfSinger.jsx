// components/smart-component/exportToPdfSinger.ts
import fontkit from '@pdf-lib/fontkit'
import { Chart } from 'chart.js/auto'
import { PDFDocument, rgb } from 'pdf-lib'

// Функция для создания диаграммы
const createChartImage = async (type, data, options = {}) => {
  const canvas = document.createElement('canvas')
  canvas.width = 400
  canvas.height = 300
  const ctx = canvas.getContext('2d')
  const chart = new Chart(ctx, {
    type: type,
    data: data,
    options: {
      responsive: false,
      maintainAspectRatio: false,
      animation: { duration: 0 },
      plugins: { legend: { position: 'bottom' } },
      ...options
    }
  })
  await new Promise(resolve => setTimeout(resolve, 100))
  return new Promise((resolve, reject) => {
    if (!canvas.toBlob) {
      canvas.toBlob = function(callback, type, quality) {
        const dataURL = this.toDataURL(type, quality)
        const binStr = atob(dataURL.split(',')[1])
        const len = binStr.length
        const arr = new Uint8Array(len)
        for (let i = 0; i < len; i++) {
          arr[i] = binStr.charCodeAt(i)
        }
        callback(new Blob([arr], { type: type || 'image/png' }))
      }
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Canvas toBlob failed'))
        return
      }
      const reader = new FileReader()
      reader.onload = () => {
        if (reader.result instanceof ArrayBuffer) {
          chart.destroy()
          resolve(new Uint8Array(reader.result))
        } else {
          reject(new Error('Expected ArrayBuffer'))
        }
      }
      reader.onerror = () => reject(new Error('FileReader error'))
      reader.readAsArrayBuffer(blob)
    }, 'image/png')
  })
}

// Функция для рисования таблицы
const drawTable = async (page, table, x, y, width, font, fontBold, rowHeight = 20, cellPadding = 5) => {
  const columnCount = table.headers.length
  const columnWidth = width / columnCount
  
  // Заголовки таблицы
  table.headers.forEach((header, i) => {
    page.drawText(header, {
      x: x + i * columnWidth + cellPadding,
      y: y - 15,
      size: 12,
      font: fontBold,
      color: rgb(0, 0, 0),
    })
  })
  
  // Линия под заголовком
  page.drawLine({
    start: { x, y: y - 20 },
    end: { x: x + width, y: y - 20 },
    thickness: 1,
    color: rgb(0, 0, 0),
  })
  
  y -= rowHeight
  
  // Строки таблицы
  for (const row of table.rows) {
    if (y < 50) {
      const newPage = page.doc.addPage([595, 842])
      page = newPage
      y = 800
      table.headers.forEach((header, i) => {
        page.drawText(header, {
          x: x + i * columnWidth + cellPadding,
          y: y - 15,
          size: 12,
          font: fontBold,
          color: rgb(0, 0, 0),
        })
      })
      page.drawLine({
        start: { x, y: y - 20 },
        end: { x: x + width, y: y - 20 },
        thickness: 1,
        color: rgb(0, 0, 0),
      })
      y -= rowHeight
    }
    
    row.forEach((cell, i) => {
      // Handle undefined/null values
      const cellText = cell === undefined || cell === null ? '-' : cell.toString()
      page.drawText(cellText, {
        x: x + i * columnWidth + cellPadding,
        y: y - 15,
        size: 10,
        font: font,
        color: rgb(0, 0, 0),
        maxWidth: columnWidth - cellPadding * 2,
      })
    })
    y -= rowHeight
  }
  return y
}

// Основная функция экспорта для певца
export const exportToPdfSinger = async (data) => {
  const pdfDoc = await PDFDocument.create()
  pdfDoc.registerFontkit(fontkit)
  
  // Загружаем шрифт с поддержкой кириллицы
  const fontBytes = await fetch('/assets/fonts/arialmt.ttf').then((res) => res.arrayBuffer())
  const font = await pdfDoc.embedFont(fontBytes)
  const fontBold = font
  
  let page = pdfDoc.addPage([595, 842]) // A4
  let y = 800
  const margin = 50
  const pageWidth = page.getWidth()
  const contentWidth = pageWidth - margin * 2
  
  // Функция добавления текста
  const addText = (text, x, y, size = 12, isBold = false, newPageIfNeeded = true) => {
    if (newPageIfNeeded && y < 50) {
      page = pdfDoc.addPage([595, 842])
      y = 800
    }
    page.drawText(text, {
      x,
      y,
      size,
      font: isBold ? fontBold : font,
      color: rgb(0, 0, 0),
    })
    return y - size - (isBold ? 8 : 5)
  }
  
  // Функция добавления изображения
  const addImage = async (imageBuffer, x, y, width, height, paddingBottom = 30) => {
    const requiredSpace = height + paddingBottom;
    if (y - requiredSpace < 50) {
      page = pdfDoc.addPage([595, 842]);
      y = 800;
    }
    const image = await pdfDoc.embedPng(imageBuffer);
    page.drawImage(image, {
      x,
      y: y - height,
      width,
      height,
    });
    return y - height - paddingBottom;
  };

  // Заголовок отчета
  y = addText(`Отчет для исполнителя: ${data.singerName}`, margin, y, 20, true)
  y = addText(`Создано: ${new Date().toLocaleString('ru-RU')}`, margin, y, 12)
  y -= 20

  // 1. Основная статистика
  y = addText('1. Основная статистика', margin, y, 16, true)
  y -= 10
  
  // Таблица основной статистики
  const statsTable = {
    headers: ['Метрика', 'Значение'],
    rows: [
      ['Песни', data.songsCount],
      ['Альбомы', data.albumsCount],
      ['Подписчики', data.subscribersCount],
      ['Плейлисты', data.playlistsCount],
      ['Страны', data.countriesCount],
      ['Языки', data.languagesCount],
      ['Награды', data.awardsCount],
    ]
  }
  y = await drawTable(page, statsTable, margin, y, contentWidth, font, fontBold)
  y -= 30

 // 2. Статистика по песням
y = addText('2. Статистика по песням', margin, y, 16, true)
y -= 30 // Увеличил отступ перед диаграммой

// Диаграмма лайков/дизлайков (центрированная)
const likesData = [
  { label: 'Лайки', value: data.likesCount },
  { label: 'Дизлайки', value: data.dislikesCount }
]

const likesChart = await createChartImage('pie', {
  labels: likesData.map(d => d.label),
  datasets: [{
    data: likesData.map(d => d.value),
    backgroundColor: ['#4CAF50', '#F44336'],
  }]
})

// Рассчитываем центральное положение для диаграммы
const chartWidth = 250;
const chartHeight = 180;
const centerX = (pageWidth - chartWidth) / 2; // Центр по горизонтали

y = await addImage(likesChart, centerX, y, chartWidth, chartHeight, 20)
y -= 30 // Увеличил отступ после диаграммы

// Таблица популярных песен
if (data.topSongs && data.topSongs.length > 0) {
  y = addText('Топ песен по скачиваниям', margin, y, 14, true)
  y -= 10
  
  const songsTable = {
    headers: ['Название', 'Альбом', 'Скачивания', 'Лайки', 'Дизлайки'],
    rows: data.topSongs.map(song => [
      song.name,
      song.album || 'Без альбома',
      song.downloads.toString(),
      song.likes.toString(),
      song.dislikes.toString()
    ])
  }
  
  y = await drawTable(page, songsTable, margin, y, contentWidth, font, fontBold)
  y -= 30
}

// 3. География и награды
y = addText('3. География и награды', margin, y, 16, true)
y -= 30

// 3.1. Страны
if (data.countries && data.countries.length > 0) {
  if (y < 100) {
    page = pdfDoc.addPage([595, 842])
    y = 800
  }
  
  y = addText('3.1. Страны', margin, y, 14, true)
  y -= 10
  
  const countriesTable = {
    headers: ['№', 'Страна'],
    rows: data.countries.map((country, index) => [
      (index + 1).toString(),
      country.name
    ])
  }
  
  y = await drawTable(page, countriesTable, margin, y, contentWidth, font, fontBold)
  y -= 30
}

// 3.2. Языки
if (data.languages && data.languages.length > 0) {
  if (y < 100) {
    page = pdfDoc.addPage([595, 842])
    y = 800
  }
  
  y = addText('3.2. Языки', margin, y, 14, true)
  y -= 10
  
  const languagesTable = {
    headers: ['№', 'Язык'],
    rows: data.languages.map((language, index) => [
      (index + 1).toString(),
      language.name
    ])
  }
  
  y = await drawTable(page, languagesTable, margin, y, contentWidth, font, fontBold)
  y -= 30
}

// 3.3. Награды
if (data.awards && data.awards.length > 0) {
  if (y < 100) {
    page = pdfDoc.addPage([595, 842])
    y = 800
  }
  
  y = addText('3.3. Награды', margin, y, 14, true)
  y -= 10
  
  const awardsTable = {
    headers: ['№', 'Награда'], // Убрал столбец с годом
    rows: data.awards.map((award, index) => [
      (index + 1).toString(),
      award.name // Теперь только название награды
    ])
  }
  
  y = await drawTable(page, awardsTable, margin, y, contentWidth, font, fontBold)
  y -= 30
}

  // Сохраняем PDF
  const pdfBytes = await pdfDoc.save()
  
  // Скачиваем файл
  const blob = new Blob([pdfBytes], { type: 'application/pdf' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `Статистика_${data.singerName.replace(/\s+/g, '_')}.pdf`
  link.click()
}