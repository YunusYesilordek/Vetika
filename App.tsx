import 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { PetProvider } from './src/context/PetContext';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from './src/constants/theme';
import { checkAuthStatus } from './src/services/auth';
import { Platform } from 'react-native';
import { RootStackParamList, MainTabParamList } from './src/navigation/types';

// Auth Stack
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';

// Main Stack
import HomeScreen from './src/screens/HomeScreen';
import PetsScreen from './src/screens/PetsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import PetDetailsScreen from './src/screens/PetDetailsScreen';
import PetNameScreen from './src/screens/AddPetScreens/PetNameScreen';
import PetSpeciesScreen from './src/screens/AddPetScreens/PetSpeciesScreen';
import PetGenderScreen from './src/screens/AddPetScreens/PetGenderScreen';
import PetAgeScreen from './src/screens/AddPetScreens/PetAgeScreen';
import PetPhotoScreen from './src/screens/AddPetScreens/PetPhotoScreen';
import AccountPrivacyScreen from './src/screens/AccountPrivacyScreen';

// Enable screens
enableScreens();

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';

          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Pets') {
            iconName = focused ? 'paw' : 'paw-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
      })}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeScreen}
        options={{ tabBarLabel: 'Ana Sayfa' }}
      />
      <Tab.Screen 
        name="Pets" 
        component={PetsScreen}
        options={{ tabBarLabel: 'Dostlarım' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ tabBarLabel: 'Profil' }}
      />
    </Tab.Navigator>
  );
};

const Navigation = () => {
  const { token } = useAuth();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!token ? (
        // Auth Stack
        <Stack.Group>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Group>
      ) : (
        // Main Stack
        <Stack.Group>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="PetDetails" component={PetDetailsScreen} />
          <Stack.Screen name="PetName" component={PetNameScreen} />
          <Stack.Screen name="PetSpecies" component={PetSpeciesScreen} />
          <Stack.Screen name="PetGender" component={PetGenderScreen} />
          <Stack.Screen name="PetAge" component={PetAgeScreen} />
          <Stack.Screen name="PetPhoto" component={PetPhotoScreen} />
          <Stack.Screen 
            name="AccountPrivacy" 
            component={AccountPrivacyScreen}
            options={{
              headerShown: true,
              title: 'Hesap ve Gizlilik',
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
              }
            }}
          />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
};

const App = () => {
  return (
    <NavigationContainer>
      <AuthProvider>
        <PetProvider>
          <Navigation />
        </PetProvider>
      </AuthProvider>
    </NavigationContainer>
  );
};

export default App;
