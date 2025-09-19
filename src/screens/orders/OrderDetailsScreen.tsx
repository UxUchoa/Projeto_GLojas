import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { AppDispatch, RootState } from '../../store';
import { updateOrderStatus } from '../../store/slices/orderSlice';
import { Order, OrderItem } from '../../types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const OrderDetailsScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const { theme } = useTheme();
  const { orderId } = route.params as { orderId: string };
  
  const order = useSelector((state: RootState) => 
    state.orders.orders.find(o => o.id === orderId)
  );



  if (!order) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color={theme.colorDanger} />
          <Text style={styles.errorText}>Pedido não encontrado</Text>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleStatusUpdate = (newStatus: Order['status']) => {
    Alert.alert(
      'Confirmar Ação',
      `Deseja alterar o status do pedido para "${newStatus}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Confirmar', 
          onPress: () => {
            dispatch(updateOrderStatus({ orderId: order.id, status: newStatus }));
            Alert.alert('Sucesso', 'Status do pedido atualizado!');
          }
        },
      ]
    );
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pendente': return theme.colorWarning;
      case 'processando': return theme.actionPrimary;
      case 'enviado': return '#5856D6';
      case 'entregue': return theme.colorSuccess;
      case 'cancelado': return theme.colorDanger;
      default: return theme.textSecondary;
    }
  };

  const getStatusText = (status: Order['status']) => {
    switch (status) {
      case 'pendente': return 'Pendente';
      case 'processando': return 'Processando';
      case 'enviado': return 'Enviado';
      case 'entregue': return 'Entregue';
      case 'cancelado': return 'Cancelado';
      default: return status;
    }
  };

  const getAvailableActions = () => {
    const actions = [];
    
    switch (order.status) {
      case 'pendente':
        actions.push(
          { label: 'Processar', status: 'processando' as const, color: theme.actionPrimary, icon: 'play' },
          { label: 'Cancelar', status: 'cancelado' as const, color: theme.colorDanger, icon: 'close' }
        );
        break;
      case 'processando':
        actions.push(
          { label: 'Enviar', status: 'enviado' as const, color: '#5856D6', icon: 'send' },
          { label: 'Cancelar', status: 'cancelado' as const, color: theme.colorDanger, icon: 'close' }
        );
        break;
      case 'enviado':
        actions.push(
          { label: 'Marcar como Entregue', status: 'entregue' as const, color: theme.colorSuccess, icon: 'checkmark' }
        );
        break;
    }
    
    return actions;
  };

  const renderOrderItem = ({ item }: { item: OrderItem }) => (
    <View style={styles.orderItem}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.product.name}</Text>
        {item.variation && (
          <Text style={styles.itemVariation}>
            {item.variation.type}: {item.variation.value}
          </Text>
        )}
        <Text style={styles.itemSku}>SKU: {item.product.sku}</Text>
      </View>
      <View style={styles.itemDetails}>
        <Text style={styles.itemQuantity}>Qtd: {item.quantity}</Text>
        <Text style={styles.itemPrice}>R$ {item.unitPrice.toFixed(2)}</Text>
        <Text style={styles.itemTotal}>R$ {item.total.toFixed(2)}</Text>
      </View>
    </View>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.backgroundBase,
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    errorText: {
      fontSize: 18,
      fontWeight: '500',
      color: theme.colorDanger,
      marginTop: 16,
      marginBottom: 24,
    },
    backButton: {
      backgroundColor: theme.actionPrimary,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 1,
    },
    backButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '500',
    },
    header: {
      backgroundColor: theme.backgroundCard,
      padding: 20,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.separatorColor,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 1,
    },
    orderNumber: {
      flex: 1,
    },
    orderNumberLabel: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 4,
    },
    orderNumberText: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
    statusContainer: {
      alignItems: 'flex-end',
    },
    statusBadge: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
    },
    statusText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '500',
    },
    section: {
      backgroundColor: theme.backgroundCard,
      marginTop: 12,
      paddingHorizontal: 20,
      paddingVertical: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 1,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 1,
    },
    customerInfo: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    customerIcon: {
      marginRight: 12,
      marginTop: 2,
    },
    customerDetails: {
      flex: 1,
    },
    customerName: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    customerContact: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    addressContainer: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    addressIcon: {
      marginRight: 12,
      marginTop: 2,
    },
    addressDetails: {
      flex: 1,
    },
    addressText: {
      fontSize: 14,
      color: theme.textPrimary,
      marginBottom: 2,
      lineHeight: 20,
    },
    orderItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.separatorColor,
    },
    itemInfo: {
      flex: 1,
      marginRight: 12,
    },
    itemName: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    itemVariation: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    itemSku: {
      fontSize: 12,
      color: theme.textSecondary,
    },
    itemDetails: {
      alignItems: 'flex-end',
    },
    itemQuantity: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    itemPrice: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    itemTotal: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    notesText: {
      fontSize: 14,
      color: theme.textPrimary,
      lineHeight: 20,
      fontStyle: 'italic',
    },
    summaryContainer: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.separatorColor,
      paddingTop: 16,
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    summaryLabel: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    summaryValue: {
      fontSize: 14,
      color: theme.textPrimary,
    },
    totalRow: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.separatorColor,
      paddingTop: 8,
      marginTop: 8,
      marginBottom: 0,
    },
    totalLabel: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    totalValue: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    dateContainer: {
      gap: 8,
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    dateLabel: {
      fontSize: 14,
      color: theme.textSecondary,
      flex: 1,
    },
    dateValue: {
      fontSize: 14,
      color: theme.textPrimary,
      fontWeight: '500',
    },
    actionsContainer: {
      gap: 12,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderWidth: 1,
      borderRadius: 8,
      gap: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 1,
    },
    actionButtonText: {
      fontSize: 16,
      fontWeight: '500',
    },
    bottomSpacer: {
      height: 40,
    },
  });

  return (
    <ScrollView style={styles.container}>
      {/* Header do Pedido */}
      <View style={styles.header}>
        <View style={styles.orderNumber}>
          <Text style={styles.orderNumberLabel}>Pedido</Text>
          <Text style={styles.orderNumberText}>#{order.id.substring(0, 8)}</Text>
        </View>
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
            <Text style={styles.statusText}>{getStatusText(order.status)}</Text>
          </View>
        </View>
      </View>

      {/* Endereço de Entrega */}
      {order.deliveryAddress && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Endereço de Entrega</Text>
          <View style={styles.addressContainer}>
            <Ionicons name="location" size={20} color={theme.actionPrimary} style={styles.addressIcon} />
            <View style={styles.addressDetails}>
              <Text style={styles.addressText}>
                {order.deliveryAddress.street}, {order.deliveryAddress.number}
              </Text>
              {order.deliveryAddress.complement && (
                <Text style={styles.addressText}>{order.deliveryAddress.complement}</Text>
              )}
              <Text style={styles.addressText}>
                {order.deliveryAddress.neighborhood}, {order.deliveryAddress.city} - {order.deliveryAddress.state}
              </Text>
              <Text style={styles.addressText}>CEP: {order.deliveryAddress.zipCode}</Text>
            </View>
          </View>
        </View>
      )}

      {/* Itens do Pedido */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Itens do Pedido</Text>
        <FlatList
          data={order.items}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
        />
      </View>

      {/* Observações */}
      {order.notes && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Observações</Text>
          <Text style={styles.notesText}>{order.notes}</Text>
        </View>
      )}

      {/* Resumo Financeiro */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Resumo</Text>
        <View style={styles.summaryContainer}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal:</Text>
            <Text style={styles.summaryValue}>R$ {order.total.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Frete:</Text>
            <Text style={styles.summaryValue}>R$ 0,00</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>R$ {order.total.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      {/* Datas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informações de Data</Text>
        <View style={styles.dateContainer}>
          <View style={styles.dateRow}>
            <Ionicons name="calendar" size={16} color={theme.textSecondary} />
            <Text style={styles.dateLabel}>Criado em:</Text>
            <Text style={styles.dateValue}>
              {format(new Date(order.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
            </Text>
          </View>
          <View style={styles.dateRow}>
            <Ionicons name="refresh" size={16} color={theme.textSecondary} />
            <Text style={styles.dateLabel}>Atualizado em:</Text>
            <Text style={styles.dateValue}>
              {format(new Date(order.updatedAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
            </Text>
          </View>
        </View>
      </View>

      {/* Ações */}
      {getAvailableActions().length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ações</Text>
          <View style={styles.actionsContainer}>
            {getAvailableActions().map((action, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.actionButton, { borderColor: action.color }]}
                onPress={() => handleStatusUpdate(action.status)}
              >
                <Ionicons name={action.icon as any} size={20} color={action.color} />
                <Text style={[styles.actionButtonText, { color: action.color }]}>
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Spacer para bottom safe area */}
      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
};

export default OrderDetailsScreen; 