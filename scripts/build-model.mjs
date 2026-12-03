import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const RAW_PATH = path.join(ROOT, 'data', 'bek114-raw.txt');
const JS_OUT_PATH = path.join(ROOT, 'data', 'bek114-model.js');
const JSON_OUT_PATH = path.join(ROOT, 'data', 'bek114-model.json');

/**
 * Komplet klassifikation af alle unikke ord-tokens i BEK nr 114 af 27/01/2023.
 * pos: navneord | udsagnsord | tillægsord | biord | forholdsord | bindeord | stedord | kendeord | talord | egennavn | forkortelse | sammensætningsled | engelsk
 * form: grammatisk bøjningsform (bruges ved sætningsgenerering og § 5-fravigelser)
 * rhyme: lydlig dansk rim-endelse
 */
const LEXICON = {
  // --- A ---
  "a": { pos: "egennavn", form: "ubøjet", rhyme: "-a" },
  "adgang": { pos: "navneord", form: "ental-n", rhyme: "-ang" },
  "af": { pos: "forholdsord", form: "ubøjet", rhyme: "-a" },
  "afsender-": { pos: "sammensætningsled", form: "ubøjet", rhyme: "-er" },
  "afsæt": { pos: "navneord", form: "ental-t", rhyme: "-æt" },
  "aftagere": { pos: "navneord", form: "flertal", rhyme: "-ere" },
  "aktiverende": { pos: "tillægsord", form: "tillægsform", rhyme: "-ende" },
  "alene": { pos: "biord", form: "ubøjet", rhyme: "-ene" },
  "alle": { pos: "stedord", form: "flertal", rhyme: "-alle" },
  "analyse": { pos: "navneord", form: "ental-n", rhyme: "-yse" },
  "analytiske": { pos: "tillægsord", form: "e-form", rhyme: "-iske" },
  "andre": { pos: "stedord", form: "flertal", rhyme: "-andre" },
  "angivet": { pos: "udsagnsord", form: "tillægsform", rhyme: "-et" },
  "animation": { pos: "navneord", form: "ental-n", rhyme: "-ion" },
  "ansvar": { pos: "navneord", form: "ental-t", rhyme: "-ar" },
  "anvende": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ende" },
  "anvendelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "anvendt": { pos: "tillægsord", form: "t-form", rhyme: "-endt" },
  "applikationer": { pos: "navneord", form: "flertal", rhyme: "-oner" },
  "arbejde": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ejde" }, // også brugt som navneord (ental-t) i § 2
  "arkitektur": { pos: "navneord", form: "ental-n", rhyme: "-ur" },
  "art": { pos: "navneord", form: "ubøjet", rhyme: "-art" },
  "at": { pos: "bindeord", form: "ubøjet", rhyme: "-at" },
  "august": { pos: "navneord", form: "ubøjet", rhyme: "-ust" },
  "avanceret": { pos: "tillægsord", form: "t-form", rhyme: "-eret" },

  // --- B ---
  "b": { pos: "egennavn", form: "ubøjet", rhyme: "-e" },
  "bachelor": { pos: "engelsk", form: "ental-n", rhyme: "-or" },
  "bachelorprojekt": { pos: "navneord", form: "ental-t", rhyme: "-ekt" },
  "bachelor’s": { pos: "engelsk", form: "ejefald", rhyme: "-ors" },
  "baggrund": { pos: "navneord", form: "ental-n", rhyme: "-und" },
  "bearbejdning": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "beføjelser": { pos: "navneord", form: "flertal", rhyme: "-elser" },
  "begrunde": { pos: "udsagnsord", form: "navnemåde", rhyme: "-unde" },
  "begyndt": { pos: "udsagnsord", form: "tillægsform", rhyme: "-ynd" },
  "bekendtgørelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "bekendtgørelsen": { pos: "navneord", form: "bestemt-n", rhyme: "-elsen" },
  "bemyndigelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "beskrive": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ive" },
  "beskæftigelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "består": { pos: "udsagnsord", form: "nutid", rhyme: "-år" },
  "betegnelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "bilag": { pos: "navneord", form: "ental-t", rhyme: "-ag" },
  "billedbehandling": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "billeder": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "billedteori": { pos: "navneord", form: "ental-n", rhyme: "-i" },
  "brand": { pos: "navneord", form: "ental-t", rhyme: "-and" },
  "branding": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "brug": { pos: "navneord", form: "ental-n", rhyme: "-ug" },
  "brugeradfærd": { pos: "navneord", form: "ental-n", rhyme: "-ær" },
  "brugeranalyse": { pos: "navneord", form: "ental-n", rhyme: "-yse" },
  "brugere": { pos: "navneord", form: "flertal", rhyme: "-ere" },
  "brugergrænseflader": { pos: "navneord", form: "flertal", rhyme: "-ader" },
  "brugerorienteret": { pos: "tillægsord", form: "grundform", rhyme: "-eret" },
  "bundne": { pos: "tillægsord", form: "e-form", rhyme: "-undne" },

  // --- C ---
  "c": { pos: "egennavn", form: "ubøjet", rhyme: "-e" },
  "coded": { pos: "engelsk", form: "ubøjet", rhyme: "-ed" },
  "communication": { pos: "engelsk", form: "ubøjet", rhyme: "-on" },
  "creation": { pos: "engelsk", form: "ubøjet", rhyme: "-on" },

  // --- D ---
  "d": { pos: "egennavn", form: "ubøjet", rhyme: "-e" },
  "data": { pos: "navneord", form: "flertal", rhyme: "-ata" },
  "databehandling": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "de": { pos: "kendeord", form: "flertal", rhyme: "-i" },
  "december": { pos: "navneord", form: "ubøjet", rhyme: "-er" },
  "degree": { pos: "engelsk", form: "ubøjet", rhyme: "-i" },
  "del": { pos: "navneord", form: "ental-n", rhyme: "-el" },
  "delegation": { pos: "navneord", form: "ental-n", rhyme: "-ion" },
  "deltage": { pos: "udsagnsord", form: "navnemåde", rhyme: "-age" },
  "den": { pos: "kendeord", form: "ental-n", rhyme: "-en" },
  "denne": { pos: "stedord", form: "ental-n", rhyme: "-enne" },
  "der": { pos: "stedord", form: "ubøjet", rhyme: "-er" },
  "design": { pos: "navneord", form: "ental-t", rhyme: "-ajn" },
  "design-": { pos: "sammensætningsled", form: "ubøjet", rhyme: "-ajn" },
  "designe": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ajne" },
  "designkoncepter": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "designopgaver": { pos: "navneord", form: "flertal", rhyme: "-aver" },
  "designparametre": { pos: "navneord", form: "flertal", rhyme: "-etre" },
  "designprocesser": { pos: "navneord", form: "flertal", rhyme: "-esser" },
  "designprodukter": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "designsprog": { pos: "navneord", form: "ental-t", rhyme: "-og" },
  "det": { pos: "kendeord", form: "ental-t", rhyme: "-e" },
  "digital": { pos: "tillægsord", form: "grundform", rhyme: "-al" },
  "digitale": { pos: "tillægsord", form: "e-form", rhyme: "-ale" },
  "direction": { pos: "engelsk", form: "ubøjet", rhyme: "-on" },
  "dynamiske": { pos: "tillægsord", form: "e-form", rhyme: "-iske" },

  // --- E ---
  "e": { pos: "egennavn", form: "ubøjet", rhyme: "-e" },
  "ects-point": { pos: "navneord", form: "flertal", rhyme: "-øjnt" },
  "editorial": { pos: "engelsk", form: "ubøjet", rhyme: "-al" },
  "efter": { pos: "forholdsord", form: "ubøjet", rhyme: "-er" },
  "egen": { pos: "stedord", form: "ental-n", rhyme: "-en" },
  "egne": { pos: "stedord", form: "flertal", rhyme: "-ejne" },
  "eksamen": { pos: "navneord", form: "ental-n", rhyme: "-en" },
  "eksekvering": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "ekspressiv": { pos: "tillægsord", form: "grundform", rhyme: "-iv" },
  "eller": { pos: "bindeord", form: "ubøjet", rhyme: "-er" },
  "emballagedesign": { pos: "navneord", form: "ental-t", rhyme: "-ajn" },
  "emma": { pos: "egennavn", form: "ubøjet", rhyme: "-a" },
  "en": { pos: "kendeord", form: "ental-n", rhyme: "-en" },
  "engelske": { pos: "tillægsord", form: "e-form", rhyme: "-elske" },
  "enheder": { pos: "navneord", form: "flertal", rhyme: "-eder" },
  "enkelte": { pos: "tillægsord", form: "e-form", rhyme: "-elte" },
  "entreprenørskab": { pos: "navneord", form: "ental-t", rhyme: "-ab" },
  "er": { pos: "udsagnsord", form: "nutid", rhyme: "-er" },
  "erhvervsakademiuddannelser": { pos: "navneord", form: "flertal", rhyme: "-elser" },
  "erhvervsforståelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "et": { pos: "kendeord", form: "ental-t", rhyme: "-et" },
  "etik": { pos: "navneord", form: "ental-n", rhyme: "-ik" },

  // --- F ---
  "faggrupper": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "faglig": { pos: "tillægsord", form: "grundform", rhyme: "-ig" },
  "faglige": { pos: "tillægsord", form: "e-form", rhyme: "-ie" },
  "faglighed": { pos: "navneord", form: "ental-n", rhyme: "-ed" },
  "fagligt": { pos: "tillægsord", form: "t-form", rhyme: "-igt" },
  "faser": { pos: "navneord", form: "flertal", rhyme: "-aser" },
  "fastsat": { pos: "udsagnsord", form: "tillægsform", rhyme: "-at" },
  "fastsættes": { pos: "udsagnsord", form: "nutid-passiv", rhyme: "-ettes" },
  "film": { pos: "navneord", form: "flertal", rhyme: "-ilm" },
  "filmkoncepter": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "flere": { pos: "tillægsord", form: "flertal", rhyme: "-ere" },
  "fontdesign": { pos: "navneord", form: "ental-t", rhyme: "-ajn" },
  "for": { pos: "forholdsord", form: "ubøjet", rhyme: "-or" },
  "forhold": { pos: "navneord", form: "flertal", rhyme: "-old" },
  "form": { pos: "navneord", form: "ental-n", rhyme: "-orm" },
  "formgivning": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "formidle": { pos: "udsagnsord", form: "navnemåde", rhyme: "-idle" },
  "formidling": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "formsprogs": { pos: "navneord", form: "ejefald", rhyme: "-ogs" },
  "formål": { pos: "navneord", form: "ental-t", rhyme: "-ål" },
  "formålet": { pos: "navneord", form: "bestemt-t", rhyme: "-ålet" },
  "forretningsideer": { pos: "navneord", form: "flertal", rhyme: "-eer" },
  "forskellige": { pos: "tillægsord", form: "e-form", rhyme: "-ie" },
  "forskningsministerens": { pos: "navneord", form: "ejefald", rhyme: "-ens" },
  "forskningsstyrelsen": { pos: "egennavn", form: "bestemt-n", rhyme: "-elsen" },
  "forstå": { pos: "udsagnsord", form: "navnemåde", rhyme: "-å" },
  "forsøg": { pos: "navneord", form: "ental-t", rhyme: "-øg" },
  "forsøgets": { pos: "navneord", form: "ejefald", rhyme: "-øgets" },
  "fortsætter": { pos: "udsagnsord", form: "nutid", rhyme: "-ætter" },
  "foto": { pos: "navneord", form: "ental-t", rhyme: "-o" },
  "fotografering": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "fotografi": { pos: "navneord", form: "ental-t", rhyme: "-i" },
  "fotografisk": { pos: "tillægsord", form: "grundform", rhyme: "-isk" },
  "fotografiske": { pos: "tillægsord", form: "e-form", rhyme: "-iske" },
  "fravigelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "fuldtidsstuderendes": { pos: "navneord", form: "ejefald", rhyme: "-endes" },
  "fuldtidsuddannelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "funktion": { pos: "navneord", form: "ental-n", rhyme: "-ion" },
  "fælles": { pos: "tillægsord", form: "ubøjet", rhyme: "-elles" },
  "færdigheder": { pos: "navneord", form: "flertal", rhyme: "-eder" },
  "følgende": { pos: "tillægsord", form: "tillægsform", rhyme: "-ende" },

  // --- G ---
  "generativt": { pos: "tillægsord", form: "t-form", rhyme: "-ivt" },
  "gennemføre": { pos: "udsagnsord", form: "navnemåde", rhyme: "-øre" },
  "gennemførelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "genre-": { pos: "sammensætningsled", form: "ubøjet", rhyme: "-e" },
  "genrer": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "giver": { pos: "udsagnsord", form: "nutid", rhyme: "-er" },
  "grafik": { pos: "navneord", form: "ental-n", rhyme: "-ik" },
  "grafisk": { pos: "tillægsord", form: "grundform", rhyme: "-isk" },
  "grafiske": { pos: "tillægsord", form: "e-form", rhyme: "-iske" },
  "graphic": { pos: "engelsk", form: "ubøjet", rhyme: "-ik" },
  "graphic-design": { pos: "navneord", form: "ubøjet", rhyme: "-ajn" },
  "grundlag": { pos: "navneord", form: "ental-t", rhyme: "-ag" },
  "grundlæggende": { pos: "tillægsord", form: "tillægsform", rhyme: "-ende" },
  "gælder": { pos: "udsagnsord", form: "nutid", rhyme: "-ælder" },

  // --- H ---
  "har": { pos: "udsagnsord", form: "nutid", rhyme: "-ar" },
  "hardware": { pos: "navneord", form: "ubøjet", rhyme: "-ær" },
  "have": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ave" },
  "henblik": { pos: "navneord", form: "ental-t", rhyme: "-ik" },
  "henhold": { pos: "navneord", form: "ental-t", rhyme: "-old" },
  "hensyntagen": { pos: "navneord", form: "ental-n", rhyme: "-en" },
  "heraf": { pos: "biord", form: "ubøjet", rhyme: "-af" },
  "herunder": { pos: "biord", form: "ubøjet", rhyme: "-under" },
  "hjælp": { pos: "navneord", form: "ental-n", rhyme: "-ælp" },
  "holm": { pos: "egennavn", form: "ubøjet", rhyme: "-olm" },
  "hver": { pos: "stedord", form: "ental-n", rhyme: "-er" },
  "hvoraf": { pos: "biord", form: "ubøjet", rhyme: "-af" },
  "håndtere": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ere" },
  "håndtering": { pos: "navneord", form: "ental-n", rhyme: "-ing" },

  // --- I ---
  "i": { pos: "forholdsord", form: "ubøjet", rhyme: "-i" },
  "identificere": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ere" },
  "identitet": { pos: "navneord", form: "ental-n", rhyme: "-et" },
  "identiteter": { pos: "navneord", form: "flertal", rhyme: "-eter" },
  "idé-": { pos: "sammensætningsled", form: "ubøjet", rhyme: "-e" },
  "idéer": { pos: "navneord", form: "flertal", rhyme: "-eer" },
  "idégenerering": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "illustrationer": { pos: "navneord", form: "flertal", rhyme: "-oner" },
  "implementere": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ere" },
  "implementering": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "in": { pos: "engelsk", form: "ubøjet", rhyme: "-in" },
  "inden": { pos: "forholdsord", form: "ubøjet", rhyme: "-en" },
  "indgå": { pos: "udsagnsord", form: "navnemåde", rhyme: "-å" },
  "indhold": { pos: "navneord", form: "ental-t", rhyme: "-old" },
  "indsigter": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "innovation": { pos: "navneord", form: "ental-n", rhyme: "-ion" },
  "innovativ": { pos: "tillægsord", form: "grundform", rhyme: "-iv" },
  "innovativt": { pos: "tillægsord", form: "t-form", rhyme: "-ivt" },
  "integration": { pos: "navneord", form: "ental-n", rhyme: "-ion" },
  "integrerede": { pos: "tillægsord", form: "e-form", rhyme: "-erede" },
  "integreret": { pos: "tillægsord", form: "t-form", rhyme: "-eret" },
  "intelligens": { pos: "navneord", form: "ental-n", rhyme: "-ens" },
  "interaktion": { pos: "navneord", form: "ental-n", rhyme: "-ion" },
  "interaktionsformer": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "interaktionssituationer": { pos: "navneord", form: "flertal", rhyme: "-oner" },
  "interaktive": { pos: "tillægsord", form: "e-form", rhyme: "-ive" },
  "interaktivitet": { pos: "navneord", form: "ental-n", rhyme: "-et" },
  "interaktivt": { pos: "tillægsord", form: "t-form", rhyme: "-ivt" },

  // --- J ---
  "januar": { pos: "navneord", form: "ubøjet", rhyme: "-ar" },
  "jf": { pos: "forkortelse", form: "ubøjet", rhyme: "-ø" },
  "juni": { pos: "navneord", form: "ubøjet", rhyme: "-uni" },
  "juridiske": { pos: "tillægsord", form: "e-form", rhyme: "-iske" },

  // --- K ---
  "kamera": { pos: "navneord", form: "ental-t", rhyme: "-a" },
  "kan": { pos: "udsagnsord", form: "nutid", rhyme: "-an" },
  "kerneområder": { pos: "navneord", form: "flertal", rhyme: "-åder" },
  "klienter": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "knyttet": { pos: "tillægsord", form: "tillægsform", rhyme: "-ettet" },
  "kode": { pos: "navneord", form: "ental-n", rhyme: "-ode" },
  "kodning": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "kommende": { pos: "tillægsord", form: "tillægsform", rhyme: "-ende" },
  "kommunikation": { pos: "navneord", form: "ental-n", rhyme: "-ion" },
  "kommunikations-": { pos: "sammensætningsled", form: "ubøjet", rhyme: "-ons" },
  "kommunikationsbranchen": { pos: "navneord", form: "bestemt-n", rhyme: "-en" },
  "kommunikationskoncepter": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "kommunikationsløsninger": { pos: "navneord", form: "flertal", rhyme: "-inger" },
  "kommunikationsområde": { pos: "navneord", form: "ental-t", rhyme: "-åde" },
  "kommunikationsopgaver": { pos: "navneord", form: "flertal", rhyme: "-aver" },
  "kommunikationsproblemer": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "kommunikationsprodukt": { pos: "navneord", form: "ental-t", rhyme: "-ukt" },
  "kommunikationsprodukter": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "kommunikationsrelaterede": { pos: "tillægsord", form: "e-form", rhyme: "-erede" },
  "kommunikationsteori": { pos: "navneord", form: "ental-n", rhyme: "-i" },
  "kompetencer": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "kompleks": { pos: "tillægsord", form: "grundform", rhyme: "-eks" },
  "komplekse": { pos: "tillægsord", form: "e-form", rhyme: "-ekse" },
  "koncepter": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "konceptudvikle": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ikle" },
  "konceptudvikling": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "konceptuel": { pos: "tillægsord", form: "grundform", rhyme: "-el" },
  "kontekst": { pos: "navneord", form: "ental-n", rhyme: "-ekst" },
  "kraft": { pos: "navneord", form: "ental-n", rhyme: "-aft" },
  "kreativ": { pos: "tillægsord", form: "grundform", rhyme: "-iv" },
  "kreative": { pos: "tillægsord", form: "e-form", rhyme: "-ive" },
  "kreativitet": { pos: "navneord", form: "ental-n", rhyme: "-et" },
  "kunne": { pos: "udsagnsord", form: "navnemåde", rhyme: "-unne" },
  "kunstig": { pos: "tillægsord", form: "grundform", rhyme: "-ig" },
  "kvalificere": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ere" },

  // --- L ---
  "led": { pos: "navneord", form: "ental-t", rhyme: "-ed" },
  "lede": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ede" },
  "leihardt": { pos: "egennavn", form: "ubøjet", rhyme: "-art" },
  "levende": { pos: "tillægsord", form: "tillægsform", rhyme: "-ende" },
  "litra": { pos: "navneord", form: "ubøjet", rhyme: "-a" },
  "lov": { pos: "navneord", form: "ental-n", rhyme: "-ov" },
  "lovbekendtgørelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "lyd": { pos: "navneord", form: "ental-n", rhyme: "-yd" },
  "lyssætning": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "lærerkvalifikationer": { pos: "navneord", form: "flertal", rhyme: "-oner" },
  "læringsbehov": { pos: "navneord", form: "flertal", rhyme: "-ov" },
  "læringsudbytte": { pos: "navneord", form: "ental-t", rhyme: "-ytte" },
  "læringsudbyttet": { pos: "navneord", form: "bestemt-t", rhyme: "-yttet" },
  "løsning": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "løsninger": { pos: "navneord", form: "flertal", rhyme: "-inger" },

  // --- M ---
  "markedsføring": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "markedspotentialer": { pos: "navneord", form: "flertal", rhyme: "-aler" },
  "marts": { pos: "navneord", form: "ubøjet", rhyme: "-arts" },
  "maskinlæring": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "med": { pos: "forholdsord", form: "ubøjet", rhyme: "-ed" },
  "medfør": { pos: "navneord", form: "ental-t", rhyme: "-ør" },
  "mediebranchen": { pos: "navneord", form: "bestemt-n", rhyme: "-en" },
  "mediefag": { pos: "navneord", form: "flertal", rhyme: "-ag" },
  "medieforståelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "medieområdet": { pos: "navneord", form: "bestemt-t", rhyme: "-ådet" },
  "medieplatforme": { pos: "navneord", form: "flertal", rhyme: "-orme" },
  "medieproduktion": { pos: "navneord", form: "ental-n", rhyme: "-ion" },
  "medier": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "mediering": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "mediernes": { pos: "navneord", form: "ejefald", rhyme: "-es" },
  "medieudvikling": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "merit": { pos: "navneord", form: "ental-n", rhyme: "-it" },
  "metode": { pos: "navneord", form: "ental-n", rhyme: "-ode" },
  "metoder": { pos: "navneord", form: "flertal", rhyme: "-oder" },
  "metodevalg": { pos: "navneord", form: "ental-t", rhyme: "-alg" },
  "mikkel": { pos: "egennavn", form: "ubøjet", rhyme: "-el" },
  "mobile": { pos: "tillægsord", form: "e-form", rhyme: "-ile" },
  "mode": { pos: "navneord", form: "ental-n", rhyme: "-ode" },
  "modtagerforhold": { pos: "navneord", form: "flertal", rhyme: "-old" },
  "motion": { pos: "navneord", form: "ubøjet", rhyme: "-on" },
  "motion-design": { pos: "navneord", form: "ental-t", rhyme: "-ajn" },
  "mål": { pos: "navneord", form: "flertal", rhyme: "-ål" },
  "målgruppeanalyse": { pos: "navneord", form: "ental-n", rhyme: "-yse" },
  "målgrupper": { pos: "navneord", form: "flertal", rhyme: "-er" },

  // --- N ---
  "niveau": { pos: "navneord", form: "ental-t", rhyme: "-o" },
  "normeret": { pos: "udsagnsord", form: "tillægsform", rhyme: "-eret" },
  "nr": { pos: "forkortelse", form: "ubøjet", rhyme: "-er" },
  "nuværende": { pos: "tillægsord", form: "tillægsform", rhyme: "-ende" },
  "nye": { pos: "tillægsord", form: "e-form", rhyme: "-ye" },

  // --- O ---
  "obligatoriske": { pos: "tillægsord", form: "e-form", rhyme: "-iske" },
  "of": { pos: "engelsk", form: "ubøjet", rhyme: "-ov" },
  "og": { pos: "bindeord", form: "ubøjet", rhyme: "-å" },
  "om": { pos: "forholdsord", form: "ubøjet", rhyme: "-om" },
  "omfang": { pos: "navneord", form: "ental-t", rhyme: "-ang" },
  "omfatter": { pos: "udsagnsord", form: "nutid", rhyme: "-atter" },
  "områder": { pos: "navneord", form: "flertal", rhyme: "-åder" },
  "omtaledrevet": { pos: "tillægsord", form: "t-form", rhyme: "-evet" },
  "ophæves": { pos: "udsagnsord", form: "nutid-passiv", rhyme: "-æves" },
  "oplevelser": { pos: "navneord", form: "flertal", rhyme: "-elser" },
  "oplevelsesdesign": { pos: "navneord", form: "ental-t", rhyme: "-ajn" },
  "opnå": { pos: "udsagnsord", form: "navnemåde", rhyme: "-å" },
  "oprettelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "opsøge": { pos: "udsagnsord", form: "navnemåde", rhyme: "-øge" },
  "optagelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "optisk": { pos: "tillægsord", form: "grundform", rhyme: "-isk" },
  "originalitet": { pos: "navneord", form: "ental-n", rhyme: "-et" },
  "over": { pos: "forholdsord", form: "ubøjet", rhyme: "-over" },
  "overvejelser": { pos: "navneord", form: "flertal", rhyme: "-elser" },

  // --- P ---
  "platforme": { pos: "navneord", form: "flertal", rhyme: "-orme" },
  "portræt": { pos: "navneord", form: "ental-t", rhyme: "-æt" },
  "postproduktion": { pos: "navneord", form: "ental-n", rhyme: "-ion" },
  "praksis": { pos: "navneord", form: "ental-n", rhyme: "-is" },
  "praksisnære": { pos: "tillægsord", form: "e-form", rhyme: "-ære" },
  "praktik": { pos: "navneord", form: "ental-n", rhyme: "-ik" },
  "praktisk": { pos: "tillægsord", form: "grundform", rhyme: "-isk" },
  "praktiske": { pos: "tillægsord", form: "e-form", rhyme: "-iske" },
  "premedieprocesser": { pos: "navneord", form: "flertal", rhyme: "-esser" },
  "problemfelt": { pos: "navneord", form: "ental-t", rhyme: "-elt" },
  "problemløsende": { pos: "tillægsord", form: "tillægsform", rhyme: "-ende" },
  "problemløsning": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "problemstillinger": { pos: "navneord", form: "flertal", rhyme: "-inger" },
  "procesforståelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "procesmetoder": { pos: "navneord", form: "flertal", rhyme: "-oder" },
  "processer": { pos: "navneord", form: "flertal", rhyme: "-esser" },
  "produkter": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "produktion": { pos: "navneord", form: "ental-n", rhyme: "-ion" },
  "produktionsmetoder": { pos: "navneord", form: "flertal", rhyme: "-oder" },
  "professionel": { pos: "tillægsord", form: "grundform", rhyme: "-el" },
  "professionens": { pos: "navneord", form: "ejefald", rhyme: "-ens" },
  "professionsbachelor": { pos: "navneord", form: "ental-n", rhyme: "-or" },
  "professionsbacheloruddannelser": { pos: "navneord", form: "flertal", rhyme: "-elser" },
  "professionsfeltet": { pos: "navneord", form: "bestemt-t", rhyme: "-eltet" },
  "professionsorienteret": { pos: "tillægsord", form: "grundform", rhyme: "-eret" },
  "professionsrelaterede": { pos: "tillægsord", form: "e-form", rhyme: "-erede" },
  "programme": { pos: "engelsk", form: "ubøjet", rhyme: "-æm" },
  "programmering": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "projektbeskrivelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "præsentation": { pos: "navneord", form: "ental-n", rhyme: "-ion" },
  "præsentere": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ere" },
  "prøver": { pos: "navneord", form: "flertal", rhyme: "-øver" },
  "publicering": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "på": { pos: "forholdsord", form: "ubøjet", rhyme: "-å" },
  "påtage": { pos: "udsagnsord", form: "navnemåde", rhyme: "-age" },

  // --- R ---
  "rammerne": { pos: "navneord", form: "bestemt-pl", rhyme: "-erne" },
  "rapporteringsform": { pos: "navneord", form: "ental-n", rhyme: "-orm" },
  "redskab": { pos: "navneord", form: "ental-t", rhyme: "-ab" },
  "redskaber": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "reflektere": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ere" },
  "regler": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "reglerne": { pos: "navneord", form: "bestemt-pl", rhyme: "-erne" },
  "reklame": { pos: "navneord", form: "ental-n", rhyme: "-ame" },
  "relaterede": { pos: "tillægsord", form: "e-form", rhyme: "-erede" },
  "relateret": { pos: "tillægsord", form: "t-form", rhyme: "-eret" },
  "relation": { pos: "navneord", form: "ental-n", rhyme: "-ion" },
  "relevans": { pos: "navneord", form: "ental-n", rhyme: "-ans" },
  "research": { pos: "navneord", form: "ubøjet", rhyme: "-ørtj" },
  "researchbaseret": { pos: "tillægsord", form: "grundform", rhyme: "-eret" },
  "resultater": { pos: "navneord", form: "flertal", rhyme: "-ater" },
  "ret": { pos: "navneord", form: "ental-n", rhyme: "-æt" },
  "retorik": { pos: "navneord", form: "ental-n", rhyme: "-ik" },

  // --- S ---
  "samarbejde": { pos: "navneord", form: "ental-t", rhyme: "-ejde" },
  "samarbejdspartnere": { pos: "navneord", form: "flertal", rhyme: "-ere" },
  "samarbejdsprocesser": { pos: "navneord", form: "flertal", rhyme: "-esser" },
  "samlet": { pos: "tillægsord", form: "t-form", rhyme: "-et" },
  "samt": { pos: "bindeord", form: "ubøjet", rhyme: "-amt" },
  "samtidig": { pos: "biord", form: "ubøjet", rhyme: "-ig" },
  "selvstændigt": { pos: "biord", form: "t-form", rhyme: "-igt" },
  "sig": { pos: "stedord", form: "ubøjet", rhyme: "-aj" },
  "sin": { pos: "stedord", form: "ental-n", rhyme: "-in" },
  "skal": { pos: "udsagnsord", form: "nutid", rhyme: "-al" },
  "software": { pos: "navneord", form: "ubøjet", rhyme: "-ær" },
  "som": { pos: "bindeord", form: "ubøjet", rhyme: "-om" },
  "specifikke": { pos: "tillægsord", form: "e-form", rhyme: "-ikke" },
  "starte": { pos: "udsagnsord", form: "navnemåde", rhyme: "-arte" },
  "stil": { pos: "navneord", form: "ental-n", rhyme: "-il" },
  "stilleben": { pos: "navneord", form: "ental-t", rhyme: "-en" },
  "stk": { pos: "forkortelse", form: "ubøjet", rhyme: "-øk" },
  "storydoing": { pos: "navneord", form: "ubøjet", rhyme: "-ing" },
  "storytelling": { pos: "navneord", form: "ubøjet", rhyme: "-ing" },
  "strategiske": { pos: "tillægsord", form: "e-form", rhyme: "-iske" },
  "struktur": { pos: "navneord", form: "ental-n", rhyme: "-ur" },
  "studerende": { pos: "navneord", form: "flertal", rhyme: "-ende" },
  "studieordning": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "studieretningen": { pos: "navneord", form: "bestemt-n", rhyme: "-ingen" },
  "studieretninger": { pos: "navneord", form: "flertal", rhyme: "-inger" },
  "svarer": { pos: "udsagnsord", form: "nutid", rhyme: "-arer" },

  // --- T ---
  "tankemetode": { pos: "navneord", form: "ental-n", rhyme: "-ode" },
  "teknik": { pos: "navneord", form: "ental-n", rhyme: "-ik" },
  "teknologi": { pos: "navneord", form: "ental-n", rhyme: "-i" },
  "teknologibårne": { pos: "tillægsord", form: "e-form", rhyme: "-årne" },
  "teknologier": { pos: "navneord", form: "flertal", rhyme: "-ier" },
  "teknologiforståelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "teknologiske": { pos: "tillægsord", form: "e-form", rhyme: "-iske" },
  "tekst": { pos: "navneord", form: "ental-n", rhyme: "-ekst" },
  "tekstforfatning": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "teoretisk": { pos: "tillægsord", form: "grundform", rhyme: "-isk" },
  "teoretiske": { pos: "tillægsord", form: "e-form", rhyme: "-iske" },
  "teori": { pos: "navneord", form: "ental-n", rhyme: "-i" },
  "tidligere": { pos: "tillægsord", form: "e-form", rhyme: "-ere" },
  "til": { pos: "forholdsord", form: "ubøjet", rhyme: "-il" },
  "tilgang": { pos: "navneord", form: "ental-n", rhyme: "-ang" },
  "tillade": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ade" },
  "tillige": { pos: "biord", form: "ubøjet", rhyme: "-ie" },
  "tilrettelægge": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ægge" },
  "tilrettelæggelse": { pos: "navneord", form: "ental-n", rhyme: "-else" },
  "tilrettelægges": { pos: "udsagnsord", form: "nutid-passiv", rhyme: "-ægges" },
  "titel": { pos: "navneord", form: "ental-n", rhyme: "-el" },
  "titlen": { pos: "navneord", form: "bestemt-n", rhyme: "-len" },
  "trends": { pos: "navneord", form: "flertal", rhyme: "-ends" },
  "tryk": { pos: "navneord", form: "ental-t", rhyme: "-øk" },
  "trykt": { pos: "tillægsord", form: "t-form", rhyme: "-økt" },
  "trykte": { pos: "tillægsord", form: "e-form", rhyme: "-økte" },
  "trykteknologi": { pos: "navneord", form: "ental-n", rhyme: "-i" },
  "træder": { pos: "udsagnsord", form: "nutid", rhyme: "-æder" },
  "tv": { pos: "navneord", form: "ental-t", rhyme: "-e" },
  "tv-": { pos: "sammensætningsled", form: "ubøjet", rhyme: "-e" },
  "tværfaglige": { pos: "tillægsord", form: "e-form", rhyme: "-ie" },
  "tværfagligt": { pos: "tillægsord", form: "t-form", rhyme: "-igt" },
  "tværs": { pos: "biord", form: "ubøjet", rhyme: "-ærs" },
  "typografi": { pos: "navneord", form: "ental-n", rhyme: "-i" },
  "tænkning": { pos: "navneord", form: "ental-n", rhyme: "-ing" },

  // --- U ---
  "uddannede": { pos: "navneord", form: "bestemt-n", rhyme: "-ede" },
  "uddannelsen": { pos: "navneord", form: "bestemt-n", rhyme: "-elsen" },
  "uddannelsens": { pos: "navneord", form: "ejefald", rhyme: "-ens" },
  "uddannelses-": { pos: "sammensætningsled", form: "ubøjet", rhyme: "-es" },
  "uddannelseselementer": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "udvikle": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ikle" },
  "udvikling": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "udviklingsbaserede": { pos: "tillægsord", form: "e-form", rhyme: "-erede" },
  "under": { pos: "forholdsord", form: "ubøjet", rhyme: "-under" },
  "undersøgelses-": { pos: "sammensætningsled", form: "ubøjet", rhyme: "-es" },

  // --- V ---
  "valgfri": { pos: "tillægsord", form: "grundform", rhyme: "-i" },
  "varetage": { pos: "udsagnsord", form: "navnemåde", rhyme: "-age" },
  "varighed": { pos: "navneord", form: "ental-n", rhyme: "-ed" },
  "ved": { pos: "forholdsord", form: "ubøjet", rhyme: "-ed" },
  "vha": { pos: "forkortelse", form: "ubøjet", rhyme: "-a" },
  "viden": { pos: "navneord", form: "ental-n", rhyme: "-en" },
  "videngrundlag": { pos: "navneord", form: "ental-t", rhyme: "-ag" },
  "virkemidler": { pos: "navneord", form: "flertal", rhyme: "-er" },
  "virksomhed": { pos: "navneord", form: "ental-n", rhyme: "-ed" },
  "virksomhedsdrift": { pos: "navneord", form: "ental-n", rhyme: "-ift" },
  "visual": { pos: "engelsk", form: "ubøjet", rhyme: "-al" },
  "visualisering": { pos: "navneord", form: "ental-n", rhyme: "-ing" },
  "visuel": { pos: "tillægsord", form: "grundform", rhyme: "-el" },
  "visuelle": { pos: "tillægsord", form: "e-form", rhyme: "-elle" },
  "visuelt": { pos: "tillægsord", form: "t-form", rhyme: "-elt" },
  "vurdere": { pos: "udsagnsord", form: "navnemåde", rhyme: "-ere" },
  "vælger": { pos: "udsagnsord", form: "nutid", rhyme: "-ælger" },
  "værktøjer": { pos: "navneord", form: "flertal", rhyme: "-øjer" },

  // --- W ---
  "webpublicering": { pos: "navneord", form: "ental-n", rhyme: "-ing" },

  // --- Y ---
  "ydelser": { pos: "navneord", form: "flertal", rhyme: "-elser" },

  // --- Å ---
  "år": { pos: "navneord", form: "ental-t", rhyme: "-år" },

  // --- Æ ---
  "ændret": { pos: "tillægsord", form: "tillægsform", rhyme: "-et" },
  "æstetik": { pos: "navneord", form: "ental-n", rhyme: "-ik" },

  // --- É ---
  "én": { pos: "talord", form: "ental-n", rhyme: "-en" },

  // --- Ø ---
  "økonomi": { pos: "navneord", form: "ental-n", rhyme: "-i" },
  "økonomiske": { pos: "tillægsord", form: "e-form", rhyme: "-iske" }
};

/**
 * Eksplicitte stavelsestal til låneord, forkortelser, navne og ord med vokalsammenstød.
 */
const SYLLABLE_OVERRIDES = {
  "art": 1,
  "bachelor": 3,
  "bachelorprojekt": 5,
  "bachelor’s": 3,
  "billedteori": 5,
  "brand": 1,
  "branding": 2,
  "coded": 2,
  "communication": 5,
  "creation": 3,
  "degree": 2,
  "design": 2,
  "design-": 2,
  "designe": 3,
  "designkoncepter": 5,
  "designopgaver": 5,
  "designparametre": 6,
  "designprocesser": 5,
  "designprodukter": 5,
  "designsprog": 3,
  "direction": 3,
  "ects-point": 5,
  "editorial": 5,
  "emballagedesign": 6,
  "emma": 2,
  "fontdesign": 3,
  "forretningsideer": 6,
  "foto": 2,
  "gennemføre": 4,
  "graphic": 2,
  "graphic-design": 4,
  "hardware": 2,
  "holm": 1,
  "idé-": 2,
  "idé": 2,
  "idéer": 3,
  "idégenerering": 6,
  "jf": 2,
  "kommunikationsteori": 8,
  "kreativ": 3,
  "kreative": 4,
  "kreativitet": 5,
  "leihardt": 2,
  "medie": 3,
  "medier": 3,
  "medierne": 4,
  "mediernes": 4,
  "mikkel": 2,
  "motion": 2,
  "motion-design": 4,
  "niveau": 2,
  "nr": 2,
  "oplevelsesdesign": 6,
  "portræt": 2,
  "praksis": 2,
  "proces": 2,
  "programme": 2,
  "research": 2,
  "researchbaseret": 6,
  "software": 2,
  "stilleben": 3,
  "stk": 2,
  "storydoing": 4,
  "storytelling": 4,
  "studerende": 4,
  "studieordning": 5,
  "studieretningen": 6,
  "studieretninger": 6,
  "teori": 3,
  "trends": 1,
  "tv": 2,
  "tv-": 2,
  "tværs": 1,
  "vha": 3,
  "visual": 3,
  "visuel": 3,
  "visuelle": 4,
  "visuelt": 3
};

function countWordSyllables(rawWord) {
  const w = rawWord.toLowerCase();
  if (SYLLABLE_OVERRIDES[w] !== undefined) {
    return SYLLABLE_OVERRIDES[w];
  }
  // Håndtér -tion / -sion som 1 stavelse i dansk udtale (fx funktion = 2, produktion = 3)
  let normalized = w
    .replace(/tion/g, 'tjon')
    .replace(/sion/g, 'sjon')
    // vokalsammenstød der normalt danner to stavelser: ie, ia, io, iu, ea, eo, oa, ua, ue, uo
    .replace(/([aeiouyæøåé])(?=[aeiouyæøåé])/g, (m, prev, offset, str) => {
      const pair = str.slice(offset, offset + 2);
      if (['au', 'eu', 'ou', 'ai', 'ei', 'oi', 'ui'].includes(pair)) return prev;
      return `${prev}-`;
    });

  const groups = normalized.match(/[aeiouyæøåé]+/g);
  return Math.max(1, groups ? groups.length : 1);
}

function countTextSyllables(text) {
  const numSyl = (nStr) => {
    const n = Number(nStr);
    if (n === 1 || n === 2 || n === 3 || n === 5 || n === 6 || n === 7 || n === 9 || n === 10 || n === 12 || n === 60 || n === 80) return 1;
    if (n === 4 || n === 8 || n === 13 || n === 14 || n === 15 || n === 16 || n === 17 || n === 18 || n === 19 || n === 20 || n === 30 || n === 40 || n === 50 || n === 70 || n === 90) return 2;
    if (n === 11) return 3;
    return 2;
  };
  let total = 0;
  const tokens = text.match(/§|[A-Za-zÆØÅæøåÉé][A-Za-zÆØÅæøåÉé0-9’'-]*|\d+/g) || [];
  for (const tok of tokens) {
    if (tok === '§') {
      total += 3;
    } else if (/^\d+$/.test(tok)) {
      total += numSyl(tok);
    } else {
      total += countWordSyllables(tok);
    }
  }
  return total;
}

/**
 * Kuraterede, 100% ordrette fraser direkte fra BEK nr 114.
 * Alle kontrolleres automatisk mod data/bek114-raw.txt.
 */
const CURATED_PHRASES = [
  // Korte, slagkraftige BEK-fraser (≤ 5 stavelser)
  { text: "på tværs", track: "fælles", section: "§ 1", rhyme: "-ærs", tags: ["kort", "rim-70"] },
  { text: "form og design", track: "fælles", section: "§ 3", rhyme: "-ajn", tags: ["kort"] },
  { text: "tv og film", track: "interaktivt", section: "§ 3", rhyme: "-ilm", tags: ["kort", "rim-3"] },
  { text: "i praksis", track: "fælles", section: "Bilag 1 - Viden", rhyme: "-is", tags: ["kort", "rim-80"] },
  { text: "i 1 år", track: "fælles", section: "§ 2", rhyme: "-år", tags: ["kort", "tal-1"] },
  { text: "led i forsøg", track: "jura", section: "§ 5", rhyme: "-øg", tags: ["kort", "§ 5"] },
  { text: "træder i kraft", track: "jura", section: "§ 6", rhyme: "-aft", tags: ["kort"] },
  { text: "Mikkel Leihardt", track: "jura", section: "Underskrift", rhyme: "-art", tags: ["kort", "humor"] },
  { text: "Emma Holm", track: "jura", section: "Underskrift", rhyme: "-olm", tags: ["kort", "humor"] },
  { text: "Coded Design", track: "coded", section: "§ 3", rhyme: "-ajn", tags: ["kort"] },
  { text: "grafisk design", track: "grafisk", section: "§ 3", rhyme: "-ajn", tags: ["kort"] },
  { text: "grafisk retorik", track: "grafisk", section: "§ 3", rhyme: "-ik", tags: ["kort"] },
  { text: "visuel research", track: "grafisk", section: "§ 3", rhyme: "-ørtj", tags: ["kort"] },
  { text: "fontdesign", track: "grafisk", section: "§ 3", rhyme: "-ajn", tags: ["kort"] },
  { text: "motion-design", track: "interaktivt", section: "Bilag 1 - Kompetencer", rhyme: "-ajn", tags: ["kort"] },
  { text: "art direction", track: "kreativ", section: "§ 3", rhyme: "-on", tags: ["kort"] },
  { text: "storytelling", track: "kreativ", section: "§ 3", rhyme: "-ing", tags: ["kort"] },
  { text: "storydoing", track: "kreativ", section: "§ 3", rhyme: "-ing", tags: ["kort"] },
  { text: "brand creation", track: "kreativ", section: "§ 3", rhyme: "-on", tags: ["kort"] },
  { text: "stilleben", track: "fotografisk", section: "§ 3", rhyme: "-en", tags: ["kort"] },
  { text: "ekspressiv kontekst", track: "coded", section: "§ 3", rhyme: "-ekst", tags: ["kort", "rim-6"] },
  { text: "maskinlæring", track: "coded", section: "Bilag 1 - Viden", rhyme: "-ing", tags: ["kort"] },
  { text: "visuelt design", track: "fælles", section: "Bilag 1 - Færdigheder", rhyme: "-ajn", tags: ["kort"] },
  { text: "trends og stil", track: "grafisk", section: "Bilag 1 - Kompetencer", rhyme: "-il", tags: ["kort"] },
  { text: "funktion, æstetik", track: "grafisk", section: "Bilag 1 - Kompetencer", rhyme: "-ik", tags: ["kort"] },
  { text: "faglig udvikling", track: "fælles", section: "Bilag 1 - Kompetencer", rhyme: "-ing", tags: ["kort"] },
  { text: "kreativ kodning", track: "coded", section: "Bilag 1 - Kompetencer", rhyme: "-ing", tags: ["kort"] },
  { text: "bachelorprojekt", track: "fælles", section: "§ 3", rhyme: "-ekt", tags: ["kort", "tal-15"] },
  { text: "egen virksomhed", track: "fælles", section: "§ 1", rhyme: "-ed", tags: ["kort"] },
  { text: "studieordning", track: "jura", section: "§ 4", rhyme: "-ing", tags: ["kort"] },
  { text: "flere medier", track: "grafisk", section: "§ 3", rhyme: "-er", tags: ["kort"] },
  { text: "nye medier", track: "fælles", section: "Bilag 1 - Kompetencer", rhyme: "-er", tags: ["kort"] },
  { text: "levende billeder", track: "fotografisk", section: "§ 3", rhyme: "-er", tags: ["kort"] },
  { text: "lyd, data", track: "fælles", section: "§ 3", rhyme: "-ata", tags: ["kort"] },
  { text: "foto eller", track: "fotografisk", section: "§ 3", rhyme: "-er", tags: ["kort"] },

  // Fælles / § 1-§ 6 (længere citater bevaret i modellen)
  { text: "på tværs af medier", track: "fælles", section: "§ 1", rhyme: "-er", tags: ["rim-70", "klassiker"] },
  { text: "oprettelse af egen virksomhed", track: "fælles", section: "§ 1", rhyme: "-ed", tags: ["entreprenør"] },
  { text: "beskæftigelse inden for mediebranchen", track: "fælles", section: "§ 1", rhyme: "-en", tags: ["karriere"] },
  { text: "viden, færdigheder og kompetencer", track: "fælles", section: "§ 1", rhyme: "-er", tags: ["klassiker"] },
  { text: "180 ECTS-point", track: "fælles", section: "§ 2", rhyme: "-øjnt", tags: ["tal"] },
  { text: "60 ECTS-point svarer til en fuldtidsstuderendes arbejde i 1 år", track: "fælles", section: "§ 2", rhyme: "-år", tags: ["tal-60", "tal-1"] },
  { text: "5 bundne studieretninger", track: "fælles", section: "§ 3", rhyme: "-inger", tags: ["tal-5"] },
  { text: "hver har et omfang på 70 ECTS-point", track: "fælles", section: "§ 3", rhyme: "-øjnt", tags: ["tal-70"] },
  { text: "Praktik med et samlet omfang på 30 ECTS-point", track: "fælles", section: "§ 3", rhyme: "-øjnt", tags: ["tal-30"] },
  { text: "samlet omfang på 5 ECTS-point", track: "fælles", section: "§ 3", rhyme: "-øjnt", tags: ["tal-5"] },
  { text: "Bachelorprojekt på 15 ECTS-point", track: "fælles", section: "§ 3", rhyme: "-øjnt", tags: ["tal-15"] },
  { text: "Bachelor of Visual Communication", track: "fælles", section: "§ 2", rhyme: "-on", tags: ["engelsk"] },
  { text: "Bachelor’s Degree Programme in Visual Communication", track: "fælles", section: "§ 2", rhyme: "-on", tags: ["engelsk"] },
  { text: "Form og design", track: "fælles", section: "§ 3", rhyme: "-ajn", tags: ["kerneområde"] },
  { text: "Teknologi i relation til medieproduktion", track: "fælles", section: "§ 3", rhyme: "-ion", tags: ["kerneområde"] },
  { text: "Kreativitet og konceptudvikling", track: "fælles", section: "§ 3", rhyme: "-ing", tags: ["kerneområde"] },
  { text: "grafik, foto, tekst, illustrationer, levende billeder, lyd, data og interaktivitet", track: "fælles", section: "§ 3", rhyme: "-et", tags: ["rim-1", "rim-2", "rim-6"] },
  { text: "Erhvervsforståelse relateret til mediebranchen og entreprenørskab", track: "fælles", section: "§ 3", rhyme: "-ab", tags: ["kerneområde"] },
  { text: "Tværfaglige samarbejdsprocesser inden for medieområdet", track: "fælles", section: "§ 3", rhyme: "-ådet", tags: ["kerneområde"] },
  { text: "det visuelle formsprogs grundlæggende teori", track: "fælles", section: "Bilag 1 - Viden", rhyme: "-i", tags: ["rim-9", "rim-10"] },
  { text: "forstå og reflektere over professionens anvendelse af teori og metode i praksis", track: "fælles", section: "Bilag 1 - Viden", rhyme: "-is", tags: ["rim-80"] },
  { text: "alene eller i samarbejde med andre", track: "fælles", section: "Bilag 1 - Færdigheder", rhyme: "-andre", tags: ["samarbejde"] },
  { text: "praksisnære problemløsende processer", track: "fælles", section: "Bilag 1 - Færdigheder", rhyme: "-esser", tags: ["praksis"] },
  { text: "med en professionsorienteret tilgang", track: "fælles", section: "Bilag 1 - Kompetencer", rhyme: "-ang", tags: ["klassiker"] },
  { text: "innen for rammerne af en professionel etik", track: "fælles", section: "Bilag 1 - Kompetencer", rhyme: "-ik", tags: ["fejl-tjek-nej"] }, // fjernes - erstattes med korrekt stavning nedenfor

  // Jura (§ 4 - § 6)
  { text: "inden for rammerne af en professionel etik", track: "fælles", section: "Bilag 1 - Kompetencer", rhyme: "-ik", tags: ["etik"] },
  { text: "fravigelse af bekendtgørelsen som led i forsøg", track: "jura", section: "§ 5", rhyme: "-øg", tags: ["§ 5", "humor"] },
  { text: "forsøgets varighed og rapporteringsform", track: "jura", section: "§ 5", rhyme: "-orm", tags: ["§ 5"] },
  { text: "Bekendtgørelsen træder i kraft den 1. august 2023", track: "jura", section: "§ 6", rhyme: "-e", tags: ["tal-1"] },
  { text: "studieordning og merit", track: "jura", section: "§ 4", rhyme: "-it", tags: ["jura"] },

  // Grafisk design
  { text: "Avanceret typografi og fontdesign", track: "grafisk", section: "§ 3", rhyme: "-ajn", tags: ["grafisk", "rim-9", "rim-10"] },
  { text: "editorial design, emballagedesign", track: "grafisk", section: "§ 3", rhyme: "-ajn", tags: ["grafisk"] },
  { text: "optisk bearbejdning, premedieprocesser og trykteknologi", track: "grafisk", section: "§ 3", rhyme: "-i", tags: ["grafisk", "rim-9", "rim-10"] },
  { text: "under hensyntagen til funktion, æstetik, teknik og økonomi samt trends og stil", track: "grafisk", section: "Bilag 1 - Kompetencer", rhyme: "-il", tags: ["grafisk", "klassiker"] },
  { text: "komplekse grafiske designopgaver", track: "grafisk", section: "§ 3", rhyme: "-aver", tags: ["grafisk"] },

  // Interaktivt design
  { text: "motion graphic design i visuelle kommunikationsløsninger", track: "interaktivt", section: "§ 3", rhyme: "-inger", tags: ["interaktivt"] },
  { text: "Webpublicering, tv og film og mobile enheder", track: "interaktivt", section: "§ 3", rhyme: "-eder", tags: ["interaktivt"] },
  { text: "brugeradfærd og interaktionssituationer", track: "interaktivt", section: "Bilag 1 - Kompetencer", rhyme: "-oner", tags: ["interaktivt"] },
  { text: "motion-design til tv og film", track: "interaktivt", section: "Bilag 1 - Kompetencer", rhyme: "-ilm", tags: ["interaktivt"] },
  { text: "interaktive brugergrænseflader", track: "interaktivt", section: "Bilag 1 - Kompetencer", rhyme: "-ader", tags: ["interaktivt"] },

  // Kreativ kommunikation
  { text: "art direction og tekstforfatning", track: "kreativ", section: "§ 3", rhyme: "-ing", tags: ["kreativ"] },
  { text: "Omtaledrevet og aktiverende integreret kommunikation", track: "kreativ", section: "§ 3", rhyme: "-ion", tags: ["kreativ"] },
  { text: "storytelling, storydoing, branding og brand creation", track: "kreativ", section: "§ 3", rhyme: "-on", tags: ["kreativ", "klassiker"] },
  { text: "tankemetode og procesforståelse til kreativ problemløsning", track: "kreativ", section: "§ 3", rhyme: "-ing", tags: ["kreativ"] },
  { text: "funktion, relevans, strategiske overvejelser, originalitet, eksekvering og implementering", track: "kreativ", section: "Bilag 1 - Kompetencer", rhyme: "-ing", tags: ["kreativ"] },

  // Fotografisk kommunikation
  { text: "Kamera og lyssætning, software til billedbehandling og postproduktion", track: "fotografisk", section: "§ 3", rhyme: "-ion", tags: ["fotografisk"] },
  { text: "mode, arkitektur, reklame, portræt og stilleben", track: "fotografisk", section: "§ 3", rhyme: "-en", tags: ["fotografisk", "klassiker"] },
  { text: "Virksomhedsdrift, forretningsideer og markedspotentialer", track: "fotografisk", section: "§ 3", rhyme: "-aler", tags: ["fotografisk"] },
  { text: "fotografiske virkemidler og levende billeder", track: "fotografisk", section: "Bilag 1 - Kompetencer", rhyme: "-er", tags: ["fotografisk"] },
  { text: "de økonomiske og juridiske værktøjer, der skal til for at starte egen virksomhed", track: "fotografisk", section: "Bilag 1 - Færdigheder", rhyme: "-ed", tags: ["fotografisk"] },

  // Coded Design
  { text: "kode som designsprog", track: "coded", section: "Bilag 1 - Viden", rhyme: "-og", tags: ["coded"] },
  { text: "programmering af teknologier i en ekspressiv kontekst", track: "coded", section: "§ 3", rhyme: "-ekst", tags: ["coded", "rim-6"] },
  { text: "visualisering, dynamiske identiteter, interaktion, databehandling, maskinlæring og kunstig intelligens", track: "coded", section: "Bilag 1 - Viden", rhyme: "-ens", tags: ["coded", "buzzword"] },
  { text: "Generativt design, visuel identitet og publicering", track: "coded", section: "§ 3", rhyme: "-ing", tags: ["coded"] },
  { text: "programmering, kreativ kodning, nye teknologier og interaktionsformer", track: "coded", section: "Bilag 1 - Kompetencer", rhyme: "-er", tags: ["coded"] },
  { text: "teknologibårne oplevelser og brugergrænseflader", track: "coded", section: "§ 3", rhyme: "-ader", tags: ["coded"] }
].filter((p) => !p.tags.includes("fejl-tjek-nej"));

/**
 * Kuraterede § 5-fravigelser (lempet tilstand): bøjningsændringer af faktiske BEK nr 114-ord.
 * Alle kontrolleres automatisk: sourceWord SKAL findes i teksten, word må IKKE findes i teksten.
 */
const DEVIATIONS = [
  {
    word: "proces",
    sourceWord: "processer",
    pos: "navneord",
    form: "ental-n",
    rhyme: "-es",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'processer' til ental 'proces'."
  },
  {
    word: "medie",
    sourceWord: "medier",
    pos: "navneord",
    form: "ental-t",
    rhyme: "-e",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'medier' til ental 'medie'."
  },
  {
    word: "billede",
    sourceWord: "billeder",
    pos: "navneord",
    form: "ental-t",
    rhyme: "-e",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'billeder' til ental 'billede'."
  },
  {
    word: "koncept",
    sourceWord: "koncepter",
    pos: "navneord",
    form: "ental-t",
    rhyme: "-ept",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'koncepter' til ental 'koncept'."
  },
  {
    word: "produkt",
    sourceWord: "produkter",
    pos: "navneord",
    form: "ental-t",
    rhyme: "-ukt",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'produkter' til ental 'produkt'."
  },
  {
    word: "kompetence",
    sourceWord: "kompetencer",
    pos: "navneord",
    form: "ental-n",
    rhyme: "-ense",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'kompetencer' til ental 'kompetence'."
  },
  {
    word: "færdighed",
    sourceWord: "færdigheder",
    pos: "navneord",
    form: "ental-n",
    rhyme: "-ed",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'færdigheder' til ental 'færdighed'."
  },
  {
    word: "oplevelse",
    sourceWord: "oplevelser",
    pos: "navneord",
    form: "ental-n",
    rhyme: "-else",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'oplevelser' til ental 'oplevelse'."
  },
  {
    word: "problemstilling",
    sourceWord: "problemstillinger",
    pos: "navneord",
    form: "ental-n",
    rhyme: "-ing",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'problemstillinger' til ental 'problemstilling'."
  },
  {
    word: "resultat",
    sourceWord: "resultater",
    pos: "navneord",
    form: "ental-t",
    rhyme: "-at",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'resultater' til ental 'resultat'."
  },
  {
    word: "værktøj",
    sourceWord: "værktøjer",
    pos: "navneord",
    form: "ental-t",
    rhyme: "-øj",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'værktøjer' til ental 'værktøj'."
  },
  {
    word: "område",
    sourceWord: "områder",
    pos: "navneord",
    form: "ental-t",
    rhyme: "-åde",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'områder' til ental 'område'."
  },
  {
    word: "regel",
    sourceWord: "regler",
    pos: "navneord",
    form: "ental-n",
    rhyme: "-el",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'regler' til ental 'regel'."
  },
  {
    word: "indsigt",
    sourceWord: "indsigter",
    pos: "navneord",
    form: "ental-n",
    rhyme: "-igt",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'indsigter' til ental 'indsigt'."
  },
  {
    word: "bruger",
    sourceWord: "brugere",
    pos: "navneord",
    form: "ental-n",
    rhyme: "-er",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'brugere' til ental 'bruger'."
  },
  {
    word: "idé",
    sourceWord: "idéer",
    pos: "navneord",
    form: "ental-n",
    rhyme: "-e",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertalsformen 'idéer' til ental 'idé'."
  },
  {
    word: "interaktiv",
    sourceWord: "interaktive",
    pos: "tillægsord",
    form: "grundform",
    rhyme: "-iv",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret e-formen 'interaktive' til grundformen 'interaktiv'."
  },
  {
    word: "strategisk",
    sourceWord: "strategiske",
    pos: "tillægsord",
    form: "grundform",
    rhyme: "-isk",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret e-formen 'strategiske' til grundformen 'strategisk'."
  },
  {
    word: "dynamisk",
    sourceWord: "dynamiske",
    pos: "tillægsord",
    form: "grundform",
    rhyme: "-isk",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret e-formen 'dynamiske' til grundformen 'dynamisk'."
  },
  {
    word: "analytisk",
    sourceWord: "analytiske",
    pos: "tillægsord",
    form: "grundform",
    rhyme: "-isk",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret e-formen 'analytiske' til grundformen 'analytisk'."
  },
  {
    word: "teknologisk",
    sourceWord: "teknologiske",
    pos: "tillægsord",
    form: "grundform",
    rhyme: "-isk",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret e-formen 'teknologiske' til grundformen 'teknologisk'."
  },
  {
    word: "ny",
    sourceWord: "nye",
    pos: "tillægsord",
    form: "grundform",
    rhyme: "-y",
    note: "Note (§ 5-fravigelse): Banko-systemet har her ændret flertals-/bestemt form 'nye' til grundformen 'ny'."
  },
  {
    word: "gennemfører",
    sourceWord: "gennemføre",
    pos: "udsagnsord",
    form: "nutid",
    rhyme: "-ører",
    note: "Note (§ 5-fravigelse): Banko-systemet har her bøjet navnemåden 'gennemføre' til nutid 'gennemfører'."
  },
  {
    word: "udvikler",
    sourceWord: "udvikle",
    pos: "udsagnsord",
    form: "nutid",
    rhyme: "-ikler",
    note: "Note (§ 5-fravigelse): Banko-systemet har her bøjet navnemåden 'udvikle' til nutid 'udvikler'."
  },
  {
    word: "håndterer",
    sourceWord: "håndtere",
    pos: "udsagnsord",
    form: "nutid",
    rhyme: "-erer",
    note: "Note (§ 5-fravigelse): Banko-systemet har her bøjet navnemåden 'håndtere' til nutid 'håndterer'."
  }
];

/**
 * Rim- og kendetegns-tabel for danske bankotal 1-90.
 */
const NUMBER_RHYMES = {
  // Enere (bruges både alene 1-9 og som sidste led i 21-89)
  ones: {
    1: { spoken: "en / et", rhymes: ["-en", "-et"] },
    2: { spoken: "to", rhymes: ["-o"] },
    3: { spoken: "tre", rhymes: ["-e"] },
    4: { spoken: "fire", rhymes: ["-ere"] },
    5: { spoken: "fem", rhymes: ["-em"] },
    6: { spoken: "seks", rhymes: ["-eks", "-ekst"] },
    7: { spoken: "syv", rhymes: ["-iv", "-yv"] },
    8: { spoken: "otte", rhymes: ["-otte", "-åde"] },
    9: { spoken: "ni", rhymes: ["-i"] }
  },
  // 10-19
  teens: {
    10: { spoken: "ti", rhymes: ["-i"] },
    11: { spoken: "elleve", rhymes: ["-elle", "-el"] },
    12: { spoken: "tolv", rhymes: ["-ål", "-old"] },
    13: { spoken: "tretten", rhymes: [] },
    14: { spoken: "fjorten", rhymes: [] },
    15: { spoken: "femten", rhymes: [] },
    16: { spoken: "seksten", rhymes: [] },
    17: { spoken: "sytten", rhymes: [] },
    18: { spoken: "atten", rhymes: [] },
    19: { spoken: "nitten", rhymes: [] }
  },
  // Ti-ere 20-90
  tens: {
    20: { spoken: "tyve", rhymes: ["-ive"] },
    30: { spoken: "tredive", rhymes: ["-ive"] },
    40: { spoken: "fyrre", rhymes: ["-øre"] },
    50: { spoken: "halvtreds", rhymes: ["-es", "-eks", "-ekst"] },
    60: { spoken: "tres", rhymes: ["-es", "-eks", "-ekst"] },
    70: { spoken: "halvfjerds", rhymes: ["-ærs"] },
    80: { spoken: "firs", rhymes: ["-is", "-il"] },
    90: { spoken: "halvfems", rhymes: ["-ens", "-em"] }
  }
};

function detectContext(line, state) {
  const trimmed = line.trim();

  if (trimmed.startsWith('I medfør af')) {
    state.section = 'Indledning';
    state.track = 'jura';
  } else if (/^§\s*1\b/.test(trimmed)) {
    state.section = '§ 1';
    state.track = 'fælles';
  } else if (/^§\s*2\b/.test(trimmed)) {
    state.section = '§ 2';
    state.track = 'fælles';
  } else if (/^§\s*3\b/.test(trimmed)) {
    state.section = '§ 3';
    state.track = 'fælles';
  } else if (/^Stk\.\s*2\./.test(trimmed) && state.section === '§ 3') {
    state.track = 'fælles';
  } else if (/^Stk\.\s*3\./.test(trimmed) && state.section === '§ 3') {
    state.track = 'grafisk';
  } else if (/^Stk\.\s*4\./.test(trimmed) && state.section === '§ 3') {
    state.track = 'interaktivt';
  } else if (/^Stk\.\s*5\./.test(trimmed) && state.section === '§ 3') {
    state.track = 'kreativ';
  } else if (/^Stk\.\s*6\./.test(trimmed) && state.section === '§ 3') {
    state.track = 'fotografisk';
  } else if (/^Stk\.\s*7\./.test(trimmed) && state.section === '§ 3') {
    state.track = 'coded';
  } else if (/^§\s*4\b/.test(trimmed)) {
    state.section = '§ 4';
    state.track = 'jura';
  } else if (/^§\s*5\b/.test(trimmed)) {
    state.section = '§ 5';
    state.track = 'jura';
  } else if (/^§\s*6\b/.test(trimmed)) {
    state.section = '§ 6';
    state.track = 'jura';
  } else if (trimmed.startsWith('Uddannelses- og Forskningsstyrelsen,')) {
    state.section = 'Underskrift';
    state.track = 'jura';
  } else if (trimmed === 'Bilag 1') {
    state.section = 'Bilag 1';
    state.track = 'fælles';
  } else if (trimmed === 'Viden') {
    state.section = 'Bilag 1 - Viden';
    state.track = 'fælles';
  } else if (trimmed === 'Færdigheder') {
    state.section = 'Bilag 1 - Færdigheder';
    state.track = 'fælles';
  } else if (trimmed === 'Kompetencer') {
    state.section = 'Bilag 1 - Kompetencer';
    state.track = 'fælles';
  } else if (trimmed.startsWith('Den uddannede professionsbachelor')) {
    state.track = 'fælles';
  } else if (trimmed.includes('studieretningen grafisk design')) {
    state.track = 'grafisk';
  } else if (trimmed.includes('studieretningen interaktivt design')) {
    state.track = 'interaktivt';
  } else if (trimmed.includes('studieretningen kreativ kommunikation')) {
    state.track = 'kreativ';
  } else if (trimmed.includes('studieretningen fotografisk kommunikation')) {
    state.track = 'fotografisk';
  } else if (trimmed.includes('studieretningen Coded Design')) {
    state.track = 'coded';
  }
}

function buildModel() {
  const raw = fs.readFileSync(RAW_PATH, 'utf8');
  if (raw.includes('\uFFFD') || raw.includes('\u00AD')) {
    throw new Error('Råteksten indeholder ulæselige tegn (\\uFFFD) eller bløde bindestreger (\\u00AD).');
  }

  const lines = raw.split(/\r?\n/);
  const state = { section: 'Titel', track: 'fælles' };

  const wordMap = new Map();
  const numbersInText = [];
  let totalTokens = 0;

  for (const line of lines) {
    if (!line.trim()) continue;
    detectContext(line, state);

    // Fjern listeprefikser i starten af punktlinjer ('1) ', 'a) ') så vi ikke tæller punktopstillingens numre som løbende tal
    const cleaned = line.replace(/^\s*(?:\d+\)|[a-e]\))\s*/i, '');
    const tokens = cleaned.match(/[A-Za-zÆØÅæøåÉé][A-Za-zÆØÅæøåÉé0-9’'-]*|\d+/g) || [];

    for (const token of tokens) {
      if (/^\d+$/.test(token)) {
        const value = Number(token);
        numbersInText.push({
          value,
          text: token,
          section: state.section,
          track: state.track,
          context: line.trim()
        });
        continue;
      }

      totalTokens += 1;
      const key = token.toLowerCase();
      if (!wordMap.has(key)) {
        wordMap.set(key, {
          word: key,
          count: 0,
          forms: new Set(),
          tracks: new Set(),
          sections: new Set()
        });
      }
      const entry = wordMap.get(key);
      entry.count += 1;
      entry.forms.add(token);
      entry.tracks.add(state.track);
      entry.sections.add(state.section);
    }
  }

  // Valider at 100 % af ordene findes i LEXICON
  const missingFromLexicon = [];
  for (const key of wordMap.keys()) {
    if (!LEXICON[key]) missingFromLexicon.push(key);
  }
  if (missingFromLexicon.length > 0) {
    console.error('FEJL: Følgende ord mangler i LEXICON:', missingFromLexicon);
    process.exit(1);
  }

  // Valider at alle kuraterede fraser faktisk står ordret i teksten
  const normalizedRaw = raw.replace(/\s+/g, ' ').toLowerCase();
  for (const phrase of CURATED_PHRASES) {
    const target = phrase.text.replace(/\s+/g, ' ').toLowerCase();
    if (!normalizedRaw.includes(target)) {
      console.error(`FEJL: Frasen "${phrase.text}" blev ikke fundet ordret i bek114-raw.txt`);
      process.exit(1);
    }
  }

  // Valider at alle § 5-fravigelser stammer fra et ord i teksten, og ikke selv allerede står i teksten
  for (const dev of DEVIATIONS) {
    if (!wordMap.has(dev.sourceWord)) {
      console.error(`FEJL: § 5-fravigelse '${dev.word}' refererer til ukendt kildeord '${dev.sourceWord}'.`);
      process.exit(1);
    }
    if (wordMap.has(dev.word)) {
      console.error(`FEJL: § 5-fravigelse '${dev.word}' findes allerede ordret i bekendtgørelsen og er ikke en fravigelse!`);
      process.exit(1);
    }
  }

  // Byg endelig ordliste sorteret efter hyppighed (derefter alfabetisk)
  const words = [...wordMap.values()]
    .map((entry) => {
      const lex = LEXICON[entry.word];
      return {
        word: entry.word,
        count: entry.count,
        pos: lex.pos,
        form: lex.form,
        rhyme: lex.rhyme,
        syllables: countWordSyllables(entry.word),
        forms: [...entry.forms],
        tracks: [...entry.tracks],
        sections: [...entry.sections]
      };
    })
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word, 'da'));

  const phrases = CURATED_PHRASES.map((p) => ({
    ...p,
    syllables: countTextSyllables(p.text)
  }));

  const deviations = DEVIATIONS.map((d) => ({
    ...d,
    syllables: countWordSyllables(d.word)
  }));

  // Statistik
  const posDistribution = {};
  for (const w of words) {
    posDistribution[w.pos] = (posDistribution[w.pos] || 0) + 1;
  }

  // Hjælp til opslag på rim for 1-90
  const wordsByRhyme = {};
  for (const w of words) {
    if (!wordsByRhyme[w.rhyme]) wordsByRhyme[w.rhyme] = [];
    wordsByRhyme[w.rhyme].push(w.word);
  }

  const deviationsByRhyme = {};
  for (const d of DEVIATIONS) {
    if (!deviationsByRhyme[d.rhyme]) deviationsByRhyme[d.rhyme] = [];
    deviationsByRhyme[d.rhyme].push(d.word);
  }

  const model = {
    meta: {
      title: 'Bekendtgørelse om uddannelsen til professionsbachelor i visuel kommunikation',
      bekNr: 'BEK nr 114 af 27/01/2023',
      effectiveDate: '2023-08-01',
      generatedAt: new Date().toISOString()
    },
    stats: {
      totalWordTokens: totalTokens,
      uniqueWords: words.length,
      curatedPhrases: CURATED_PHRASES.length,
      deviations: DEVIATIONS.length,
      numbersInTextCount: numbersInText.length,
      posDistribution
    },
    words,
    phrases,
    deviations,
    numbersInText,
    numberRhymes: NUMBER_RHYMES
  };

  const jsContent =
    `// Automatisk genereret af scripts/build-model.mjs ud fra data/bek114-raw.txt\n` +
    `// Kilde: BEK nr 114 af 27/01/2023 (Visuel Kommunikation)\n` +
    `export const BEK114_MODEL = ${JSON.stringify(model)};\n`;

  fs.writeFileSync(JS_OUT_PATH, jsContent, 'utf8');
  fs.writeFileSync(JSON_OUT_PATH, JSON.stringify(model, null, 2) + '\n', 'utf8');

  // Udskriv pæn oversigt
  console.log('=== BEK nr 114 Datamodel bygget ===');
  console.log(`Ord i alt (løbende tekst): ${model.stats.totalWordTokens}`);
  console.log(`Unikke ord (leksikon):     ${model.stats.uniqueWords}`);
  console.log(`Ordrette fraser:           ${model.stats.curatedPhrases}`);
  console.log(`§ 5-fravigelser:           ${model.stats.deviations}`);
  console.log(`Tal i teksten:             ${model.stats.numbersInTextCount}`);
  console.log('\nOrdklasser (unikke ord):');
  for (const [pos, count] of Object.entries(posDistribution).sort((a, b) => b[1] - a[1])) {
    console.log(`  - ${pos.padEnd(20)} ${count}`);
  }
  console.log('\nTop 15 hyppigste ord:');
  for (const w of words.slice(0, 15)) {
    console.log(`  ${String(w.count).padStart(3)}x  ${w.word.padEnd(20)} (${w.pos}, ${w.rhyme})`);
  }
  const bingoNumsInBek = [...new Set(numbersInText.map((n) => n.value).filter((v) => v >= 1 && v <= 90))].sort((a, b) => a - b);
  console.log(`\nBankotal (1-90) der står direkte i BEK nr 114 (${bingoNumsInBek.length} stk.):`, bingoNumsInBek.join(', '));
  console.log('\nEksempler på rim-matches (striks):');
  console.log('  2  (to, -o):', (wordsByRhyme['-o'] || []).join(', '));
  console.log('  3  (tre, -e):', (wordsByRhyme['-e'] || []).join(', '));
  console.log('  4  (fire, -ere):', (wordsByRhyme['-ere'] || []).slice(0, 6).join(', '));
  console.log('  6  (seks, -eks/-ekst):', [...(wordsByRhyme['-eks'] || []), ...(wordsByRhyme['-ekst'] || [])].join(', '));
  console.log('  7  (syv, -iv):', (wordsByRhyme['-iv'] || []).join(', '));
  console.log('  9/10 (ni/ti, -i):', (wordsByRhyme['-i'] || []).join(', '));
  console.log('  40 (fyrre, -øre):', (wordsByRhyme['-øre'] || []).join(', '));
  console.log('  70 (halvfjerds, -ærs):', (wordsByRhyme['-ærs'] || []).join(', '));
  console.log('\nEksempler på rim-matches (§ 5-fravigelser):');
  console.log('  60 (tres, -es):', (deviationsByRhyme['-es'] || []).join(', '));
  console.log('  3  (tre, -e):', (deviationsByRhyme['-e'] || []).join(', '));
}

buildModel();
