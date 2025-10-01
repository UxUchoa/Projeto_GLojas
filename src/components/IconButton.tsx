import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, TouchableOpacityProps } from 'react-native';
import Icon from './Icon';
import { useTheme } from '../context/ThemeContext';

export type IconButtonVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'ghost';
export type IconButtonSize = 'small' | 'medium' | 'large';

interface IconButtonProps extends TouchableOpacityProps {
    /** Nome do ícone no formato PrimeIcons (ex: 'pi-plus', 'pi-trash') */
    icon: string;
    /** Variante de cor do botão */
    variant?: IconButtonVariant;
    /** Tamanho do botão */
    size?: IconButtonSize;
    /** Cor customizada do ícone */
    iconColor?: string;
    /** Cor customizada do fundo */
    backgroundColor?: string;
    /** Estilo adicional */
    style?: ViewStyle;
}

const IconButton: React.FC<IconButtonProps> = ({
    icon,
    variant = 'primary',
    size = 'medium',
    iconColor,
    backgroundColor,
    style,
    disabled,
    ...props
}) => {
    const { theme } = useTheme();

    // Definir tamanhos
    const sizeMap = {
        small: { buttonSize: 32, iconSize: 18 },
        medium: { buttonSize: 40, iconSize: 20 },
        large: { buttonSize: 48, iconSize: 24 },
    };

    const { buttonSize, iconSize } = sizeMap[size];

    // Definir cores baseado na variante
    const getColors = () => {
        if (backgroundColor && iconColor) {
            return { bg: backgroundColor, icon: iconColor };
        }

        switch (variant) {
            case 'primary':
                return { bg: theme.actionPrimary, icon: '#FFFFFF' };
            case 'secondary':
                return { bg: theme.actionSecondary, icon: '#FFFFFF' };
            case 'success':
                return { bg: theme.feedbackSuccess, icon: '#FFFFFF' };
            case 'danger':
                return { bg: theme.feedbackAlert, icon: '#FFFFFF' };
            case 'warning':
                return { bg: theme.colorWarning, icon: '#FFFFFF' };
            case 'ghost':
                return { bg: 'transparent', icon: theme.iconColor };
            default:
                return { bg: theme.actionPrimary, icon: '#FFFFFF' };
        }
    };

    const colors = getColors();

    const buttonStyles = StyleSheet.create({
        button: {
            width: buttonSize,
            height: buttonSize,
            borderRadius: 12,
            backgroundColor: colors.bg,
            justifyContent: 'center',
            alignItems: 'center',
            opacity: disabled ? 0.5 : 1,
            elevation: 2,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 3,
            ...style,
        },
    });

    return (
        <TouchableOpacity
            style={buttonStyles.button}
            disabled={disabled}
            activeOpacity={0.7}
            {...props}
        >
            <Icon name={icon} size={iconSize} color={colors.icon} />
        </TouchableOpacity>
    );
};

export default IconButton;

