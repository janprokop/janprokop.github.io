// TU ZMIENIASZ TREŚĆ: dane kontaktowe i portfolio.
// Puste '' = ta rzecz nie pokazuje się na stronie. Po zapisaniu pliku odśwież stronę.

const DANE = {
  kontakt: {
    email: 'janprokop@hotmail.com',
    telefon: '+48 517 421 068',
    linkedin: '',  // pełny adres, np. 'https://www.linkedin.com/in/...'
    github: '',    // pełny adres, np. 'https://github.com/...'
  },

  formularz: {
    // Pusty klucz: formularz otwiera program pocztowy odwiedzającego z gotową wiadomością.
    // Z kluczem: wiadomość wysyła się prosto ze strony. Darmowy klucz: https://web3forms.com (wpisujesz swój e-mail,
    // klucz przychodzi pocztą). Klucz może być jawny. Przed włączeniem przeczytaj punkt 4.4 w WYMAGANIA.md.
    klucz: '',
  },

  // Każda praca to jeden blok { … }, po nim przecinek. Skopiuj wzór i wstaw między nawiasy [ ].
  //
  //   {
  //     nazwa: 'Nazwa strony',
  //     rodzaj: 'Strona wizytówka',
  //     opis: 'Jedno zdanie: dla kogo i co było do zrobienia.',
  //     obraz: 'obrazy/portfolio/nazwa.webp',   // zrzut 16:10, np. 1280 × 800 px
  //     adres: 'https://...',                   // może być puste ''
  //   },
  portfolio: [
    {
      nazwa: 'Wizytówka Jan Prokop',
      rodzaj: 'Strona wizytówka',
      opis: 'Strona, którą właśnie oglądasz: własne logo, suwak od szkicu do gotowej wersji i formularz kontaktowy.',
      obraz: 'obrazy/portfolio/wizytowka.webp',
      adres: '#gora', // to ta strona, więc karta prowadzi na jej początek
    },
  ],
}
