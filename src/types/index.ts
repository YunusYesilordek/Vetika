export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  profileImage?: string;
}

export interface Pet {
  id: string;
  name: string;
  type: 'dog' | 'cat' | 'bird' | 'other';
  breed?: string;
  age: number;
  weight: number;
  gender: 'male' | 'female';
  image?: string;
  medicalHistory: MedicalRecord[];
  vaccinations: Vaccination[];
}

export interface MedicalRecord {
  id: string;
  date: Date;
  diagnosis: string;
  treatment: string;
  notes?: string;
  veterinarian: string;
}

export interface Vaccination {
  id: string;
  name: string;
  date: Date;
  nextDueDate: Date;
  notes?: string;
}

export interface Appointment {
  id: string;
  petId: string;
  veterinarianId: string;
  date: Date;
  time: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  type: string;
  notes?: string;
}

export interface Veterinarian {
  id: string;
  name: string;
  specialization: string;
  experience: number;
  rating: number;
  image?: string;
  clinic: string;
  address: string;
  phone: string;
  email: string;
  services: Service[];
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // in minutes
} 