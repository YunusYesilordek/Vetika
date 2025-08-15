import { NavigatorScreenParams, NavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

// Veteriner interfacesi tanımlıyorum
export interface Veterinarian {
  id: number;
  name: string;
  rating: number;
  distance?: number;
  distanceText?: string;
  address: string;
  location: {
    latitude: number;
    longitude: number;
  };
  services: string[];
  isOpen: boolean;
  openingHours: string;
  imageUrl: string;
  price: string;
}

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  MainTabs: undefined;
  HomeTab: undefined;
  Availability: undefined;
  ClinicPhotos: undefined;
  Services: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  Pets: undefined;
  Calendar: undefined;
  Favorites: undefined;
  Profile: undefined;
  VetDashboard: undefined;
};

export type MainTabNavigationProp = BottomTabNavigationProp<MainTabParamList>;
export type RootStackNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export type ShopStackParamList = {
  ProductsMain: undefined;
  Categories: undefined;
  CategoryProducts: {
    category: string;
    title: string;
  };
  ProductDetail: {
    productId: string;
  };
};

export type ProductsStackParamList = {
  ProductsMain: undefined;
  AllProducts: undefined;
  Categories: undefined;
  Products: {
    category?: string;
    animalType?: string;
  };
};

export type AppNavigationProp = NavigationProp<RootStackParamList>;
export type ShopNavigationProp = NativeStackNavigationProp<ShopStackParamList>;
export type ProductsStackNavigationProp = NativeStackNavigationProp<ProductsStackParamList>; 