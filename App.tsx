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
import { Platform, View } from 'react-native';
import { RootStackParamList, MainTabParamList } from './src/navigation/types';
import * as Font from 'expo-font';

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
import AppointmentScreen from './src/screens/AppointmentScreen';
import VetDetailScreen from './src/screens/VetDetailScreen';
import VetAppointmentScreen from './src/screens/VetAppointmentScreen';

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
            iconName = 'home';
          } else if (route.name === 'Pets') {
            iconName = 'paw';
          } else if (route.name === 'Profile') {
            iconName = 'person';
          }

          // Tüm sekmeler için animasyon efekti
          if (focused) {
            return (
              <View style={{ 
                backgroundColor: COLORS.secondary, 
                width: 42, 
                height: 42, 
                borderRadius: 21, 
                justifyContent: 'center', 
                alignItems: 'center',
                shadowColor: "#000",
                shadowOffset: {
                  width: 0,
                  height: 2,
                },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
                elevation: 5,
              }}>
                <Ionicons name={iconName} size={22} color="#FFFFFF" />
              </View>
            );
          }

          return <Ionicons name={iconName} size={24} color="#FFFFFF" />;
        },
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: '#FFFFFF',
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: COLORS.primary,
          borderTopWidth: 0,
          height: 70,
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          paddingBottom: 10,
          paddingTop: 10,
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 2,
          },
          shadowOpacity: 0.25,
          shadowRadius: 3.84,
          elevation: 5,
        },
      })}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeScreen}
      />
      <Tab.Screen 
        name="Pets" 
        component={PetsScreen}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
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
          <Stack.Screen name="Appointments" component={AppointmentScreen} />
          <Stack.Screen name="VetDetail" component={VetDetailScreen} />
          <Stack.Screen name="VetAppointment" component={VetAppointmentScreen} />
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
  useEffect(() => {
    async function loadFonts() {
      await Font.loadAsync({
        'Poppins-Regular': require('./assets/fonts/Poppins/Poppins-Regular.ttf'),
        'Poppins-Medium': require('./assets/fonts/Poppins/Poppins-Medium.ttf'),
        'Poppins-SemiBold': require('./assets/fonts/Poppins/Poppins-SemiBold.ttf'),
        'Poppins-Bold': require('./assets/fonts/Poppins/Poppins-Bold.ttf'),
        'Poppins-Light': require('./assets/fonts/Poppins/Poppins-Light.ttf'),
      });
    }
    loadFonts();
  }, []);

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
