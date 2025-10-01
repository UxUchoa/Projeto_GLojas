import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
  Image,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { AppDispatch, RootState } from '../../store';
import { fetchProducts, deleteProduct, setSelectedProduct } from '../../store/slices/productSlice';
import { Product } from '../../types';

const InventoryScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const { theme } = useTheme();
  const { products, isLoading } = useSelector((state: RootState) => state.products);

  const [searchText, setSearchText] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await dispatch(fetchProducts());
    setRefreshing(false);
  }, [dispatch]);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchText.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchText.toLowerCase());
    const matchesCategory = filterCategory === 'all' || product.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];

  const handleAddProduct = () => {
    // @ts-ignore - Navigation typing
    navigation.navigate('ProductForm', {});
  };

  const handleEditProduct = (product: Product) => {
    dispatch(setSelectedProduct(product));
    // @ts-ignore - Navigation typing
    navigation.navigate('ProductForm', { productId: product.id });
  };

  const handleDeleteProduct = (product: Product) => {
    Alert.alert(
      'Excluir Produto',
      `Tem certeza que deseja excluir "${product.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => dispatch(deleteProduct(product.id)),
        },
      ]
    );
  };

  const getStockStatus = (stock: number) => {
    if (stock === 0) return { text: 'Sem estoque', color: theme.colorDanger };
    if (stock < 10) return { text: 'Estoque baixo', color: theme.colorWarning };
    return { text: 'Em estoque', color: theme.colorSuccess };
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const stockStatus = getStockStatus(item.stock);

    return (
      <View style={styles.productCard}>
        <View style={styles.productInfoContainer}>
          <Image
            source={{ uri: item.images && item.images.length > 0 ? item.images[0] : 'https://via.placeholder.com/80' }}
            style={styles.productImage}
          />
          <View style={styles.productTextInfo}>
            <View style={styles.productHeader}>
              <View style={styles.productBasicInfo}>
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.productSku}>SKU: {item.sku}</Text>
                <Text style={styles.productCategory}>{item.category}</Text>
              </View>
              <View style={styles.productActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleEditProduct(item)}
                >
                  <Ionicons name="pencil" size={20} color={theme.actionPrimary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDeleteProduct(item)}
                >
                  <Ionicons name="trash" size={20} color={theme.colorDanger} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.productDetails}>
              <View style={styles.priceInfo}>
                <Text style={styles.priceLabel}>Preço de Venda:</Text>
                <Text style={styles.priceValue}>R$ {item.price.toFixed(2)}</Text>
              </View>
              <View style={styles.priceInfo}>
                <Text style={styles.priceLabel}>Preço de Custo:</Text>
                <Text style={styles.priceValue}>R$ {item.cost.toFixed(2)}</Text>
              </View>
              <View style={styles.marginInfo}>
                <Text style={styles.marginLabel}>Margem:</Text>
                <Text style={styles.marginValue}>
                  {(((item.price - item.cost) / item.cost) * 100).toFixed(1)}%
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Divisória antes da seção de estoque */}
        <View style={styles.divider} />

        <View style={styles.stockInfo}>
          <View style={styles.stockQuantity}>
            <Text style={styles.stockLabel}>Estoque:</Text>
            <Text style={styles.stockNumber}>{item.stock} unidades</Text>
          </View>
          <View style={[styles.stockStatus, { backgroundColor: stockStatus.color + '20' }]}>
            <Text style={[styles.stockStatusText, { color: stockStatus.color }]}>
              {stockStatus.text}
            </Text>
          </View>
        </View>

        {item.variations.length > 0 && (
          <View style={styles.variationsInfo}>
            <Text style={styles.variationsLabel}>Variações:</Text>
            <View style={styles.variationsList}>
              {item.variations.slice(0, 3).map((variation, index) => (
                <Text key={variation.id} style={styles.variationItem}>
                  {variation.value}{index < Math.min(item.variations.length - 1, 2) ? ', ' : ''}
                </Text>
              ))}
              {item.variations.length > 3 && (
                <Text style={styles.moreVariations}>
                  +{item.variations.length - 3} mais
                </Text>
              )}
            </View>
          </View>
        )}
      </View>
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.backgroundBase,
    },
    header: {
      flexDirection: 'row',
      padding: 16,
      backgroundColor: theme.backgroundCard,
      alignItems: 'center',
    },
    searchContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.backgroundInput,
      borderRadius: 8,
      paddingHorizontal: 12,
      marginRight: 12,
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
    addButton: {
      flexDirection: 'row',
      backgroundColor: theme.actionPrimary,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      alignItems: 'center',
    },
    addButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '600',
      marginLeft: 8,
    },
    filtersContainer: {
      backgroundColor: theme.backgroundCard,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.separatorColor,
    },
    filterLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 8,
    },
    categoryFilter: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: theme.backgroundInput,
      marginRight: 8,
    },
    categoryFilterActive: {
      backgroundColor: theme.actionPrimary,
    },
    categoryFilterText: {
      fontSize: 14,
      color: theme.textSecondary,
      fontWeight: '500',
    },
    categoryFilterTextActive: {
      color: '#fff',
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
    productsList: {
      padding: 16,
    },
    productCard: {
      backgroundColor: theme.backgroundCard,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      shadowColor: theme.shadowColor,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 1,
    },
    productInfoContainer: {
      flexDirection: 'row',
      marginBottom: 12,
    },
    productImage: {
      width: 80,
      height: 80,
      borderRadius: 8,
      marginRight: 16,
      backgroundColor: '#f0f0f0',
    },
    productTextInfo: {
      flex: 1,
    },
    productHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    productBasicInfo: {
      flex: 1,
    },
    productName: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    productSku: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    productCategory: {
      fontSize: 12,
      color: theme.actionPrimary,
      fontWeight: '600',
    },
    productActions: {
      flexDirection: 'row',
    },
    actionButton: {
      padding: 8,
      marginLeft: 8,
    },
    productDetails: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    priceInfo: {
      flex: 1,
    },
    priceLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    priceValue: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
    marginInfo: {
      flex: 1,
      alignItems: 'flex-end',
    },
    marginLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    marginValue: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.colorSuccess,
    },
    divider: {
      height: 2,
      backgroundColor: theme.separatorColor,
      marginVertical: 12,
      borderRadius: 1,
    },
    stockInfo: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    stockQuantity: {
      flex: 1,
    },
    stockLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      marginBottom: 2,
    },
    stockNumber: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
    stockStatus: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
    },
    stockStatusText: {
      fontSize: 12,
      fontWeight: '600',
    },
    variationsInfo: {
      borderTopWidth: 1,
      borderTopColor: theme.separatorColor,
      paddingTop: 12,
    },
    variationsLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      marginBottom: 4,
    },
    variationsList: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    variationItem: {
      fontSize: 14,
      color: theme.textPrimary,
    },
    moreVariations: {
      fontSize: 14,
      color: theme.textSecondary,
      fontStyle: 'italic',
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
            placeholder="Buscar produtos..."
            placeholderTextColor={theme.textSecondary}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        <TouchableOpacity style={styles.addButton} onPress={handleAddProduct}>
          <Ionicons name="add" size={24} color="#fff" />
          <Text style={styles.addButtonText}>Produto</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filtersContainer}>
        <Text style={styles.filterLabel}>Categoria:</Text>
        <FlatList
          horizontal
          data={categories}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.categoryFilter,
                filterCategory === item && styles.categoryFilterActive,
              ]}
              onPress={() => setFilterCategory(item)}
            >
              <Text
                style={[
                  styles.categoryFilterText,
                  filterCategory === item && styles.categoryFilterTextActive,
                ]}
              >
                {item === 'all' ? 'Todas' : item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{products.length}</Text>
          <Text style={styles.statLabel}>Total de Produtos</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {products.filter(p => p.stock < 10).length}
          </Text>
          <Text style={styles.statLabel}>Estoque Baixo</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>
            {products.filter(p => p.stock === 0).length}
          </Text>
          <Text style={styles.statLabel}>Sem Estoque</Text>
        </View>
      </View>

      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.productsList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={64} color={theme.textTertiary} />
            <Text style={styles.emptyText}>Nenhum produto encontrado</Text>
            <Text style={styles.emptySubtext}>
              {searchText ? 'Tente ajustar sua busca' : 'Adicione seu primeiro produto'}
            </Text>
          </View>
        )}
      />
    </View>
  );
};

export default InventoryScreen; 