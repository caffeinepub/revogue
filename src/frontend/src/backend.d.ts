import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Profile {
    principal: Principal;
    displayName: string;
    email: string;
    shippingAddress: string;
}
export interface Order {
    id: bigint;
    status: OrderStatus;
    total: bigint;
    shippingAddress: string;
    buyer: Principal;
    products: Array<Product>;
}
export interface Product {
    id: bigint;
    name: string;
    description: string;
    seller: Principal;
    available: boolean;
    price: bigint;
}
export enum OrderStatus {
    cancelled = "cancelled",
    pending = "pending",
    paid = "paid"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(product: Product): Promise<void>;
    adminGetUserProfile(user: Principal): Promise<Profile | null>;
    adminUpdateUserProfile(user: Principal, profile: Profile): Promise<void>;
    adminUpdateUserRole(user: Principal, role: UserRole): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllAdmins(): Promise<Array<Profile>>;
    getAllOrders(): Promise<Array<Order>>;
    getAllProducts(): Promise<Array<Product>>;
    getAllSellers(): Promise<Array<Profile>>;
    getAllUsers(): Promise<Array<Profile>>;
    getBuyerOrders(): Promise<Array<Order>>;
    getCallerUserProfile(): Promise<Profile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getOrder(orderId: bigint): Promise<Order | null>;
    getProduct(productId: bigint): Promise<Product | null>;
    getSellerListing(seller: Principal): Promise<Array<Product>>;
    getSellerOrders(seller: Principal): Promise<Array<Order>>;
    getSellerProducts(seller: Principal): Promise<Array<Product>>;
    getUserProfile(user: Principal): Promise<Profile | null>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(productIds: Array<bigint>, shippingAddress: string): Promise<void>;
    removeProduct(productId: bigint): Promise<void>;
    saveCallerUserProfile(profile: Profile): Promise<void>;
    signupOrUpdateProfile(profile: Profile): Promise<void>;
    updateOrderStatus(orderId: bigint, status: OrderStatus): Promise<void>;
    updateProduct(productId: bigint, product: Product): Promise<void>;
}
