'use client'

import UpdatePasswordComponent from '@/components/auth.component/auth.component/form.component/update.password.form.component/update.password.form.component'
import UpdateUserForm from '@/components/auth.component/auth.component/form.component/update.user.form.component/update.user.form.component'
import SectionComponent from '@/components/container.component/section.component/section.component'
import ModalComponent from '@/components/modal.component/modal.component/modal.component'
import LogoutButtonComponent from '@/components/ui.component/ui.logout.button.component/ui.logout.button.component'
import useAuthStore from '@/store/useAuthStore'
import { useMutation, useQuery } from '@apollo/client'
import Image from 'next/image'
import { memo, useState } from 'react'
import { MdModeEdit } from "react-icons/md"
import { TbLockPassword } from "react-icons/tb"
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import UserComponent from '../../../../../components/object.component/user.object/user.component/user.component'
import { GET_ALL_MESSAGE_USER, GET_ALL_USERS, GET_CURRENT_USER } from '../../../../../graphql/graphql.queries/user.query'

import SearchInputComponent from '@/components/ui.component/ui.input.search.component/ui.input.search.component'
import { useMemo } from 'react'
import { declOfNum } from '../../../../../common/utils/declOfNum.utill/declOfNum'
import CreatePlaylistForm from '../../../../../components/object.component/playlist.object/playlist.form.component/create.playlist.form.component/create.playlist.form.component'
import UserMessage from '../../../../../components/object.component/user.object/user.message/user.message'
import { exportToPdf } from '../../../../../components/smart.component/exportToExcel'
import { CREATE_AWARD } from '../../../../../graphql/graphql.mutations/award.mutation'
import { CREATE_COUNTRY } from '../../../../../graphql/graphql.mutations/country.mutations'
import { CREATE_LANGUAGE } from '../../../../../graphql/graphql.mutations/language.mutation'
import { GET_ALL_ALBUM } from '../../../../../graphql/graphql.queries/album.query'
import { GET_ALL_GENRES } from '../../../../../graphql/graphql.queries/genre.query'
import { GET_ALL_PLAYLISTS } from '../../../../../graphql/graphql.queries/playlist.query'
import { GET_ALL_SONGS } from '../../../../../graphql/graphql.queries/song.query'

const ProfileAdminPage = () => {
  const { user: authUser } = useAuthStore();
  const userId = authUser?.id;

  const { data } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    skip: !userId
  });

  const currentUser = data?.user;
  const { data: usersData } = useQuery(GET_ALL_USERS);
  const { data: albumsData } = useQuery(GET_ALL_ALBUM);
  const { data: genresData } = useQuery(GET_ALL_GENRES);
  const { data: playlistsData } = useQuery(GET_ALL_PLAYLISTS);
  const { data: songsData } = useQuery(GET_ALL_SONGS);

  const [createLanguage] = useMutation(CREATE_LANGUAGE);
  const [createAward] = useMutation(CREATE_AWARD);
  const [createCountry] = useMutation(CREATE_COUNTRY);

  const [isUserEditModalOpen, setIsUserEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  // Состояние для модального окна создания плейлиста
  const [isOpenCreatePlaylist, setIsOpenCreatePlaylist] = useState(false)

  // В компоненте ProfileAdminPage добавьте запрос для сообщений
  const { refetch: refetchMessages, data: messagesData } = useQuery(GET_ALL_MESSAGE_USER);

  const [searchTerm, setSearchTerm] = useState('');
  const [messageSearchTerm, setMessageSearchTerm] = useState('');

  // Filter users based on search term
  const filteredUsers = useMemo(() => {
    if (!usersData?.users) return [];
    return usersData.users.filter(user => 
      user.id !== userId && ( // Исключаем текущего пользователя
        user.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.Singer?.singerName && user.Singer.singerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [usersData?.users, searchTerm, userId]);

  const filteredMessages = useMemo(() => {
    if (!messagesData?.findAllMessages) return [];
    return messagesData.findAllMessages.filter(message => 
      (message.User?.userName && message.User.userName.toLowerCase().includes(messageSearchTerm.toLowerCase())) ||
      (message.textMassage && message.textMassage.toLowerCase().includes(messageSearchTerm.toLowerCase())) ||
      (message.statusMassage && message.statusMassage.toLowerCase().includes(messageSearchTerm.toLowerCase()))
    );
  }, [messagesData?.findAllMessages, messageSearchTerm]);

  // Подготовка данных для диаграмм
  const prepareChartData = () => {
    if (!usersData?.users) return { blockedData: [], rolesData: [] };
    const users = usersData.users;
    const blockedCount = users.filter(user => 
      user.BlockedUser && user.BlockedUser.length > 0
    ).length;
    const unblockedCount = users.length - blockedCount;
    const blockedData = [
      { name: 'Разблокированные', value: unblockedCount },
      { name: 'Заблокированные', value: blockedCount }
    ];
    const rolesCount = {
      admin: users.filter(user => user.role === 'admin').length,
      superAdmin: users.filter(user => user.role === 'superAdmin').length,
      singer: users.filter(user => user.role === 'singer').length,
      user: users.filter(user => user.role === 'user').length
    }; 
    const rolesData = [
      { name: 'Админы', value: rolesCount.admin },
      { name: 'Супер-админы', value: rolesCount.superAdmin },
      { name: 'Певцы', value: rolesCount.singer },
      { name: 'Пользователи', value: rolesCount.user }
    ];
    return { blockedData, rolesData };
  };

  // Подготовка статистических данных
  const prepareStatsData = () => {
    const users = usersData?.users || [];
    return {
      albumsCount: albumsData?.albums?.length || 0,
      songsCount: songsData?.songs?.length || 0,
      genresCount: genresData?.genres?.length || 0,
      publicPlaylists: playlistsData?.findAllPlaylist?.filter(p => p.statusPlaylist === 'public').length || 0,
      privatePlaylists: playlistsData?.findAllPlaylist?.filter(p => p.statusPlaylist === 'private').length || 0,
      singerPlaylists: playlistsData?.findAllPlaylist?.filter(p => p.statusPlaylist === 'fromSinger').length || 0,
      adminPlaylists: playlistsData?.findAllPlaylist?.filter(p => p.statusPlaylist === 'fromAdmin').length || 0,
      totalPlaylists: playlistsData?.findAllPlaylist?.length || 0,
      singersCount: users.filter(user => user.role === 'singer').length,
      adminsCount: users.filter(user => user.role === 'admin').length,
      superAdminsCount: users.filter(user => user.role === 'superAdmin').length,
      totalUsers: users.filter(user => user.role === 'user').length
    };
  };

  const { blockedData, rolesData } = prepareChartData();
  const stats = prepareStatsData();

  // Цвета для диаграмм
  const COLORS = ['#548AFD', '#FF6665', '#FFBB5A', '#2A7D71'];
  const BLOCKED_COLORS = ['#8D97F3', '#FCB95A'];

  // Данные для блоков статистики (первые 8 блоков)
  const statsBlocks = [
    { title: 'Альбомы', value: stats.albumsCount, icon: '/assets/images/albumSinger.svg' },
    { title: 'Песни', value: stats.songsCount, icon: '/assets/images/songSinger.svg' },
    { title: 'Жанры', value: stats.genresCount, icon: '/assets/images/genre.svg' },
    { title: 'Публичные плейлисты', value: stats.publicPlaylists, icon: '/assets/images/publicPlaylist.svg' },
    { title: 'Приватные плейлисты', value: stats.privatePlaylists, icon: '/assets/images/privatPlaylist.svg' },
    { title: 'Плейлисты от певцов', value: stats.singerPlaylists, icon: '/assets/images/singerPlaylist.svg' },
    { title: 'Плейлисты от админов', value: stats.adminPlaylists, icon: '/assets/images/adminPlaylist.svg' },
    { title: 'Всего плейлистов', value: stats.totalPlaylists, icon: '/assets/images/playlistSinger.svg' }
  ];

  // Данные для блоков статистики пользователей (последние 4 блока)
  const userStatsBlocks = [
    { title: 'Певцы', text: 'Наши певцы', value: stats.singersCount, icon: '🎤' },
    { title: 'Администраторы', text: 'Наши администраторы', value: stats.adminsCount, icon: '👔' },
    { title: 'Супер-админы', text: 'Наши супер-админы', value: stats.superAdminsCount, icon: '👑' },
    { 
      title: 'Пользователи', 
      text: 'Наши пользователи', 
      value: usersData?.users?.filter(user => user.role === 'user').length || 0, 
      icon: '👥',
      roleFilter: 'user' // Добавляем фильтр по роли
    }
  ];

  const getWordForm = (title, value) => {
    switch (title) {
      case 'Певцы':
        return declOfNum(value, ['певец', 'певца', 'певцов']);
      case 'Администраторы':
        return declOfNum(value, ['администратор', 'администратора', 'администраторов']);
      case 'Супер-админы':
        return declOfNum(value, ['супер-админ', 'супер-админа', 'супер-админов']);
      case 'Пользователи':
        return declOfNum(value, ['пользователь', 'пользователя', 'пользователей']);
      default:
        return title.toLowerCase();
    }
  };

const handleExport = () => {
  const pdfData = {
    users: usersData?.users || [],
    messages: messagesData?.findAllMessages || [],
    statistics: stats,
    userStats: {
      singers: usersData?.users?.filter(user => user.role === 'singer') || [],
      admins: usersData?.users?.filter(user => user.role === 'admin') || [],
      superAdmins: usersData?.users?.filter(user => user.role === 'superAdmin') || [],
      users: usersData?.users?.filter(user => user.role === 'user') || []
    }
  };
  exportToPdf(pdfData);
};

  // Вывод если пользователь админ
  if (!['superAdmin', 'admin'].includes(data?.user?.role)) return (
    <SectionComponent flag={false}>
      <div className="min-h-[700px] h-full flex flex-col justify-center items-center">
        <h3 className="text-xl">
          Доступ ограничен
        </h3>
        <p className="mt-[20px]">
          Эта страница доступна только администрации сайта
        </p>
      </div>
    </SectionComponent>
  )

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

  return(
    <>
      <SectionComponent flag={false}>
        <div className='w-full flex flex-col 2xl:flex-row gap-5 2xl:gap-10'>
          {/* Левая секция */}
          <div className='flex-1 flex flex-col gap-5 2xl:gap-10'>
            {/* Первые две строки с 4 блоками */}
            <div className='flex flex-wrap gap-5 2xl:gap-10 justify-between'
              style={{minHeight: 'clamp(100px, 10vh, 130px)'}}>
              {statsBlocks.slice(0, 4).map((block, i) => (
                <div 
                  key={i} 
                  className='bg-surfaceDimmed rounded-[10px] min-w-[calc(50%-10px)] 2xl:min-w-0 xl:flex-1 p-4 flex flex-col items-center sm:items-start'
                  style={{height: 'clamp(90px, 12vh, 130px)'}}
                >
                  <div className='w-full flex justify-between items-center'>
                    <div className='w-full flex items-center sm:items-start flex-col'>
                      <span className='w-full text-[25px] mb-[5px] text-center sm:text-left'>{block.value}</span>
                      <span className='w-full mb-[10px] max-w-[95px] text-center sm:text-left text-dynamicLite'>{block.title}</span>
                    </div>
                    <Image 
                      src={block.icon}
                      alt={block.title}
                      width={50}
                      height={50} 
                      className='w-[45px] h-[45px] hidden sm:flex'
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className='flex flex-wrap gap-5 2xl:gap-10 justify-between'
              style={{minHeight: 'clamp(100px, 10vh, 130px)'}}>
              {statsBlocks.slice(4, 8).map((block, i) => (
                <div 
                  key={i} 
                  className='bg-surfaceDimmed rounded-[10px] min-w-[calc(50%-10px)] 2xl:min-w-0 xl:flex-1 p-4 flex flex-col items-center sm:items-start'
                  style={{height: 'clamp(90px, 12vh, 130px)'}}
                >
                  <div className='w-full flex justify-between items-center'>
                    <div className='w-full flex items-center sm:items-start flex-col'>
                      <span className='w-full text-[25px] mb-[5px] text-center sm:text-left'>{block.value}</span>
                      <span className='w-full mb-[10px] max-w-[95px] text-center sm:text-left text-dynamicLite'>{block.title}</span>
                    </div>
                    <Image 
                      src={block.icon}
                      alt={block.title}
                      width={50}
                      height={50} 
                      className='w-[45px] h-[45px] hidden sm:flex'
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Все пользователи */}
            <div className='flex flex-col xl:flex-row gap-5 xl:gap-8 flex-grow'>
              <div className='xl:w-[70%] bg-surfaceDimmed rounded-xl min-h-[300px] xl:min-h-[550px] flex flex-col gap-5 p-5 md:p-7'>
                <div className="flex flex-col justify-between gap-4 mb-2">
                  <h2 className="text-dynamicBase mb-2">Все пользователи</h2>
                  <SearchInputComponent
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Поиск пользователей..."
                  />
                </div>
                <div className='flex flex-col gap-4 min-h-[200px] max-h-[380px] overflow-y-auto pr-2 h-full'>
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user, index) => (
                      <UserComponent 
                        key={user.id}
                        index={(index + 1).toString().padStart(2, '0')}
                        photoUser={user.photoPath}
                        userName={user.userName}
                        singerName={user.Singer?.nickName}
                        role={user.role}
                        userId={user.id}
                        BlockedUser={user.BlockedUser}
                        currentUserRole={currentUser?.role}
                      />
                    ))
                  ) : (
                    <p className="text-center text-secondary py-8">Пользователи не найдены</p>
                  )}
                </div>
              </div>
              
              {/* Статистика пользователей */}
              <div className="w-full xl:w-[30%]">
                <div className="flex flex-col gap-5 sm:flex-row xl:flex-col justify-center h-full min-h-[500px] xl:min-h-[550px]">
                  {/* Блокировка пользователей */}
                  <div className="flex-1 h-[250px] sm:h-auto p-[10px] bg-surfaceDimmed rounded-2xl">
                    <div className="h-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart margin={{ top: 20, bottom: 0 }}>
                          <Pie
                            data={blockedData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            innerRadius={50}
                            paddingAngle={2}
                            dataKey="value"
                          >
                            {blockedData.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={BLOCKED_COLORS[index % BLOCKED_COLORS.length]} 
                                stroke="#fff"
                                strokeWidth={1}
                              />
                            ))}
                          </Pie>
                          <Tooltip 
                            formatter={(value) => [`${value} пользователей`]}
                            contentStyle={{
                              borderRadius: '8px',
                              boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
                            }}
                          />
                          <Legend 
                            layout="horizontal"
                            verticalAlign="bottom"
                            wrapperStyle={{ paddingTop: 10 }}
                            className="hidden sm:block"
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  {/* Распределение по ролям */}
                  <div className="flex-1 h-[250px] sm:h-auto p-[10px] bg-surfaceDimmed rounded-2xl">
                    <div className="h-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart margin={{ top: 20, bottom: 0 }}>
                          <Pie
                            data={rolesData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            innerRadius={50}
                            paddingAngle={2}
                            dataKey="value"
                          >
                            {rolesData.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={COLORS[index % COLORS.length]} 
                                stroke="#fff"
                                strokeWidth={1}
                              />
                            ))}
                          </Pie>
                          <Tooltip 
                            formatter={(value) => [`${value} пользователей`]}
                            contentStyle={{
                              borderRadius: '8px',
                              boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
                            }}
                          />
                          <Legend 
                            layout="horizontal"
                            verticalAlign="bottom"
                            wrapperStyle={{ paddingTop: 10 }}
                            className="hidden sm:block"
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Данные о количестве пользователей */}
            <div className='flex flex-wrap gap-5 2xl:gap-10 justify-between'
              style={{minHeight: 'clamp(100px, 10vh, 130px)'}}>
              {userStatsBlocks.map((block, i) => {
                // Получаем первых 4 пользователей для каждого типа с учетом фильтра по роли
                const usersForType = usersData?.users?.filter(user => {
                  if (block.title === 'Певцы') return user.role === 'singer';
                  if (block.title === 'Администраторы') return user.role === 'admin';
                  if (block.title === 'Супер-админы') return user.role === 'superAdmin';
                  if (block.title === 'Пользователи') return user.role === 'user';
                  return false;
                }).slice(0, 4) || [];
                return (
                  <div 
                    key={i} 
                    className='bg-surfaceDimmed rounded-[10px] min-w-[calc(50%-10px)] 2xl:min-w-0 2xl:flex-1 p-4'
                    style={{height: 'clamp(175px, 12vh, 130px)'}}
                  >
                    <div className='flex flex-col gap-y-[10px] sm:gap-0 sm:flex-row justify-between items-center'>
                      <span 
                        className='border max-w-[100px] w-full text-center text-dynamicLite px-[5px] py-[2px] rounded-[20px]'
                        style={{
                          backgroundColor: 
                            block.title === 'Певцы' ? COLORS[2] + '40' : 
                            block.title === 'Администраторы' ? COLORS[0] + '40' : 
                            block.title === 'Супер-админы' ? COLORS[1] + '40' : COLORS[3] + '40',
                          borderColor: 
                            block.title === 'Певцы' ? COLORS[2] : 
                            block.title === 'Администраторы' ? COLORS[0] : 
                            block.title === 'Супер-админы' ? COLORS[1] : COLORS[3],
                        }}
                      >
                          {translateRole(
                            block.title === 'Певцы' ? 'singer' : 
                            block.title === 'Администраторы' ? 'admin' : 
                            block.title === 'Супер-админы' ? 'superAdmin' : 'user'
                          )}
                      </span>
                      <div className='text-dynamicLite'>
                        <div className='text-dynamicLite flex items-center gap-2'>
                          <Image 
                            src={block.title === 'Певцы' ? '/assets/images/sing.svg' : 
                                block.title === 'Администраторы' ? '/assets/images/rule.svg' : 
                                block.title === 'Супер-админы' ? '/assets/images/save.svg' : '/assets/images/active.svg'}
                            alt={block.title}
                            title={block.title}
                            width={15}
                            height={15}
                            className="w-[18px] h-[18px]"
                          />
                          <span>
                            {usersForType.length} {block.title === 'Певцы' ? 'поют' : 
                                                    block.title === 'Администраторы' ? 'управляют' : 
                                                    block.title === 'Супер-админы' ? 'охраняют' : 'активны'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <h3 className='mt-[10px] sm:mt-[20px] mb-[5px] w-[90px] sm:w-full truncate text-dynamicBase'>{block.text}</h3>
                    <div className='text-dynamicLite w-[90px] sm:w-full truncate'>
                      {block.value} {getWordForm(block.title, block.value)}
                    </div>
                    {/* Контейнер для наложенных фотографий */}
                    <div className="relative mt-[10px] h-[35px]">
                      {usersForType.map((user, index) => (
                        <div 
                          key={user.id}
                          className="absolute rounded-full border-2 border-surfaceDimmed"
                          style={{
                            left: `${index * 15}px`,
                            zIndex: index,
                            width: '35px',
                            height: '35px'
                          }}
                        >
                          <Image
                            src={user.photoPath ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${user.photoPath}` : '/assets/images/unknownUser.svg'}
                            alt={`Фото ${user.userName}`}
                            title={user.userName}
                            width={35}
                            height={35}
                            className='rounded-full w-full h-full object-cover'
                          />
                        </div>
                      ))}
                      {/* Заполнители, если пользователей меньше 4 */}
                      {usersForType.length < 4 && Array.from({ length: 4 - usersForType.length }).map((_, index) => (
                        <div 
                          key={`placeholder-${index}`}
                          className="absolute rounded-full border-2 border-surfaceDimmed"
                          style={{
                            left: `${(usersForType.length + index) * 15}px`,
                            zIndex: usersForType.length + index,
                            width: '35px',
                            height: '35px'
                          }}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
            
         {/* Данные администратора */}
        <div className='w-full 2xl:w-[380px] flex flex-col gap-6 2xl:gap-8'>
          <div className='flex flex-col justify-center items-center min-h-[250px] 2xl:min-h-[265px] bg-surfaceDimmed rounded-xl shadow-lg transition-all hover:shadow-primary/20 hover:shadow-md p-[20px]'>
            {/* Шапка с ролью и иконками действий */}
            <div className='flex justify-center items-center gap-3 mb-4'>
              <span className='text-dynamicBase text-primary'>
                {currentUser?.userName}
              </span>
              <div className='flex gap-2 ml-2'>
                <MdModeEdit 
                  className='cursor-pointer text-gray-500 hover:text-primary transition-colors' 
                  onClick={() => setIsUserEditModalOpen(true)}
                  size={20}
                />
                <TbLockPassword 
                  className='cursor-pointer text-gray-500 hover:text-primary transition-colors'
                  onClick={() => setIsPasswordModalOpen(true)}
                  size={20}
                />
                <LogoutButtonComponent className="text-gray-500 hover:text-red-500" />
                <div className='cursor-pointer' type='button' onClick={() => setIsOpenCreatePlaylist(true)}>
                П
                </div>
              </div>
            </div>
            
            {/* Аватар */}
            <div className='relative group'>
              <Image
                src={currentUser?.photoPath 
                  ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${currentUser?.photoPath}` 
                  : '/assets/images/unknownUser.svg'
                }
                alt='Фото администратора'
                width={140}
                height={140}
                priority
                className='w-[120px] h-[120px] rounded-full object-cover shadow-md transition-all group-hover:border-primary group-hover:scale-105'
              />
              <div className='absolute inset-0 rounded-full bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity' />
            </div>
            
            {/* Информация */}
            <div className='flex flex-col justify-center items-center mt-4 text-center px-4'>
              <span className='text-dynamicBase text-primary mb-1'>
                {currentUser?.role === 'superAdmin' ? 'Супер-администратор' : 'Администратор'}
              </span>
              <span className='text-dynamicLite text-textMuted italic max-w-[240px] mb-4'>
                Слежу за битами… и за вами
              </span>
              
              {/* Группа кнопок */}
              <div className="grid grid-cols-2 gap-3 w-full">
                <button 
                  onClick={handleExport}
                  className="px-2 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                >
                  Отчет в PDF
                </button>
                
                <button 
                  onClick={async () => { await createLanguage() }}
                  className="px-2 py-2 text-dynamicLite border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                >
                  Добавить языки
                </button>
                
                <button 
                  onClick={async () => { await createAward() }}
                  className="px-2 py-2 text-dynamicLite border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                >
                  Добавить награды
                </button>
                
                <button 
                  onClick={async () => { await createCountry() }}
                  className="px-2 py-2 text-dynamicLite border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                >
                  Добавить страны
                </button>
              </div>
            </div>
          </div>
            
            {/* Сообщения от пользователей */}
            <div className='flex-1 rounded-[10px]'>
              <div className="mb-4">
                <SearchInputComponent
                  value={messageSearchTerm}
                  onChange={setMessageSearchTerm}
                  placeholder="Поиск сообщений..."
                />
              </div>
              <div className='flex flex-col gap-8 min-h-[200px] max-h-[760px] overflow-y-auto'>
                {filteredMessages.length > 0 ? (
                  filteredMessages.map((message) => (
                    <UserMessage 
                      key={message.id}
                      photoUser={message.User?.photoPath}
                      userName={message.User?.userName || 'Неизвестный пользователь'}
                      role={message.User?.role}
                      date={new Date(message.createdAt).toLocaleString()}
                      message={message.textMassage}
                      status={message.statusMassage}
                      id={message.id}
                    />
                  ))
                ) : (
                  <p className="text-center text-gray-500">
                    {messagesData?.findAllMessages?.length === 0 ? 
                      'Нет сообщений' : 
                      'Сообщения не найдены'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </SectionComponent>

      {/* Модальное окно редактирования пользователя */}
      <ModalComponent
        isOpen={isUserEditModalOpen}
        onClose={() => setIsUserEditModalOpen(false)}
      >
        <UpdateUserForm 
          onClose={() => setIsUserEditModalOpen(false)}
        />
      </ModalComponent>
      {/* Модальное окно смены пароля */}
      <ModalComponent
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      >
        <UpdatePasswordComponent 
          onClose={() => setIsPasswordModalOpen(false)}
        />
      </ModalComponent>
        <ModalComponent isOpen={isOpenCreatePlaylist} onClose={() => setIsOpenCreatePlaylist(false)}>
        <CreatePlaylistForm />
      </ModalComponent>
    </>
  )
}

export default memo(ProfileAdminPage)