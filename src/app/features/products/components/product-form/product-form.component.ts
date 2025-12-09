import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { take } from 'rxjs';

import { ProductActions } from '../../data-access/state/product.actions';
import { selectItems } from '../../data-access/state/product.reducer';
import { CreateProductDTO, Product } from '../../models/product.model';

const DEFAULT_CATEGORY = 'general';
const DEFAULT_IMAGE = 'https://placehold.co/600x400?text=Product';

@Component({
    selector: 'app-product-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './product-form.component.html',
    styleUrl: './product-form.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductFormComponent implements OnInit {
    private readonly store = inject(Store);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);
    private readonly fb = inject(NonNullableFormBuilder);
    private readonly destroyRef = inject(DestroyRef);
    private readonly actions$ = inject(Actions);

    private productId: number | null = null;
    private currentProduct: Product | null = null;
    imageLoadError = false;

    form = this.fb.group({
        title: this.fb.control<string>('', { validators: [Validators.required] }),
        price: this.fb.control<number>(0, { validators: [Validators.required, Validators.min(0.01)] }),
        description: this.fb.control<string>('', { validators: [Validators.required] }),
        image: this.fb.control<string>(DEFAULT_IMAGE, {
            validators: [
                Validators.required,
                Validators.pattern(/^https?:\/\/.+/)
            ]
        })
    });

    isEditMode = computed(() => this.productId !== null);

    ngOnInit(): void {
        const idParam = this.route.snapshot.paramMap.get('id');
        if (idParam) {
            const parsedId = Number(idParam);
            if (Number.isFinite(parsedId)) {
                this.productId = parsedId;
                this.patchFormFromStore(parsedId);
            } else {
                this.navigateToList();
            }
        }
    }

    onSubmit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        if (this.isEditMode()) {
            this.dispatchUpdate();
            this.waitForUpdateCompletion();
        } else {
            this.dispatchCreate();
            this.waitForCreateCompletion();
        }
    }

    onCancel(): void {
        this.navigateToList();
    }

    private dispatchCreate(): void {
        const { title, price, description, image } = this.form.getRawValue();
        const payload: CreateProductDTO = {
            title,
            price,
            description,
            category: DEFAULT_CATEGORY,
            image: image || DEFAULT_IMAGE
        };

        this.store.dispatch(ProductActions.productApi.createProduct({ product: payload }));
    }

    private dispatchUpdate(): void {
        if (this.productId === null) {
            return;
        }

        const { title, price, description, image } = this.form.getRawValue();
        const payload: Partial<Product> = {
            title,
            price,
            description,
            category: this.currentProduct?.category ?? DEFAULT_CATEGORY,
            image: image || this.currentProduct?.image || DEFAULT_IMAGE
        };

        this.store.dispatch(
            ProductActions.productApi.updateProduct({ id: this.productId, product: payload })
        );
    }

    private patchFormFromStore(id: number): void {
        this.store.select(selectItems)
            .pipe(take(1), takeUntilDestroyed(this.destroyRef))
            .subscribe((products) => {
                const product = products.find((p) => p.id === id);
                if (!product) {
                    this.navigateToList();
                    return;
                }

                this.currentProduct = product;
                this.form.patchValue({
                    title: product.title,
                    price: product.price,
                    description: product.description,
                    image: product.image
                });
            });
    }

    private navigateToList(): void {
        this.router.navigate(['/products']);
    }

    private waitForCreateCompletion(): void {
        this.actions$.pipe(
            ofType(
                ProductActions.productApi.createProductSuccess,
                ProductActions.productApi.createProductFailure
            ),
            take(1),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe((action) => {
            if (action.type === ProductActions.productApi.createProductSuccess.type) {
                this.navigateToList();
            }
            // On failure, stay on the form so the user can see any error messages
        });
    }

    private waitForUpdateCompletion(): void {
        this.actions$.pipe(
            ofType(
                ProductActions.productApi.updateProductSuccess,
                ProductActions.productApi.updateProductFailure
            ),
            take(1),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe((action) => {
            if (action.type === ProductActions.productApi.updateProductSuccess.type) {
                this.navigateToList();
            }
            // On failure, stay on the form so the user can see any error messages
        });
    }

    // Exposed for template readability
    get titleControl(): FormControl<string> {
        return this.form.controls.title;
    }

    get priceControl(): FormControl<number> {
        return this.form.controls.price;
    }

    get descriptionControl(): FormControl<string> {
        return this.form.controls.description;
    }

    get imageControl(): FormControl<string> {
        return this.form.controls.image;
    }
}
