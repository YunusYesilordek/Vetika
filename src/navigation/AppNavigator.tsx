import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { COLORS } from '../constants/theme';

// Ana Ekranlar
import HomeScreen from '../screens/HomeScreen';
import PetsScreen from '../screens/PetsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AppointmentScreen from '../screens/AppointmentScreen';
import PetDetailsScreen from '../screens/PetDetailsScreen';
import MyAppointments from '../screens/MyAppointments';
import AppointmentManagement from '../screens/vet/AppointmentManagement';
import VetDashboardScreen from '../screens/vet/VetDashboardScreen';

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

// Hesap Ekranları
import AccountPrivacyScreen from '../screens/AccountPrivacyScreen';

import { RootStackParamList, MainTabParamList, ShopStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
const ShopStack = createStackNavigator<ShopStackParamList>();

// Mağaza Stack Navigator
const ShopStackNavigator = () => (
  <ShopStack.Navigator screenOptions={{ headerShown: false }}>
    <ShopStack.Screen name="ProductsMain" component={ProductsScreen} />
    <ShopStack.Screen name="Categories" component={CategoriesScreen} />
    <ShopStack.Screen name="CategoryProducts" component={CategoryProductsScreen} />
    <ShopStack.Screen name="ProductDetail" component={ProductDetailScreen} />
  </ShopStack.Navigator>
);

// Tab Navigator
const TabNavigator = () => (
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
      name="VetDashboard"
      component={VetDashboardScreen}
      options={{
        tabBarIcon: ({ color, size }) => (
          <Ionicons name="home-outline" size={size} color={color} />
        ),
        tabBarLabel: 'Ana Sayfa',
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
  </Tab.Navigator>
);

const AppNavigator = () => (
  <Stack.Navigator>
    <Stack.Screen 
      name="MainTabs" 
      component={TabNavigator}
      options={{ headerShown: false }}
    />
    <Stack.Screen 
      name="AppointmentManagement" 
      component={AppointmentManagement}
      options={{
        headerShown: true,
        headerTitle: "Randevu Yönetimi",
        headerTitleAlign: 'center',
        headerTintColor: COLORS.primary,
        headerStyle: {
          backgroundColor: '#fff',
          ...Platform.select({
            android: {
              elevation: 0
            },
            ios: {
              shadowOpacity: 0
            }
          })
        },
        headerShadowVisible: false
      }}
    />
    <Stack.Screen 
      name="AccountPrivacy" 
      component={AccountPrivacyScreen}
      options={{
        headerShown: true,
        headerTitle: 'Hesap ve Gizlilik',
        headerTitleAlign: 'center',
        headerTintColor: COLORS.primary,
        headerStyle: {
          backgroundColor: '#fff',
          ...Platform.select({
            android: {
              elevation: 0
            },
            ios: {
              shadowOpacity: 0
            }
          })
        },
        headerShadowVisible: false
      }}
    />
    <Stack.Screen name="PetDetails" component={PetDetailsScreen} />
    <Stack.Screen name="PetName" component={PetNameScreen} />
    <Stack.Screen name="PetSpecies" component={PetSpeciesScreen} />
    <Stack.Screen name="PetGender" component={PetGenderScreen} />
    <Stack.Screen name="PetAge" component={PetAgeScreen} />
    <Stack.Screen name="PetPhoto" component={PetPhotoScreen} />
    <Stack.Screen name="Appointments" component={AppointmentScreen} />
    <Stack.Screen 
      name="MyAppointments" 
      component={MyAppointments}
      options={{
        headerShown: true,
        headerTitle: "Randevularım",
        headerTitleAlign: 'center',
        headerTintColor: COLORS.primary,
        headerStyle: {
          backgroundColor: '#fff',
          ...Platform.select({
            android: {
              elevation: 0
            },
            ios: {
              shadowOpacity: 0
            }
          })
        },
        headerShadowVisible: false
      }}
    />
  </Stack.Navigator>
);

export default AppNavigator; 