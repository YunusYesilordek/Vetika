import React, { createContext, useContext, useState } from 'react';

// API Response şeması
interface PetData {
  name: string;
  age: number;
  gender: string;
  species: string;
  photo_url: string;
  allergies: string;
  health_info: string;
  general_info: string;
}

interface PetContextType {
  petData: PetData;
  updatePetData: (data: Partial<PetData>) => void;
  resetPetData: () => void;
}

const defaultPetData: PetData = {
  name: '',
  age: 0,
  gender: '',
  species: '',
  photo_url: '',
  allergies: '',
  health_info: '',
  general_info: ''
};

const PetContext = createContext<PetContextType | undefined>(undefined);

export const PetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [petData, setPetData] = useState<PetData>(defaultPetData);

  const updatePetData = (data: Partial<PetData>) => {
    setPetData(prev => ({ ...prev, ...data }));
  };

  const resetPetData = () => {
    setPetData(defaultPetData);
  };

  return (
    <PetContext.Provider value={{ petData, updatePetData, resetPetData }}>
      {children}
    </PetContext.Provider>
  );
};

export const usePetContext = () => {
  const context = useContext(PetContext);
  if (context === undefined) {
    throw new Error('usePetContext must be used within a PetProvider');
  }
  return context;
}; 