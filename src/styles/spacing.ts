/**
 * Sistema de Espaçamento
 * Define os valores de padding, margin e gap padronizados do projeto
 */

export const spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 48,
} as const;

/**
 * Border Radius
 */
export const borderRadius = {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
} as const;

/**
 * Tamanhos de ícones
 */
export const iconSize = {
    xs: 12,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
} as const;

/**
 * Tamanhos de botões
 */
export const buttonSize = {
    small: {
        height: 32,
        paddingHorizontal: 12,
        paddingVertical: 6,
        fontSize: 14,
        iconSize: iconSize.sm,
    },
    medium: {
        height: 40,
        paddingHorizontal: 16,
        paddingVertical: 10,
        fontSize: 16,
        iconSize: iconSize.md,
    },
    large: {
        height: 48,
        paddingHorizontal: 20,
        paddingVertical: 12,
        fontSize: 18,
        iconSize: iconSize.lg,
    },
} as const;

/**
 * Tamanhos de inputs
 */
export const inputSize = {
    small: {
        height: 32,
        paddingHorizontal: 12,
        fontSize: 14,
    },
    medium: {
        height: 40,
        paddingHorizontal: 14,
        fontSize: 16,
    },
    large: {
        height: 48,
        paddingHorizontal: 16,
        fontSize: 16,
    },
} as const;

/**
 * Elevação e sombras
 */
export const elevation = {
    none: {
        elevation: 0,
        shadowOpacity: 0,
    },
    sm: {
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    md: {
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 3,
    },
    lg: {
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
    },
    xl: {
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
    },
} as const;

export default {
    spacing,
    borderRadius,
    iconSize,
    buttonSize,
    inputSize,
    elevation,
};

