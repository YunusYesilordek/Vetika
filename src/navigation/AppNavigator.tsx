import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

import { RootStackParamList, MainTabParamList, ShopStackParamList } from './types';

// Ana Ekranlar
import HomeScreen from '../screens/HomeScreen';
import PetsScreen from '../screens/PetsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AppointmentScreen from '../screens/AppointmentScreen';
import PetDetailsScreen from '../screens/PetDetailsScreen';

// Mağaza Ekranları
import ProductsScreen from '../screens/ProductsScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import CategoryProductsScreen from '../screens/CategoryProductsScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';

// Pet Ekleme Ekranları
import PetNameScreen from '../screens/AddPetScreens/PetNameScreen';
import PetSpeciesScreen from '../screens/AddPetScreens/PetSpeciesScreen';
import PetGenderScreen from '../screens/AddPetScreens/PetGenderScreen';
import PetAgeScreen from '../screens/AddPetScreens/PetAgeScreen';
import PetPhotoScreen from '../screens/AddPetScreens/PetPhotoScreen';

const Stack = createStackNavigator<RootStackParamList>();
const ShopStack = createStackNavigator<ShopStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Mağaza Stack Navigator
const ShopStackNavigator = () => {
  return (
    <ShopStack.Navigator
      screenOptions={{
        headerShown: false
      }}
    >
      <ShopStack.Screen name="ProductsMain" component={ProductsScreen} />
      <ShopStack.Screen name="Categories" component={CategoriesScreen} />
      <ShopStack.Screen name="CategoryProducts" component={CategoryProductsScreen} />
      <ShopStack.Screen name="ProductDetail" component={ProductDetailScreen} />
    </ShopStack.Navigator>
  );
};

// Alt Navigasyon (Tab Bar)
const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: '#999999',
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
          tabBarLabel: 'Ana Sayfa',
        }}
      />
      <Tab.Screen
        name="Shop"
        component={ShopStackNavigator}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cart-outline" size={size} color={color} />
          ),
          tabBarLabel: 'Mağaza',
        }}
      />
      <Tab.Screen
        name="Pets"
        component={PetsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="paw-outline" size={size} color={color} />
          ),
          tabBarLabel: 'Dostlarım',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
          tabBarLabel: 'Profil',
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
          tabBarLabel: 'Ayarlar',
        }}
      />
    </Tab.Navigator>
  );
};

// Ana Navigasyon
const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {/* Ana Tab Navigator */}
        <Stack.Screen name="Main" component={MainTabs} />
        
        {/* Diğer Ekranlar */}
        <Stack.Screen name="Appointments" component={AppointmentScreen} />
        <Stack.Screen name="PetDetails" component={PetDetailsScreen} />
        
        {/* Pet Ekleme Ekranları */}
        <Stack.Screen name="PetName" component={PetNameScreen} />
        <Stack.Screen name="PetSpecies" component={PetSpeciesScreen} />
        <Stack.Screen name="PetGender" component={PetGenderScreen} />
        <Stack.Screen name="PetAge" component={PetAgeScreen} />
        <Stack.Screen name="PetPhoto" component={PetPhotoScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator; 