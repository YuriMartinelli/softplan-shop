export interface Product {
    id: number;
    title: string;
    price: number;
    description: string;
    category: string;
    image: string;
    rating?: {
        rate: number;
        count: number;
    };
    _isLocalOnly?: boolean; // Flag to distinguish local items not yet saved to backend
}

export type CreateProductDTO = Omit<Product, 'id' | 'rating' | '_isLocalOnly'>;