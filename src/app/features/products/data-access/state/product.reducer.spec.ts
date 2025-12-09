import { productFeature, ProductState } from './product.reducer';
import { ProductActions } from './product.actions';
import { Product } from '../../models/product.model';

describe('Product Reducer', () => {
    const { productApi } = ProductActions;

    describe('loadProductsSuccess', () => {
        it('should preserve existing items during reload', () => {
            // Arrange: initial state with existing products
            const existingProduct1: Product = {
                id: 1,
                title: 'Laptop',
                price: 1000,
                description: 'High-end laptop',
                category: 'electronics',
                image: 'laptop.jpg',
                rating: { rate: 4.5, count: 100 }
            };

            const existingProduct2: Product = {
                id: 2,
                title: 'Mouse',
                price: 25,
                description: 'Wireless mouse',
                category: 'electronics',
                image: 'mouse.jpg',
                rating: { rate: 4.0, count: 50 }
            };

            const initialState: ProductState = {
                items: [existingProduct1, existingProduct2],
                loading: true,
                loaded: false,
                error: null
            };

            // Act: reload with updated backend data for the same products
            const updatedProduct1: Product = {
                id: 1,
                title: 'Laptop - Updated',
                price: 1100,
                description: 'High-end laptop - Updated',
                category: 'electronics',
                image: 'laptop-new.jpg',
                rating: { rate: 4.7, count: 120 }
            };

            const updatedProduct2: Product = {
                id: 2,
                title: 'Mouse - Updated',
                price: 30,
                description: 'Wireless mouse - Updated',
                category: 'electronics',
                image: 'mouse-new.jpg',
                rating: { rate: 4.2, count: 60 }
            };

            const action = productApi.loadProductsSuccess({
                products: [updatedProduct1, updatedProduct2]
            });

            const newState = productFeature.reducer(initialState, action);

            // Assert: existing items should be preserved (original instances, not replaced)
            expect(newState.items).toHaveLength(2);
            expect(newState.items[0]).toBe(existingProduct1);
            expect(newState.items[1]).toBe(existingProduct2);
            expect(newState.loading).toBe(false);
            expect(newState.loaded).toBe(true);
        });

        it('should retain locally created items when not in backend response', () => {
            // Arrange: initial state with a locally created product (e.g., optimistic update)
            const localProduct: Product = {
                id: 999,
                title: 'Local Product',
                price: 50,
                description: 'Created locally',
                category: 'general',
                image: 'local.jpg'
            };

            const existingProduct: Product = {
                id: 1,
                title: 'Backend Product',
                price: 100,
                description: 'From backend',
                category: 'electronics',
                image: 'backend.jpg',
                rating: { rate: 4.0, count: 10 }
            };

            const initialState: ProductState = {
                items: [existingProduct, localProduct],
                loading: true,
                loaded: false,
                error: null
            };

            // Act: reload with only backend product (local product not yet synced)
            const action = productApi.loadProductsSuccess({
                products: [existingProduct]
            });

            const newState = productFeature.reducer(initialState, action);

            // Assert: local product should be retained
            expect(newState.items).toHaveLength(2);
            expect(newState.items[0]).toBe(existingProduct);
            expect(newState.items[1]).toBe(localProduct);
            expect(newState.loading).toBe(false);
            expect(newState.loaded).toBe(true);
        });

        it('should merge backend products with existing items correctly', () => {
            // Arrange: initial state with mixed products
            const existingProduct1: Product = {
                id: 1,
                title: 'Product 1',
                price: 10,
                description: 'Existing',
                category: 'cat1',
                image: 'img1.jpg'
            };

            const localProduct: Product = {
                id: 999,
                title: 'Local Only',
                price: 20,
                description: 'Not synced',
                category: 'cat2',
                image: 'img2.jpg'
            };

            const existingProduct2: Product = {
                id: 2,
                title: 'Product 2',
                price: 30,
                description: 'Existing',
                category: 'cat3',
                image: 'img3.jpg'
            };

            const initialState: ProductState = {
                items: [existingProduct1, localProduct, existingProduct2],
                loading: true,
                loaded: false,
                error: null
            };

            // Act: reload with backend products (including a new one)
            const newBackendProduct: Product = {
                id: 3,
                title: 'New Product',
                price: 40,
                description: 'New from backend',
                category: 'cat4',
                image: 'img4.jpg',
                rating: { rate: 5.0, count: 5 }
            };

            const updatedProduct1: Product = {
                id: 1,
                title: 'Product 1 Updated',
                price: 15,
                description: 'Updated',
                category: 'cat1',
                image: 'img1-new.jpg',
                rating: { rate: 4.5, count: 20 }
            };

            const action = productApi.loadProductsSuccess({
                products: [updatedProduct1, existingProduct2, newBackendProduct]
            });

            const newState = productFeature.reducer(initialState, action);

            // Assert: should have all products in correct order
            expect(newState.items).toHaveLength(4);
            // First the merged backend products (preserving existing instances)
            expect(newState.items[0]).toBe(existingProduct1); // preserved existing
            expect(newState.items[1]).toBe(existingProduct2); // preserved existing
            expect(newState.items[2]).toBe(newBackendProduct); // new from backend
            // Then the local products
            expect(newState.items[3]).toBe(localProduct); // retained local
            expect(newState.loading).toBe(false);
            expect(newState.loaded).toBe(true);
        });

        it('should handle empty backend response with local products', () => {
            // Arrange: initial state with only local products
            const localProduct1: Product = {
                id: 100,
                title: 'Local 1',
                price: 10,
                description: 'Local',
                category: 'general',
                image: 'local1.jpg'
            };

            const localProduct2: Product = {
                id: 200,
                title: 'Local 2',
                price: 20,
                description: 'Local',
                category: 'general',
                image: 'local2.jpg'
            };

            const initialState: ProductState = {
                items: [localProduct1, localProduct2],
                loading: true,
                loaded: false,
                error: null
            };

            // Act: reload with empty backend response
            const action = productApi.loadProductsSuccess({
                products: []
            });

            const newState = productFeature.reducer(initialState, action);

            // Assert: local products should be retained
            expect(newState.items).toHaveLength(2);
            expect(newState.items[0]).toBe(localProduct1);
            expect(newState.items[1]).toBe(localProduct2);
            expect(newState.loading).toBe(false);
            expect(newState.loaded).toBe(true);
        });

        it('should handle initial load with no existing items', () => {
            // Arrange: empty initial state
            const initialState: ProductState = {
                items: [],
                loading: true,
                loaded: false,
                error: null
            };

            // Act: first load with backend products
            const product1: Product = {
                id: 1,
                title: 'First Product',
                price: 100,
                description: 'Initial load',
                category: 'electronics',
                image: 'first.jpg',
                rating: { rate: 4.5, count: 10 }
            };

            const product2: Product = {
                id: 2,
                title: 'Second Product',
                price: 200,
                description: 'Initial load',
                category: 'electronics',
                image: 'second.jpg',
                rating: { rate: 4.0, count: 5 }
            };

            const action = productApi.loadProductsSuccess({
                products: [product1, product2]
            });

            const newState = productFeature.reducer(initialState, action);

            // Assert: products should be added
            expect(newState.items).toHaveLength(2);
            expect(newState.items[0]).toBe(product1);
            expect(newState.items[1]).toBe(product2);
            expect(newState.loading).toBe(false);
            expect(newState.loaded).toBe(true);
        });

        it('should handle products with duplicate IDs by preserving existing', () => {
            // Arrange: initial state with a product
            const existingProduct: Product = {
                id: 1,
                title: 'Original',
                price: 50,
                description: 'Original description',
                category: 'cat1',
                image: 'original.jpg'
            };

            const initialState: ProductState = {
                items: [existingProduct],
                loading: true,
                loaded: false,
                error: null
            };

            // Act: reload with same ID but different data
            const updatedProduct: Product = {
                id: 1,
                title: 'Updated',
                price: 100,
                description: 'Updated description',
                category: 'cat2',
                image: 'updated.jpg',
                rating: { rate: 5.0, count: 50 }
            };

            const action = productApi.loadProductsSuccess({
                products: [updatedProduct]
            });

            const newState = productFeature.reducer(initialState, action);

            // Assert: existing product instance should be preserved
            expect(newState.items).toHaveLength(1);
            expect(newState.items[0]).toBe(existingProduct);
            expect(newState.items[0].title).toBe('Original'); // not updated
        });
    });

    describe('other reducer actions', () => {
        it('should set loading state on loadProducts', () => {
            const initialState: ProductState = {
                items: [],
                loading: false,
                loaded: false,
                error: 'previous error'
            };

            const action = productApi.loadProducts();
            const newState = productFeature.reducer(initialState, action);

            expect(newState.loading).toBe(true);
            expect(newState.error).toBeNull();
        });

        it('should set error on loadProductsFailure', () => {
            const initialState: ProductState = {
                items: [],
                loading: true,
                loaded: false,
                error: null
            };

            const action = productApi.loadProductsFailure({ error: 'Network error' });
            const newState = productFeature.reducer(initialState, action);

            expect(newState.loading).toBe(false);
            expect(newState.loaded).toBe(true);
            expect(newState.error).toBe('Network error');
        });
    });
});
