import { NavigatorScreenParams, NavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  PetName: {
    isEditing?: boolean;
    petId?: string;
    onUpdate?: () => Promise<void>;
  };
  PetSpecies: {
    isEditing?: boolean;
    petId?: string;
    onUpdate?: () => Promise<void>;
  };
  PetGender: {
    isEditing?: boolean;
    petId?: string;
    currentGender?: string;
    onUpdate?: () => Promise<void>;
  };
  PetAge: {
    isEditing?: boolean;
    petId?: string;
    onUpdate?: () => Promise<void>;
    isBirthDate?: boolean;
  };
  PetPhoto: {
    isEditing?: boolean;
    petId?: string;
    onUpdate?: () => Promise<void>;
  };
  PetDetails: { petId: string };
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Shop: undefined;
  Pets: undefined;
  Profile: undefined;
  Settings: undefined;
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

export type AppNavigationProp = NativeStackNavigationProp<RootStackParamList>;
export type ShopNavigationProp = NativeStackNavigationProp<ShopStackParamList>;
export type ProductsStackNavigationProp = NativeStackNavigationProp<ProductsStackParamList>; 