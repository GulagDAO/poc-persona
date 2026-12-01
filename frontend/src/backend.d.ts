import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Transaction {
    to?: PrincipalAddress;
    from?: PrincipalAddress;
    timestamp: bigint;
    amount: bigint;
}
export interface Wallet {
    id: string;
    balance: bigint;
    walletType: WalletType;
}
export interface PersonaMetadata {
    loreName: string;
    dateRecruited: bigint;
    participationLevel: string;
}
export interface Persona {
    payokWallet: Wallet;
    gulagWallet: Wallet;
    internetIdentity: Principal;
    metadata: PersonaMetadata;
    icpWallet: Wallet;
    confirmed: boolean;
}
export type PrincipalAddress = Principal;
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum WalletType {
    ICPWallet = "ICPWallet",
    PayokWallet = "PayokWallet",
    GulagWallet = "GulagWallet"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    confirmPersona(): Promise<void>;
    createPersona(loreName: string): Promise<Persona>;
    getAllBalances(pid: Principal): Promise<{
        gulagWalletBalance: bigint;
        icpWalletBalance: bigint;
        payokWalletBalance: bigint;
    }>;
    getAllPersonas(): Promise<Array<Persona>>;
    getCallerPersona(): Promise<Persona>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPersona(user: Principal): Promise<Persona>;
    getTransactionHistory(pid: Principal): Promise<Array<Transaction>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWallet(pid: Principal, walletType: WalletType): Promise<Wallet>;
    initializeAccessControl(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    transfer(amount: bigint, walletType: WalletType, to: PrincipalAddress | null): Promise<void>;
}
