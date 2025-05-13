import { apiInstance } from './auth';

interface Pet {
  id: string;
  name: string;
  species: string;
  breed: string;
  age: string;
  gender: string;
  photo?: string;
}

interface PetResponse {
  success: boolean;
  data: Pet;
}

interface PetsResponse {
  success: boolean;
  data: Pet[];
}

export const createPet = async (petData: Partial<Pet>): Promise<PetResponse> => {
  try {
    const response = await apiInstance.post<PetResponse>('/pets', petData);
    return response.data;
  } catch (error) {
    console.error('Create pet error:', error);
    throw error;
  }
};

export const getPets = async (): Promise<PetsResponse> => {
  try {
    const response = await apiInstance.get<PetsResponse>('/pets');
    return response.data;
  } catch (error) {
    console.error('Get pets error:', error);
    throw error;
  }
};

export const getPetById = async (id: string): Promise<PetResponse> => {
  try {
    const response = await apiInstance.get<PetResponse>(`/pets/${id}`);
    return response.data;
  } catch (error) {
    console.error('Get pet error:', error);
    throw error;
  }
};

export const updatePet = async (id: string, petData: Partial<Pet>): Promise<PetResponse> => {
  try {
    const response = await apiInstance.put<PetResponse>(`/pets/${id}`, petData);
    return response.data;
  } catch (error) {
    console.error('Update pet error:', error);
    throw error;
  }
};

export const deletePet = async (id: string): Promise<{ success: boolean }> => {
  try {
    const response = await apiInstance.delete(`/pets/${id}`);
    return response.data;
  } catch (error) {
    console.error('Delete pet error:', error);
    throw error;
  }
}; 