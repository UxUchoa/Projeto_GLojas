import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { AppDispatch, RootState } from '../../store';
import { fetchOrders, updateOrderStatus } from '../../store/slices/orderSlice';
import { Order } from '../../types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const OrdersScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const { theme } = useTheme();
  const { orders, isLoading } = useSelector((state: RootState) => state.orders);
  
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<Order['status'] | 'all'>('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await dispatch(fetchOrders());
    setRefreshing(false);
  }, [dispatch]);

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchText.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusUpdate = (orderId: string, newStatus: Order['status']) => {
    dispatch(updateOrderStatus({ orderId, status: newStatus }));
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

  const renderOrder = ({ item }: { item: Order }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderId}>Pedido #{item.id.slice(-8)}</Text>
          <Text style={styles.orderDate}>
            {format(new Date(item.createdAt), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {getStatusText(item.status)}
          </Text>
        </View>
      </View>

      <View style={styles.orderDetails}>
        <Text style={styles.itemsCount}>
          {item.items.length} {item.items.length === 1 ? 'item' : 'itens'}
        </Text>
        <Text style={styles.orderTotal}>R$ {item.total.toFixed(2)}</Text>
      </View>

      {item.notes && (
        <View style={styles.notesContainer}>
          <Text style={styles.notesLabel}>Observações:</Text>
          <Text style={styles.notesText}>{item.notes}</Text>
        </View>
      )}

      <View style={styles.orderActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.viewButton]}
          onPress={() => {
            // @ts-ignore - Navigation typing
            navigation.navigate('OrderDetails', { orderId: item.id });
          }}
        >
          <Ionicons name="eye" size={16} color={theme.actionPrimary} />
          <Text style={[styles.actionButtonText, { color: theme.actionPrimary }]}>Ver Detalhes</Text>
        </TouchableOpacity>

        {item.status === 'pendente' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.processButton]}
            onPress={() => handleStatusUpdate(item.id, 'processando')}
          >
            <Ionicons name="play" size={16} color={theme.colorWarning} />
            <Text style={[styles.actionButtonText, { color: theme.colorWarning }]}>Processar</Text>
          </TouchableOpacity>
        )}

        {item.status === 'processando' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.shipButton]}
            onPress={() => handleStatusUpdate(item.id, 'enviado')}
          >
            <Ionicons name="send" size={16} color="#5856D6" />
            <Text style={[styles.actionButtonText, { color: '#5856D6' }]}>Enviar</Text>
          </TouchableOpacity>
        )}

        {item.status === 'enviado' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.deliverButton]}
            onPress={() => handleStatusUpdate(item.id, 'entregue')}
          >
            <Ionicons name="checkmark" size={16} color={theme.colorSuccess} />
            <Text style={[styles.actionButtonText, { color: theme.colorSuccess }]}>Entregar</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const statusOptions = [
    { key: 'all', label: 'Todos' },
    { key: 'pendente', label: 'Pendente' },
    { key: 'processando', label: 'Processando' },
    { key: 'enviado', label: 'Enviado' },
    { key: 'entregue', label: 'Entregue' },
    { key: 'cancelado', label: 'Cancelado' },
  ];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.backgroundBase,
    },
    header: {
      padding: 16,
      backgroundColor: theme.backgroundCard,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.backgroundInput,
      borderRadius: 8,
      paddingHorizontal: 12,
    },
    searchIcon: {
      marginRight: 8,
    },
    searchInput: {
      flex: 1,
      paddingVertical: 12,
      fontSize: 16,
      color: theme.textPrimary,
    },
    filtersContainer: {
      backgroundColor: theme.backgroundCard,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.separatorColor,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    filterLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 8,
    },
    statusFilter: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: theme.backgroundInput,
      marginRight: 8,
    },
    statusFilterActive: {
      backgroundColor: theme.actionPrimary,
    },
    statusFilterText: {
      fontSize: 14,
      color: theme.textSecondary,
      fontWeight: '500',
    },
    statusFilterTextActive: {
      color: '#fff',
    },
    statsContainer: {
      flexDirection: 'row',
      backgroundColor: theme.backgroundCard,
      paddingVertical: 16,
      marginBottom: 8,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
    },
    statValue: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.actionPrimary,
    },
    statLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      textAlign: 'center',
      marginTop: 4,
    },
    ordersList: {
      padding: 16,
    },
    orderCard: {
      backgroundColor: theme.backgroundCard,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    orderHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    orderInfo: {
      flex: 1,
    },
    orderId: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    orderDate: {
      fontSize: 12,
      color: theme.textSecondary,
    },
    statusBadge: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
    },
    statusText: {
      fontSize: 12,
      fontWeight: '600',
      textTransform: 'uppercase',
    },
    customerInfo: {
      marginBottom: 12,
    },
    customerName: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    customerContact: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    orderDetails: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    itemsCount: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    orderTotal: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.actionPrimary,
    },
    notesContainer: {
      backgroundColor: theme.backgroundInput,
      padding: 12,
      borderRadius: 8,
      marginBottom: 12,
    },
    notesLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.textSecondary,
      marginBottom: 4,
    },
    notesText: {
      fontSize: 14,
      color: theme.textPrimary,
    },
    orderActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      flexWrap: 'wrap',
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 6,
      marginLeft: 8,
      marginTop: 4,
    },
    viewButton: {
      borderWidth: 1,
      borderColor: theme.actionPrimary,
    },
    processButton: {
      borderWidth: 1,
      borderColor: theme.colorWarning,
    },
    shipButton: {
      borderWidth: 1,
      borderColor: '#5856D6',
    },
    deliverButton: {
      borderWidth: 1,
      borderColor: theme.colorSuccess,
    },
    actionButtonText: {
      fontSize: 12,
      fontWeight: '600',
      marginLeft: 4,
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 60,
    },
    emptyText: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.textSecondary,
      marginTop: 16,
      textAlign: 'center',
    },
    emptySubtext: {
      fontSize: 14,
      color: theme.textTertiary,
      marginTop: 8,
      textAlign: 'center',
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={theme.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por ID do pedido..."
            placeholderTextColor={theme.textSecondary}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      <View style={styles.filtersContainer}>
        <Text style={styles.filterLabel}>Status:</Text>
        <FlatList
          horizontal
          data={statusOptions}
          keyExtractor={(item) => item.key}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.statusFilter,
                statusFilter === item.key && styles.statusFilterActive,
              ]}
              onPress={() => setStatusFilter(item.key as Order['status'] | 'all')}
            >
              <Text
                style={[
                  styles.statusFilterText,
                  statusFilter === item.key && styles.statusFilterTextActive,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{orders.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {orders.filter(o => o.status === 'pendente').length}
          </Text>
          <Text style={styles.statLabel}>Pendentes</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {orders.filter(o => o.status === 'processando').length}
          </Text>
          <Text style={styles.statLabel}>Processando</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {orders.filter(o => o.status === 'entregue').length}
          </Text>
          <Text style={styles.statLabel}>Entregues</Text>
        </View>
      </View>

      <FlatList
        data={filteredOrders}
        renderItem={renderOrder}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.ordersList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={64} color={theme.textTertiary} />
            <Text style={styles.emptyText}>Nenhum pedido encontrado</Text>
            <Text style={styles.emptySubtext}>
              Os pedidos do catálogo online aparecerão aqui
            </Text>
          </View>
        )}
      />
    </View>
  );
};

export default OrdersScreen; 