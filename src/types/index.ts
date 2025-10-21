export type IPaymentMethod = 'pix' | 'credit_card' | 'boleto';
export type IPaymentStatus = 'idle' | 'pending' | 'approved' | 'rejected' | 'cancelled' | 'expired';

export type IProduct = {
    id: number;
    title: string;
    price: number;
    image?: string;
}

export type IUser = {
    id: string;
    name: string;
    email: string;
}