import React from 'react';
import { Language } from '../lib/i18n';

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
];

interface LanguageToggleProps {
  language: Language;
  onChange: (language: Language) => void;
}

const LanguageToggle: React.FC<LanguageToggleProps> = ({ language, onChange }) => (
  <div role="group" aria-label="언어 / Language" className="grid grid-cols-2 w-max gap-1 p-1 rounded-full bg-[#10172B]/70 border border-white/20">
    {LANGUAGES.map(({ code, label }) => (
      <button
        key={code}
        type="button"
        lang={code}
        aria-pressed={language === code}
        onClick={() => onChange(code)}
        className={`min-h-10 px-4 py-1 rounded-full text-sm leading-tight font-sans font-bold transition-colors focus-visible:outline-white ${language === code ? 'bg-[#FBF6E9] text-k-navy' : 'text-white hover:bg-white/10'}`}
      >
        {label}
      </button>
    ))}
  </div>
);

export default LanguageToggle;
