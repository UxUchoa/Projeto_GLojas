# Guia de Migração - Sistema de Design Tokens

## 🎯 Por que os componentes não mudaram?

Os componentes continuam usando **valores hardcoded** (fixos) diretamente nos estilos. Para que as mudanças no arquivo `typography.ts` tenham efeito, você precisa **migrar cada componente** para importar e usar esses valores.

## 📝 Passo a Passo para Migrar um Componente

### 1. Adicionar os Imports

**Antes:**
```tsx
import { useTheme } from '../../context/ThemeContext';
```

**Depois:**
```tsx
import { useTheme } from '../../context/ThemeContext';
import { fontSize, fontWeight } from '../../styles/typography';
import { spacing, borderRadius } from '../../styles/spacing';
```

### 2. Substituir Valores Hardcoded

**Antes:**
```tsx
const styles = StyleSheet.create({
  title: {
    fontSize: 18,          // ❌ Valor fixo
    fontWeight: 'bold',    // ❌ Valor fixo
    color: theme.textPrimary,
    marginBottom: 4,       // ❌ Valor fixo
  },
  subtitle: {
    fontSize: 14,          // ❌ Valor fixo
    color: theme.textSecondary,
  },
});
```

**Depois:**
```tsx
const styles = StyleSheet.create({
  title: {
    fontSize: fontSize.card.title,      // ✅ Token reutilizável
    fontWeight: fontWeight.bold,        // ✅ Token reutilizável
    color: theme.textPrimary,
    marginBottom: spacing.xs,           // ✅ Token reutilizável
  },
  subtitle: {
    fontSize: fontSize.card.subtitle,   // ✅ Token reutilizável
    color: theme.textSecondary,
  },
});
```

## 🎨 Mapeamento de Valores Comuns

### Tamanhos de Fonte

| Valor Antigo | Novo Token | Uso |
|--------------|------------|-----|
| `fontSize: 24` | `fontSize.title.large` | Títulos principais |
| `fontSize: 18` | `fontSize.title.medium` ou `fontSize.card.title` | Títulos de seção |
| `fontSize: 16` | `fontSize.body.large` ou `fontSize.input.default` | Texto principal, inputs |
| `fontSize: 14` | `fontSize.body.small` ou `fontSize.card.caption` | Texto secundário |
| `fontSize: 12` | `fontSize.stat.label` | Labels pequenos |

### Pesos de Fonte

| Valor Antigo | Novo Token |
|--------------|------------|
| `fontWeight: '400'` | `fontWeight.regular` |
| `fontWeight: '500'` | `fontWeight.medium` |
| `fontWeight: '600'` | `fontWeight.semibold` |
| `fontWeight: 'bold'` ou `'700'` | `fontWeight.bold` |

### Espaçamento

| Valor Antigo | Novo Token |
|--------------|------------|
| `padding: 4` ou `margin: 4` | `spacing.xs` |
| `padding: 8` ou `margin: 8` | `spacing.sm` |
| `padding: 12` ou `margin: 12` | `spacing.md` |
| `padding: 16` ou `margin: 16` | `spacing.lg` |
| `padding: 24` ou `margin: 24` | `spacing.xl` |

### Border Radius

| Valor Antigo | Novo Token |
|--------------|------------|
| `borderRadius: 8` | `borderRadius.md` |
| `borderRadius: 12` | `borderRadius.lg` ⭐ *Padrão* |
| `borderRadius: 16` | `borderRadius.xl` |

## 📋 Exemplo Completo de Migração

### Antes da Migração (CRMScreen.tsx)

```tsx
import { useTheme } from '../../context/ThemeContext';

const CRMScreen = () => {
  const { theme } = useTheme();
  
  const styles = StyleSheet.create({
    itemName: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    itemContact: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    itemCard: {
      backgroundColor: theme.backgroundCard,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
    },
    statValue: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.actionPrimary,
    },
    statLabel: {
      fontSize: 12,
      color: theme.textSecondary,
    },
  });
  
  // ...resto do componente
};
```

### Depois da Migração

```tsx
import { useTheme } from '../../context/ThemeContext';
import { fontSize, fontWeight } from '../../styles/typography';
import { spacing, borderRadius } from '../../styles/spacing';

const CRMScreen = () => {
  const { theme } = useTheme();
  
  const styles = StyleSheet.create({
    itemName: {
      fontSize: fontSize.card.title,        // 18 agora vem do token
      fontWeight: fontWeight.bold,          // 'bold' agora vem do token
      color: theme.textPrimary,
      marginBottom: spacing.xs,             // 4 agora vem do token
    },
    itemContact: {
      fontSize: fontSize.card.subtitle,     // 16 (alterado!)
      color: theme.textSecondary,
      marginBottom: 2,
    },
    itemCard: {
      backgroundColor: theme.backgroundCard,
      borderRadius: borderRadius.lg,        // 12 agora vem do token
      padding: spacing.lg,                  // 16 agora vem do token
      marginBottom: spacing.md,             // 12 agora vem do token
    },
    statValue: {
      fontSize: fontSize.stat.value,        // 24 agora vem do token
      fontWeight: fontWeight.bold,
      color: theme.actionPrimary,
    },
    statLabel: {
      fontSize: fontSize.stat.label,        // 14 (alterado!)
      color: theme.textSecondary,
    },
  });
  
  // ...resto do componente
};
```

## ⚡ Resultado

**Agora**, quando você alterar o valor em `typography.ts`:

```tsx
// src/styles/typography.ts
export const fontSize = {
  card: {
    subtitle: 16,  // Mudou de 14 para 16
  },
  stat: {
    label: 14,     // Mudou de 12 para 14
  },
}
```

**Todos os componentes migrados** vão refletir as mudanças automaticamente! 🎉

## 🔄 Componentes que Precisam de Migração

Você precisa fazer isso em **todos os componentes** que quiser que usem o sistema de tokens:

- [ ] `src/screens/crm/CRMScreen.tsx` ✅ (exemplo já feito)
- [ ] `src/screens/crm/SupplierFormScreen.tsx`
- [ ] `src/screens/inventory/InventoryScreen.tsx`
- [ ] `src/screens/inventory/ProductFormScreen.tsx`
- [ ] `src/screens/pos/POSScreen.tsx`
- [ ] `src/screens/pos/SaleDetailsScreen.tsx`
- [ ] `src/screens/financial/FinancialScreen.tsx`
- [ ] `src/screens/settings/SettingsScreen.tsx`
- [ ] `src/screens/orders/OrdersScreen.tsx`
- [ ] `src/screens/orders/OrderDetailsScreen.tsx`
- [ ] `src/screens/auth/*.tsx`
- [ ] `src/components/*.tsx`

## 🛠️ Script de Busca para Ajudar

Para encontrar todos os `fontSize` hardcoded no projeto:

```bash
# No terminal
grep -r "fontSize: [0-9]" src/screens
grep -r "fontWeight: '[0-9]" src/screens
```

## 💡 Dica Pro

Para migrar mais rápido, você pode:

1. Abrir um componente
2. Buscar (Ctrl+F) por `fontSize:`
3. Substituir cada ocorrência pelo token correspondente
4. Fazer o mesmo para `fontWeight:`, `padding:`, `margin:`, `borderRadius:`

## 📚 Referência Rápida

```tsx
// Sempre importe no início do arquivo
import { fontSize, fontWeight, textStyles } from '../../styles/typography';
import { spacing, borderRadius, elevation } from '../../styles/spacing';

// Use nos estilos
const styles = StyleSheet.create({
  // Opção 1: Usar tokens individuais
  title: {
    fontSize: fontSize.title.large,
    fontWeight: fontWeight.bold,
  },
  
  // Opção 2: Usar estilo pré-definido
  title2: {
    ...textStyles.h1,
    color: theme.textPrimary,
  },
});
```

## ✅ Checklist de Migração

Para cada componente:

- [ ] Adicionar imports dos tokens
- [ ] Substituir `fontSize: número` por `fontSize.categoria.tamanho`
- [ ] Substituir `fontWeight: 'valor'` por `fontWeight.nome`
- [ ] Substituir valores de padding/margin por `spacing.tamanho`
- [ ] Substituir `borderRadius: número` por `borderRadius.tamanho`
- [ ] Testar o componente
- [ ] Verificar se não quebrou nada

---

**Importante:** Esta é uma migração gradual. Você pode migrar componente por componente, não precisa fazer tudo de uma vez! 🚀

