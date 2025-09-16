// stores/registration.ts
import { create } from 'zustand';

interface RegistrationState {
    role: string;
    firstName: string;
    middleName: string;
    lastName: string;
    studentId: string;
    course: string;
    phone: string;
    idImageUri: string | null;
    email: string;
    password: string;
    confirmPassword: string;

    setFromRegister: (data: Partial<RegistrationState>) => void;
    setFromId: (uri: string | null) => void;
    setFromRegisterTwo: (data: Partial<RegistrationState>) => void;
    clearAll: () => void;
}

export const useRegistration = create<RegistrationState>((set) => ({
    role: '',
    firstName: '',
    middleName: '',
    lastName: '',
    studentId: '',
    course: '',
    phone: '',
    idImageUri: null,
    email: '',
    password: '',
    confirmPassword: '',

    setFromRegister: (data) => set(data),
    setFromId: (uri) => set({ idImageUri: uri }),
    setFromRegisterTwo: (data) => set(data),
    clearAll: () =>
        set({
            role: '',
            firstName: '',
            middleName: '',
            lastName: '',
            studentId: '',
            course: '',
            phone: '',
            idImageUri: null,
            email: '',
            password: '',
            confirmPassword: '',
        }),
}));
