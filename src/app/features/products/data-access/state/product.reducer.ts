import { createFeature, createReducer, on } from '@ngrx/store';
import { Product } from '../../models/product.model';
import { ProductActions } from './product.actions';

export interface ProductState {
    items: Product[];
    loading: boolean;
    error: string | null;
}

const initialState: ProductState = {
    items: [],
    loading: false,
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
        on(productApi.loadProductsSuccess, (state, { products }) => ({
            ...state,
            loading: false,
            items: products
        })),
        on(productApi.loadProductsFailure, (state, { error }) => ({
            ...state,
            loading: false,
            error
        })),

        on(productApi.deleteProductSuccess, (state, { id }) => ({
            ...state,
            items: state.items.filter((p) => p.id !== id),
            loading: false
        })),

        on(productApi.createProductSuccess, (state, { product }) => ({
            ...state,
            items: [...state.items, product],
            loading: false
        })),

        on(productApi.updateProductSuccess, (state, { product }) => ({
            ...state,
            items: state.items.map(p => p.id === product.id ? product : p),
            loading: false
        })),
    ),
});

export const {
    selectItems,
    selectLoading,
    selectError
} = productFeature;