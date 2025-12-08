import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ProductsService } from '../products.service';
import { ProductActions } from './product.actions';
import { catchError, exhaustMap, map, mergeMap, of } from 'rxjs';

@Injectable()
export class ProductEffects {
    private readonly actions$ = inject(Actions);
    private readonly productsService = inject(ProductsService);

    private readonly api = ProductActions.productApi;

    loadProducts$ = createEffect(() =>
        this.actions$.pipe(
            ofType(this.api.loadProducts),
            mergeMap(() =>
                this.productsService.getAll().pipe(
                    map((products) => this.api.loadProductsSuccess({ products })),
                    catchError((error) =>
                        of(this.api.loadProductsFailure({ error: error.message }))
                    )
                )
            )
        )
    );

    deleteProduct$ = createEffect(() =>
        this.actions$.pipe(
            ofType(this.api.deleteProduct),
            exhaustMap(({ id }) =>
                this.productsService.delete(id).pipe(
                    // Note: Passamos o ID de volta para saber qual remover do estado
                    map(() => this.api.deleteProductSuccess({ id })),
                    catchError((error) =>
                        of(this.api.deleteProductFailure({ error: error.message }))
                    )
                )
            )
        )
    );

    createProduct$ = createEffect(() =>
        this.actions$.pipe(
            ofType(this.api.createProduct),
            exhaustMap(({ product }) =>
                this.productsService.create(product).pipe(
                    map((created) => this.api.createProductSuccess({ product: created })),
                    catchError((error) =>
                        of(this.api.createProductFailure({ error: error.message }))
                    )
                )
            )
        )
    );

    updateProduct$ = createEffect(() =>
        this.actions$.pipe(
            ofType(this.api.updateProduct),
            exhaustMap(({ id, product }) =>
                this.productsService.update(id, product).pipe(
                    map((updated) => this.api.updateProductSuccess({ product: updated })),
                    catchError((error) =>
                        of(this.api.updateProductFailure({ error: error.message }))
                    )
                )
            )
        )
    );
}