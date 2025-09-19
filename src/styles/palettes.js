// Tema Claro: "Sonho Pastel"
export const lightTheme = {
  // Fundos
  backgroundPrimary: '#FEF9F8',    // Creme Suave
  backgroundCard: '#FFFFFF',       // Branco para cards
  
  // Textos
  textPrimary: '#3F3D56',          // Grafite Escuro
  textSecondary: '#8E8E93',        // Cinza para subtítulos
  
  // Ações
  actionPrimary: '#00916c',        // Verde Menta
  actionSecondary: '#f55c82',      // Rosa Chiclete
  
  // Feedback
  feedbackSuccess: '#00916c',      // Verde Positivo
  feedbackAlert: '#f55c82',        // Coral Alerta
  
  // Elementos de interface
  borderColor: '#E5E5EA',          // Bordas sutis
  separatorColor: '#E5E5EA',       // Separadores
  iconColor: '#00916c',            // Ícones com cor verde temática
};

// Tema Escuro: "Céu Estrelado Kawaii"
export const darkTheme = {
  // Fundos
  backgroundPrimary: '#1E1C3A',    // Azul Meia-Noite
  backgroundCard: '#2D2A4C',       // Grafite Suave
  
  // Textos
  textPrimary: '#F0F2F5',          // Branco Nascendo
  textSecondary: '#cccccc',        // Cinza claro para subtítulos
  
  // Ações
  actionPrimary: '#02be8f',        // Verde Menta (mantém a identidade)
  actionSecondary: '#f55c82',      // Rosa Chiclete (mantém a identidade)
  
  // Feedback
  feedbackSuccess: '#02be8f',      // Verde Brilhante
  feedbackAlert: '#f55c82',        // Coral Vibrante
  
  // Elementos de interface
  borderColor: '#404040',          // Bordas mais visíveis no escuro
  separatorColor: '#404040',       // Separadores
  iconColor: '#00916c',            // Ícones com cor temática
};

// Tokens semânticos para facilitar o uso
export const createThemeTokens = (theme) => ({
  // Cores de fundo
  background: {
    primary: theme.backgroundPrimary,
    card: theme.backgroundCard,
  },
  
  // Cores de texto
  text: {
    primary: theme.textPrimary,
    secondary: theme.textSecondary,
  },
  
  // Cores de ação
  action: {
    primary: theme.actionPrimary,
    secondary: theme.actionSecondary,
  },
  
  // Cores de feedback
  feedback: {
    success: theme.feedbackSuccess,
    alert: theme.feedbackAlert,
  },
  
  // Cores de interface
  border: theme.borderColor,
  separator: theme.separatorColor,
  icon: theme.iconColor,
}); 