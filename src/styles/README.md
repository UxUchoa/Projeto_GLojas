# Guia de Estilos - Sistema de Design

Este diretório contém todos os tokens de design do projeto, centralizando valores de cores, tipografia, espaçamento e outros estilos reutilizáveis.

## 📁 Estrutura

- **`palettes.js`** - Paletas de cores (tema claro e escuro)
- **`typography.ts`** - Sistema de tipografia (tamanhos, pesos, estilos de texto)
- **`spacing.ts`** - Espaçamentos, border radius, tamanhos de ícones, elevação

## 🎨 Paletas de Cores

```tsx
import { lightTheme, darkTheme } from '../styles/palettes';

// Usar através do ThemeContext
const { theme } = useTheme();
<Text style={{ color: theme.textPrimary }}>Texto</Text>
```

### Cores Disponíveis

#### Fundos
- `backgroundPrimary` - Fundo principal
- `backgroundCard` - Fundo de cards

#### Textos
- `textPrimary` - Texto principal
- `textSecondary` - Texto secundário/subtítulos

#### Ações
- `actionPrimary` - Ação principal (Verde Menta)
- `actionSecondary` - Ação secundária (Rosa)

#### Feedback
- `feedbackSuccess` - Sucesso (Verde)
- `feedbackAlert` - Alerta/Erro (Rosa/Coral)

#### Interface
- `borderColor` - Bordas
- `separatorColor` - Separadores
- `iconColor` - Ícones

## 📝 Tipografia

```tsx
import { fontSize, fontWeight, textStyles } from '../styles/typography';

// Tamanhos individuais
<Text style={{ fontSize: fontSize.title.large }}>Título</Text>

// Estilos pré-definidos
<Text style={textStyles.h1}>Título H1</Text>
<Text style={textStyles.body}>Corpo de texto</Text>
```

### Tamanhos de Fonte

#### Títulos
- `fontSize.title.large` - 24px (Títulos principais)
- `fontSize.title.medium` - 18px (Títulos de seção)
- `fontSize.title.small` - 16px (Subtítulos)

#### Corpo de Texto
- `fontSize.body.large` - 16px (Texto principal)
- `fontSize.body.medium` - 14px (Texto secundário)
- `fontSize.body.small` - 12px (Labels, auxiliares)

#### Componentes Específicos
- `fontSize.button.{large|medium|small}` - 18/16/14px
- `fontSize.input.{default|label|helper|error}` - 16/14/12/12px
- `fontSize.card.{title|subtitle|caption}` - 18/14/12px
- `fontSize.stat.{value|label}` - 24/12px

### Pesos de Fonte
- `fontWeight.regular` - '400'
- `fontWeight.medium` - '500'
- `fontWeight.semibold` - '600'
- `fontWeight.bold` - '700'

### Estilos Pré-definidos
- `textStyles.h1` - Título principal
- `textStyles.h2` - Título seção
- `textStyles.h3` - Subtítulo
- `textStyles.body` - Corpo normal
- `textStyles.bodyBold` - Corpo negrito
- `textStyles.caption` - Legenda
- `textStyles.button` - Texto de botão
- `textStyles.label` - Label de input

## 📏 Espaçamento

```tsx
import { spacing, borderRadius, iconSize } from '../styles/spacing';

<View style={{ 
  padding: spacing.lg,           // 16px
  borderRadius: borderRadius.lg, // 12px
}}>
```

### Spacing (Padding/Margin)
- `spacing.xs` - 4px
- `spacing.sm` - 8px
- `spacing.md` - 12px
- `spacing.lg` - 16px
- `spacing.xl` - 24px
- `spacing.xxl` - 32px
- `spacing.xxxl` - 48px

### Border Radius
- `borderRadius.sm` - 4px
- `borderRadius.md` - 8px
- `borderRadius.lg` - 12px ⭐ *Padrão do projeto*
- `borderRadius.xl` - 16px
- `borderRadius.full` - 9999px (circular)

### Tamanhos de Ícones
- `iconSize.xs` - 12px
- `iconSize.sm` - 16px
- `iconSize.md` - 20px
- `iconSize.lg` - 24px
- `iconSize.xl` - 32px
- `iconSize.xxl` - 48px
- `iconSize.xxxl` - 64px

### Tamanhos de Botões

```tsx
import { buttonSize } from '../styles/spacing';

// Acessa todos os valores de uma só vez
const btnSmall = buttonSize.small;
// { height: 32, paddingHorizontal: 12, paddingVertical: 6, fontSize: 14, iconSize: 16 }
```

- `buttonSize.small` - 32px altura
- `buttonSize.medium` - 40px altura
- `buttonSize.large` - 48px altura

### Elevação e Sombras

```tsx
import { elevation } from '../styles/spacing';

<View style={{
  ...elevation.md,  // Aplica sombra média
}}>
```

- `elevation.none` - Sem sombra
- `elevation.sm` - Sombra pequena
- `elevation.md` - Sombra média ⭐ *Padrão botões*
- `elevation.lg` - Sombra grande
- `elevation.xl` - Sombra extra grande

## 💡 Exemplos de Uso

### Card com Estilos Padronizados

```tsx
import { useTheme } from '../context/ThemeContext';
import { spacing, borderRadius, elevation } from '../styles/spacing';
import { textStyles } from '../styles/typography';

const Card = () => {
  const { theme } = useTheme();
  
  return (
    <View style={{
      backgroundColor: theme.backgroundCard,
      padding: spacing.lg,
      borderRadius: borderRadius.lg,
      marginBottom: spacing.md,
      ...elevation.md,
    }}>
      <Text style={[textStyles.h2, { color: theme.textPrimary }]}>
        Título do Card
      </Text>
      <Text style={[textStyles.caption, { color: theme.textSecondary }]}>
        Descrição do card
      </Text>
    </View>
  );
};
```

### Botão Padronizado

```tsx
import { buttonSize, borderRadius, elevation } from '../styles/spacing';
import { textStyles } from '../styles/typography';

<TouchableOpacity style={{
  height: buttonSize.medium.height,
  paddingHorizontal: buttonSize.medium.paddingHorizontal,
  borderRadius: borderRadius.lg,
  backgroundColor: theme.actionPrimary,
  ...elevation.md,
  justifyContent: 'center',
  alignItems: 'center',
}}>
  <Text style={[textStyles.button, { color: '#FFFFFF' }]}>
    Confirmar
  </Text>
</TouchableOpacity>
```

## 🎯 Boas Práticas

1. **Sempre use os tokens** ao invés de valores hardcoded
2. **Use o ThemeContext** para cores que mudam entre temas
3. **Prefira estilos pré-definidos** (`textStyles.*`) quando possível
4. **Mantenha consistência** usando os mesmos valores em todo o app
5. **Não invente novos tamanhos** - use os existentes ou adicione ao sistema

## 🔄 Migrando Código Existente

**Antes:**
```tsx
<Text style={{ fontSize: 16, fontWeight: '600', color: '#3F3D56' }}>
  Título
</Text>
```

**Depois:**
```tsx
<Text style={[textStyles.h3, { color: theme.textPrimary }]}>
  Título
</Text>
```

## 📚 Referências

- Todos os componentes devem importar e usar estes tokens
- Para adicionar novos valores, edite os arquivos correspondentes
- Mantenha a documentação atualizada ao adicionar novos tokens

