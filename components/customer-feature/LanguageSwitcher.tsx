'use client';

import { useTranslation } from 'next-i18next';

export default function LanguageSwitcher({ showLabel = true }: { showLabel?: boolean }) {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || 'en';

  const toggleLanguage = async () => {
    const newLang = currentLang === 'en' ? 'hi' : 'en';
    localStorage.setItem('language', newLang);
    // Force reload with new language
    window.location.reload();
  };

  return (
    <button
      onClick={toggleLanguage}
      className="bubble-button bubble-button-quiet px-3 py-2 text-sm"
      title="Switch language"
    >
      {showLabel && <span>{currentLang.toUpperCase()}</span>}
      <span aria-hidden="true">भा</span>
    </button>
  );
}
