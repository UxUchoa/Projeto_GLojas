/**
 * Sistema de Tipografia
 * Define os tamanhos de fonte padronizados do projeto
 */

export const fontSize = {
    // Títulos
    title: {
        large: 24,      // Títulos principais, valores em destaque
        medium: 18,     // Títulos de seção, nomes de itens
        small: 16,      // Subtítulos
    },

    // Corpo de texto
    body: {
        large: 16,      // Texto principal, inputs
        medium: 16,     // Texto secundário, descrições
        small: 14,      // Labels, informações auxiliares
    },

    // Componentes específicos
    button: {
        large: 18,
        medium: 16,
        small: 14,
    },

    input: {
        default: 16,
        label: 16,
        helper: 14,
        error: 14,
    },

    card: {
        title: 18,
        subtitle: 16,
        caption: 14,
    },

    stat: {
        value: 24,      // Valores de estatísticas
        label: 14,      // Labels de estatísticas
    },
} as const;

/**
 * Pesos de fonte
 */
export const fontWeight = {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
};

/**
 * Alturas de linha (line-height)
 */
export const lineHeight = {
    tight: 1.2,     // Para títulos
    normal: 1.5,    // Para corpo de texto
    relaxed: 1.75,  // Para textos longos
};

/**
 * Espaçamento de letras (letter-spacing)
 */
export const letterSpacing = {
    tight: -0.5,
    normal: 0,
    wide: 0.5,
};

/**
 * Estilos de texto pré-definidos
 */
export const textStyles = {
    // Títulos
    h1: {
        fontSize: fontSize.title.large,
        fontWeight: fontWeight.bold,
        lineHeight: lineHeight.tight,
    },
    h2: {
        fontSize: fontSize.title.medium,
        fontWeight: fontWeight.semibold,
        lineHeight: lineHeight.tight,
    },
    h3: {
        fontSize: fontSize.title.small,
        fontWeight: fontWeight.semibold,
        lineHeight: lineHeight.normal,
    },

    // Corpo
    body: {
        fontSize: fontSize.body.large,
        fontWeight: fontWeight.regular,
        lineHeight: lineHeight.normal,
    },
    bodyBold: {
        fontSize: fontSize.body.large,
        fontWeight: fontWeight.bold,
        lineHeight: lineHeight.normal,
    },

    // Secundário
    caption: {
        fontSize: fontSize.body.small,
        fontWeight: fontWeight.regular,
        lineHeight: lineHeight.normal,
    },
    captionBold: {
        fontSize: fontSize.body.small,
        fontWeight: fontWeight.semibold,
        lineHeight: lineHeight.normal,
    },

    // Botões
    button: {
        fontSize: fontSize.button.medium,
        fontWeight: fontWeight.semibold,
        lineHeight: lineHeight.tight,
    },

    // Labels
    label: {
        fontSize: fontSize.input.label,
        fontWeight: fontWeight.medium,
        lineHeight: lineHeight.normal,
    },
} as const;

export default {
    fontSize,
    fontWeight,
    lineHeight,
    letterSpacing,
    textStyles,
};

