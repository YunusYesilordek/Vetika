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
import MyAppointments from './src/screens/MyAppointments';
import VetDashboardScreen from './src/screens/vet/VetDashboardScreen';
import AppointmentManagement from './src/screens/vet/AppointmentManagement';
import AvailabilityScreen from './src/screens/vet/AvailabilityScreen';
import ClinicPhotosScreen from './src/screens/vet/ClinicPhotosScreen';
import ServicesScreen from './src/screens/vet/ServicesScreen';

// Enable screens
enableScreens();

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Özel Tab İkon bileşeni
const TabIcon = ({ name, focused, color }: { name: keyof typeof Ionicons.glyphMap, focused: boolean, color: string }) => {
  return (
    <View style={{ 
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    }}>
      {!focused && (
        <View style={{
          position: 'absolute',
          top: 0,
          right: -2,
          width: 5,
          height: 5,
          borderRadius: 2.5,
          backgroundColor: COLORS.primary,
        }} />
      )}

      <Ionicons 
        name={name} 
        size={focused ? 26 : 24} 
        color={focused ? COLORS.primary : '#000000'} 
      />
      
      {focused && (
        <View style={{
          width: 4,
          height: 4,
          borderRadius: 2,
          backgroundColor: COLORS.primary,
          marginTop: 3,
        }} />
      )}
    </View>
  );
};

const MainTabs = () => {
  const { user } = useAuth();
  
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
          } else if (route.name === 'VetDashboard') {
            iconName = focused ? 'medical' : 'medical-outline';
          }

          return <TabIcon name={iconName} focused={focused} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: '#000000',
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#EEEEEE',
          height: 60,
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: -2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 5,
          elevation: 8,
        },
        tabBarItemStyle: {
          height: 60,
          padding: 8,
        }
      })}
    >
      {user?.role === 'business' ? (
        <Tab.Screen 
          name="VetDashboard" 
          component={VetDashboardScreen}
        />
      ) : (
        <>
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
        </>
      )}
    </Tab.Navigator>
  );
};

const Navigation = () => {
  const { token } = useAuth();

  return (
    <Stack.Navigator 
      screenOptions={{ headerShown: false }}
      initialRouteName={token ? "MainTabs" : "Login"}
    >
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
          <Stack.Screen name="MyAppointments" component={MyAppointments} />
          <Stack.Screen name="AppointmentManagement" component={AppointmentManagement} />
          <Stack.Screen name="Availability" component={AvailabilityScreen} />
          <Stack.Screen name="ClinicPhotos" component={ClinicPhotosScreen} />
          <Stack.Screen name="Services" component={ServicesScreen} />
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
    <SafeAreaProvider>
      <NavigationContainer>
        <AuthProvider>
          <PetProvider>
            <Navigation />
          </PetProvider>
        </AuthProvider>
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;
