import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { AppDispatch, RootState } from '../../store';
import { fetchSales } from '../../store/slices/saleSlice';
import { fetchExpenses, createExpense } from '../../store/slices/expenseSlice';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { formatPaymentMethod } from '../../utils/formatters';

const FinancialScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { theme } = useTheme();
  const { sales } = useSelector((state: RootState) => state.sales);
  const { expenses } = useSelector((state: RootState) => state.expenses);
  const { user } = useSelector((state: RootState) => state.auth);
  
  const [selectedPeriod, setSelectedPeriod] = useState(new Date());
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showDetailedReport, setShowDetailedReport] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    description: '',
    category: '',
    amount: '',
  });

  useEffect(() => {
    dispatch(fetchSales());
    dispatch(fetchExpenses());
  }, [dispatch]);

  const getCurrentMonthData = () => {
    const startDate = startOfMonth(selectedPeriod);
    const endDate = endOfMonth(selectedPeriod);
    
    const monthSales = sales.filter(sale => {
      const saleDate = new Date(sale.createdAt);
      return saleDate >= startDate && saleDate <= endDate;
    });

    const monthExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= startDate && expenseDate <= endDate;
    });

    const totalSales = monthSales.reduce((sum, sale) => sum + sale.total, 0);
    const totalExpenses = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const totalProfit = totalSales - totalExpenses;

    return {
      totalSales,
      totalExpenses,
      totalProfit,
      salesCount: monthSales.length,
      expensesCount: monthExpenses.length,
      sales: monthSales,
      expenses: monthExpenses,
    };
  };

  const getProductPerformance = () => {
    const data = getCurrentMonthData();
    const productSales = new Map();

    data.sales.forEach(sale => {
      sale.items.forEach(item => {
        const productId = item.product.id;
        if (!productSales.has(productId)) {
          productSales.set(productId, {
            product: item.product,
            quantity: 0,
            revenue: 0,
            salesCount: 0,
          });
        }
        
        const current = productSales.get(productId);
        current.quantity += item.quantity;
        current.revenue += item.total;
        current.salesCount += 1;
      });
    });

    return Array.from(productSales.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  };

  const getPaymentMethodStats = () => {
    const data = getCurrentMonthData();
    const paymentStats = new Map();

    data.sales.forEach(sale => {
      const method = typeof sale.paymentMethod === 'object' 
        ? sale.paymentMethod.type 
        : sale.paymentMethod;
      
      if (!paymentStats.has(method)) {
        paymentStats.set(method, {
          method,
          count: 0,
          total: 0,
        });
      }
      
      const current = paymentStats.get(method);
      current.count += 1;
      current.total += sale.total;
    });

    return Array.from(paymentStats.values())
      .sort((a, b) => b.total - a.total);
  };

  const getSalesTimeAnalysis = () => {
    const data = getCurrentMonthData();
    const hourlyStats = new Map();

    data.sales.forEach(sale => {
      const hour = new Date(sale.createdAt).getHours();
      if (!hourlyStats.has(hour)) {
        hourlyStats.set(hour, {
          hour,
          count: 0,
          total: 0,
        });
      }
      
      const current = hourlyStats.get(hour);
      current.count += 1;
      current.total += sale.total;
    });

    const formatHour = (hour: number) => `${hour.toString().padStart(2, '0')}:00 - ${(hour + 1).toString().padStart(2, '0')}:00`;

    return Array.from(hourlyStats.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 5)
      .map(stat => ({
        ...stat,
        formattedHour: formatHour(stat.hour),
      }));
  };

  const handleExportReport = async () => {
    try {
      const csvContent = generateReportCSV();
      const fileName = `relatorio_financeiro_${format(selectedPeriod, 'MM_yyyy')}.csv`;
      
      const fileUri = FileSystem.documentDirectory + fileName;
      await FileSystem.writeAsStringAsync(fileUri, csvContent);
      
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Exportar Relatório Financeiro',
      });
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível exportar o relatório');
    }
  };

  const generateReportCSV = () => {
    const data = getCurrentMonthData();
    const productPerformance = getProductPerformance();
    const paymentStats = getPaymentMethodStats();
    
    let csvContent = `Relatório Financeiro - ${format(selectedPeriod, 'MMMM yyyy', { locale: ptBR })}\n\n`;
    
    // Resumo Geral
    csvContent += `RESUMO GERAL\n`;
    csvContent += `Total de Vendas,R$ ${data.totalSales.toFixed(2)}\n`;
    csvContent += `Total de Despesas,R$ ${data.totalExpenses.toFixed(2)}\n`;
    csvContent += `Lucro Líquido,R$ ${data.totalProfit.toFixed(2)}\n`;
    csvContent += `Quantidade de Vendas,${data.salesCount}\n`;
    csvContent += `Quantidade de Despesas,${data.expensesCount}\n\n`;
    
    // Produtos mais vendidos
    csvContent += `PRODUTOS MAIS VENDIDOS\n`;
    csvContent += `Produto,Quantidade,Receita,Vendas\n`;
    productPerformance.forEach(product => {
      csvContent += `${product.product.name},${product.quantity},R$ ${product.revenue.toFixed(2)},${product.salesCount}\n`;
    });
    csvContent += `\n`;
    
    // Métodos de pagamento
    csvContent += `MÉTODOS DE PAGAMENTO\n`;
    csvContent += `Método,Transações,Total\n`;
    paymentStats.forEach(stat => {
      csvContent += `${formatPaymentMethod(stat.method)},${stat.count},R$ ${stat.total.toFixed(2)}\n`;
    });
    csvContent += `\n`;
    
    // Vendas detalhadas
    csvContent += `VENDAS DETALHADAS\n`;
    csvContent += `Data,Horário,Pagamento,Total\n`;
    data.sales.forEach(sale => {
      const date = format(new Date(sale.createdAt), 'dd/MM/yyyy');
      const time = format(new Date(sale.createdAt), 'HH:mm');
      const payment = typeof sale.paymentMethod === 'object' 
        ? sale.paymentMethod.type 
        : sale.paymentMethod;
      csvContent += `${date},${time},${payment},R$ ${sale.total.toFixed(2)}\n`;
    });
    csvContent += `\n`;
    
    // Despesas detalhadas
    csvContent += `DESPESAS DETALHADAS\n`;
    csvContent += `Data,Descrição,Categoria,Valor\n`;
    data.expenses.forEach(expense => {
      const date = format(new Date(expense.date), 'dd/MM/yyyy');
      csvContent += `${date},${expense.description},${expense.category},R$ ${expense.amount.toFixed(2)}\n`;
    });
    
    return csvContent;
  };

  const handleAddExpense = () => {
    setShowExpenseModal(true);
  };

  const handleSaveExpense = async () => {
    if (!expenseForm.description || !expenseForm.category || !expenseForm.amount) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos');
      return;
    }

    const expense = {
      id: Date.now().toString(),
      description: expenseForm.description,
      category: expenseForm.category,
      amount: parseFloat(expenseForm.amount),
      date: new Date().toISOString(),
      userId: user?.id || '',
    };

    try {
      await dispatch(createExpense(expense)).unwrap();
      setExpenseForm({
        description: '',
        category: '',
        amount: '',
      });
      setShowExpenseModal(false);
      Alert.alert('Sucesso', 'Despesa adicionada com sucesso!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível adicionar a despesa');
    }
  };

  const handleDetailedReport = () => {
    setShowDetailedReport(true);
  };

  const MetricCard = ({ title, value, color, icon }: any) => (
    <View style={[styles.metricCard, { backgroundColor: theme.backgroundCard }]}>
      <View style={styles.metricHeader}>
        <Ionicons name={icon} size={24} color={color} />
        <Text style={[styles.metricTitle, { color: theme.textSecondary }]}>{title}</Text>
      </View>
      <Text style={[styles.metricValue, { color: color }]}>{value}</Text>
    </View>
  );

  const renderTopProduct = ({ item, index }: { item: any; index: number }) => (
    <View style={styles.productRow}>
      <View style={[styles.productRank, { backgroundColor: theme.actionPrimary }]}>
        <Text style={styles.rankNumber}>{index + 1}</Text>
      </View>
      <View style={styles.productInfo}>
        <Text style={[styles.productName, { color: theme.textPrimary }]}>{item.product.name}</Text>
        <Text style={[styles.productStats, { color: theme.textSecondary }]}>
          {item.quantity} vendidos • R$ {item.revenue.toFixed(2)}
        </Text>
      </View>
    </View>
  );

  const data = getCurrentMonthData();
  const productPerformance = getProductPerformance();
  const paymentStats = getPaymentMethodStats();
  const timeAnalysis = getSalesTimeAnalysis();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.backgroundBase,
    },
    periodSelector: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.backgroundCard,
      padding: 16,
      marginBottom: 8,
    },
    periodButton: {
      padding: 8,
    },
    periodText: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.textPrimary,
      textTransform: 'capitalize',
    },
    metricsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      padding: 16,
      justifyContent: 'space-between',
    },
    metricCard: {
      width: '48%',
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    metricHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    metricTitle: {
      fontSize: 14,
      marginLeft: 8,
      fontWeight: '600',
    },
    metricValue: {
      fontSize: 20,
      fontWeight: 'bold',
    },
    section: {
      backgroundColor: theme.backgroundCard,
      marginBottom: 8,
      padding: 16,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.textPrimary,
      marginBottom: 16,
    },
    summaryCard: {
      backgroundColor: theme.backgroundInput,
      borderRadius: 12,
      padding: 16,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    summaryLabel: {
      fontSize: 16,
      color: theme.textSecondary,
    },
    summaryValue: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    totalRow: {
      borderTopWidth: 1,
      borderTopColor: theme.separatorColor,
      paddingTop: 12,
      marginBottom: 8,
    },
    totalLabel: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
    totalValue: {
      fontSize: 18,
      fontWeight: 'bold',
    },
    marginRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.backgroundCard,
      padding: 12,
      borderRadius: 8,
    },
    marginLabel: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    marginValue: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.actionPrimary,
    },
    topProductsCard: {
      backgroundColor: theme.backgroundInput,
      borderRadius: 12,
      padding: 16,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    productRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    productRank: {
      width: 32,
      height: 32,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    rankNumber: {
      color: '#fff',
      fontSize: 14,
      fontWeight: 'bold',
    },
    productInfo: {
      flex: 1,
    },
    productName: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 2,
    },
    productStats: {
      fontSize: 14,
    },
    actionsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    actionButton: {
      flex: 1,
      alignItems: 'center',
      padding: 16,
      borderWidth: 1,
      borderColor: theme.separatorColor,
      borderRadius: 8,
      marginHorizontal: 4,
    },
    actionButtonText: {
      fontSize: 12,
      color: theme.textSecondary,
      textAlign: 'center',
      marginTop: 8,
      fontWeight: '600',
    },
    modalContainer: {
      flex: 1,
      backgroundColor: theme.backgroundBase,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: theme.backgroundCard,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.separatorColor,
    },
    modalCancel: {
      fontSize: 16,
      color: theme.actionPrimary,
    },
    modalTitle: {
      fontSize: 17,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    modalSave: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.actionPrimary,
    },
    modalContent: {
      flex: 1,
      padding: 16,
    },
    inputGroup: {
      marginBottom: 20,
    },
    inputLabel: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.textPrimary,
      marginBottom: 8,
    },
    input: {
      backgroundColor: theme.backgroundCard,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 12,
      fontSize: 16,
      borderWidth: 1,
      borderColor: theme.separatorColor,
      color: theme.textPrimary,
    },
    detailSection: {
      backgroundColor: theme.backgroundCard,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
    },
    detailSectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 16,
    },
    detailItem: {
      backgroundColor: theme.backgroundInput,
      borderRadius: 8,
      padding: 12,
      marginBottom: 12,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    detailLabel: {
      fontSize: 14,
      color: theme.textSecondary,
      flex: 1,
    },
    detailValue: {
      fontSize: 14,
      color: theme.textPrimary,
      fontWeight: '500',
      flex: 2,
      textAlign: 'right',
    },
    emptyText: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center',
      fontStyle: 'italic',
      padding: 20,
    },
    paymentMethodsCard: {
      backgroundColor: theme.backgroundInput,
      borderRadius: 12,
      padding: 16,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    paymentMethodRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    paymentMethodName: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.textPrimary,
    },
    paymentMethodStats: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    paymentMethodValue: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.actionPrimary,
    },
    saleHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    saleId: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
    saleDate: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    productsSection: {
      marginTop: 8,
      marginBottom: 8,
    },
    productsTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    productItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    productDetails: {
      flex: 1,
    },
    productCategory: {
      fontSize: 12,
      color: theme.textSecondary,
    },
    productQuantity: {
      fontSize: 12,
      color: theme.textSecondary,
    },
    productTotal: {
      fontSize: 14,
      fontWeight: 'bold',
      color: theme.actionPrimary,
    },
  });

  return (
    <ScrollView style={styles.container}>
      {/* Seletor de Período */}
      <View style={styles.periodSelector}>
        <TouchableOpacity 
          style={styles.periodButton}
          onPress={() => setSelectedPeriod(subMonths(selectedPeriod, 1))}
        >
          <Ionicons name="chevron-back" size={24} color={theme.actionPrimary} />
        </TouchableOpacity>
        
        <Text style={styles.periodText}>
          {format(selectedPeriod, 'MMMM yyyy', { locale: ptBR })}
        </Text>
        
        <TouchableOpacity 
          style={styles.periodButton}
          onPress={() => setSelectedPeriod(subMonths(selectedPeriod, -1))}
        >
          <Ionicons name="chevron-forward" size={24} color={theme.actionPrimary} />
        </TouchableOpacity>
      </View>

      {/* Métricas Principais */}
      <View style={styles.metricsContainer}>
        <MetricCard
          title="Vendas"
          value={`R$ ${data.totalSales.toFixed(2)}`}
          color={theme.colorSuccess}
          icon="trending-up"
        />
        <MetricCard
          title="Despesas"
          value={`R$ ${data.totalExpenses.toFixed(2)}`}
          color={theme.colorDanger}
          icon="trending-down"
        />
        <MetricCard
          title="Lucro"
          value={`R$ ${data.totalProfit.toFixed(2)}`}
          color={data.totalProfit >= 0 ? theme.colorSuccess : theme.colorDanger}
          icon="wallet"
        />
        <MetricCard
          title="Transações"
          value={data.salesCount.toString()}
          color={theme.actionPrimary}
          icon="receipt"
        />
      </View>

      {/* Resumo do Período */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Resumo do Período</Text>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Receita Bruta</Text>
            <Text style={[styles.summaryValue, { color: theme.colorSuccess }]}>
              R$ {data.totalSales.toFixed(2)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Despesas</Text>
            <Text style={[styles.summaryValue, { color: theme.colorDanger }]}>
              R$ {data.totalExpenses.toFixed(2)}
            </Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Lucro Líquido</Text>
            <Text style={[styles.totalValue, { 
              color: data.totalProfit >= 0 ? theme.colorSuccess : theme.colorDanger 
            }]}>
              R$ {data.totalProfit.toFixed(2)}
            </Text>
          </View>
          
          <View style={styles.marginRow}>
            <Text style={styles.marginLabel}>Margem de Lucro</Text>
            <Text style={styles.marginValue}>
              {data.totalSales > 0 ? ((data.totalProfit / data.totalSales) * 100).toFixed(1) : '0.0'}%
            </Text>
          </View>
        </View>
      </View>

      {/* Produtos Mais Vendidos */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Produtos Mais Vendidos</Text>
        <View style={styles.topProductsCard}>
          <FlatList
            data={productPerformance}
            renderItem={renderTopProduct}
            keyExtractor={(item, index) => index.toString()}
            scrollEnabled={false}
            ListEmptyComponent={() => (
              <Text style={styles.emptyText}>Nenhuma venda no período</Text>
            )}
          />
        </View>
      </View>

      {/* Métodos de Pagamento */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Métodos de Pagamento</Text>
        <View style={styles.paymentMethodsCard}>
          {paymentStats.map((stat, index) => (
            <View key={index} style={styles.paymentMethodRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.paymentMethodName}>{formatPaymentMethod(stat.method)}</Text>
                <Text style={styles.paymentMethodStats}>
                  {stat.count} transações
                </Text>
              </View>
              <Text style={styles.paymentMethodValue}>
                R$ {stat.total.toFixed(2)}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Ações Rápidas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ações Rápidas</Text>
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleExportReport}
          >
            <Ionicons name="download" size={24} color={theme.actionPrimary} />
            <Text style={styles.actionButtonText}>Exportar Relatório</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleAddExpense}
          >
            <Ionicons name="add-circle" size={24} color={theme.colorWarning} />
            <Text style={styles.actionButtonText}>Nova Despesa</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleDetailedReport}
          >
            <Ionicons name="analytics" size={24} color={theme.colorSuccess} />
            <Text style={styles.actionButtonText}>Relatório Detalhado</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal para Nova Despesa */}
      <Modal
        visible={showExpenseModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowExpenseModal(false)}>
              <Text style={styles.modalCancel}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Nova Despesa</Text>
            <TouchableOpacity onPress={handleSaveExpense}>
              <Text style={styles.modalSave}>Salvar</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Descrição</Text>
              <TextInput
                style={styles.input}
                placeholder="Descrição da despesa"
                placeholderTextColor={theme.textSecondary}
                value={expenseForm.description}
                onChangeText={(text) => setExpenseForm({...expenseForm, description: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Categoria</Text>
              <TextInput
                style={styles.input}
                placeholder="Categoria da despesa"
                placeholderTextColor={theme.textSecondary}
                value={expenseForm.category}
                onChangeText={(text) => setExpenseForm({...expenseForm, category: text})}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Valor</Text>
              <TextInput
                style={styles.input}
                placeholder="0,00"
                placeholderTextColor={theme.textSecondary}
                value={expenseForm.amount}
                onChangeText={(text) => setExpenseForm({...expenseForm, amount: text})}
                keyboardType="numeric"
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal para Relatório Detalhado */}
      <Modal
        visible={showDetailedReport}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowDetailedReport(false)}>
              <Text style={styles.modalCancel}>Fechar</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Relatório Detalhado</Text>
            <TouchableOpacity onPress={handleExportReport}>
              <Text style={styles.modalSave}>Exportar</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            {/* Vendas Detalhadas */}
            <View style={styles.detailSection}>
              <Text style={styles.detailSectionTitle}>Vendas do Período</Text>
              {data.sales.length > 0 ? (
                <FlatList
                  data={data.sales}
                  scrollEnabled={false}
                  keyExtractor={(item, index) => item.id ? String(item.id) : `sale-${index}`}
                  renderItem={({ item }) => (
                    <View style={styles.detailItem}>
                      <View style={styles.saleHeader}>
                        <Text style={styles.saleId}>
                          Venda #{item.id ? String(item.id).slice(-6) : 'N/A'}
                        </Text>
                        <Text style={styles.saleDate}>
                          {item.createdAt ? 
                            `${format(new Date(item.createdAt), 'dd/MM/yyyy')} às ${format(new Date(item.createdAt), 'HH:mm')}` 
                            : 'Data não disponível'
                          }
                        </Text>
                      </View>
                      

                      
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Método de Pagamento:</Text>
                        <Text style={styles.detailValue}>
                          {typeof item.paymentMethod === 'object' 
                            ? formatPaymentMethod(item.paymentMethod.type) 
                            : formatPaymentMethod(item.paymentMethod || 'N/A')}
                        </Text>
                      </View>

                      {/* Produtos da venda */}
                      <View style={styles.productsSection}>
                        <Text style={styles.productsTitle}>Produtos:</Text>
                        {item.items && Array.isArray(item.items) ? item.items.map((saleItem, index) => (
                          <View key={index} style={styles.productItem}>
                            <View style={styles.productDetails}>
                              <Text style={[styles.productName, { color: theme.textPrimary }]}>
                                {saleItem.product?.name || 'Produto não encontrado'}
                              </Text>
                              <Text style={styles.productCategory}>
                                Categoria: {saleItem.product?.category || 'N/A'}
                              </Text>
                              <Text style={styles.productQuantity}>
                                Quantidade: {saleItem.quantity || 0} x R$ {(saleItem.unitPrice || 0).toFixed(2)}
                              </Text>
                            </View>
                            <Text style={styles.productTotal}>
                              R$ {(saleItem.total || 0).toFixed(2)}
                            </Text>
                          </View>
                        )) : (
                          <Text style={styles.emptyText}>Nenhum produto encontrado</Text>
                        )}
                      </View>

                      <View style={[styles.detailRow, styles.totalRow]}>
                        <Text style={styles.totalLabel}>Total da Venda:</Text>
                        <Text style={[styles.totalValue, { color: theme.colorSuccess }]}>
                          R$ {(item.total || 0).toFixed(2)}
                        </Text>
                      </View>
                    </View>
                  )}
                />
              ) : (
                <Text style={styles.emptyText}>Nenhuma venda no período</Text>
              )}
            </View>

            {/* Despesas Detalhadas */}
            <View style={styles.detailSection}>
              <Text style={styles.detailSectionTitle}>Despesas do Período</Text>
              {data.expenses.length > 0 ? (
                <FlatList
                  data={data.expenses}
                  scrollEnabled={false}
                  keyExtractor={(item, index) => item.id ? String(item.id) : `expense-${index}`}
                  renderItem={({ item }) => (
                    <View style={styles.detailItem}>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Data:</Text>
                        <Text style={styles.detailValue}>
                          {item.date ? format(new Date(item.date), 'dd/MM/yyyy') : 'Data não disponível'}
                        </Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Descrição:</Text>
                        <Text style={styles.detailValue}>{item.description || 'N/A'}</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Categoria:</Text>
                        <Text style={styles.detailValue}>{item.category || 'N/A'}</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Valor:</Text>
                        <Text style={[styles.detailValue, { color: theme.colorDanger, fontWeight: 'bold' }]}>
                          R$ {(item.amount || 0).toFixed(2)}
                        </Text>
                      </View>
                    </View>
                  )}
                />
              ) : (
                <Text style={styles.emptyText}>Nenhuma despesa no período</Text>
              )}
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
};

export default FinancialScreen; 