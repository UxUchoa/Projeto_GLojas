import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import Icon from '../../components/Icon';
import IconButton from '../../components/IconButton';
import { useTheme } from '../../context/ThemeContext';
import { AppDispatch, RootState } from '../../store';
import { fetchSuppliers, deleteSupplier } from '../../store/slices/supplierSlice';
import { Supplier } from '../../types';
import { fontSize, fontWeight } from '../../styles/typography';
import { spacing, borderRadius } from '../../styles/spacing';

const CRMScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const { theme } = useTheme();
  const { suppliers } = useSelector((state: RootState) => state.suppliers);

  const [searchText, setSearchText] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    dispatch(fetchSuppliers());
  }, [dispatch]);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await dispatch(fetchSuppliers());
    setRefreshing(false);
  }, [dispatch]);

  const filteredData = suppliers.filter(item =>
    item.name.toLowerCase().includes(searchText.toLowerCase()) ||
    (item.email && item.email.toLowerCase().includes(searchText.toLowerCase()))
  );

  const handleAddNew = () => {
    // @ts-ignore - Navigation typing
    navigation.navigate('SupplierForm', {});
  };

  const handleEditSupplier = (supplier: Supplier) => {
    // @ts-ignore - Navigation typing
    navigation.navigate('SupplierForm', { supplier });
  };

  const handleDeleteSupplier = (supplier: Supplier) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir o fornecedor "${supplier.name}"?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            dispatch(deleteSupplier(supplier.id));
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: Supplier }) => {
    return (
      <View style={styles.itemCard}>
        <View style={styles.itemHeader}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemContact}>{item.contact}</Text>
            {item.email && <Text style={styles.itemContact}>{item.email}</Text>}
            {item.phone && <Text style={styles.itemContact}>{item.phone}</Text>}
            {item.cnpj && <Text style={styles.itemDetail}>CNPJ: {item.cnpj}</Text>}
          </View>
          <View style={styles.itemActions}>
            <IconButton
              icon="pi-pencil"
              variant="primary"
              size="large"
              onPress={() => handleEditSupplier(item)}
            />
            <IconButton
              icon="pi-trash"
              variant="danger"
              size="large"
              onPress={() => handleDeleteSupplier(item)}
            />
          </View>
        </View>
      </View>
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.backgroundBase,
    },
    header: {
      backgroundColor: theme.backgroundCard,
      padding: 16,
    },
    tabContainer: {
      flexDirection: 'row',
      marginBottom: 16,
      backgroundColor: theme.backgroundInput,
      borderRadius: 8,
    },
    tab: {
      flex: 1,
      paddingVertical: 12,
      alignItems: 'center',
      borderRadius: 8,
    },
    activeTab: {
      backgroundColor: theme.actionPrimary,
    },
    tabText: {
      fontSize: fontSize.body.large,
      fontWeight: fontWeight.semibold,
      color: theme.textSecondary,
    },
    activeTabText: {
      color: '#fff',
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.backgroundInput,
      borderRadius: 8,
      paddingHorizontal: 12,
      marginBottom: 12,
    },
    searchIcon: {
      marginRight: 8,
    },
    searchInput: {
      flex: 1,
      paddingVertical: spacing.md,
      fontSize: fontSize.body.large,
      color: theme.textPrimary,
    },
    addButton: {
      flexDirection: 'row',
      backgroundColor: theme.actionPrimary,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    addButtonText: {
      color: '#fff',
      fontSize: fontSize.button.medium,
      fontWeight: fontWeight.semibold,
      marginLeft: spacing.sm,
    },
    statsContainer: {
      flexDirection: 'row',
      backgroundColor: theme.backgroundCard,
      paddingVertical: 16,
      marginBottom: 8,
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
    },
    statValue: {
      fontSize: fontSize.stat.value,
      fontWeight: fontWeight.bold,
      color: theme.actionPrimary,
    },
    statLabel: {
      fontSize: fontSize.stat.label,
      color: theme.textSecondary,
      textAlign: 'center',
      marginTop: spacing.xs,
    },
    itemsList: {
      padding: 16,
    },
    itemCard: {
      backgroundColor: theme.backgroundCard,
      borderRadius: borderRadius.lg,
      padding: spacing.lg,
      marginBottom: spacing.md,
      shadowColor: theme.shadowColor,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 1,
    },
    itemHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    itemInfo: {
      flex: 1,
    },
    itemName: {
      fontSize: fontSize.card.title,
      fontWeight: fontWeight.bold,
      color: theme.textPrimary,
      marginBottom: spacing.xs,
    },
    itemContact: {
      fontSize: fontSize.card.subtitle,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    itemDetail: {
      fontSize: fontSize.card.caption,
      color: theme.textTertiary,
      marginTop: spacing.xs,
    },
    itemActions: {
      flexDirection: 'row',
      gap: 8,
    },
    actionButton: {
      width: 48,
      height: 48,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 3,
    },
    addressContainer: {
      marginTop: 12,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: theme.separatorColor,
    },
    addressText: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 2,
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
          <Icon name="pi-search" size={20} color={theme.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar fornecedores..."
            placeholderTextColor={theme.textSecondary}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        <TouchableOpacity style={styles.addButton} onPress={handleAddNew}>
          <Icon name="pi-plus" size={24} color="#fff" />
          <Text style={styles.addButtonText}>Fornecedor</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{suppliers.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {suppliers.filter(s => s.email).length}
          </Text>
          <Text style={styles.statLabel}>Com E-mail</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {suppliers.filter(s => s.phone).length}
          </Text>
          <Text style={styles.statLabel}>Com Telefone</Text>
        </View>
      </View>

      <FlatList
        data={filteredData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.itemsList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Icon name="pi-users" size={64} color={theme.textTertiary} outline />
            <Text style={styles.emptyText}>Nenhum fornecedor encontrado</Text>
            <Text style={styles.emptySubtext}>
              {searchText ? 'Tente ajustar sua busca' : 'Adicione seu primeiro fornecedor'}
            </Text>
          </View>
        )}
      />
    </View>
  );
};

export default CRMScreen; 