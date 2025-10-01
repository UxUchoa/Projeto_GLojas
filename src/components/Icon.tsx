import React from 'react';
import { Ionicons } from '@expo/vector-icons';

// Mapeamento de ícones PrimeIcons para Ionicons
const primeToIoniconsMap: Record<string, keyof typeof Ionicons.glyphMap> = {
    // Ações básicas
    'pi-plus': 'add',
    'pi-minus': 'remove',
    'pi-times': 'close',
    'pi-check': 'checkmark',
    'pi-search': 'search',
    'pi-refresh': 'refresh',
    'pi-pencil': 'pencil',
    'pi-trash': 'trash',
    'pi-save': 'save',
    'pi-download': 'download',
    'pi-upload': 'cloud-upload',
    'pi-print': 'print',
    'pi-copy': 'copy',

    // Navegação
    'pi-arrow-left': 'arrow-back',
    'pi-arrow-right': 'arrow-forward',
    'pi-arrow-up': 'arrow-up',
    'pi-arrow-down': 'arrow-down',
    'pi-chevron-left': 'chevron-back',
    'pi-chevron-right': 'chevron-forward',
    'pi-chevron-up': 'chevron-up',
    'pi-chevron-down': 'chevron-down',
    'pi-angle-left': 'chevron-back',
    'pi-angle-right': 'chevron-forward',
    'pi-angle-up': 'chevron-up',
    'pi-angle-down': 'chevron-down',
    'pi-caret-left': 'caret-back',
    'pi-caret-right': 'caret-forward',
    'pi-caret-up': 'caret-up',
    'pi-caret-down': 'caret-down',
    'pi-home': 'home',
    'pi-external-link': 'open-outline',

    // Interface
    'pi-bars': 'menu',
    'pi-ellipsis-h': 'ellipsis-horizontal',
    'pi-ellipsis-v': 'ellipsis-vertical',
    'pi-cog': 'settings',
    'pi-sliders-h': 'options',
    'pi-sliders-v': 'options-outline',
    'pi-filter': 'filter',
    'pi-sort': 'swap-vertical',
    'pi-sort-alt': 'swap-vertical-outline',
    'pi-th-large': 'grid',
    'pi-list': 'list',
    'pi-table': 'grid-outline',

    // Informação e status
    'pi-info': 'information',
    'pi-info-circle': 'information-circle',
    'pi-exclamation-triangle': 'warning',
    'pi-exclamation-circle': 'alert-circle',
    'pi-question': 'help',
    'pi-question-circle': 'help-circle',
    'pi-bell': 'notifications',
    'pi-flag': 'flag',
    'pi-bookmark': 'bookmark',
    'pi-star': 'star',
    'pi-star-o': 'star-outline',
    'pi-heart': 'heart',
    'pi-heart-o': 'heart-outline',

    // Usuários e pessoas
    'pi-user': 'person',
    'pi-users': 'people',
    'pi-user-plus': 'person-add',
    'pi-user-edit': 'person-circle',

    // Comunicação
    'pi-envelope': 'mail',
    'pi-comment': 'chatbubble',
    'pi-comments': 'chatbubbles',
    'pi-phone': 'call',
    'pi-send': 'send',

    // Arquivos e documentos
    'pi-file': 'document',
    'pi-file-o': 'document-outline',
    'pi-file-pdf': 'document-text',
    'pi-file-excel': 'document-attach',
    'pi-folder': 'folder',
    'pi-folder-open': 'folder-open',
    'pi-image': 'image',
    'pi-images': 'images',
    'pi-paperclip': 'attach',

    // Mídia
    'pi-camera': 'camera',
    'pi-video': 'videocam',
    'pi-play': 'play',
    'pi-pause': 'pause',
    'pi-stop': 'stop',
    'pi-forward': 'play-forward',
    'pi-backward': 'play-back',
    'pi-volume-up': 'volume-high',
    'pi-volume-down': 'volume-low',
    'pi-volume-off': 'volume-mute',

    // Comércio e negócios
    'pi-shopping-cart': 'cart',
    'pi-shopping-bag': 'bag',
    'pi-credit-card': 'card',
    'pi-money-bill': 'cash',
    'pi-dollar': 'logo-usd',
    'pi-briefcase': 'briefcase',
    'pi-tag': 'pricetag',
    'pi-tags': 'pricetags',
    'pi-calculator': 'calculator',
    'pi-chart-bar': 'bar-chart',
    'pi-chart-line': 'stats-chart',
    'pi-chart-pie': 'pie-chart',

    // Localização
    'pi-map': 'map',
    'pi-map-marker': 'location',
    'pi-compass': 'compass',
    'pi-globe': 'globe',

    // Tempo
    'pi-clock': 'time',
    'pi-calendar': 'calendar',
    'pi-calendar-plus': 'calendar-outline',
    'pi-calendar-times': 'calendar-clear',

    // Segurança
    'pi-lock': 'lock-closed',
    'pi-unlock': 'lock-open',
    'pi-key': 'key',
    'pi-shield': 'shield',
    'pi-eye': 'eye',
    'pi-eye-slash': 'eye-off',

    // Sistema
    'pi-desktop': 'desktop',
    'pi-mobile': 'phone-portrait',
    'pi-tablet': 'tablet-portrait',
    'pi-server': 'server',
    'pi-database': 'server-outline',
    'pi-cloud': 'cloud',
    'pi-cloud-upload': 'cloud-upload',
    'pi-cloud-download': 'cloud-download',
    'pi-wifi': 'wifi',
    'pi-link': 'link',
    'pi-box': 'cube',
    'pi-inbox': 'archive',

    // Editor
    'pi-align-left': 'text',
    'pi-align-center': 'text-outline',
    'pi-align-right': 'text',
    'pi-bold': 'text',
    'pi-italic': 'text',
    'pi-underline': 'text',
    'pi-palette': 'color-palette',

    // Outros
    'pi-sun': 'sunny',
    'pi-moon': 'moon',
    'pi-power-off': 'power',
    'pi-sign-out': 'log-out',
    'pi-sign-in': 'log-in',
    'pi-replay': 'refresh-circle',
    'pi-spinner': 'refresh',
    'pi-ban': 'ban',
    'pi-window-maximize': 'expand',
    'pi-window-minimize': 'contract',
    'pi-sitemap': 'git-network',
};

export interface IconProps {
    /** Nome do ícone no formato PrimeIcons (ex: 'pi-home', 'pi-user', 'pi-check') */
    name: string;
    /** Tamanho do ícone */
    size?: number;
    /** Cor do ícone */
    color?: string;
    /** Se deve usar a versão outline quando disponível */
    outline?: boolean;
    /** Estilo adicional */
    style?: any;
}

/**
 * Componente de ícone que usa a nomenclatura do PrimeIcons
 * mas renderiza com Ionicons para compatibilidade com React Native
 */
const Icon: React.FC<IconProps> = ({
    name,
    size = 24,
    color = '#000',
    outline = false,
    style
}) => {
    // Remove o prefixo 'pi-' se existir
    const cleanName = name.startsWith('pi-') ? name : `pi-${name}`;

    // Busca o ícone mapeado
    let iconName = primeToIoniconsMap[cleanName];

    // Se não encontrar, tenta usar o nome original (sem pi-)
    if (!iconName) {
        const fallbackName = name.replace('pi-', '');
        iconName = (fallbackName as keyof typeof Ionicons.glyphMap);
    }

    // Se outline for true e o ícone não termina com -outline, adiciona
    if (outline && iconName && !iconName.endsWith('-outline')) {
        const outlineName = `${iconName}-outline` as keyof typeof Ionicons.glyphMap;
        // Verifica se existe a versão outline
        if (Ionicons.glyphMap[outlineName]) {
            iconName = outlineName;
        }
    }

    // Fallback para ícone de ajuda se não encontrar
    if (!iconName || !Ionicons.glyphMap[iconName]) {
        iconName = 'help-circle-outline';
    }

    return <Ionicons name={iconName} size={size} color={color} style={style} />;
};

export default Icon;

// Exporta também os tipos para facilitar o uso
export type PrimeIconName = keyof typeof primeToIoniconsMap;

