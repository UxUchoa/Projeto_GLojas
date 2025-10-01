import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  Image,
  ScrollView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Icon from '../../components/Icon';
import IconButton from '../../components/IconButton';
import { AppDispatch, RootState } from '../../store';
import { fetchProducts, updateStock } from '../../store/slices/productSlice';
import { addToCart, removeFromCart, updateCartItem, createSale, clearCart } from '../../store/slices/saleSlice';
import { Product, PaymentMethod, CartItem } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { PAYMENT_METHODS } from '../../constants/paymentMethods';
import uuid from 'react-native-uuid';
import MaskedInput from '../../components/MaskedInput';
import { unmaskMoney, maskMoney } from '../../utils/masks';

const POSScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { products } = useSelector((state: RootState) => state.products);
  const { cart } = useSelector((state: RootState) => state.sales);
  const { user } = useSelector((state: RootState) => state.auth);
  const { theme } = useTheme();

  const [searchText, setSearchText] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod['type']>('dinheiro');
  const [discount, setDiscount] = useState('');
  const [amountReceived, setAmountReceived] = useState('');

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  // Função auxiliar para obter o estoque atual de um produto
  const getCurrentStock = (productId: string): number => {
    const product = products.find(p => p.id === productId);
    return product ? product.stock : 0;
  };

  // Função auxiliar para verificar se há estoque suficiente
  const hasEnoughStock = (productId: string, requestedQuantity: number): boolean => {
    const currentStock = getCurrentStock(productId);
    const quantityInCart = cart
      .filter(item => item.product.id === productId)
      .reduce((total, item) => total + item.quantity, 0);

    return currentStock >= (quantityInCart + requestedQuantity);
  };

  // Calcular troco
  const calculateChange = (): number => {
    const total = calculateTotal();
    const received = unmaskMoney(amountReceived);
    return received - total;
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchText.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleAddToCart = (product: Product) => {
    // Verificar se há estoque suficiente usando estoque atualizado
    if (!hasEnoughStock(product.id, 1)) {
      const currentStock = getCurrentStock(product.id);
      const quantityInCart = cart
        .filter(item => item.product.id === product.id)
        .reduce((total, item) => total + item.quantity, 0);

      Alert.alert(
        'Estoque Insuficiente',
        `Não é possível adicionar mais unidades.\nEstoque disponível: ${currentStock}\nJá no carrinho: ${quantityInCart}`
      );
      return;
    }

    // Usar produto atualizado do estado atual
    const updatedProduct = products.find(p => p.id === product.id) || product;

    const cartItem: CartItem = {
      id: uuid.v4() as string,
      product: updatedProduct,
      quantity: 1,
      unitPrice: updatedProduct.price,
      total: updatedProduct.price,
    };
    dispatch(addToCart(cartItem));
  };

  const handleUpdateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      dispatch(removeFromCart(itemId));
      return;
    }

    // Encontrar o item no carrinho
    const cartItem = cart.find(item => item.id === itemId);
    if (!cartItem) return;

    // Verificar estoque usando dados atualizados
    const currentStock = getCurrentStock(cartItem.product.id);
    const otherItemsQuantity = cart
      .filter(item => item.product.id === cartItem.product.id && item.id !== itemId)
      .reduce((total, item) => total + item.quantity, 0);

    if (quantity + otherItemsQuantity > currentStock) {
      Alert.alert(
        'Estoque Insuficiente',
        `Quantidade solicitada (${quantity}) excede o estoque disponível.\nEstoque atual: ${currentStock}\nOutros itens no carrinho: ${otherItemsQuantity}`
      );
      return;
    }

    dispatch(updateCartItem({ id: itemId, quantity }));
  };

  const calculateTotal = () => {
    const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
    const discountValue = unmaskMoney(discount);
    return subtotal - discountValue;
  };

  const handleProcessSale = async () => {
    if (cart.length === 0) {
      Alert.alert('Carrinho Vazio', 'Adicione produtos ao carrinho antes de finalizar a venda.');
      return;
    }

    if (!user) {
      Alert.alert('Erro', 'Usuário não autenticado.');
      return;
    }

    console.log('🛒 Estado do carrinho antes da venda:', cart);
    console.log('👤 Dados do usuário:', user);
    console.log('💳 Método de pagamento:', paymentMethod);

    // Verificar se é pagamento em dinheiro e se o valor recebido é suficiente
    if (paymentMethod === 'dinheiro') {
      const total = calculateTotal();
      const received = unmaskMoney(amountReceived);

      if (received < total) {
        Alert.alert(
          'Valor Insuficiente',
          `O valor recebido (R$ ${received.toFixed(2)}) é menor que o total da venda (R$ ${total.toFixed(2)}).`
        );
        return;
      }
    }

    // Converter CartItem para SaleItem
    const saleItems = cart.map(cartItem => {
      console.log('🔄 Convertendo item do carrinho:', cartItem);
      return {
        id: cartItem.id,
        product: cartItem.product,
        variation: cartItem.variation,
        quantity: cartItem.quantity,
        unitPrice: cartItem.unitPrice,
        total: cartItem.total,
        status: 'entregue' as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    });

    const saleData = {
      items: saleItems,
      seller: user,
      total: calculateTotal(),
      discount: unmaskMoney(discount),
      paymentMethod: { type: paymentMethod },
      status: 'completed' as const,
      receiptSent: false,
    };

    console.log('📋 Dados completos da venda a serem enviados:', saleData);

    try {
      console.log('🚀 Enviando venda para o backend...');
      await dispatch(createSale(saleData)).unwrap();

      // Atualizar estoque localmente para cada produto vendido (mais eficiente)
      cart.forEach(cartItem => {
        const newStock = cartItem.product.stock - cartItem.quantity;
        dispatch(updateStock({
          productId: cartItem.product.id,
          quantity: newStock
        }));
      });

      // Limpar carrinho primeiro, depois mostrar alerta
      dispatch(clearCart());

      // Mostrar troco se for pagamento em dinheiro
      const alertMessage = paymentMethod === 'dinheiro'
        ? `Venda realizada com sucesso!\n\nTroco: R$ ${calculateChange().toFixed(2)}`
        : 'Venda realizada com sucesso! O estoque foi atualizado automaticamente.';

      Alert.alert(
        'Sucesso',
        alertMessage,
        [
          {
            text: 'OK',
            onPress: () => {
              setShowPaymentModal(false);
              setDiscount('');
              setAmountReceived('');
            }
          }
        ]
      );
    } catch (error: any) {
      console.error('💥 Erro ao processar venda:', error);

      // Tratar diferentes tipos de erro
      let errorMessage = 'Erro ao processar a venda.';

      if (typeof error === 'string') {
        errorMessage = error;
      } else if (error?.message) {
        errorMessage = error.message;
      }

      // Alertas específicos para diferentes tipos de erro
      if (errorMessage.includes('Estoque insuficiente')) {
        Alert.alert(
          'Estoque Insuficiente',
          errorMessage,
          [
            {
              text: 'OK',
              onPress: () => {
                // Recarregar produtos para atualizar estoque exibido
                dispatch(fetchProducts());
              }
            }
          ]
        );
      } else {
        Alert.alert('Erro', `${errorMessage}\n\nVerifique os logs do console para mais detalhes.`);
      }
    }
  };

  // Estilos com tema
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.backgroundPrimary,
      padding: 10,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.backgroundCard,
      borderRadius: 8,
      paddingHorizontal: 10,
      marginBottom: 10,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    searchIcon: {
      marginRight: 10,
    },
    searchInput: {
      flex: 1,
      height: 45,
      fontSize: 16,
      color: theme.textPrimary,
    },
    productList: {
      paddingBottom: 220,
    },
    productCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.backgroundCard,
      borderRadius: 8,
      padding: 15,
      marginBottom: 10,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    productImage: {
      width: 80,
      height: 80,
      borderRadius: 8,
      marginRight: 15,
    },
    productInfo: {
      flex: 1,
    },
    productName: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
    productSku: {
      fontSize: 14,
      color: theme.textSecondary,
      marginVertical: 4,
    },
    productStock: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    productPriceContainer: {
      alignItems: 'center',
      marginLeft: 10,
    },
    productPrice: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.actionPrimary,
      marginBottom: 5,
    },
    addToCartButton: {
      backgroundColor: theme.actionPrimary,
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 8,
      marginTop: 8,
    },
    addToCartButtonText: {
      color: '#FFF',
      fontWeight: 'bold',
      fontSize: 14,
    },
    cartContainer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 220,
      backgroundColor: theme.backgroundCard,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingHorizontal: 15,
      paddingTop: 12,
      paddingBottom: 15,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -3 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    cartTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
    cartHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 2,
      paddingTop: 2,
    },
    cartQuantityTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
    cartList: {
      flex: 1,
    },
    emptyCartText: {
      textAlign: 'center',
      color: theme.textSecondary,
      marginTop: 20,
      fontSize: 16,
    },
    cartSummary: {
      borderTopWidth: 1,
      borderTopColor: theme.separatorColor,
      paddingTop: 10,
      marginTop: 8,
    },
    totalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    totalText: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
    actionButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    clearButton: {
      backgroundColor: theme.feedbackAlert,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: 'center',
      flex: 1,
      marginRight: 10,
    },
    clearButtonText: {
      color: '#FFF',
      fontWeight: 'bold',
      fontSize: 16,
    },
    checkoutButton: {
      backgroundColor: theme.actionPrimary,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: 'center',
      flex: 2,
    },
    checkoutButtonText: {
      color: '#FFF',
      fontWeight: 'bold',
      fontSize: 16,
    },
    disabledButton: {
      backgroundColor: theme.textSecondary,
    },
    cartItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.separatorColor,
    },
    cartItemInfo: {
      flex: 0.6,
    },
    cartItemName: {
      fontSize: 20,
      color: theme.textPrimary,
    },
    cartItemPrice: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    quantityControls: {
      flex: 0.4,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
    },
    quantityText: {
      fontSize: 18,
      marginHorizontal: 15,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
    cartItemTotal: {
      fontSize: 16,
      fontWeight: 'bold',
      minWidth: 70,
      textAlign: 'right',
      color: theme.textPrimary,
    },
    modalContainer: {
      flex: 1,
      backgroundColor: theme.backgroundPrimary,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.separatorColor,
    },
    modalTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
    paymentForm: {
      flex: 1,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textPrimary,
      marginTop: 20,
      marginBottom: 10,
    },
    paymentMethods: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    paymentMethodButton: {
      backgroundColor: theme.backgroundCard,
      borderWidth: 1,
      borderColor: theme.borderColor,
      borderRadius: 8,
      paddingVertical: 12,
      marginBottom: 10,
      alignItems: 'center',
      width: '48%',
    },
    paymentMethodSelected: {
      backgroundColor: theme.actionPrimary,
      borderColor: theme.actionPrimary,
    },
    paymentMethodText: {
      fontSize: 16,
      color: theme.textPrimary,
    },
    paymentMethodTextSelected: {
      color: '#FFF',
      fontWeight: 'bold',
    },
    input: {
      backgroundColor: theme.backgroundCard,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.borderColor,
      padding: 15,
      fontSize: 16,
      color: theme.textPrimary,
    },
    finalTotal: {
      marginTop: 30,
      marginBottom: 20,
      alignItems: 'center',
      backgroundColor: theme.backgroundCard,
      borderRadius: 12,
      padding: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 1,
    },
    finalTotalText: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.actionPrimary,
    },
    confirmButton: {
      backgroundColor: '#10b981',
      borderRadius: 12,
      paddingVertical: 18,
      paddingHorizontal: 24,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#10b981',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 1,
      minHeight: 56,
    },
    confirmButtonText: {
      color: '#fff',
      fontSize: 18,
      fontWeight: 'bold',
      letterSpacing: 0.5,
    },
    // Estilos para calculadora de troco - ALINHADO COM DESIGN SYSTEM
    changeSection: {
      backgroundColor: theme.backgroundCard,
      borderRadius: 16,
      padding: 16,
      marginTop: 20,
      marginHorizontal: 4,
      borderWidth: 1,
      borderColor: theme.borderColor,
      shadowColor: theme.shadowColor,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 1,
    },
    changeSectionTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.actionPrimary,
      marginBottom: 16,
      textAlign: 'center',
      letterSpacing: 0.5,
    },
    changeInputContainer: {
      marginBottom: 16,
    },
    changeLabel: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 12,
      textAlign: 'center',
    },
    changeInput: {
      backgroundColor: theme.backgroundPrimary,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: theme.actionPrimary,
      padding: 18,
      fontSize: 24,
      color: theme.textPrimary,
      fontWeight: 'bold',
      textAlign: 'center',
      minHeight: 60,
      shadowColor: theme.actionPrimary,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 1,
    },
    changeResultContainer: {
      backgroundColor: theme.backgroundPrimary,
      borderRadius: 12,
      padding: 18,
      marginTop: 12,
      borderWidth: 1,
      borderColor: theme.borderColor,
      shadowColor: theme.shadowColor,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 1,
    },
    changeResultRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    changeResultLabel: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textSecondary,
      display: 'flex',
      alignItems: 'center',
    },
    changeResultValue: {
      fontSize: 22,
      fontWeight: 'bold',
      color: theme.feedbackSuccess,
    },
    changeResultNegative: {
      color: theme.feedbackAlert,
    },
    changeStatusIndicator: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 20,
      marginTop: 8,
      alignSelf: 'center',
    },
    changeStatusPositive: {
      backgroundColor: theme.feedbackSuccess + '20', // 20 = 12% opacity
    },
    changeStatusNegative: {
      backgroundColor: theme.feedbackAlert + '20', // 20 = 12% opacity
    },
    changeStatusText: {
      fontSize: 12,
      fontWeight: '600',
      textAlign: 'center',
    },
    changeStatusTextPositive: {
      color: theme.feedbackSuccess,
    },
    changeStatusTextNegative: {
      color: theme.feedbackAlert,
    },
    quickAmountButtons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      marginTop: 12,
      gap: 8,
    },
    quickAmountButton: {
      backgroundColor: theme.backgroundPrimary,
      borderWidth: 2,
      borderColor: theme.borderColor,
      borderRadius: 10,
      paddingVertical: 12,
      paddingHorizontal: 8,
      marginBottom: 8,
      width: '23%',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 44,
      shadowColor: theme.shadowColor,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    quickAmountButtonActive: {
      borderColor: theme.actionPrimary,
      backgroundColor: theme.actionPrimary + '10', // 10 = 6% opacity
    },
    quickAmountText: {
      fontSize: 13,
      color: theme.textPrimary,
      fontWeight: 'bold',
    },
    quickAmountTextActive: {
      color: theme.actionPrimary,
    },
    quickAmountButtonsHeader: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textSecondary,
      marginBottom: 8,
      textAlign: 'center',
    },
    totalDisplayContainer: {
      backgroundColor: theme.actionPrimary,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      alignItems: 'center',
    },
    totalDisplayLabel: {
      fontSize: 16,
      color: '#FFFFFF',
      opacity: 0.8,
      marginBottom: 4,
    },
    totalDisplayValue: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#FFFFFF',
    },
    scrollContainer: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    bottomButtonContainer: {
      paddingHorizontal: 20,
      paddingVertical: 16,
      backgroundColor: theme.backgroundPrimary,
      borderTopWidth: 1,
      borderTopColor: theme.separatorColor,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 1,
    },
  });

  const renderProduct = ({ item }: { item: Product }) => (
    <View style={styles.productCard}>
      <Image
        source={{ uri: item.images.length > 0 ? item.images[0] : 'https://via.placeholder.com/80' }}
        style={styles.productImage}
      />
      <View style={styles.productInfo}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productSku}>SKU: {item.sku}</Text>
        <Text style={styles.productStock}>Estoque: {item.stock}</Text>
      </View>
      <View style={styles.productPriceContainer}>
        <Text style={styles.productPrice}>R$ {item.price.toFixed(2)}</Text>
        <TouchableOpacity style={styles.addToCartButton} onPress={() => handleAddToCart(item)}>
          <Text style={styles.addToCartButtonText}>Adicionar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <View style={styles.cartItem}>
      <View style={styles.cartItemInfo}>
        <Text style={styles.cartItemName}>{item.product.name}</Text>
        <Text style={styles.cartItemPrice}>R$ {item.unitPrice.toFixed(2)}</Text>
      </View>
      <View style={styles.quantityControls}>
        <IconButton
          icon="pi-minus"
          variant="danger"
          size="medium"
          onPress={() => handleUpdateQuantity(item.id, item.quantity - 1)}
        />
        <Text style={styles.quantityText}>{item.quantity}</Text>
        <IconButton
          icon="pi-plus"
          variant="success"
          size="medium"
          onPress={() => handleUpdateQuantity(item.id, item.quantity + 1)}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Icon name="pi-search" size={20} color={theme.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar produtos..."
          placeholderTextColor={theme.textSecondary}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>
      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.productList}
      />

      <View style={styles.cartContainer}>
        <View style={styles.cartHeader}>
          <Text style={styles.cartTitle}>Carrinho</Text>
          <Text style={styles.cartQuantityTitle}>Quantidade</Text>
        </View>
        <FlatList
          data={cart}
          renderItem={renderCartItem}
          keyExtractor={(item) => item.id}
          style={styles.cartList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<Text style={styles.emptyCartText}>O carrinho está vazio.</Text>}
        />

        <View style={styles.cartSummary}>
          <View style={styles.totalRow}>
            <Text style={styles.totalText}>Total: R$ {calculateTotal().toFixed(2)}</Text>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => dispatch(clearCart())}
            >
              <Text style={styles.clearButtonText}>Limpar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.checkoutButton, cart.length === 0 && styles.disabledButton]}
              onPress={() => setShowPaymentModal(true)}
              disabled={cart.length === 0}
            >
              <Text style={styles.checkoutButtonText}>Finalizar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Modal de Pagamento */}
      <Modal
        visible={showPaymentModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Finalizar Venda</Text>
            <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
              <Icon name="pi-times" size={24} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollContainer}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.paymentForm}>
              <Text style={styles.sectionTitle}>Forma de Pagamento</Text>
              <View style={styles.paymentMethods}>
                {PAYMENT_METHODS.map((method) => (
                  <TouchableOpacity
                    key={method.key}
                    style={[
                      styles.paymentMethodButton,
                      paymentMethod === method.key && styles.paymentMethodSelected,
                    ]}
                    onPress={() => {
                      setPaymentMethod(method.key as PaymentMethod['type']);
                      // Limpar valor recebido ao trocar método de pagamento
                      if (method.key !== 'dinheiro') {
                        setAmountReceived('');
                      }
                    }}
                  >
                    <Text
                      style={[
                        styles.paymentMethodText,
                        paymentMethod === method.key && styles.paymentMethodTextSelected,
                      ]}
                    >
                      {method.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <MaskedInput
                label="Desconto (R$)"
                value={discount}
                onChangeText={(masked) => setDiscount(masked)}
                maskType="money"
                placeholder="R$ 0,00"
              />

              {/* Calculadora de Troco - só aparece para pagamento em dinheiro */}
              {paymentMethod === 'dinheiro' && (
                <View style={styles.changeSection}>
                  <Text style={styles.changeSectionTitle}>💰 Calculadora de Troco</Text>

                  {/* Total da Venda */}
                  <View style={styles.totalDisplayContainer}>
                    <Text style={styles.totalDisplayLabel}>Total da Venda</Text>
                    <Text style={styles.totalDisplayValue}>R$ {calculateTotal().toFixed(2)}</Text>
                  </View>

                  <View style={styles.changeInputContainer}>
                    <MaskedInput
                      label="💵 Valor Recebido do Cliente"
                      value={amountReceived}
                      onChangeText={(masked) => setAmountReceived(masked)}
                      maskType="money"
                      placeholder="R$ 0,00"
                    />

                    {/* Botões de valores rápidos */}
                    <Text style={styles.quickAmountButtonsHeader}>⚡ Valores Rápidos</Text>
                    <View style={styles.quickAmountButtons}>
                      {[
                        { label: 'Exato', value: calculateTotal() },
                        { label: `R$ ${Math.ceil(calculateTotal() / 10) * 10}`, value: Math.ceil(calculateTotal() / 10) * 10 },
                        { label: `R$ ${Math.ceil(calculateTotal() / 20) * 20}`, value: Math.ceil(calculateTotal() / 20) * 20 },
                        { label: `R$ ${Math.ceil(calculateTotal() / 50) * 50}`, value: Math.ceil(calculateTotal() / 50) * 50 },
                      ].map((item, index) => {
                        const isActive = unmaskMoney(amountReceived) === item.value;
                        return (
                          <TouchableOpacity
                            key={index}
                            style={[
                              styles.quickAmountButton,
                              isActive && styles.quickAmountButtonActive
                            ]}
                            onPress={() => setAmountReceived(maskMoney((item.value * 100).toFixed(0)))}
                          >
                            <Text style={[
                              styles.quickAmountText,
                              isActive && styles.quickAmountTextActive
                            ]}>
                              {item.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  {/* Resultado do Troco */}
                  <View style={styles.changeResultContainer}>
                    <View style={styles.changeResultRow}>
                      <Text style={styles.changeResultLabel}>
                        🔄 Troco a Devolver:
                      </Text>
                      <Text style={[
                        styles.changeResultValue,
                        calculateChange() < 0 && styles.changeResultNegative
                      ]}>
                        R$ {Math.abs(calculateChange()).toFixed(2)}
                      </Text>
                    </View>

                    {/* Indicador de Status */}
                    <View style={[
                      styles.changeStatusIndicator,
                      calculateChange() >= 0 ? styles.changeStatusPositive : styles.changeStatusNegative
                    ]}>
                      <Text style={[
                        styles.changeStatusText,
                        calculateChange() >= 0 ? styles.changeStatusTextPositive : styles.changeStatusTextNegative
                      ]}>
                        {calculateChange() >= 0 ? '✅ Valor Suficiente' : '❌ Valor Insuficiente'}
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              <View style={styles.finalTotal}>
                <Text style={styles.finalTotalText}>
                  Total Final: R$ {calculateTotal().toFixed(2)}
                </Text>
              </View>
            </View>
          </ScrollView>

          {/* Botão fixo na parte inferior */}
          <View style={styles.bottomButtonContainer}>
            <TouchableOpacity style={styles.confirmButton} onPress={handleProcessSale}>
              <Text style={styles.confirmButtonText}>
                {paymentMethod === 'dinheiro' ? 'Confirmar e Calcular Troco' : 'Confirmar Venda'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default POSScreen; 