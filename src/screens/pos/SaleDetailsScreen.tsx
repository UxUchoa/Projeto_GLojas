import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  Share,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { useTheme } from '../../context/ThemeContext';
import { AppDispatch, RootState } from '../../store';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as MailComposer from 'expo-mail-composer';
import { formatPaymentMethod } from '../../utils/formatters';

const SaleDetailsScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const { theme } = useTheme();
  const { saleId } = route.params as { saleId: string };
  
  const sale = useSelector((state: RootState) => 
    state.sales.sales.find(s => s.id === saleId)
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return theme.colorSuccess;
      case 'pending':
        return theme.colorWarning;
      case 'cancelled':
        return theme.colorDanger;
      default:
        return theme.textSecondary;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Concluída';
      case 'pending':
        return 'Pendente';
      case 'cancelled':
        return 'Cancelada';
      default:
        return 'Desconhecido';
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.backgroundBase,
    },
    header: {
      backgroundColor: theme.backgroundCard,
      padding: 16,
      marginBottom: 8,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    saleInfo: {
      flex: 1,
    },
    saleId: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
    saleDate: {
      fontSize: 14,
      color: theme.textSecondary,
      marginTop: 4,
    },
    statusContainer: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
      backgroundColor: theme.backgroundInput,
    },
    status: {
      fontSize: 12,
      fontWeight: '600',
      textTransform: 'uppercase',
    },
    section: {
      backgroundColor: theme.backgroundCard,
      padding: 16,
      marginBottom: 8,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.textPrimary,
      marginBottom: 12,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    sellerName: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    sellerEmail: {
      fontSize: 14,
      color: theme.textSecondary,
      marginTop: 4,
    },
    customerName: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    customerInfo: {
      fontSize: 14,
      color: theme.textSecondary,
      marginTop: 4,
    },
    itemRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.separatorColor,
    },
    itemInfo: {
      flex: 1,
    },
    itemName: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    itemVariation: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 2,
    },
    itemDetails: {
      fontSize: 14,
      color: theme.textSecondary,
      marginTop: 4,
    },
    itemTotal: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.actionPrimary,
    },
    paymentRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    paymentLabel: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    paymentValue: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    totalsContainer: {
      borderTopWidth: 1,
      borderTopColor: theme.separatorColor,
      paddingTop: 12,
    },
    totalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    totalLabel: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    totalValue: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    discountValue: {
      color: theme.colorDanger,
    },
    finalTotalRow: {
      borderTopWidth: 1,
      borderTopColor: theme.separatorColor,
      paddingTop: 8,
      marginTop: 8,
    },
    finalTotalLabel: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
    finalTotalValue: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colorSuccess,
    },
    actionsSection: {
      backgroundColor: theme.backgroundCard,
      padding: 16,
      marginBottom: 8,
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: theme.actionPrimary,
      borderRadius: 8,
      marginBottom: 12,
    },
    actionButtonText: {
      fontSize: 16,
      color: theme.actionPrimary,
      fontWeight: '600',
      marginLeft: 8,
    },
    errorText: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center',
      marginTop: 50,
    },
  });

  if (!sale) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Venda não encontrada</Text>
      </View>
    );
  }

  const generateReceiptHTML = () => {
    const formattedDate = format(new Date(sale.createdAt), 'dd/MM/yyyy HH:mm:ss', { locale: ptBR });
    const paymentMethod = typeof sale.paymentMethod === 'object' 
      ? sale.paymentMethod.type 
      : sale.paymentMethod;
    
    return `
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
            .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 20px; }
            .company-name { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
            .company-info { font-size: 14px; color: #666; margin-bottom: 5px; }
            .sale-header { margin-bottom: 20px; }
            .sale-info { display: flex; justify-content: space-between; margin-bottom: 10px; }
            .sale-info span { font-weight: bold; }
            .customer-section { margin-bottom: 20px; }
            .customer-title { font-size: 16px; font-weight: bold; margin-bottom: 10px; }
            .items-section { margin-bottom: 20px; }
            .items-title { font-size: 16px; font-weight: bold; margin-bottom: 10px; }
            .item-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #eee; }
            .item-info { flex: 1; }
            .item-name { font-weight: bold; margin-bottom: 5px; }
            .item-details { font-size: 14px; color: #666; }
            .item-total { font-weight: bold; }
            .totals-section { margin-top: 20px; border-top: 2px solid #333; padding-top: 20px; }
            .total-row { display: flex; justify-content: space-between; margin-bottom: 10px; }
            .final-total { font-size: 18px; font-weight: bold; margin-top: 10px; }
            .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="company-name">Sistema POS Mobile</div>
            <div class="company-info">Rua das Flores, 123 - Centro</div>
            <div class="company-info">Tel: (11) 99999-9999</div>
            <div class="company-info">CNPJ: 12.345.678/0001-90</div>
          </div>
          
          <div class="sale-header">
            <div class="sale-info">
              <span>Venda ID:</span> ${sale.id}
            </div>
            <div class="sale-info">
              <span>Data:</span> ${formattedDate}
            </div>
            <div class="sale-info">
              <span>Vendedor:</span> ${sale.seller?.name || 'Sistema'}
            </div>
          </div>
          

          
          <div class="items-section">
            <div class="items-title">Itens</div>
            ${sale.items.map(item => `
              <div class="item-row">
                <div class="item-info">
                  <div class="item-name">${item.product.name}</div>
                  <div class="item-details">${item.quantity} x R$ ${item.unitPrice.toFixed(2)}</div>
                </div>
                <div class="item-total">R$ ${item.total.toFixed(2)}</div>
              </div>
            `).join('')}
          </div>
          
          <div class="totals-section">
            <div class="total-row">
              <span>Subtotal:</span>
              <span>R$ ${sale.total.toFixed(2)}</span>
            </div>
            ${sale.discount > 0 ? `
              <div class="total-row">
                <span>Desconto:</span>
                <span>- R$ ${sale.discount.toFixed(2)}</span>
              </div>
            ` : ''}
            <div class="total-row final-total">
              <span>Total:</span>
              <span>R$ ${sale.total.toFixed(2)}</span>
            </div>
            <div class="total-row">
              <span>Pagamento:</span>
              <span>${formatPaymentMethod(paymentMethod)}</span>
            </div>
          </div>
          
          <div class="footer">
            <div>Obrigado pela preferência!</div>
            <div>Volte sempre!</div>
          </div>
        </body>
      </html>
    `;
  };

  const handlePrintReceipt = async () => {
    try {
      await Print.printAsync({
        html: generateReceiptHTML(),
        printerUrl: undefined,
      });
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível imprimir o recibo');
    }
  };

  const handleSendEmail = async () => {
    try {
      const isAvailable = await MailComposer.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('Erro', 'Email não disponível');
        return;
      }

      const { uri } = await Print.printToFileAsync({
        html: generateReceiptHTML(),
        base64: false,
      });

      await MailComposer.composeAsync({
        subject: `Recibo da Venda #${sale.id}`,
        body: `
          Olá,

          Segue em anexo o recibo da sua compra realizada em ${format(new Date(sale.createdAt), 'dd/MM/yyyy HH:mm', { locale: ptBR })}.

          Valor total: R$ ${sale.total.toFixed(2)}

          Obrigado pela preferência!
        `,
        recipients: [],
        attachments: [uri],
      });
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível enviar o email');
    }
  };

  const handleSendWhatsApp = async () => {
    try {
      const message = `
*Recibo da Venda #${sale.id}*

Data: ${format(new Date(sale.createdAt), 'dd/MM/yyyy HH:mm', { locale: ptBR })}

*Itens:*
${sale.items.map(item => `• ${item.product.name} - ${item.quantity}x R$ ${item.unitPrice.toFixed(2)} = R$ ${item.total.toFixed(2)}`).join('\n')}

*Total:* R$ ${sale.total.toFixed(2)}

*Pagamento:* ${typeof sale.paymentMethod === 'object' 
        ? formatPaymentMethod(sale.paymentMethod.type) 
        : formatPaymentMethod(sale.paymentMethod)}

Obrigado pela preferência! 🛍️
      `;

      const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(message)}`;
      const canOpen = await Linking.canOpenURL(whatsappUrl);
      
      if (canOpen) {
        await Linking.openURL(whatsappUrl);
      } else {
        Alert.alert('Erro', 'WhatsApp não está instalado');
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível enviar via WhatsApp');
    }
  };

  const handleShareReceipt = async () => {
    try {
      const message = `
Recibo da Venda #${sale.id}

Data: ${format(new Date(sale.createdAt), 'dd/MM/yyyy HH:mm', { locale: ptBR })}

Itens:
${sale.items.map(item => `• ${item.product.name} - ${item.quantity}x R$ ${item.unitPrice.toFixed(2)} = R$ ${item.total.toFixed(2)}`).join('\n')}

Total: R$ ${sale.total.toFixed(2)}

Obrigado pela preferência!
      `;

      await Share.share({
        message,
        title: `Recibo da Venda #${sale.id}`,
      });
    } catch (error) {
      console.error('Erro ao compartilhar:', error);
    }
  };

  const handleSendReceipt = () => {
    Alert.alert(
      'Enviar Recibo',
      'Como deseja enviar o recibo?',
      [
        { text: 'Email', onPress: handleSendEmail },
        { text: 'WhatsApp', onPress: handleSendWhatsApp },
        { text: 'Compartilhar', onPress: handleShareReceipt },
        { text: 'Cancelar', style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.saleInfo}>
          <Text style={styles.saleId}>Venda #{sale.id}</Text>
          <Text style={styles.saleDate}>
            {format(new Date(sale.createdAt), 'dd/MM/yyyy HH:mm:ss', { locale: ptBR })}
          </Text>
        </View>
        <View style={styles.statusContainer}>
          <Text style={[styles.status, { color: getStatusColor(sale.status) }]}>
            {getStatusText(sale.status)}
          </Text>
        </View>
      </View>

      {/* Vendedor */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Vendedor</Text>
        <Text style={styles.sellerName}>{sale.seller?.name || 'Sistema'}</Text>
        {sale.seller?.email && (
          <Text style={styles.sellerEmail}>{sale.seller.email}</Text>
        )}
      </View>



      {/* Itens */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Itens</Text>
        {sale.items.map((item, index) => (
          <View key={index} style={styles.itemRow}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.product.name}</Text>
              {item.variation && (
                <Text style={styles.itemVariation}>Variação: {item.variation}</Text>
              )}
              <Text style={styles.itemDetails}>
                {item.quantity} x R$ {item.unitPrice.toFixed(2)}
              </Text>
            </View>
            <Text style={styles.itemTotal}>R$ {item.total.toFixed(2)}</Text>
          </View>
        ))}
      </View>

      {/* Pagamento */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pagamento</Text>
        <View style={styles.paymentRow}>
          <Text style={styles.paymentLabel}>Método:</Text>
          <Text style={styles.paymentValue}>
            {typeof sale.paymentMethod === 'object' 
              ? formatPaymentMethod(sale.paymentMethod.type) 
              : formatPaymentMethod(sale.paymentMethod)}
          </Text>
        </View>
        {sale.paymentMethod && typeof sale.paymentMethod === 'object' && sale.paymentMethod.type === 'card' && (
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Cartão:</Text>
            <Text style={styles.paymentValue}>
              **** **** **** {sale.paymentMethod.type.slice(-4)}
            </Text>
          </View>
        )}
      </View>

      {/* Totais */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Totais</Text>
        <View style={styles.totalsContainer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal:</Text>
            <Text style={styles.totalValue}>R$ {sale.total.toFixed(2)}</Text>
          </View>
          {sale.discount > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Desconto:</Text>
              <Text style={[styles.totalValue, styles.discountValue]}>
                - R$ {sale.discount.toFixed(2)}
              </Text>
            </View>
          )}
          <View style={[styles.totalRow, styles.finalTotalRow]}>
            <Text style={styles.finalTotalLabel}>Total:</Text>
            <Text style={styles.finalTotalValue}>R$ {sale.total.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      {/* Ações */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>Ações</Text>
        
        <TouchableOpacity style={styles.actionButton} onPress={handleSendReceipt}>
          <Ionicons name="send" size={20} color={theme.actionPrimary} />
          <Text style={styles.actionButtonText}>Enviar Recibo</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handlePrintReceipt}>
          <Ionicons name="print" size={20} color={theme.actionPrimary} />
          <Text style={styles.actionButtonText}>Imprimir</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default SaleDetailsScreen; 