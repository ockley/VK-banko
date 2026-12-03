/**
 * Læsbare navne på studieretninger og afsnit fra BEK nr 114.
 */
export const TRACK_LABELS = {
  fælles: 'Fælles BEK 114',
  grafisk: 'Grafisk design',
  interaktivt: 'Interaktivt design',
  kreativ: 'Kreativ kommunikation',
  fotografisk: 'Fotografisk kommunikation',
  coded: 'Coded Design',
  jura: '§ Jura & forsøg'
};

/**
 * Korte, slagkraftige guldkorn (maks. 5 stavelser, 100 % ord fra BEK nr 114).
 * Rim-ordet står altid til sidst.
 * - strict: true  => må bruges i Striks BEK-tilstand
 * - strict: false => kræver § 5-fravigelse og angiver deviationWords
 */
export const CURATED_GEMS = {
  1: [
    { text: 'Et portræt!', kind: 'Rim på en / et', track: 'fotografisk', strict: true },
    { text: 'Lov og ret!', kind: 'Rim på en / et', track: 'jura', strict: true },
    { text: 'Med afsæt!', kind: 'Rim på en / et', track: 'fotografisk', strict: true },
    { text: 'Identitet!', kind: 'Rim på en / et', track: 'grafisk', strict: true },
    { text: 'Kreativitet!', kind: 'Rim på en / et', track: 'fælles', strict: true },
    { text: 'I 1 år!', kind: 'BEK-tal', track: 'fælles', strict: true }
  ],
  2: [
    { text: 'Et foto!', kind: 'Rim på to', track: 'fotografisk', strict: true },
    { text: 'Trykt foto!', kind: 'Rim på to', track: 'grafisk', strict: true },
    { text: 'Lyd og foto!', kind: 'Rim på to', track: 'fælles', strict: true },
    { text: 'På niveau!', kind: 'Rim på to', track: 'jura', strict: true },
    { text: 'Fagligt niveau!', kind: 'Rim på to', track: 'fælles', strict: true }
  ],
  3: [
    { text: 'På tv!', kind: 'Rim på tre', track: 'interaktivt', strict: true },
    { text: 'Film og tv!', kind: 'Rim på tre', track: 'interaktivt', strict: true },
    { text: 'En idé!', kind: '§ 5-rim på tre', track: 'kreativ', strict: false, deviationWords: ['idé'] },
    { text: 'En ny idé!', kind: '§ 5-rim på tre', track: 'kreativ', strict: false, deviationWords: ['ny', 'idé'] },
    { text: 'Et billede!', kind: '§ 5-rim på tre', track: 'fotografisk', strict: false, deviationWords: ['billede'] },
    { text: 'Et medie!', kind: '§ 5-rim på tre', track: 'fælles', strict: false, deviationWords: ['medie'] }
  ],
  4: [
    { text: 'Kan håndtere!', kind: 'Rim på fire', track: 'fælles', strict: true },
    { text: 'Kan vurdere!', kind: 'Rim på fire', track: 'fælles', strict: true },
    { text: 'At reflektere!', kind: 'Rim på fire', track: 'fælles', strict: true },
    { text: 'At præsentere!', kind: 'Rim på fire', track: 'fotografisk', strict: true },
    { text: 'Med flere!', kind: 'Rim på fire', track: 'grafisk', strict: true }
  ],
  5: [
    { text: 'Led i forsøg!', kind: 'BEK § 5', track: 'jura', strict: true },
    { text: '5 nye mål!', kind: 'BEK-tal', track: 'fælles', strict: true }
  ],
  6: [
    { text: 'Kompleks!', kind: 'Rim på seks', track: 'fælles', strict: true },
    { text: 'I kontekst!', kind: 'Rim på seks', track: 'coded', strict: true },
    { text: 'Foto og tekst!', kind: 'Rim på seks', track: 'fælles', strict: true },
    { text: 'Ekspressiv kontekst!', kind: 'Rim på seks', track: 'coded', strict: true },
    { text: 'Træder i kraft!', kind: 'BEK § 6', track: 'jura', strict: true }
  ],
  7: [
    { text: 'Kreativ!', kind: 'Rim på syv', track: 'kreativ', strict: true },
    { text: 'Ekspressiv!', kind: 'Rim på syv', track: 'coded', strict: true },
    { text: 'Innovativ!', kind: 'Rim på syv', track: 'fælles', strict: true },
    { text: 'Coded Design!', kind: 'BEK stk. 7', track: 'coded', strict: true }
  ],
  9: [
    { text: 'Typografi!', kind: 'Rim på ni', track: 'grafisk', strict: true },
    { text: 'Fotografi!', kind: 'Rim på ni', track: 'fotografisk', strict: true },
    { text: 'Teknologi!', kind: 'Rim på ni', track: 'coded', strict: true },
    { text: 'Økonomi!', kind: 'Rim på ni', track: 'fælles', strict: true },
    { text: 'Teori!', kind: 'Rim på ni', track: 'fælles', strict: true },
    { text: 'Trykteknologi!', kind: 'Rim på ni', track: 'grafisk', strict: true }
  ],
  10: [
    { text: 'Typografi!', kind: 'Rim på ti', track: 'grafisk', strict: true },
    { text: 'Fotografi!', kind: 'Rim på ti', track: 'fotografisk', strict: true },
    { text: 'Teknologi!', kind: 'Rim på ti', track: 'coded', strict: true },
    { text: 'Økonomi!', kind: 'Rim på ti', track: 'fælles', strict: true },
    { text: 'Valgfri!', kind: 'Rim på ti', track: 'fælles', strict: true }
  ],
  15: [
    { text: 'Bachelorprojekt!', kind: 'BEK-tal', track: 'fælles', strict: true }
  ],
  18: [
    { text: 'Nr. 18!', kind: 'BEK-tal', track: 'jura', strict: true }
  ],
  20: [
    { text: 'Kreative!', kind: 'Rim på tyve', track: 'kreativ', strict: true },
    { text: 'Interaktive!', kind: 'Rim på tyve', track: 'interaktivt', strict: true },
    { text: 'Kan beskrive!', kind: 'Rim på tyve', track: 'fælles', strict: true }
  ],
  22: [
    { text: 'I medfør af lov!', kind: 'BEK § 22', track: 'jura', strict: true }
  ],
  24: [
    { text: 'Lov og ret!', kind: 'BEK-jura', track: 'jura', strict: true }
  ],
  27: [
    { text: 'Mikkel Leihardt!', kind: 'BEK 27. jan', track: 'jura', strict: true },
    { text: 'Emma Holm!', kind: 'BEK 27. jan', track: 'jura', strict: true }
  ],
  28: [
    { text: 'Lov og merit!', kind: 'BEK-jura', track: 'jura', strict: true }
  ],
  30: [
    { text: 'Til praktik!', kind: 'BEK-tal', track: 'fælles', strict: true },
    { text: 'Praktik!', kind: 'BEK-tal', track: 'fælles', strict: true },
    { text: 'Kreative!', kind: 'Rim på tredive', track: 'kreativ', strict: true }
  ],
  40: [
    { text: 'Gennemføre!', kind: 'Rim på fyrre', track: 'fælles', strict: true },
    { text: 'Kan gennemføre!', kind: 'Rim på fyrre', track: 'fælles', strict: true },
    { text: 'Skal gennemføre!', kind: 'Rim på fyrre', track: 'fælles', strict: true },
    { text: 'At gennemføre!', kind: 'Rim på fyrre', track: 'fælles', strict: true }
  ],
  50: [
    { text: 'Kompleks!', kind: 'Rim på halvtreds', track: 'fælles', strict: true },
    { text: 'I kontekst!', kind: 'Rim på halvtreds', track: 'coded', strict: true },
    { text: 'Grafik og tekst!', kind: 'Rim på halvtreds', track: 'fælles', strict: true },
    { text: 'En proces!', kind: '§ 5-rim på halvtreds', track: 'kreativ', strict: false, deviationWords: ['proces'] },
    { text: 'Ny proces!', kind: '§ 5-rim på halvtreds', track: 'fælles', strict: false, deviationWords: ['ny', 'proces'] },
    { text: 'Kompleks proces!', kind: '§ 5-rim på halvtreds', track: 'coded', strict: false, deviationWords: ['proces'] }
  ],
  60: [
    { text: 'I 1 år!', kind: 'BEK-tal', track: 'fælles', strict: true },
    { text: 'Kompleks!', kind: 'Rim på tres', track: 'fælles', strict: true },
    { text: 'I kontekst!', kind: 'Rim på tres', track: 'coded', strict: true },
    { text: 'Grafik og tekst!', kind: 'Rim på tres', track: 'fælles', strict: true },
    { text: 'En proces!', kind: '§ 5-rim på tres', track: 'kreativ', strict: false, deviationWords: ['proces'] },
    { text: 'Kompleks proces!', kind: '§ 5-rim på tres', track: 'coded', strict: false, deviationWords: ['proces'] }
  ],
  70: [
    { text: 'På tværs!', kind: 'Rim på halvfjerds', track: 'fælles', strict: true },
    { text: 'Design på tværs!', kind: 'Rim på halvfjerds', track: 'fælles', strict: true },
    { text: 'Kode på tværs!', kind: 'Rim på halvfjerds', track: 'coded', strict: true },
    { text: 'Foto på tværs!', kind: 'Rim på halvfjerds', track: 'fotografisk', strict: true },
    { text: 'Stil på tværs!', kind: 'Rim på halvfjerds', track: 'grafisk', strict: true }
  ],
  80: [
    { text: 'I praksis!', kind: 'Rim på firs', track: 'fælles', strict: true },
    { text: 'Kode i praksis!', kind: 'Rim på firs', track: 'coded', strict: true },
    { text: 'Stil i praksis!', kind: 'Rim på firs', track: 'grafisk', strict: true },
    { text: 'Lyd i praksis!', kind: 'Rim på firs', track: 'fælles', strict: true },
    { text: 'Etik i praksis!', kind: 'Rim på firs', track: 'fælles', strict: true }
  ],
  90: [
    { text: 'Relevans!', kind: 'Rim på halvfems', track: 'kreativ', strict: true },
    { text: 'Med relevans!', kind: 'Rim på halvfems', track: 'kreativ', strict: true },
    { text: 'Intelligens!', kind: 'Rim på halvfems', track: 'coded', strict: true }
  ]
};
