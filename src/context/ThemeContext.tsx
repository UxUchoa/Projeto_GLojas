import React, { createContext, useContext, useState, ReactNode } from 'react';
import { lightTheme, darkTheme, createThemeTokens } from '../styles/palettes';

// Definição dos temas usando as paletas importadas
export const themes = {
  light: {
    // Backgrounds
    backgroundPrimary: lightTheme.backgroundPrimary,
    backgroundBase: lightTheme.backgroundPrimary,
    backgroundCard: lightTheme.backgroundCard,
    backgroundInput: '#F8F8F8',
    
    // Textos
    textPrimary: lightTheme.textPrimary,
    textSecondary: lightTheme.textSecondary,
    textTertiary: '#999',
    
    // Ações
    actionPrimary: lightTheme.actionPrimary,
    actionSecondary: lightTheme.actionSecondary,
    
    // Cores de status/feedback
    colorSuccess: lightTheme.feedbackSuccess,
    colorDanger: lightTheme.feedbackAlert,
    colorWarning: '#FFB84D',
    feedbackSuccess: lightTheme.feedbackSuccess,
    feedbackAlert: lightTheme.feedbackAlert,
    
    // Elementos visuais
    separatorColor: lightTheme.separatorColor,
    borderColor: lightTheme.borderColor,
    iconColor: lightTheme.iconColor,
    shadowColor: '#000',
    
    // Overlay
    overlayBackground: 'rgba(0, 0, 0, 0.5)',
  },
  dark: {
    // Backgrounds
    backgroundPrimary: darkTheme.backgroundPrimary,
    backgroundBase: darkTheme.backgroundPrimary,
    backgroundCard: darkTheme.backgroundCard,
    backgroundInput: '#3A3454',
    
    // Textos
    textPrimary: darkTheme.textPrimary,
    textSecondary: darkTheme.textSecondary,
    textTertiary: '#888',
    
    // Ações
    actionPrimary: darkTheme.actionPrimary,
    actionSecondary: darkTheme.actionSecondary,
    
    // Cores de status/feedback
    colorSuccess: darkTheme.feedbackSuccess,
    colorDanger: darkTheme.feedbackAlert,
    colorWarning: '#FFB84D',
    feedbackSuccess: darkTheme.feedbackSuccess,
    feedbackAlert: darkTheme.feedbackAlert,
    
    // Elementos visuais
    separatorColor: darkTheme.separatorColor,
    borderColor: darkTheme.borderColor,
    iconColor: darkTheme.iconColor,
    shadowColor: '#000',
    
    // Overlay
    overlayBackground: 'rgba(0, 0, 0, 0.7)',
  },
};

type Theme = typeof themes.light;

interface ThemeContextData {
  theme: Theme;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextData | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  const theme = isDarkMode ? themes.dark : themes.light;

  return (
    <ThemeContext.Provider value={{ theme, isDarkMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}; 