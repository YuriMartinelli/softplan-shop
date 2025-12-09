import { createFeature, createReducer, on } from '@ngrx/store';
import { Product } from '../../models/product.model';
import { ProductActions } from './product.actions';

export interface ProductState {
    items: Product[];
    loading: boolean;
    loaded: boolean;
    error: string | null;
}

const initialState: ProductState = {
    items: [],
    loading: false,
    loaded: false,
    error: null,
};

const { productApi } = ProductActions;

export const productFeature = createFeature({
    name: 'products',
    reducer: createReducer(
        initialState,

        on(productApi.loadProducts, (state) => ({
            ...state,
            loading: true,
            error: null
        })),
        on(productApi.loadProductsSuccess, (state, { products }) => {
            // Keep only truly local items (not yet saved to backend)
            const localOnlyItems = state.items.filter(p => p._isLocalOnly === true);
            
            // Remove the _isLocalOnly flag from backend responses
            const cleanedProducts = products.map(p => {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { _isLocalOnly, ...rest } = p;
                return rest as Product;
            });

            return {
                ...state,
                loading: false,
                loaded: true,
                items: [...cleanedProducts, ...localOnlyItems]
            };
        }),
        on(productApi.loadProductsFailure, (state, { error }) => ({
            ...state,
            loading: false,
            loaded: true,
            error
        })),

        on(productApi.deleteProduct, (state) => ({
            ...state,
            loading: true,
            error: null
        })),
        on(productApi.deleteProductSuccess, (state, { id }) => ({
            ...state,
            items: state.items.filter((p) => p.id !== id),
            loading: false,
            loaded: true
        })),
        on(productApi.deleteProductFailure, (state, { error }) => ({
            ...state,
            loading: false,
            error
        })),

        on(productApi.createProduct, (state) => ({
            ...state,
            loading: true,
            error: null
        })),
        on(productApi.createProductSuccess, (state, { product }) => {
            // Remove _isLocalOnly flag from the successfully created product
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { _isLocalOnly, ...cleanProduct } = product;
            
            return {
                ...state,
                items: [...state.items, cleanProduct as Product],
                loading: false,
                loaded: true
            };
        }),
        on(productApi.createProductFailure, (state, { error }) => ({
            ...state,
            loading: false,
            error
        })),

        on(productApi.updateProduct, (state) => ({
            ...state,
            loading: true,
            error: null
        })),
        on(productApi.updateProductSuccess, (state, { product }) => {
            // Remove _isLocalOnly flag from the successfully updated product
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { _isLocalOnly, ...cleanProduct } = product;
            
            return {
                ...state,
                items: state.items.map(p => p.id === cleanProduct.id ? cleanProduct as Product : p),
                loading: false,
                loaded: true
            };
        }),
        on(productApi.updateProductFailure, (state, { error }) => ({
            ...state,
            loading: false,
            error
        })),
    ),
});

export const {
    selectItems,
    selectLoading,
    selectError,
    selectLoaded
} = productFeature;