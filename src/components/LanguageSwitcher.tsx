import React, { useState, useRef, useEffect } from 'react';
import { useLanguageStore } from '../store/useLanguageStore';
import { languages, type Language } from '../i18n';
import { Globe, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LanguageSwitcher: React.FC = () => {
    const { language, setLanguage } = useLanguageStore();
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    return (
        <div ref={ref} className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all hover:bg-white/50 active:scale-95"
                style={{ minWidth: 80 }}
            >
                <Globe className="w-4 h-4" />
                <span>{languages[language].flag}</span>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full right-0 mt-3 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden min-w-[200px] z-[200]"
                    >
                        <div className="p-2">
                            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-300 px-4 py-3">Language</p>
                            {(Object.keys(languages) as Language[]).map((lang) => (
                                <button
                                    key={lang}
                                    onClick={() => {
                                        setLanguage(lang);
                                        setIsOpen(false);
                                    }}
                                    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-left transition-all ${language === lang
                                            ? 'bg-slate-900 text-white'
                                            : 'text-slate-600 hover:bg-slate-50'
                                        }`}
                                >
                                    <span className="text-xl">{languages[lang].flag}</span>
                                    <span className="font-bold text-sm flex-1">{languages[lang].label}</span>
                                    {language === lang && <Check className="w-4 h-4 text-primary-400" />}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default LanguageSwitcher;
