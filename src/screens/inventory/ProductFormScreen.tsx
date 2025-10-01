import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
  Image,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useRoute, useNavigation } from '@react-navigation/native';
import Icon from '../../components/Icon';
import IconButton from '../../components/IconButton';
import { AppDispatch, RootState } from '../../store';
import { createProduct, updateProduct } from '../../store/slices/productSlice';
import { Product, ProductVariation } from '../../types';
import uuid from 'react-native-uuid';
import * as ImagePicker from 'expo-image-picker';
import MaskedInput from '../../components/MaskedInput';
import { unmaskMoney, formatCurrency } from '../../utils/masks';
import { useTheme } from '../../context/ThemeContext';

const ProductFormScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const { selectedProduct } = useSelector((state: RootState) => state.products);
  const { theme } = useTheme();

  const { productId } = route.params as { productId?: string };
  const isEditing = !!productId;

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    cost: '',
    sku: '',
    category: '',
    stock: '',
    isActive: true,
  });

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [variations, setVariations] = useState<ProductVariation[]>([]);
  const [newVariation, setNewVariation] = useState({
    type: 'cor' as ProductVariation['type'],
    value: '',
  });

  useEffect(() => {
    if (isEditing && selectedProduct) {
      setFormData({
        name: selectedProduct.name,
        description: selectedProduct.description,
        price: formatCurrency(selectedProduct.price), // Formata como R$ 1.234,56
        cost: formatCurrency(selectedProduct.cost),   // Formata como R$ 1.234,56
        sku: selectedProduct.sku,
        category: selectedProduct.category,
        stock: selectedProduct.stock.toString(),
        isActive: selectedProduct.isActive,
      });
      setVariations(selectedProduct.variations || []);
      if (selectedProduct.images && selectedProduct.images.length > 0) {
        setImageUri(selectedProduct.images[0]);
      }
    }
  }, [isEditing, selectedProduct]);

  const pickImage = async () => {
    // Pedir permissão para acessar a galeria
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Desculpe, precisamos da permissão da galeria para isso funcionar!');
      return;
    }

    // Abrir a galeria de imagens
    let result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const addVariation = () => {
    if (!newVariation.value.trim()) {
      Alert.alert('Erro', 'Digite um valor para a variação');
      return;
    }

    const variation: ProductVariation = {
      id: uuid.v4() as string,
      type: newVariation.type,
      value: newVariation.value.trim(),
    };

    setVariations(prev => [...prev, variation]);
    setNewVariation({ type: 'cor', value: '' });
  };

  const removeVariation = (variationId: string) => {
    setVariations(prev => prev.filter(v => v.id !== variationId));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert('Erro', 'Nome do produto é obrigatório');
      return false;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      Alert.alert('Erro', 'Preço deve ser maior que zero');
      return false;
    }
    if (!formData.cost || parseFloat(formData.cost) <= 0) {
      Alert.alert('Erro', 'Custo deve ser maior que zero');
      return false;
    }
    if (!formData.sku.trim()) {
      Alert.alert('Erro', 'SKU é obrigatório');
      return false;
    }
    if (!formData.category.trim()) {
      Alert.alert('Erro', 'Categoria é obrigatória');
      return false;
    }
    if (!formData.stock || parseInt(formData.stock) < 0) {
      Alert.alert('Erro', 'Estoque deve ser um número válido');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    const productData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: unmaskMoney(formData.price), // Converte de R$ 1.234,56 para 1234.56
      cost: unmaskMoney(formData.cost),   // Converte de R$ 1.234,56 para 1234.56
      sku: formData.sku.trim(),
      category: formData.category.trim(),
      stock: parseInt(formData.stock),
      variations,
      images: imageUri ? [imageUri] : [],
      isActive: formData.isActive,
    };

    try {
      if (isEditing && selectedProduct) {
        const updatedProduct: Product = {
          ...selectedProduct,
          ...productData,
          updatedAt: new Date(),
        };
        await dispatch(updateProduct(updatedProduct)).unwrap();
        Alert.alert('Sucesso', 'Produto atualizado com sucesso!');
      } else {
        await dispatch(createProduct(productData)).unwrap();
        Alert.alert('Sucesso', 'Produto criado com sucesso!');
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Erro', 'Erro ao salvar produto');
    }
  };

  const renderVariation = (variation: ProductVariation, index: number) => (
    <View key={variation.id} style={styles.variationItem}>
      <View style={styles.variationInfo}>
        <Text style={styles.variationType}>
          {variation.type.charAt(0).toUpperCase() + variation.type.slice(1)}:
        </Text>
        <Text style={styles.variationValue}>{variation.value}</Text>
      </View>
      <IconButton
        icon="pi-times"
        variant="danger"
        size="medium"
        onPress={() => removeVariation(variation.id)}
      />
    </View>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.backgroundBase,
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
    imagePickerContainer: {
      alignItems: 'center',
      marginBottom: 20,
    },
    imagePicker: {
      width: 150,
      height: 150,
      borderRadius: 12,
      backgroundColor: theme.backgroundInput,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: theme.borderColor,
      borderStyle: 'dashed',
    },
    productImage: {
      width: '100%',
      height: '100%',
      borderRadius: 10,
    },
    imagePlaceholder: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    imagePickerText: {
      marginTop: 8,
      color: theme.textSecondary,
    },
    inputGroup: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 8,
    },
    input: {
      borderWidth: 1,
      borderColor: theme.borderColor,
      borderRadius: 8,
      padding: 12,
      fontSize: 16,
      backgroundColor: theme.backgroundInput,
      color: theme.textPrimary,
    },
    textArea: {
      height: 80,
      textAlignVertical: 'top',
    },
    rowInputs: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    halfWidth: {
      width: '48%',
    },
    marginInfo: {
      backgroundColor: theme.backgroundInput,
      padding: 12,
      borderRadius: 8,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    marginLabel: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    marginValue: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.feedbackSuccess,
    },
    variationForm: {
      marginBottom: 16,
    },
    variationInputs: {
      marginBottom: 16,
    },
    variationTypeContainer: {
      marginBottom: 12,
    },
    variationTypeButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    typeButton: {
      flex: 1,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: theme.borderColor,
      borderRadius: 6,
      marginHorizontal: 2,
    },
    typeButtonActive: {
      borderColor: theme.actionPrimary,
      backgroundColor: theme.backgroundInput,
    },
    typeButtonText: {
      textAlign: 'center',
      fontSize: 12,
      color: theme.textSecondary,
    },
    typeButtonTextActive: {
      color: theme.actionPrimary,
      fontWeight: '600',
    },
    variationValueContainer: {
      flex: 1,
    },
    addVariationRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    variationInput: {
      flex: 1,
      marginRight: 8,
      marginBottom: 0,
    },
    addVariationButton: {
      backgroundColor: theme.actionPrimary,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
    },
    variationsList: {
      borderTopWidth: 1,
      borderTopColor: theme.borderColor,
      paddingTop: 16,
    },
    variationsTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 12,
    },
    variationItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.backgroundInput,
      padding: 12,
      borderRadius: 8,
      marginBottom: 8,
    },
    variationInfo: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
    },
    variationType: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textSecondary,
      marginRight: 8,
    },
    variationValue: {
      fontSize: 14,
      color: theme.textPrimary,
    },
    removeButton: {
      padding: 4,
    },
    switchContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    switchLabel: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    footer: {
      flexDirection: 'row',
      padding: 16,
      backgroundColor: theme.backgroundCard,
      borderTopWidth: 1,
      borderTopColor: theme.borderColor,
    },
    cancelButton: {
      flex: 1,
      paddingVertical: 16,
      borderRadius: 8,
      marginRight: 8,
      backgroundColor: theme.feedbackAlert,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    cancelButtonText: {
      textAlign: 'center',
      fontSize: 16,
      color: '#FFFFFF',
      fontWeight: '600',
    },
    saveButton: {
      flex: 1,
      backgroundColor: theme.actionPrimary,
      paddingVertical: 16,
      borderRadius: 8,
      marginLeft: 8,
    },
    saveButtonText: {
      textAlign: 'center',
      fontSize: 16,
      color: '#FFFFFF',
      fontWeight: '600',
    },
  });

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações Básicas</Text>

          <View style={styles.imagePickerContainer}>
            <TouchableOpacity onPress={pickImage} style={styles.imagePicker}>
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.productImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Icon name="pi-camera" size={40} color={theme.textSecondary} />
                  <Text style={styles.imagePickerText}>Selecionar Imagem</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nome do Produto *</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(value) => handleInputChange('name', value)}
              placeholder="Digite o nome do produto"
              placeholderTextColor={theme.textSecondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Descrição</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(value) => handleInputChange('description', value)}
              placeholder="Descrição do produto"
              placeholderTextColor={theme.textSecondary}
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.rowInputs}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>SKU *</Text>
              <TextInput
                style={styles.input}
                value={formData.sku}
                onChangeText={(value) => handleInputChange('sku', value)}
                placeholder="SKU"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="characters"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>Categoria *</Text>
              <TextInput
                style={styles.input}
                value={formData.category}
                onChangeText={(value) => handleInputChange('category', value)}
                placeholder="Categoria"
                placeholderTextColor={theme.textSecondary}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preços e Estoque</Text>

          <View style={styles.rowInputs}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <MaskedInput
                label="Preço de Venda *"
                value={formData.price}
                onChangeText={(masked) => handleInputChange('price', masked)}
                maskType="money"
                placeholder="R$ 0,00"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <MaskedInput
                label="Preço de Custo *"
                value={formData.cost}
                onChangeText={(masked) => handleInputChange('cost', masked)}
                maskType="money"
                placeholder="R$ 0,00"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Quantidade em Estoque *</Text>
            <TextInput
              style={styles.input}
              value={formData.stock}
              onChangeText={(value) => handleInputChange('stock', value)}
              placeholder="0"
              placeholderTextColor={theme.textSecondary}
              keyboardType="numeric"
            />
          </View>

          {formData.price && formData.cost && (
            <View style={styles.marginInfo}>
              <Text style={styles.marginLabel}>Margem de Lucro:</Text>
              <Text style={styles.marginValue}>
                {(((parseFloat(formData.price) - parseFloat(formData.cost)) / parseFloat(formData.cost)) * 100).toFixed(1)}%
              </Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Variações</Text>

          <View style={styles.variationForm}>
            <View style={styles.variationInputs}>
              <View style={styles.variationTypeContainer}>
                <Text style={styles.label}>Tipo</Text>
                <View style={styles.variationTypeButtons}>
                  {(['cor', 'tamanho', 'modelo'] as const).map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typeButton,
                        newVariation.type === type && styles.typeButtonActive,
                      ]}
                      onPress={() => setNewVariation(prev => ({ ...prev, type }))}
                    >
                      <Text
                        style={[
                          styles.typeButtonText,
                          newVariation.type === type && styles.typeButtonTextActive,
                        ]}
                      >
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.variationValueContainer}>
                <Text style={styles.label}>Valor</Text>
                <View style={styles.addVariationRow}>
                  <TextInput
                    style={[styles.input, styles.variationInput]}
                    value={newVariation.value}
                    onChangeText={(value) => setNewVariation(prev => ({ ...prev, value }))}
                    placeholder="Ex: Azul, M, Básico"
                    placeholderTextColor={theme.textSecondary}
                  />
                  <IconButton
                    icon="pi-plus"
                    variant="primary"
                    size="medium"
                    onPress={addVariation}
                  />
                </View>
              </View>
            </View>
          </View>

          {variations.length > 0 && (
            <View style={styles.variationsList}>
              <Text style={styles.variationsTitle}>Variações Adicionadas:</Text>
              {variations.map(renderVariation)}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>Produto Ativo</Text>
            <Switch
              value={formData.isActive}
              onValueChange={(value) => handleInputChange('isActive', value)}
              trackColor={{ false: theme.borderColor, true: theme.actionPrimary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelButtonText}>Cancelar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>
            {isEditing ? 'Atualizar' : 'Salvar'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default ProductFormScreen; 