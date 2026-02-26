import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { type Language, getTranslations, type Translations } from '../i18n';

interface LanguageState {
    language: Language;
    t: Translations;
    setLanguage: (lang: Language) => void;
}

export const useLanguageStore = create<LanguageState>()(
    persist(
        (set) => ({
            language: 'en',
            t: getTranslations('en'),
            setLanguage: (lang: Language) =>
                set({ language: lang, t: getTranslations(lang) }),
        }),
        {
            name: 'cronos-language',
            partialize: (state) => ({ language: state.language }),
            onRehydrateStorage: () => (state) => {
                if (state) {
                    state.t = getTranslations(state.language);
                }
            },
        }
    )
);
