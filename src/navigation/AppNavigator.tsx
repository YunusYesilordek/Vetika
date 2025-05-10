import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { RootStackParamList, MainTabParamList, ProductsStackParamList } from './types';
import { COLORS } from '../constants/theme';
import HomeScreen from '../screens/HomeScreen';
import ProductsScreen from '../screens/ProductsScreen';
import AppointmentScreen from '../screens/AppointmentScreen';
import PetsScreen from '../screens/PetsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AllProductsScreen from '../screens/AllProductsScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import AddPetScreen from '../screens/AddPetScreen';
import PetDetailsScreen from '../screens/PetDetailsScreen';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
const ProductStack = createStackNavigator<ProductsStackParamList>();

const ProductsStack = () => {
  return (
    <ProductStack.Navigator>
      <ProductStack.Screen 
        name="ProductsMain" 
        component={ProductsScreen}
        options={{ 
          headerShown: true,
          title: 'Ürünler'
        }}
      />
      <ProductStack.Screen 
        name="AllProducts" 
        component={AllProductsScreen}
        options={{ 
          title: 'Tüm Ürünler',
          headerStyle: {
            backgroundColor: COLORS.background,
          },
          headerTintColor: COLORS.text,
        }}
      />
      <ProductStack.Screen 
        name="Categories" 
        component={CategoriesScreen}
        options={{ 
          title: 'Kategoriler',
          headerStyle: {
            backgroundColor: COLORS.background,
          },
          headerTintColor: COLORS.text,
        }}
      />
    </ProductStack.Navigator>
  );
};

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Products':
              iconName = focused ? 'cart' : 'cart-outline';
              break;
            case 'Pets':
              iconName = focused ? 'paw' : 'paw-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
            case 'Settings':
              iconName = focused ? 'settings' : 'settings-outline';
              break;
            default:
              iconName = 'help-outline';
          }

          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.card,
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.1,
          shadowRadius: 3,
        }
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Ana Sayfa' }} />
      <Tab.Screen name="Products" component={ProductsStack} options={{ title: 'Ürünler' }} />
      <Tab.Screen name="Pets" component={PetsScreen} options={{ title: 'Dostlarım' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Ayarlar' }} />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: COLORS.background,
          },
          headerTintColor: COLORS.text,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen 
          name="Main" 
          component={MainTabs} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen 
          name="Appointment" 
          component={AppointmentScreen} 
          options={{ 
            title: 'Randevu Al',
            headerShown: true,
          }} 
        />
        <Stack.Screen 
          name="AddPet" 
          component={AddPetScreen} 
          options={{ 
            title: 'Yeni Dost Ekle',
            headerShown: true,
          }} 
        />
        <Stack.Screen 
          name="PetDetails" 
          component={PetDetailsScreen} 
          options={{ 
            title: 'Dost Detayları',
            headerShown: true,
          }} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator; 