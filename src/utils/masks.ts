/**
 * Funções utilitárias para formatação de máscaras
 */

// ==============================================
// TELEFONE
// ==============================================

export const maskPhone = (value: string): string => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '');

    // Aplica a máscara (XX) XXXXX-XXXX
    if (numbers.length <= 2) {
        return numbers;
    } else if (numbers.length <= 7) {
        return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    } else if (numbers.length <= 11) {
        return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
    }

    // Limita a 11 dígitos
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
};

export const unmaskPhone = (value: string): string => {
    return value.replace(/\D/g, '');
};

// ==============================================
// CNPJ
// ==============================================

export const maskCNPJ = (value: string): string => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '');

    // Aplica a máscara XX.XXX.XXX/XXXX-XX
    if (numbers.length <= 2) {
        return numbers;
    } else if (numbers.length <= 5) {
        return `${numbers.slice(0, 2)}.${numbers.slice(2)}`;
    } else if (numbers.length <= 8) {
        return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5)}`;
    } else if (numbers.length <= 12) {
        return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8)}`;
    } else {
        return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8, 12)}-${numbers.slice(12, 14)}`;
    }
};

export const unmaskCNPJ = (value: string): string => {
    return value.replace(/\D/g, '');
};

// ==============================================
// CPF
// ==============================================

export const maskCPF = (value: string): string => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '');

    // Aplica a máscara XXX.XXX.XXX-XX
    if (numbers.length <= 3) {
        return numbers;
    } else if (numbers.length <= 6) {
        return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
    } else if (numbers.length <= 9) {
        return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
    } else {
        return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`;
    }
};

export const unmaskCPF = (value: string): string => {
    return value.replace(/\D/g, '');
};

// ==============================================
// CEP
// ==============================================

export const maskCEP = (value: string): string => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '');

    // Aplica a máscara XXXXX-XXX
    if (numbers.length <= 5) {
        return numbers;
    } else {
        return `${numbers.slice(0, 5)}-${numbers.slice(5, 8)}`;
    }
};

export const unmaskCEP = (value: string): string => {
    return value.replace(/\D/g, '');
};

// ==============================================
// DINHEIRO (MOEDA BRASILEIRA)
// ==============================================

export const maskMoney = (value: string): string => {
    // Remove tudo que não é número
    let numbers = value.replace(/\D/g, '');

    // Se vazio, retorna vazio
    if (!numbers) return '';

    // Converte para número (centavos)
    const amount = parseInt(numbers, 10);

    // Formata como moeda brasileira
    return (amount / 100).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });
};

export const unmaskMoney = (value: string): number => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '');

    // Converte para número decimal (reais)
    return parseInt(numbers || '0', 10) / 100;
};

// Versão alternativa que retorna string com 2 casas decimais
export const unmaskMoneyToString = (value: string): string => {
    const amount = unmaskMoney(value);
    return amount.toFixed(2);
};

// ==============================================
// VALIDAÇÕES
// ==============================================

export const isValidCNPJ = (cnpj: string): boolean => {
    const numbers = cnpj.replace(/\D/g, '');

    if (numbers.length !== 14) return false;

    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1{13}$/.test(numbers)) return false;

    // Validação dos dígitos verificadores
    let size = numbers.length - 2;
    let digits = numbers.substring(0, size);
    const digit = numbers.substring(size);
    let sum = 0;
    let pos = size - 7;

    for (let i = size; i >= 1; i--) {
        sum += parseInt(digits.charAt(size - i), 10) * pos--;
        if (pos < 2) pos = 9;
    }

    let result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
    if (result !== parseInt(digit.charAt(0), 10)) return false;

    size = size + 1;
    digits = numbers.substring(0, size);
    sum = 0;
    pos = size - 7;

    for (let i = size; i >= 1; i--) {
        sum += parseInt(digits.charAt(size - i), 10) * pos--;
        if (pos < 2) pos = 9;
    }

    result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
    if (result !== parseInt(digit.charAt(1), 10)) return false;

    return true;
};

export const isValidCPF = (cpf: string): boolean => {
    const numbers = cpf.replace(/\D/g, '');

    if (numbers.length !== 11) return false;

    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1{10}$/.test(numbers)) return false;

    // Validação dos dígitos verificadores
    let sum = 0;
    for (let i = 0; i < 9; i++) {
        sum += parseInt(numbers.charAt(i), 10) * (10 - i);
    }
    let result = 11 - (sum % 11);
    if (result === 10 || result === 11) result = 0;
    if (result !== parseInt(numbers.charAt(9), 10)) return false;

    sum = 0;
    for (let i = 0; i < 10; i++) {
        sum += parseInt(numbers.charAt(i), 10) * (11 - i);
    }
    result = 11 - (sum % 11);
    if (result === 10 || result === 11) result = 0;
    if (result !== parseInt(numbers.charAt(10), 10)) return false;

    return true;
};

export const isValidPhone = (phone: string): boolean => {
    const numbers = phone.replace(/\D/g, '');
    return numbers.length === 10 || numbers.length === 11;
};

export const isValidCEP = (cep: string): boolean => {
    const numbers = cep.replace(/\D/g, '');
    return numbers.length === 8;
};

// ==============================================
// HELPERS
// ==============================================

export const formatCurrency = (value: number): string => {
    return value.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });
};

export const parseCurrency = (value: string): number => {
    return unmaskMoney(value);
};




