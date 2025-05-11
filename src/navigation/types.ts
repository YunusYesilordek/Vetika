import { NavigationProp } from '@react-navigation/native';

export type RootStackParamList = {
  Main: undefined;
  AddPet: undefined;
  PetName: undefined;
  Appointments: undefined;
  Categories: undefined;
  ProductsMain: undefined;
  Products: {
    category?: string;
    animalType?: string;
  };
  PetSpecies: {
    petName: string;
  };
  PetBreed: {
    petName: string;
    species: string;
  };
  PetGender: {
    petName: string;
    species: string;
    subSpecies: string;
  };
  PetAge: {
    petName: string;
    gender: 'male' | 'female' | 'unknown';
  };
  PetPhoto: {
    petName: string;
    age: {
      years: number;
      months: number;
    };
  };
  PetDetails: {
    petId: string;
  };
  ProductDetail: {
    productId: string;
  };
};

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

export type MainTabParamList = {
  Home: undefined;
  Shop: undefined;
  Pets: undefined;
  Profile: undefined;
  Settings: undefined;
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
export type MainTabNavigationProp = NavigationProp<MainTabParamList>;
export type ProductsStackNavigationProp = NavigationProp<ProductsStackParamList>;
export type ShopNavigationProp = NavigationProp<ShopStackParamList>; 