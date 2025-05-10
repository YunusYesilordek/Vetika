import { NavigationProp } from '@react-navigation/native';

export type RootStackParamList = {
  Home: undefined;
  PetDetails: { petId: string };
  AddPet: undefined;
  Main: undefined;
  Appointment: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Products: undefined;
  Pets: undefined;
  Profile: undefined;
  Settings: undefined;
};

export type ProductsStackParamList = {
  ProductsMain: undefined;
  AllProducts: undefined;
  Categories: undefined;
};

export type AppNavigationProp = NavigationProp<RootStackParamList>;
export type MainTabNavigationProp = NavigationProp<MainTabParamList>;
export type ProductsStackNavigationProp = NavigationProp<ProductsStackParamList>; 