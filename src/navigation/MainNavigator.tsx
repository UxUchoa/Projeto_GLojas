import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { createStackNavigator } from '@react-navigation/stack';
import { useTheme } from '../context/ThemeContext';

// Screens
import POSScreen from '../screens/pos/POSScreen';
import InventoryScreen from '../screens/inventory/InventoryScreen';
import CRMScreen from '../screens/crm/CRMScreen';
import FinancialScreen from '../screens/financial/FinancialScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';

// Form screens
import ProductFormScreen from '../screens/inventory/ProductFormScreen';
import SupplierFormScreen from '../screens/crm/SupplierFormScreen';
import SaleDetailsScreen from '../screens/pos/SaleDetailsScreen';

export type MainTabParamList = {
  POS: undefined;
  Inventory: undefined;
  CRM: undefined;
  Financial: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  ProductForm: { productId?: string };
  SupplierForm: { supplierId?: string };
  SaleDetails: { saleId: string };
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createStackNavigator<RootStackParamList>();

const MainTabs: React.FC = () => {
  const { theme } = useTheme();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          switch (route.name) {
            case 'POS':
              iconName = focused ? 'calculator' : 'calculator-outline';
              break;
            case 'Inventory':
              iconName = focused ? 'cube' : 'cube-outline';
              break;
            case 'CRM':
              iconName = focused ? 'people' : 'people-outline';
              break;
            case 'Financial':
              iconName = focused ? 'analytics' : 'analytics-outline';
              break;
            case 'Settings':
              iconName = focused ? 'settings' : 'settings-outline';
              break;
            default:
              iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.actionPrimary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.backgroundCard,
          borderTopColor: theme.separatorColor,
        },
        headerShown: true,
        headerStyle: {
          backgroundColor: theme.backgroundCard,
          shadowColor: theme.separatorColor,
          borderBottomColor: theme.separatorColor,
        },
        headerTitleStyle: {
          fontWeight: 'bold',
          color: theme.textPrimary,
        },
      })}
    >
      <Tab.Screen
        name="POS"
        component={POSScreen}
        options={{
          title: 'Ponto de Venda',
        }}
      />
      <Tab.Screen
        name="Inventory"
        component={InventoryScreen}
        options={{
          title: 'Estoque',
        }}
      />
      <Tab.Screen
        name="CRM"
        component={CRMScreen}
        options={{
          title: 'Fornecedores',
        }}
      />
      <Tab.Screen
        name="Financial"
        component={FinancialScreen}
        options={{
          title: 'Financeiro',
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Configurações',
        }}
      />
    </Tab.Navigator>
  );
};

const MainNavigator: React.FC = () => {
  const { theme } = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.backgroundCard,
          shadowColor: theme.separatorColor,
          borderBottomColor: theme.separatorColor,
        },
        headerTitleStyle: {
          color: theme.textPrimary,
          fontWeight: 'bold',
        },
        headerTintColor: theme.actionPrimary,
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProductForm"
        component={ProductFormScreen}
        options={{
          title: 'Cadastrar Produto',
          presentation: 'modal',
        }}
      />

      <Stack.Screen
        name="SupplierForm"
        component={SupplierFormScreen}
        options={{
          title: 'Cadastrar Fornecedor',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="SaleDetails"
        component={SaleDetailsScreen}
        options={{
          title: 'Detalhes da Venda',
        }}
      />
    </Stack.Navigator>
  );
};

export default MainNavigator; 