# IconButton Component

Componente de botão com ícone reutilizável e padronizado, usando a biblioteca PrimeIcons.

## Uso Básico

```tsx
import IconButton from '../components/IconButton';

// Botão simples
<IconButton icon="pi-plus" />

// Com variante e tamanho
<IconButton 
  icon="pi-trash" 
  variant="danger" 
  size="large"
  onPress={handleDelete}
/>
```

## Props

| Prop | Tipo | Padrão | Descrição |
|------|------|--------|-----------|
| `icon` | `string` | - | Nome do ícone PrimeIcons (ex: 'pi-plus', 'pi-trash') |
| `variant` | `'primary' \| 'secondary' \| 'success' \| 'danger' \| 'warning' \| 'ghost'` | `'primary'` | Variante de cor do botão |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Tamanho do botão |
| `iconColor` | `string` | - | Cor customizada do ícone |
| `backgroundColor` | `string` | - | Cor customizada do fundo |
| `disabled` | `boolean` | `false` | Se o botão está desabilitado |
| `onPress` | `function` | - | Função callback ao pressionar |

## Variantes

### Primary (Padrão)
```tsx
<IconButton icon="pi-pencil" variant="primary" />
```
Cor: tema actionPrimary (azul)

### Secondary
```tsx
<IconButton icon="pi-cog" variant="secondary" />
```
Cor: tema actionSecondary

### Success
```tsx
<IconButton icon="pi-check" variant="success" />
```
Cor: tema feedbackSuccess (verde)

### Danger
```tsx
<IconButton icon="pi-trash" variant="danger" />
```
Cor: tema feedbackAlert (vermelho)

### Warning
```tsx
<IconButton icon="pi-exclamation-triangle" variant="warning" />
```
Cor: tema colorWarning (amarelo/laranja)

### Ghost
```tsx
<IconButton icon="pi-eye" variant="ghost" />
```
Fundo transparente, ícone na cor do tema

## Tamanhos

Todos os botões usam `borderRadius: 12` seguindo o padrão do projeto.

### Small (32x32px)
```tsx
<IconButton icon="pi-times" size="small" />
```
Ícone: 16px

### Medium (40x40px - padrão)
```tsx
<IconButton icon="pi-plus" size="medium" />
```
Ícone: 20px

### Large (48x48px)
```tsx
<IconButton icon="pi-pencil" size="large" />
```
Ícone: 24px

## Exemplos de Uso

### Controles de Quantidade
```tsx
<View style={styles.quantityControls}>
  <IconButton 
    icon="pi-minus" 
    variant="danger" 
    size="medium"
    onPress={() => decreaseQuantity()}
  />
  <Text>{quantity}</Text>
  <IconButton 
    icon="pi-plus" 
    variant="success" 
    size="medium"
    onPress={() => increaseQuantity()}
  />
</View>
```

### Botões de Ação em Cards
```tsx
<View style={styles.actions}>
  <IconButton
    icon="pi-pencil"
    variant="primary"
    size="large"
    onPress={handleEdit}
  />
  <IconButton
    icon="pi-trash"
    variant="danger"
    size="large"
    onPress={handleDelete}
  />
</View>
```

### Botão Customizado
```tsx
<IconButton
  icon="pi-heart"
  backgroundColor="#FF69B4"
  iconColor="#FFFFFF"
  size="large"
  onPress={handleLike}
/>
```

## Ícones Disponíveis

Consulte o componente `Icon.tsx` para ver todos os ícones PrimeIcons disponíveis mapeados.

Exemplos comuns:
- `pi-plus` - Adicionar
- `pi-minus` - Remover
- `pi-pencil` - Editar
- `pi-trash` - Deletar
- `pi-check` - Confirmar
- `pi-times` - Fechar/Cancelar
- `pi-eye` - Visualizar
- `pi-search` - Buscar
- `pi-refresh` - Atualizar
- `pi-download` - Download
- `pi-upload` - Upload
- `pi-print` - Imprimir

## Acessibilidade

O componente suporta todas as props de `TouchableOpacity`, incluindo `accessibilityLabel` e `accessibilityHint`:

```tsx
<IconButton
  icon="pi-trash"
  variant="danger"
  accessibilityLabel="Excluir item"
  accessibilityHint="Remove o item da lista"
  onPress={handleDelete}
/>
```

