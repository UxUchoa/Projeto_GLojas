import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from '../components/Icon';
import { createStackNavigator } from '@react-navigation/stack';
import { useTheme } from '../context/ThemeContext';
import { fontSize } from '../styles/typography';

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
          let iconName: string;

          switch (route.name) {
            case 'POS':
              iconName = 'pi-calculator';
              break;
            case 'Inventory':
              iconName = 'pi-box';
              break;
            case 'CRM':
              iconName = 'pi-users';
              break;
            case 'Financial':
              iconName = 'pi-chart-bar';
              break;
            case 'Settings':
              iconName = 'pi-cog';
              break;
            default:
              iconName = 'pi-question-circle';
          }

          return <Icon name={iconName} size={size} color={color} outline={!focused} />;
        },
        tabBarActiveTintColor: theme.actionPrimary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.backgroundCard,
          borderTopColor: theme.separatorColor,
          height: 65,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: fontSize.body.small,
          fontWeight: '500',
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
          fontSize: fontSize.title.medium,
        },
      })}
    >
      <Tab.Screen
        name="POS"
        component={POSScreen}
        options={{
          title: 'PDV',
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
          title: 'Contatos',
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
          title: 'Ajustes',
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
          fontSize: fontSize.title.medium,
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