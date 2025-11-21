import fontkit from '@pdf-lib/fontkit'
import { Chart } from 'chart.js/auto'
import { PDFDocument, rgb } from 'pdf-lib'

const createChartImage = async (type, data, options = {}) => {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');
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
  });
  await new Promise(resolve => setTimeout(resolve, 100));
  return new Promise((resolve, reject) => {
    if (!canvas.toBlob) {
      canvas.toBlob = function(callback, type, quality) {
        const dataURL = this.toDataURL(type, quality);
        const binStr = atob(dataURL.split(',')[1]);
        const len = binStr.length;
        const arr = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          arr[i] = binStr.charCodeAt(i);
        }
        callback(new Blob([arr], { type: type || 'image/png' }));
      };
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Canvas toBlob failed'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result instanceof ArrayBuffer) {
          chart.destroy();
          resolve(new Uint8Array(reader.result));
        } else {
          reject(new Error('Expected ArrayBuffer'));
        }
      };
      reader.onerror = () => reject(new Error('FileReader error'));
      reader.readAsArrayBuffer(blob);
    }, 'image/png');
  });
};

const drawTable = async (page, table, x, y, width, font, fontBold, rowHeight = 20, cellPadding = 5) => {
  const columnCount = table.headers.length;
  const columnWidth = width / columnCount;
  
  if (y - rowHeight < 50) {
    const newPage = page.doc.addPage([595, 842]);
    page = newPage;
    y = 800;
  }
  
  table.headers.forEach((header, i) => {
    page.drawText(header, {
      x: x + i * columnWidth + cellPadding,
      y: y - 15,
      size: 12,
      font: fontBold,
      color: rgb(0, 0, 0),
    });
  });
  
  page.drawLine({
    start: { x, y: y - 20 },
    end: { x: x + width, y: y - 20 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });
  
  y -= rowHeight;
  
  for (const row of table.rows) {
    if (y - rowHeight < 50) {
      page = page.doc.addPage([595, 842]);
      y = 800;
      
      table.headers.forEach((header, i) => {
        page.drawText(header, {
          x: x + i * columnWidth + cellPadding,
          y: y - 15,
          size: 12,
          font: fontBold,
          color: rgb(0, 0, 0),
        });
      });
      
      page.drawLine({
        start: { x, y: y - 20 },
        end: { x: x + width, y: y - 20 },
        thickness: 1,
        color: rgb(0, 0, 0),
      });
      
      y -= rowHeight;
    }
    
    row.forEach((cell, i) => {
      page.drawText(cell.toString(), {
        x: x + i * columnWidth + cellPadding,
        y: y - 15,
        size: 10,
        font,
        color: rgb(0, 0, 0),
        maxWidth: columnWidth - cellPadding * 2,
      });
    });
    
    y -= rowHeight;
  }
  
  return y;
};

export const exportToPdf = async (data) => {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);
  const fontBytes = await fetch('/assets/fonts/arialmt.ttf').then((res) => res.arrayBuffer());
  const font = await pdfDoc.embedFont(fontBytes);
  const fontBold = font;
  let page = pdfDoc.addPage([595, 842]);
  let y = 800;
  const margin = 50;
  const pageWidth = page.getWidth();
  const contentWidth = pageWidth - margin * 2;

  const getCenteredX = (elementWidth) => (pageWidth - elementWidth) / 2;

  const addText = (text, x, y, size = 12, isBold = false, paddingBottom = 15) => {
    const requiredSpace = size + paddingBottom;
    if (y - requiredSpace < 50) {
      page = pdfDoc.addPage([595, 842]);
      y = 800;
    }
    page.drawText(text, {
      x,
      y,
      size,
      font: isBold ? fontBold : font,
      color: rgb(0, 0, 0),
    });
    return y - size - paddingBottom;
  };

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
  y = addText('Статистический отчет для администратора', margin, y, 20, true);
  y = addText(`Создано: ${new Date().toLocaleString('ru-RU')}`, margin, y, 12);
  y -= 40;

  // Раздел с пользователями
  y = addText('1. Пользователи системы', margin, y, 16, true);
  y -= 0;
  
  const roleTranslations = {
    'user': 'Пользователь',
    'singer': 'Певец',
    'admin': 'Администратор',
    'superAdmin': 'Супер-админ'
  };

  const usersTable = {
    headers: ['ID', 'Имя', 'Роль', 'Певец', 'Статус блокировки'],
    rows: data.users.map(user => [
      user.id.toString(),
      user.userName,
      roleTranslations[user.role] || user.role, // Переводим роль на русский
      user.Singer?.singerName || 'Нет',
      user.BlockedUser?.length > 0 ? 'Заблокирован' : 'Активен'
    ])
  };
  
  y = await drawTable(page, usersTable, margin, y, contentWidth, font, fontBold);
  y -= 80;

  // Диаграммы пользователей (размещаем рядом)
  const blockedData = [
    { label: 'Активные', value: data.users.filter(u => !u.BlockedUser?.length).length },
    { label: 'Заблокированные', value: data.users.filter(u => u.BlockedUser?.length).length }
  ];
  
  const rolesData = [
    { label: 'Пользователи', value: data.users.filter(u => u.role === 'user').length },
    { label: 'Певцы', value: data.users.filter(u => u.role === 'singer').length },
    { label: 'Админы', value: data.users.filter(u => u.role === 'admin').length },
    { label: 'Супер-админы', value: data.users.filter(u => u.role === 'superAdmin').length }
  ];
  
  const [blockedChart, rolesChart] = await Promise.all([
    createChartImage('pie', {
      labels: blockedData.map(d => d.label),
      datasets: [{
        data: blockedData.map(d => d.value),
        backgroundColor: ['#4CAF50', '#F44336'],
      }]
    }),
    createChartImage('doughnut', {
      labels: rolesData.map(d => d.label),
      datasets: [{
        data: rolesData.map(d => d.value),
        backgroundColor: ['#2196F3', '#FFC107', '#9C27B0', '#4CAF50'],
      }]
    })
  ]);
  
  const chartWidth = 250;
  const chartHeight = 180;
  const chartSpacing = 30;
  const totalChartsWidth = chartWidth * 2 + chartSpacing;
  
  // Всегда размещаем диаграммы рядом по центру
  const chartsStartX = getCenteredX(totalChartsWidth);
  y = await addImage(blockedChart, chartsStartX, y, chartWidth, chartHeight, 30);
  await addImage(rolesChart, chartsStartX + chartWidth + chartSpacing, y + chartHeight + 30, chartWidth, chartHeight, 30);
  y -= chartHeight + 30;

  // Раздел со статистикой
  y = addText('2. Общая статистика системы', margin, y, 16, true, 30);
  y -= 0;
  
  const statsTable = {
    headers: ['Метрика', 'Значение'],
    rows: [
      ['Альбомы', data.statistics.albumsCount],
      ['Песни', data.statistics.songsCount],
      ['Жанры', data.statistics.genresCount],
      ['Публичные плейлисты', data.statistics.publicPlaylists],
      ['Приватные плейлисты', data.statistics.privatePlaylists],
      ['Плейлисты певцов', data.statistics.singerPlaylists],
      ['Плейлисты админов', data.statistics.adminPlaylists],
      ['Всего плейлистов', data.statistics.totalPlaylists],
      ['Певцы', data.statistics.singersCount],
      ['Администраторы', data.statistics.adminsCount],
      ['Супер-админы', data.statistics.superAdminsCount],
      ['Пользователи', data.statistics.totalUsers]
    ]
  };
  
  y = await drawTable(page, statsTable, margin, y, contentWidth, font, fontBold);
  y -= 80;

  // Раздел с сообщениями
  y = addText('3. Сообщения пользователей', margin, y, 16, true, 30);
  y -= 0;
  
  const messagesTable = {
    headers: ['ID', 'Имя', 'Роль', 'Дата', 'Сообщение', 'Статус'],
    rows: data.messages.map(message => [
      message.id.toString(),
      message.User?.userName || 'Неизвестный',
      message.User?.role || '',
      new Date(message.createdAt).toLocaleString('ru-RU'),
      message.textMassage.length > 30 ? 
        message.textMassage.substring(0, 30) + '...' : 
        message.textMassage,
      message.statusMassage
    ])
  };
  
  y = await drawTable(page, messagesTable, margin, y, contentWidth, font, fontBold);
  y -= 30;
  
  // Диаграмма статусов сообщений
  const messageStatusData = [
    { label: 'Прочитанные', value: data.messages.filter(m => m.statusMassage === 'read').length },
    { label: 'Непрочитанные', value: data.messages.filter(m => m.statusMassage === 'unread').length }
  ];
  
  const messageChart = await createChartImage('bar', {
    labels: messageStatusData.map(d => d.label),
    datasets: [{
      label: 'Количество сообщений',
      data: messageStatusData.map(d => d.value),
      backgroundColor: ['#3F51B5', '#FF9800'],
    }],
    options: {
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
  
  y = await addImage(messageChart, getCenteredX(350), y, 350, 200, 30);
  
  // Сохраняем PDF
  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'Статистика_админки.pdf';
  link.click();
};