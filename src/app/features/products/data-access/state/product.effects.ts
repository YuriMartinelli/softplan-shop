import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ProductsService } from '../products.service';
import { ProductActions } from './product.actions';
import { catchError, map, mergeMap, of } from 'rxjs';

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
            mergeMap(({ id }) =>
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

    // Dica PRO: Você pode adicionar aqui Create e Update depois.
    // Fizemos Load e Delete para testar o fluxo primeiro.
}