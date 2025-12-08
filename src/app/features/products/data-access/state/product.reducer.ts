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
            const existingById = new Map(state.items.map(p => [p.id, p]));
            const merged = products.map(p => existingById.get(p.id) ?? p);
            // Keep locally created items that are not yet on the backend response
            const missingLocal = state.items.filter(p => !merged.some(m => m.id === p.id));

            return {
                ...state,
                loading: false,
                loaded: true,
                items: [...merged, ...missingLocal]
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
        on(productApi.createProductSuccess, (state, { product }) => ({
            ...state,
            items: [...state.items, product],
            loading: false,
            loaded: true
        })),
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
        on(productApi.updateProductSuccess, (state, { product }) => ({
            ...state,
            items: state.items.map(p => p.id === product.id ? product : p),
            loading: false,
            loaded: true
        })),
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