# 🎭 Guia de Máscaras de Formatação

Sistema completo de máscaras de formatação para inputs do GLojas.

---

## 📋 Máscaras Implementadas

### 1. 📞 **Telefone**
- **Formato:** `(XX) XXXXX-XXXX`
- **Exemplo:** `(11) 99999-9999`
- **Uso:** Formulário de Fornecedores
- **Validação:** 10 ou 11 dígitos

### 2. 🏢 **CNPJ**
- **Formato:** `XX.XXX.XXX/XXXX-XX`
- **Exemplo:** `20.182.807/0004-42`
- **Uso:** Formulário de Fornecedores
- **Validação:** 14 dígitos + dígitos verificadores

### 3. 👤 **CPF**
- **Formato:** `XXX.XXX.XXX-XX`
- **Exemplo:** `123.456.789-01`
- **Validação:** 11 dígitos + dígitos verificadores

### 4. 📮 **CEP**
- **Formato:** `XXXXX-XXX`
- **Exemplo:** `01310-100`
- **Uso:** Formulário de Fornecedores (endereço)
- **Validação:** 8 dígitos

### 5. 💰 **Dinheiro (Moeda)**
- **Formato:** `R$ X.XXX,XX`
- **Exemplo:** `R$ 1.234,56`
- **Uso:** Formulário de Produtos (preço, custo)
- **Validação:** Sempre 2 casas decimais

---

## 🛠️ Como Usar

### Componente `MaskedInput`

```typescript
import MaskedInput from '../../components/MaskedInput';

// Telefone
<MaskedInput
  label="Telefone"
  value={phone}
  onChangeText={(masked, unmasked) => {
    setPhone(masked);           // (11) 99999-9999
    console.log(unmasked);      // 11999999999
  }}
  maskType="phone"
  placeholder="(11) 99999-9999"
/>

// CNPJ
<MaskedInput
  label="CNPJ"
  value={cnpj}
  onChangeText={(masked, unmasked) => {
    setCnpj(masked);
  }}
  maskType="cnpj"
  placeholder="00.000.000/0001-00"
/>

// Dinheiro
<MaskedInput
  label="Preço"
  value={price}
  onChangeText={(masked, unmasked) => {
    setPrice(masked);           // R$ 1.234,56
    console.log(unmasked);      // "1234.56" (número em centavos)
  }}
  maskType="money"
  placeholder="R$ 0,00"
/>
```

---

## 📚 Funções Utilitárias (`src/utils/masks.ts`)

### Máscaras (Aplicar Formatação)

```typescript
import { maskPhone, maskCNPJ, maskCPF, maskCEP, maskMoney } from '../utils/masks';

maskPhone('11999999999');        // Retorna: (11) 99999-9999
maskCNPJ('20182807000442');      // Retorna: 20.182.807/0004-42
maskCPF('12345678901');          // Retorna: 123.456.789-01
maskCEP('01310100');             // Retorna: 01310-100
maskMoney('123456');             // Retorna: R$ 1.234,56
```

### Remover Máscaras (Obter Valor Puro)

```typescript
import { unmaskPhone, unmaskCNPJ, unmaskCPF, unmaskCEP, unmaskMoney } from '../utils/masks';

unmaskPhone('(11) 99999-9999');   // Retorna: '11999999999'
unmaskCNPJ('20.182.807/0004-42'); // Retorna: '20182807000442'
unmaskCPF('123.456.789-01');      // Retorna: '12345678901'
unmaskCEP('01310-100');           // Retorna: '01310100'
unmaskMoney('R$ 1.234,56');       // Retorna: 1234.56 (number)
```

### Validações

```typescript
import { isValidCNPJ, isValidCPF, isValidPhone, isValidCEP } from '../utils/masks';

isValidCNPJ('20.182.807/0004-42');  // true ou false
isValidCPF('123.456.789-01');       // true ou false
isValidPhone('(11) 99999-9999');    // true (10 ou 11 dígitos)
isValidCEP('01310-100');            // true (8 dígitos)
```

### Helpers

```typescript
import { formatCurrency, parseCurrency } from '../utils/masks';

formatCurrency(1234.56);      // Retorna: 'R$ 1.234,56'
parseCurrency('R$ 1.234,56'); // Retorna: 1234.56
```

---

## 🎯 Formulários Atualizados

### ✅ **SupplierFormScreen** (Fornecedores)

**Campos com máscara:**
- **CNPJ:** `XX.XXX.XXX/XXXX-XX`
- **Telefone:** `(XX) XXXXX-XXXX`
- **CEP:** `XXXXX-XXX`

**Como funciona:**
```typescript
// O valor é automaticamente formatado conforme o usuário digita
const [formData, setFormData] = useState({
  cnpj: '',      // Armazena: 20.182.807/0004-42
  phone: '',     // Armazena: (11) 99999-9999
  zipCode: '',   // Armazena: 01310-100
});

// Ao salvar, os valores são enviados com a máscara
// O backend precisa remover a máscara se necessário
```

### ✅ **ProductFormScreen** (Produtos)

**Campos com máscara:**
- **Preço de Venda:** `R$ X.XXX,XX`
- **Preço de Custo:** `R$ X.XXX,XX`

**Como funciona:**
```typescript
// Valores são armazenados formatados
const [formData, setFormData] = useState({
  price: '',  // Armazena: R$ 1.234,56
  cost: '',   // Armazena: R$ 999,00
});

// Ao salvar, converte para número
const productData = {
  price: unmaskMoney(formData.price), // 1234.56
  cost: unmaskMoney(formData.cost),   // 999.00
};
```

---

## 💡 Exemplos de Uso Completo

### Exemplo 1: Cadastro de Fornecedor

```typescript
const [supplier, setSupplier] = useState({
  name: 'Empresa ABC Ltda',
  cnpj: '20.182.807/0004-42',  // ✅ Máscara aplicada
  phone: '(11) 99999-9999',    // ✅ Máscara aplicada
  zipCode: '01310-100',        // ✅ Máscara aplicada
});

// Ao salvar, enviar para API
const handleSave = () => {
  const data = {
    name: supplier.name,
    cnpj: supplier.cnpj,        // Backend recebe com máscara
    phone: supplier.phone,      // Backend recebe com máscara
    zip_code: supplier.zipCode, // Backend recebe com máscara
  };
  
  api.createSupplier(data);
};
```

### Exemplo 2: Cadastro de Produto

```typescript
const [product, setProduct] = useState({
  name: 'Camiseta Azul',
  price: 'R$ 49,90',   // ✅ Máscara aplicada
  cost: 'R$ 25,00',    // ✅ Máscara aplicada
});

// Ao salvar, converter para número
const handleSave = () => {
  const data = {
    name: product.name,
    price: unmaskMoney(product.price), // 49.90 (number)
    cost: unmaskMoney(product.cost),   // 25.00 (number)
  };
  
  api.createProduct(data);
};
```

### Exemplo 3: Validação Antes de Salvar

```typescript
import { isValidCNPJ, isValidPhone, isValidCEP } from '../utils/masks';

const validateForm = () => {
  if (formData.cnpj && !isValidCNPJ(formData.cnpj)) {
    Alert.alert('Erro', 'CNPJ inválido');
    return false;
  }
  
  if (formData.phone && !isValidPhone(formData.phone)) {
    Alert.alert('Erro', 'Telefone inválido');
    return false;
  }
  
  if (formData.zipCode && !isValidCEP(formData.zipCode)) {
    Alert.alert('Erro', 'CEP inválido');
    return false;
  }
  
  return true;
};
```

---

## 🎨 Comportamento Visual

### Auto-formatação Durante a Digitação

```
Usuário digita: 1 1 9 9 9 9 9 9 9 9 9
App mostra:     (11) 99999-9999
```

### Máscaras Respondem ao Número de Dígitos

**Telefone:**
```
Digita: 11        → Mostra: 11
Digita: 119       → Mostra: (11) 9
Digita: 1199999   → Mostra: (11) 99999
Digita: 1199999999 → Mostra: (11) 99999-9999
```

**CNPJ:**
```
Digita: 20        → Mostra: 20
Digita: 20182     → Mostra: 20.182
Digita: 20182807  → Mostra: 20.182.807
Digita: 201828070 → Mostra: 20.182.807/0
Digita: 20182807000442 → Mostra: 20.182.807/0004-42
```

---

## 🔄 Integração com Backend

### Enviando Dados Mascarados

O frontend envia os dados **com máscara**. O backend pode:

**Opção 1: Aceitar com máscara**
```python
# Backend remove a máscara antes de salvar
cnpj = request.cnpj.replace(/\D/g, '')  # 20182807000442
```

**Opção 2: Remover máscara no frontend**
```typescript
// Frontend remove antes de enviar
const data = {
  cnpj: unmaskCNPJ(formData.cnpj), // 20182807000442
};
```

### Recebendo Dados do Backend

```typescript
// Backend retorna sem máscara
const supplier = await api.getSupplier(id);
// supplier.cnpj = "20182807000442"

// Frontend aplica máscara ao exibir
const displayCNPJ = maskCNPJ(supplier.cnpj);
// displayCNPJ = "20.182.807/0004-42"
```

---

## 📊 Benefícios

✅ **UX Melhor:** Usuário vê formatação em tempo real  
✅ **Menos Erros:** Validação automática de formato  
✅ **Padronização:** Todos os inputs seguem o mesmo padrão brasileiro  
✅ **Reutilizável:** Componente `MaskedInput` pode ser usado em qualquer lugar  
✅ **Manutenível:** Funções centralizadas em `utils/masks.ts`  

---

## 🚀 Como Adicionar Nova Máscara

1. **Criar função de máscara em `utils/masks.ts`:**

```typescript
export const maskNewFormat = (value: string): string => {
  const numbers = value.replace(/\D/g, '');
  // Aplicar lógica de formatação
  return formatted;
};

export const unmaskNewFormat = (value: string): string => {
  return value.replace(/\D/g, '');
};
```

2. **Adicionar tipo no `MaskedInput.tsx`:**

```typescript
type MaskType = 'phone' | 'cnpj' | 'cpf' | 'cep' | 'money' | 'newformat';
```

3. **Implementar case no `applyMask`:**

```typescript
case 'newformat':
  return maskNewFormat(text);
```

4. **Usar no formulário:**

```typescript
<MaskedInput
  maskType="newformat"
  value={value}
  onChangeText={(masked) => setValue(masked)}
/>
```

---

**Sistema de máscaras completo e pronto para uso!** 🎭✨




