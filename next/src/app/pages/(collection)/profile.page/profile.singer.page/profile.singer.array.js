export const dataCart2 = (singerCountries, setIsOpenAddCountry, singerLanguages, setIsOpenAddLanguage, singerAwards, setIsOpenAddAward) => [
  {
    title: "Языки исполнителя",
    value: singerLanguages.length > 0 ? singerLanguages.map(l => l.Language?.titleLanguage || '') : [],
    legacy: "Языки, на которых исполняются песни",
    border: "#4285F4",
    background: "rgba(66, 133, 244, 0.1)",
    onClick: () => setIsOpenAddLanguage(true),
    type: 'language' // Добавляем тип для идентификации
  },
  {
    title: "Страны исполнителя",
    value: singerCountries.length > 0 ? singerCountries.map(c => c.Country?.titleCountry || '') : [], 
    code: singerCountries.length > 0 ? singerCountries.map(c => c.Country?.codeCountry || '') : [], 
    legacy: "Ваше творческое наследие",
    border: "#FF6665",
    background: "rgba(255, 102, 101, 0.19)",
    onClick: () => setIsOpenAddCountry(true),
    type: 'country' // Добавляем тип для идентификации
  },
  {
    title: "Музыкальные награды",
    value: singerAwards.length > 0 ? singerAwards.map(a => a.Award?.titleAward || '') : [],
    legacy: "Ваши музыкальные достижения",
    border: "#2A7D71",
    background: "rgba(42, 125, 113, 0.08)",
    onClick: () => setIsOpenAddAward(true),
    type: 'award'
  }
];

export const dataCart3 = ['Карточка 1', 'Карточка 2', 'Карточка 3'];