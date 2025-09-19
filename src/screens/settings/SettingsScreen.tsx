import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
  Modal,
  SafeAreaView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { AppDispatch, RootState } from '../../store';
import { logout, updateUser } from '../../store/slices/authSlice';
import { User } from '../../types';
import { useTheme } from '../../context/ThemeContext';

const SettingsScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { theme, isDarkMode, toggleTheme } = useTheme();
  
  const [showUserModal, setShowUserModal] = useState(false);
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [userForm, setUserForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  
  const [companyData, setCompanyData] = useState({
    name: 'Minha Empresa',
    cnpj: '00.000.000/0001-00',
    address: 'Rua das Flores, 123',
    phone: '(11) 99999-9999',
    email: 'contato@empresa.com',
  });
  
  const [preferences, setPreferences] = useState({
    notifications: true,
    autoPrint: false,
    defaultPayment: 'dinheiro',
  });

  const handleLogout = () => {
    Alert.alert(
      'Confirmar Logout',
      'Tem certeza que deseja sair do sistema?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Sair', 
          style: 'destructive',
          onPress: () => dispatch(logout())
        },
      ]
    );
  };

  const handleSaveUser = async () => {
    try {
      const updatedUser: Partial<User> = {
        ...user,
        name: userForm.name,
        email: userForm.email,
      };
      await dispatch(updateUser(updatedUser)).unwrap();
      Alert.alert('Sucesso', 'Dados atualizados com sucesso!');
      setShowUserModal(false);
    } catch (error) {
      Alert.alert('Erro', 'Erro ao atualizar dados do usuário');
    }
  };

  const handleSaveCompany = () => {
    // TODO: Implementar salvamento dos dados da empresa
    Alert.alert('Sucesso', 'Dados da empresa atualizados!');
    setShowCompanyModal(false);
  };

  // Estilos com tema
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.backgroundPrimary,
    },
    scrollContent: {
      paddingBottom: 100,
    },
    section: {
      backgroundColor: theme.backgroundCard,
      marginTop: 20,
      marginHorizontal: 16,
      borderRadius: 10,
      overflow: 'hidden',
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    sectionTitle: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.textSecondary,
      textTransform: 'uppercase',
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 8,
      backgroundColor: theme.backgroundPrimary,
    },
    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.separatorColor,
    },
    settingLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    settingIcon: {
      marginRight: 12,
    },
    settingTitle: {
      fontSize: 16,
      fontWeight: '500',
      color: theme.textPrimary,
    },
    settingSubtitle: {
      fontSize: 14,
      color: theme.textSecondary,
      marginTop: 2,
    },
    modalContainer: {
      flex: 1,
      backgroundColor: theme.backgroundPrimary,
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
      color: theme.iconColor,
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
      borderColor: theme.borderColor,
      color: theme.textPrimary,
    },
    logoutSection: {
      backgroundColor: theme.backgroundCard,
      marginTop: 20,
      marginHorizontal: 16,
      borderRadius: 10,
      overflow: 'hidden',
      elevation: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
    },
    logoutButton: {
      backgroundColor: theme.actionSecondary + '20',
      borderRadius: 10,
      margin: 12,
      paddingHorizontal: 16,
      paddingVertical: 16,
      borderWidth: 1,
      borderColor: theme.actionSecondary + '40',
    },
    logoutContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoutIcon: {
      marginRight: 8,
    },
    logoutText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.actionSecondary,
    },
  });

  const renderSettingItem = (
    icon: keyof typeof Ionicons.glyphMap,
    title: string,
    subtitle?: string,
    onPress?: () => void,
    rightElement?: React.ReactNode
  ) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
      <View style={styles.settingLeft}>
        <Ionicons name={icon} size={24} color={theme.iconColor} style={styles.settingIcon} />
        <View>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightElement || <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />}
    </TouchableOpacity>
  );

  const renderUserModal = () => (
    <Modal
      visible={showUserModal}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowUserModal(false)}>
            <Text style={styles.modalCancel}>Cancelar</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Dados do Usuário</Text>
          <TouchableOpacity onPress={handleSaveUser}>
            <Text style={styles.modalSave}>Salvar</Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalContent}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Nome</Text>
            <TextInput
              style={styles.input}
              value={userForm.name}
              onChangeText={(text) => setUserForm(prev => ({ ...prev, name: text }))}
              placeholder="Digite seu nome"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>E-mail</Text>
            <TextInput
              style={styles.input}
              value={userForm.email}
              onChangeText={(text) => setUserForm(prev => ({ ...prev, email: text }))}
              placeholder="Digite seu e-mail"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  const renderCompanyModal = () => (
    <Modal
      visible={showCompanyModal}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowCompanyModal(false)}>
            <Text style={styles.modalCancel}>Cancelar</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Dados da Empresa</Text>
          <TouchableOpacity onPress={handleSaveCompany}>
            <Text style={styles.modalSave}>Salvar</Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalContent}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Nome da Empresa</Text>
            <TextInput
              style={styles.input}
              value={companyData.name}
              onChangeText={(text) => setCompanyData(prev => ({ ...prev, name: text }))}
              placeholder="Nome da empresa"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>CNPJ</Text>
            <TextInput
              style={styles.input}
              value={companyData.cnpj}
              onChangeText={(text) => setCompanyData(prev => ({ ...prev, cnpj: text }))}
              placeholder="00.000.000/0001-00"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Endereço</Text>
            <TextInput
              style={styles.input}
              value={companyData.address}
              onChangeText={(text) => setCompanyData(prev => ({ ...prev, address: text }))}
              placeholder="Endereço completo"
              multiline
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Telefone</Text>
            <TextInput
              style={styles.input}
              value={companyData.phone}
              onChangeText={(text) => setCompanyData(prev => ({ ...prev, phone: text }))}
              placeholder="(11) 99999-9999"
              keyboardType="phone-pad"
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>E-mail</Text>
            <TextInput
              style={styles.input}
              value={companyData.email}
              onChangeText={(text) => setCompanyData(prev => ({ ...prev, email: text }))}
              placeholder="contato@empresa.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Seção do Usuário */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Perfil</Text>
        {renderSettingItem(
          'person-circle-outline',
          user?.name || 'Usuário',
          user?.email,
          () => setShowUserModal(true)
        )}
      </View>

      {/* Seção da Empresa */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Empresa</Text>
        {renderSettingItem(
          'business-outline',
          'Dados da Empresa',
          companyData.name,
          () => setShowCompanyModal(true)
        )}
        {renderSettingItem(
          'receipt-outline',
          'Configurar Impressora',
          'Configurar impressora térmica',
          () => Alert.alert('Em Desenvolvimento', 'Funcionalidade será implementada em breve')
        )}
      </View>

      {/* Seção de Preferências */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferências</Text>
        {renderSettingItem(
          'moon-outline',
          'Modo Escuro',
          undefined,
          undefined,
          <Switch
            value={isDarkMode}
            onValueChange={toggleTheme}
            trackColor={{ false: '#767577', true: theme.actionPrimary }}
            thumbColor={isDarkMode ? '#FFF' : '#f4f3f4'}
          />
        )}
        {renderSettingItem(
          'notifications-outline',
          'Notificações',
          'Receber notificações do sistema',
          undefined,
          <Switch
            value={preferences.notifications}
            onValueChange={(value) => setPreferences(prev => ({ ...prev, notifications: value }))}
          />
        )}
        {renderSettingItem(
          'print-outline',
          'Impressão Automática',
          'Imprimir recibos automaticamente',
          undefined,
          <Switch
            value={preferences.autoPrint}
            onValueChange={(value) => setPreferences(prev => ({ ...prev, autoPrint: value }))}
          />
        )}
      </View>

      {/* Seção do Sistema */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sistema</Text>
        {renderSettingItem(
          'information-circle-outline',
          'Sobre o App',
          'Versão 1.0.0',
          () => Alert.alert('POS Mobile', 'Sistema de Ponto de Venda\nVersão 1.0.0\n\nDesenvolvido para facilitar suas vendas.')
        )}
        {renderSettingItem(
          'help-circle-outline',
          'Ajuda e Suporte',
          'Central de ajuda e FAQ',
          () => Alert.alert('Suporte', 'Para suporte, entre em contato pelo e-mail: suporte@pos.com')
        )}
        {renderSettingItem(
          'cloud-upload-outline',
          'Backup de Dados',
          'Fazer backup dos dados',
          () => Alert.alert('Backup', 'Funcionalidade de backup será implementada em breve')
        )}
      </View>

      {/* Seção de Logout */}
      <View style={styles.logoutSection}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <View style={styles.logoutContent}>
            <Ionicons name="log-out-outline" size={24} color={theme.actionSecondary} style={styles.logoutIcon} />
            <Text style={styles.logoutText}>Sair do Sistema</Text>
          </View>
        </TouchableOpacity>
      </View>

      {renderUserModal()}
      {renderCompanyModal()}
    </ScrollView>
  );
};

export default SettingsScreen; 