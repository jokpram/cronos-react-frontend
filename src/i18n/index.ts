import en, { type Translations } from './en';
import id from './id';
import nl from './nl';

export type Language = 'en' | 'id' | 'nl';

export const languages: Record<Language, { label: string; flag: string }> = {
    en: { label: 'English', flag: '🇬🇧' },
    id: { label: 'Indonesia', flag: '🇮🇩' },
    nl: { label: 'Nederlands', flag: '🇳🇱' },
};

const translations: Record<Language, Translations> = { en, id, nl };

export function getTranslations(lang: Language): Translations {
    return translations[lang] || en;
}

export type { Translations };
