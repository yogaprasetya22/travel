import React, { createContext, useContext, useEffect, useState } from 'react';
import themeData from '@/lib/theme-colors.json';

export interface ThemeDefinition {
    name: string;
    label: string;
    type: 'light' | 'dark';
    preview: string[];
    variables: Record<string, string>;
}

export type ThemeKey = string;

interface ThemeContextType {
    theme: ThemeKey;
    setTheme: (theme: ThemeKey) => void;
    themes: Record<string, ThemeDefinition>;
    currentThemeDef?: ThemeDefinition;
}

/** Kunci baru agar seluruh pengguna mendapat tema Islami sebagai default. */
const STORAGE_KEY = 'theme_preference_v2';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const allThemes = (themeData.themes || {}) as Record<string, ThemeDefinition>;

    const [theme, setThemeState] = useState<ThemeKey>(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved && (saved === 'system' || allThemes[saved])) {
                return saved;
            }
        }
        return 'islami';
    });

    const applyTheme = (t: ThemeKey) => {
        const root = document.documentElement;
        let activeKey = t;

        if (t === 'system') {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            activeKey = prefersDark ? 'luxury' : 'islami';
        } else if (t === 'dark') {
            activeKey = 'luxury';
        } else if (t === 'light') {
            activeKey = 'islami';
        }

        const themeDef = allThemes[activeKey] || allThemes['islami'];

        if (themeDef) {
            // Apply all CSS variables defined for the theme
            Object.entries(themeDef.variables).forEach(([prop, val]) => {
                root.style.setProperty(prop, val);
            });

            // Set dark/light class on root
            if (themeDef.type === 'dark') {
                root.classList.add('dark');
                root.classList.remove('light');
            } else {
                root.classList.remove('dark');
                root.classList.add('light');
            }
        }
    };

    const setTheme = (newTheme: ThemeKey) => {
        setThemeState(newTheme);
        localStorage.setItem(STORAGE_KEY, newTheme);
        applyTheme(newTheme);
    };

    useEffect(() => {
        applyTheme(theme);

        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = () => {
            const currentPref = localStorage.getItem(STORAGE_KEY);
            if (currentPref === 'system') {
                applyTheme('system');
            }
        };

        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, [theme]);

    const activeThemeKey = theme === 'system' 
        ? (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') 
        : theme;
    const currentThemeDef = allThemes[activeThemeKey] || allThemes['islami'];

    return (
        <ThemeContext.Provider value={{ theme, setTheme, themes: allThemes, currentThemeDef }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
