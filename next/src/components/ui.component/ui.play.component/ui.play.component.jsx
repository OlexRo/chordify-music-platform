'use client'

import { GET_ALL_SONGS } from '@/graphql/graphql.queries/song.query'
import usePlayerStore from '@/store/useMusicbarStore'
import { useQuery } from '@apollo/client'
import { AdjustmentsHorizontalIcon, ChevronLeftIcon, ChevronRightIcon, MagnifyingGlassIcon, PauseIcon, PlayIcon, XMarkIcon } from '@heroicons/react/16/solid'
import { Checkbox, Divider, Drawer, FormControl, FormControlLabel, FormGroup, IconButton, InputAdornment, Radio, RadioGroup, TextField } from '@mui/material'
import { memo, useEffect, useState } from 'react'
import { GET_ALL_GENRES } from '../../../graphql/graphql.queries/genre.query'
import { GET_ALL_SINGER } from '../../../graphql/graphql.queries/singer.query'
import ButtonComponent from '../ui.button.component/ui.button.component'
import styles from './ui.play.module.scss'

const PlayButtonSectionComponent = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [filters, setFilters] = useState({
    genreIds: [],
    singerIds: [],
    isMat: null,
    isSingle: null
  })
  const [availableFilters, setAvailableFilters] = useState({
    genres: [],
    singers: [],
    hasMat: false,
    hasNonMat: false,
    hasSingles: false,
    hasAlbums: false
  })
  const [currentTextIndex, setCurrentTextIndex] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [genreSearch, setGenreSearch] = useState('')
  const [singerSearch, setSingerSearch] = useState('')

  const texts = [
    "Наслаждайся музыкой",
    "Слушай любимую музыку",
    "Открой для себя новое"
  ]

  const { 
    currentTrack, 
    isPlaying, 
    setCurrentTrack, 
    togglePlay, 
    playlist 
  } = usePlayerStore()
  
  const { data: songsData } = useQuery(GET_ALL_SONGS)
  const { data: genresData } = useQuery(GET_ALL_GENRES)
  const { data: singersData } = useQuery(GET_ALL_SINGER)

  const filteredGenres = genresData?.genres?.filter(genre => 
    genre.titleGenre.toLowerCase().includes(genreSearch.toLowerCase())
  ) || []

  const filteredSingers = singersData?.singers?.filter(singer => 
    (singer.group || singer.nickName).toLowerCase().includes(singerSearch.toLowerCase())
  ) || []

  const changeText = (direction) => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setTimeout(() => {
      if (direction === 'next') {
        setCurrentTextIndex((prev) => (prev + 1) % texts.length)
      } else {
        setCurrentTextIndex((prev) => (prev - 1 + texts.length) % texts.length)
      }
      setTimeout(() => {
        setIsTransitioning(false)
      }, 300)
    }, 300)
  }

  useEffect(() => {
    const interval = setInterval(() => {
      changeText('next')
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!songsData?.songs) return
    const songs = songsData.songs
    const genres = new Set()
    const singers = new Set()
    let hasMat = false
    let hasNonMat = false
    let hasSingles = false
    let hasAlbums = false
    songs.forEach(song => {
      if (song.Genre) genres.add(song.Genre.id)
      if (song.Singer) singers.add(song.Singer.id)
      if (song.isMat) hasMat = true
      if (!song.isMat) hasNonMat = true
      if (song.isSingle) hasSingles = true
      if (!song.isSingle) hasAlbums = true
    })
    setAvailableFilters({
      genres: Array.from(genres),
      singers: Array.from(singers),
      hasMat,
      hasNonMat,
      hasSingles,
      hasAlbums
    })
  }, [songsData])

  const getFilteredSongs = () => {
    if (!songsData?.songs) return [];
    return songsData.songs.filter(song => {
      if (filters.genreIds.length > 0 && !filters.genreIds.includes(song.Genre?.id)) return false;
      if (filters.singerIds.length > 0 && !filters.singerIds.includes(song.Singer?.id)) return false;
      if (filters.isMat !== null && song.isMat !== filters.isMat) return false;
      if (filters.isSingle !== null && song.isSingle !== filters.isSingle) return false;
      return true;
    });
  };

  const handlePlayFirstSong = () => {
    const filteredSongs = getFilteredSongs();
    if (filteredSongs.length === 0) {
      alert('Нет песен, соответствующих текущим фильтрам');
      return;
    }
    if (currentTrack && isPlaying && filteredSongs.some(song => song.id === currentTrack.id)) {
      togglePlay();
      return;
    }
    if (currentTrack && !isPlaying && filteredSongs.some(song => song.id === currentTrack.id)) {
      togglePlay();
      return;
    }
    const firstFilteredSong = filteredSongs[0];
    setCurrentTrack(firstFilteredSong, filteredSongs);
    togglePlay(true);
  };

  const applyFilters = () => {
    const filteredSongs = getFilteredSongs();
    if (filteredSongs.length === 0) {
      alert('Нет песен, соответствующих выбранным фильтрам');
      return;
    }
    const randomIndex = Math.floor(Math.random() * filteredSongs.length);
    const randomSong = filteredSongs[randomIndex];
    setCurrentTrack(randomSong, filteredSongs);
    togglePlay(true);
    setIsOpen(false);
  };

  const resetFilters = () => {
    setFilters({
      genreIds: [],
      singerIds: [],
      isMat: null,
      isSingle: null
    })
    setGenreSearch('')
    setSingerSearch('')
  }

  const handleGenreChange = (genreId) => {
    setFilters(prev => {
      if (prev.genreIds.includes(genreId)) {
        return {
          ...prev,
          genreIds: prev.genreIds.filter(id => id !== genreId)
        }
      } else {
        return {
          ...prev,
          genreIds: [...prev.genreIds, genreId]
        }
      }
    });
  };

  const handleSingerChange = (singerId) => {
    setFilters(prev => {
      if (prev.singerIds.includes(singerId)) {
        return {
          ...prev,
          singerIds: prev.singerIds.filter(id => id !== singerId)
        }
      } else {
        return {
          ...prev,
          singerIds: [...prev.singerIds, singerId]
        }
      }
    });
  };

  return (
    <div className={styles.buttonContainer}>
      <button 
        className={styles.playButtonSectionComponent}
        onClick={handlePlayFirstSong}
      >
        {currentTrack && getFilteredSongs().some(song => song.id === currentTrack.id) && isPlaying ? (
          <PauseIcon className={styles.iconPlayButtonSectionComponent} />
        ) : (
          <PlayIcon className={styles.iconPlayButtonSectionComponent} />
        )}
      </button>
      <h1 className={styles.titlePlayButtonSectionComponent}>
        Звук вашего дня
      </h1>
      <span className={styles.descriptionPlayButtonSectionComponent}>
        Динамический плейлист, который подстраивается под ваши вкусы
      </span>
      
      <ButtonComponent onClick={() => setIsOpen(true)}>
        <AdjustmentsHorizontalIcon className={styles.buttonIcon} />
        Настроить
      </ButtonComponent>
      
      <Drawer
  anchor="right"
  open={isOpen}
  onClose={() => setIsOpen(false)}
  sx={{
    '& .MuiDrawer-paper': {
      width: { xs: '100%', sm: 350 },
      maxWidth: '100%',
      padding: { xs: '15px', sm: '20px' },
      backgroundColor: '#1e1e1e',
      color: 'white',
      boxSizing: 'border-box'
    }
  }}
>
  <div className={styles.drawerContent}>
    <div className={styles.drawerHeader}>
      <IconButton 
        onClick={() => setIsOpen(false)} 
        className={styles.closeButton}
        sx={{'&.MuiIconButton-root': {padding: { xs: '4px', sm: '8px' }}}}
      >
        <XMarkIcon className={styles.closeIcon} />
      </IconButton>
    </div>
    
    <div className={styles.scrollableContent}>
      <h3 className={styles.filterTitle} style={{ fontSize: 'clamp(1rem, 4vw, 1.25rem)' }}>
        Фильтры
      </h3>
        
        {/* Жанры */}
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel} style={{ fontSize: 'clamp(0.75rem, 3vw, 0.875rem)' }}>
            Жанры
          </label>
          
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Поиск жанров..."
            value={genreSearch}
            onChange={(e) => setGenreSearch(e.target.value)}
            sx={{
              marginBottom: '12px',
              '& .MuiOutlinedInput-root': {
                color: 'white',
                '& fieldset': {
                  borderColor: '#8C6AB7',
                },
                '&:hover fieldset': {
                  borderColor: '#8C6AB7',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#8C6AB7',
                },
              },
              '& .MuiInputLabel-root': {
                color: 'rgba(255, 255, 255, 0.7)',
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <MagnifyingGlassIcon className={styles.searchIcon} />
                </InputAdornment>
              ),
              sx: {
                color: 'white',
                fontSize: 'clamp(0.75rem, 3vw, 0.875rem)',
                height: '40px',
              }
            }}
          />
          
          <div style={{ 
            maxHeight: '200px', 
            overflowY: 'auto',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '4px',
            padding: '8px'
          }}>
            <FormControl component="fieldset" sx={{ width: '100%' }}>
              <FormGroup>
                {filteredGenres.length > 0 ? (
                  filteredGenres.map(genre => (
                    <FormControlLabel
                      key={genre.id}
                      control={
                        <Checkbox
                          checked={filters.genreIds.includes(genre.id)}
                          onChange={() => handleGenreChange(genre.id)}
                          size="small"
                          sx={{
                            color: '#8C6AB7',
                            '&.Mui-checked': {
                              color: '#8C6AB7',
                            },
                          }}
                        />
                      }
                      label={genre.titleGenre}
                      sx={{
                        '& .MuiFormControlLabel-label': {
                          fontSize: 'clamp(0.75rem, 3vw, 0.875rem)',
                          color: 'rgba(255, 255, 255, 0.7)'
                        }
                      }}
                    />
                  ))
                ) : (
                  <div style={{ 
                    color: 'rgba(255, 255, 255, 0.5)', 
                    textAlign: 'center',
                    padding: '8px',
                    fontSize: '0.875rem'
                  }}>
                    Жанры не найдены
                  </div>
                )}
              </FormGroup>
            </FormControl>
          </div>
        </div>
        
        <Divider sx={{ 
          backgroundColor: 'rgba(255, 255, 255, 0.12)', 
          margin: { xs: '15px 0', sm: '20px 0' } 
        }} />
        
        {/* Исполнители */}
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel} style={{ fontSize: 'clamp(0.75rem, 3vw, 0.875rem)' }}>
            Исполнители
          </label>
          
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Поиск исполнителей..."
            value={singerSearch}
            onChange={(e) => setSingerSearch(e.target.value)}
            sx={{
              marginBottom: '12px',
              '& .MuiOutlinedInput-root': {
                color: 'white',
                '& fieldset': {
                  borderColor: '#8C6AB7',
                },
                '&:hover fieldset': {
                  borderColor: '#8C6AB7',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#8C6AB7',
                },
              },
              '& .MuiInputLabel-root': {
                color: 'rgba(255, 255, 255, 0.7)',
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <MagnifyingGlassIcon className={styles.searchIcon} />
                </InputAdornment>
              ),
              sx: {
                color: 'white',
                fontSize: 'clamp(0.75rem, 3vw, 0.875rem)',
                height: '40px',
              }
            }}
          />
          
          <div style={{ 
            maxHeight: '200px', 
            overflowY: 'auto',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '4px',
            padding: '8px'
          }}>
            <FormControl component="fieldset" sx={{ width: '100%' }}>
              <FormGroup>
                {filteredSingers.length > 0 ? (
                  filteredSingers.map(singer => (
                    <FormControlLabel
                      key={singer.id}
                      control={
                        <Checkbox
                          checked={filters.singerIds.includes(singer.id)}
                          onChange={() => handleSingerChange(singer.id)}
                          size="small"
                          sx={{
                            color: '#8C6AB7',
                            '&.Mui-checked': {
                              color: '#8C6AB7',
                            },
                          }}
                        />
                      }
                      label={singer.group || singer.nickName}
                      sx={{
                        '& .MuiFormControlLabel-label': {
                          fontSize: 'clamp(0.75rem, 3vw, 0.875rem)',
                          color: 'rgba(255, 255, 255, 0.7)'
                        }
                      }}
                    />
                  ))
                ) : (
                  <div style={{ 
                    color: 'rgba(255, 255, 255, 0.5)', 
                    textAlign: 'center',
                    padding: '8px',
                    fontSize: '0.875rem'
                  }}>
                    Исполнители не найдены
                  </div>
                )}
              </FormGroup>
            </FormControl>
          </div>
        </div>
        
        <Divider sx={{ 
          backgroundColor: 'rgba(255, 255, 255, 0.12)', 
          margin: { xs: '15px 0', sm: '20px 0' } 
        }} />
        
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel} style={{ fontSize: 'clamp(0.75rem, 3vw, 0.875rem)' }}>
            Мат:
          </label>
          <RadioGroup
            value={filters.isMat === null ? 'null' : filters.isMat ? 'true' : 'false'}
            onChange={(e) => setFilters({...filters, isMat: e.target.value === 'null' ? null : e.target.value === 'true'})}
            sx={{
              '& .MuiFormControlLabel-label': {
                fontSize: 'clamp(0.75rem, 3vw, 0.875rem)'
              },
              '& .MuiRadio-root': {
                color: '#8C6AB7',
                '&.Mui-checked': {
                  color: '#8C6AB7',
                },
              }
            }}
          >
            <FormControlLabel value="null" control={<Radio size="small" />} label="Не важно" />
            {availableFilters.hasMat && (
              <FormControlLabel value="true" control={<Radio size="small" />} label="С матом" />
            )}
            {availableFilters.hasNonMat && (
              <FormControlLabel value="false" control={<Radio size="small" />} label="Без мата" />
            )}
          </RadioGroup>
        </div>
        
        <Divider sx={{ 
          backgroundColor: 'rgba(255, 255, 255, 0.12)', 
          margin: { xs: '15px 0', sm: '20px 0' } 
        }} />
        
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel} style={{ fontSize: 'clamp(0.75rem, 3vw, 0.875rem)' }}>
            Тип:
          </label>
          <RadioGroup
            value={filters.isSingle === null ? 'null' : filters.isSingle ? 'true' : 'false'}
            onChange={(e) => setFilters({...filters, isSingle: e.target.value === 'null' ? null : e.target.value === 'true'})}
            sx={{
              '& .MuiFormControlLabel-label': {
                fontSize: 'clamp(0.75rem, 3vw, 0.875rem)'
              },
              '& .MuiRadio-root': {
                color: '#8C6AB7',
                '&.Mui-checked': {
                  color: '#8C6AB7',
                },
              }
            }}
          >
            <FormControlLabel value="null" control={<Radio size="small" />} label="Не важно" />
            {availableFilters.hasSingles && (
              <FormControlLabel value="true" control={<Radio size="small" />} label="Синглы" />
            )}
            {availableFilters.hasAlbums && (
              <FormControlLabel value="false" control={<Radio size="small" />} label="Альбомы" />
            )}
          </RadioGroup>
        </div>
        
        </div>
    
        <div className={styles.fixedButtons}>
          <Divider sx={{ 
            backgroundColor: 'rgba(255, 255, 255, 0.12)', 
            marginBottom: '16px'
          }} />
          
          <div className={styles.filterButtons} style={{ 
            gap: '12px',
          }}>
            <ButtonComponent 
              onClick={resetFilters}
              className={styles.secondaryButton}
              sx={{
                padding: { xs: '8px 12px', sm: '10px 16px' },
                fontSize: 'clamp(0.75rem, 3vw, 0.875rem)'
              }}
            >
              Сбросить
            </ButtonComponent>
            <ButtonComponent 
              onClick={applyFilters}
              className={styles.primaryButton}
              sx={{
                padding: { xs: '8px 12px', sm: '10px 16px' },
                fontSize: 'clamp(0.75rem, 3vw, 0.875rem)'
              }}
            >
              Применить
            </ButtonComponent>
          </div>
        </div>
      </div>
    </Drawer>
      
      <span className={styles.clickAction}>
        <ChevronLeftIcon 
          className={styles.iconsClickAction} 
          onClick={() => changeText('prev')}
        />
        <span 
          className={`${styles.textTransition} ${isTransitioning ? styles.fadeOut : styles.fadeIn}`}
          key={currentTextIndex}
        >
          {texts[currentTextIndex]}
        </span>
        <ChevronRightIcon 
          className={styles.iconsClickAction} 
          onClick={() => changeText('next')}
        />
      </span>
    </div>
  )
}

export default memo(PlayButtonSectionComponent)