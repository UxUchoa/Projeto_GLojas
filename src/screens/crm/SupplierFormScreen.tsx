import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { AppDispatch, RootState } from '../../store';
import { createSupplier, updateSupplier } from '../../store/slices/supplierSlice';
import MaskedInput from '../../components/MaskedInput';

const SupplierFormScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch<AppDispatch>();
  const { theme } = useTheme();
  const { suppliers } = useSelector((state: RootState) => state.suppliers);

  const { supplierId, supplier: supplierParam } = route.params as { supplierId?: string; supplier?: any } || {};
  const isEditing = !!(supplierId || supplierParam);
  const supplier = supplierParam || (supplierId ? suppliers.find(s => s.id === supplierId) : null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    cnpj: '',
    contact: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
    zipCode: '',
  });

  useEffect(() => {
    if (isEditing && supplier) {
      setFormData({
        name: supplier.name,
        email: supplier.email || '',
        phone: supplier.phone || '',
        cnpj: supplier.cnpj || '',
        contact: supplier.contact,
        street: supplier.address?.street || '',
        number: supplier.address?.number || '',
        complement: supplier.address?.complement || '',
        neighborhood: supplier.address?.neighborhood || '',
        city: supplier.address?.city || '',
        state: supplier.address?.state || '',
        zipCode: supplier.address?.zipCode || '',
      });
    }
  }, [isEditing, supplier]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert('Erro', 'Nome da empresa é obrigatório');
      return false;
    }

    if (!formData.contact.trim()) {
      Alert.alert('Erro', 'Nome do contato é obrigatório');
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    const supplierData = {
      name: formData.name.trim(),
      email: formData.email.trim() || undefined,
      phone: formData.phone.trim() || undefined,
      cnpj: formData.cnpj.trim() || undefined,
      contact: formData.contact.trim(),
      address: formData.street ? {
        street: formData.street.trim(),
        number: formData.number.trim(),
        complement: formData.complement.trim() || undefined,
        neighborhood: formData.neighborhood.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        zipCode: formData.zipCode.trim(),
      } : undefined,
    };

    try {
      if (isEditing && supplier) {
        await dispatch(updateSupplier({
          id: supplier.id,
          ...supplierData,
          createdAt: supplier.createdAt || new Date().toISOString()
        })).unwrap();
        Alert.alert('Sucesso', 'Fornecedor atualizado com sucesso!');
      } else {
        await dispatch(createSupplier(supplierData)).unwrap();
        Alert.alert('Sucesso', 'Fornecedor criado com sucesso!');
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Erro', `Erro ao ${isEditing ? 'atualizar' : 'salvar'} fornecedor`);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.backgroundBase,
    },
    scrollContent: {
      paddingBottom: 16,
    },
    form: {
      padding: 16,
    },
    section: {
      backgroundColor: theme.backgroundCard,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 16,
    },
    inputGroup: {
      marginBottom: 16,
    },
    label: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.textPrimary,
      marginBottom: 8,
    },
    input: {
      backgroundColor: theme.backgroundInput,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 12,
      fontSize: 16,
      color: theme.textPrimary,
      borderWidth: 1,
      borderColor: theme.borderColor,
    },
    row: {
      flexDirection: 'row',
      gap: 12,
    },
    flex1: {
      flex: 1,
    },
    flex3: {
      flex: 3,
    },
    footer: {
      flexDirection: 'row',
      padding: 16,
      backgroundColor: theme.backgroundCard,
      borderTopWidth: 1,
      borderTopColor: theme.borderColor,
      gap: 12,
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    cancelButton: {
      flex: 1,
      backgroundColor: theme.feedbackAlert,
      paddingVertical: 16,
      borderRadius: 8,
      alignItems: 'center',
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    cancelButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    saveButton: {
      flex: 1,
      backgroundColor: theme.actionPrimary,
      paddingVertical: 16,
      borderRadius: 8,
      alignItems: 'center',
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    saveButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.form}>
          {/* Informações Básicas */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informações da Empresa</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nome da Empresa *</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => handleInputChange('name', text)}
                placeholder="Nome da empresa fornecedora"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="words"
              />
            </View>

            <MaskedInput
              label="CNPJ"
              value={formData.cnpj}
              onChangeText={(masked) => handleInputChange('cnpj', masked)}
              maskType="cnpj"
              placeholder="00.000.000/0001-00"
            />

            <View style={styles.inputGroup}>
              <Text style={styles.label}>E-mail</Text>
              <TextInput
                style={styles.input}
                value={formData.email}
                onChangeText={(text) => handleInputChange('email', text)}
                placeholder="contato@empresa.com"
                placeholderTextColor={theme.textSecondary}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <MaskedInput
              label="Telefone"
              value={formData.phone}
              onChangeText={(masked) => handleInputChange('phone', masked)}
              maskType="phone"
              placeholder="(11) 99999-9999"
            />
          </View>

          {/* Contato Responsável */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Contato Responsável</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nome do Contato *</Text>
              <TextInput
                style={styles.input}
                value={formData.contact}
                onChangeText={(text) => handleInputChange('contact', text)}
                placeholder="Nome da pessoa de contato"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="words"
              />
            </View>
          </View>

          {/* Endereço */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Endereço</Text>

            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.flex3]}>
                <Text style={styles.label}>Rua</Text>
                <TextInput
                  style={styles.input}
                  value={formData.street}
                  onChangeText={(text) => handleInputChange('street', text)}
                  placeholder="Nome da rua"
                  placeholderTextColor={theme.textSecondary}
                  autoCapitalize="words"
                />
              </View>

              <View style={[styles.inputGroup, styles.flex1]}>
                <Text style={styles.label}>Número</Text>
                <TextInput
                  style={styles.input}
                  value={formData.number}
                  onChangeText={(text) => handleInputChange('number', text)}
                  placeholder="123"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Complemento</Text>
              <TextInput
                style={styles.input}
                value={formData.complement}
                onChangeText={(text) => handleInputChange('complement', text)}
                placeholder="Sala, andar, etc. (opcional)"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bairro</Text>
              <TextInput
                style={styles.input}
                value={formData.neighborhood}
                onChangeText={(text) => handleInputChange('neighborhood', text)}
                placeholder="Nome do bairro"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.flex3]}>
                <Text style={styles.label}>Cidade</Text>
                <TextInput
                  style={styles.input}
                  value={formData.city}
                  onChangeText={(text) => handleInputChange('city', text)}
                  placeholder="Nome da cidade"
                  placeholderTextColor={theme.textSecondary}
                  autoCapitalize="words"
                />
              </View>

              <View style={[styles.inputGroup, styles.flex1]}>
                <Text style={styles.label}>Estado</Text>
                <TextInput
                  style={styles.input}
                  value={formData.state}
                  onChangeText={(text) => handleInputChange('state', text)}
                  placeholder="SP"
                  placeholderTextColor={theme.textSecondary}
                  autoCapitalize="characters"
                  maxLength={2}
                />
              </View>
            </View>

            <MaskedInput
              label="CEP"
              value={formData.zipCode}
              onChangeText={(masked) => handleInputChange('zipCode', masked)}
              maskType="cep"
              placeholder="00000-000"
            />
          </View>
        </View>
      </ScrollView>

      {/* Botões Fixos no Fundo */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelButtonText}>Cancelar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
        >
          <Text style={styles.saveButtonText}>
            {isEditing ? 'Atualizar' : 'Salvar'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default SupplierFormScreen; 