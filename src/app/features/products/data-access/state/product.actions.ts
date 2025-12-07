import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Product, CreateProductDTO } from '../../models/product.model';

export class ProductActions {
    static readonly productApi = createActionGroup({
        source: 'Product API',
        events: {
            'Load Products': emptyProps(),
            'Load Products Success': props<{ products: Product[] }>(),
            'Load Products Failure': props<{ error: string }>(),

            'Create Product': props<{ product: CreateProductDTO }>(),
            'Create Product Success': props<{ product: Product }>(),
            'Create Product Failure': props<{ error: string }>(),

            'Update Product': props<{ id: number; product: Partial<Product> }>(),
            'Update Product Success': props<{ product: Product }>(),
            'Update Product Failure': props<{ error: string }>(),

            'Delete Product': props<{ id: number }>(),
            'Delete Product Success': props<{ id: number }>(),
            'Delete Product Failure': props<{ error: string }>(),
        },
    });
}