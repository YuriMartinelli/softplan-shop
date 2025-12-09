import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, ReplaySubject } from 'rxjs';

import { ProductFormComponent } from './product-form.component';
import { ProductActions } from '../../data-access/state/product.actions';
import { Product } from '../../models/product.model';

const navigateSpy = () => jest.fn();

describe('ProductFormComponent', () => {
    let fixture: ComponentFixture<ProductFormComponent>;
    let component: ProductFormComponent;
    let store: MockStore;
    let router: { navigate: jasmine.Spy };
    let actions$: ReplaySubject<unknown>;

    const baseState = {
        products: { items: [] as Product[], loading: false, loaded: false, error: null }
    };

    const setup = async (routeParams: Record<string, unknown> = {}, stateOverride?: Partial<typeof baseState>) => {
        actions$ = new ReplaySubject(1);
        
        await TestBed.configureTestingModule({
            imports: [ProductFormComponent],
            providers: [
                provideMockStore({ initialState: { ...baseState, ...stateOverride } }),
                provideMockActions(() => actions$),
                { provide: Router, useValue: { navigate: navigateSpy() } },
                { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap(routeParams) } } }
            ]
        }).compileComponents();

        store = TestBed.inject(MockStore);
        router = TestBed.inject(Router) as unknown as { navigate: jasmine.Spy };

        fixture = TestBed.createComponent(ProductFormComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    };

    it('should create', async () => {
        await setup();
        expect(component).toBeTruthy();
    });

    it('should dispatch createProduct and navigate back on submit (create mode)', async () => {
        await setup();
        const dispatched: unknown[] = [];
        store.dispatch = ((action: unknown) => {
            dispatched.push(action);
            return action;
        }) as unknown as typeof store.dispatch;

        component.form.setValue({ title: 'Produto X', price: 99.9, description: 'Detalhe', image: 'https://img/x.png' });
        component.onSubmit();

        expect(dispatched).toContainEqual(
            ProductActions.productApi.createProduct({
                product: {
                    title: 'Produto X',
                    price: 99.9,
                    description: 'Detalhe',
                    category: 'general',
                    image: 'https://img/x.png'
                }
            })
        );
        
        // Navigation should not happen immediately
        expect(router.navigate).not.toHaveBeenCalled();
        
        // Simulate success action
        actions$.next(ProductActions.productApi.createProductSuccess({ 
            product: { 
                id: 1, 
                title: 'Produto X', 
                price: 99.9, 
                description: 'Detalhe', 
                category: 'general', 
                image: 'https://img/x.png' 
            } 
        }));
        
        // Now navigation should happen
        expect(router.navigate).toHaveBeenCalledWith(['/products']);
    });

    it('should patch form with existing product and dispatch update', async () => {
        const product: Product = {
            id: 1,
            title: 'Notebook',
            price: 3500,
            description: 'Potente',
            category: 'tech',
            image: 'img'
        };

        await setup({ id: 1 }, { products: { items: [product], loading: false, loaded: true, error: null } });

        expect(component.form.value).toEqual({
            title: 'Notebook',
            price: 3500,
            description: 'Potente',
            image: 'img'
        });

        const dispatched: unknown[] = [];
        store.dispatch = ((action: unknown) => {
            dispatched.push(action);
            return action;
        }) as unknown as typeof store.dispatch;

        component.form.patchValue({ price: 3600, image: 'img2' });
        component.onSubmit();

        expect(dispatched).toContainEqual(
            ProductActions.productApi.updateProduct({ id: 1, product: { title: 'Notebook', price: 3600, description: 'Potente', category: 'tech', image: 'img2' } })
        );
        
        // Navigation should not happen immediately
        expect(router.navigate).not.toHaveBeenCalled();
        
        // Simulate success action
        actions$.next(ProductActions.productApi.updateProductSuccess({ 
            product: { 
                id: 1, 
                title: 'Notebook', 
                price: 3600, 
                description: 'Potente', 
                category: 'tech', 
                image: 'img2' 
            } 
        }));
        
        // Now navigation should happen
        expect(router.navigate).toHaveBeenCalledWith(['/products']);
    });

    it('should navigate away if product is missing in edit mode', async () => {
        await setup({ id: 999 }, { products: { items: [], loading: false, loaded: true, error: null } });
        expect(router.navigate).toHaveBeenCalledWith(['/products']);
    });

    it('should not navigate on create failure', async () => {
        await setup();
        const dispatched: unknown[] = [];
        store.dispatch = ((action: unknown) => {
            dispatched.push(action);
            return action;
        }) as unknown as typeof store.dispatch;

        component.form.setValue({ title: 'Produto X', price: 99.9, description: 'Detalhe', image: 'https://img/x.png' });
        component.onSubmit();

        expect(dispatched).toContainEqual(
            ProductActions.productApi.createProduct({
                product: {
                    title: 'Produto X',
                    price: 99.9,
                    description: 'Detalhe',
                    category: 'general',
                    image: 'https://img/x.png'
                }
            })
        );
        
        // Navigation should not happen immediately
        expect(router.navigate).not.toHaveBeenCalled();
        
        // Simulate failure action
        actions$.next(ProductActions.productApi.createProductFailure({ error: 'Network error' }));
        
        // Navigation should still not happen
        expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should not navigate on update failure', async () => {
        const product: Product = {
            id: 1,
            title: 'Notebook',
            price: 3500,
            description: 'Potente',
            category: 'tech',
            image: 'img'
        };

        await setup({ id: 1 }, { products: { items: [product], loading: false, loaded: true, error: null } });

        const dispatched: unknown[] = [];
        store.dispatch = ((action: unknown) => {
            dispatched.push(action);
            return action;
        }) as unknown as typeof store.dispatch;

        component.form.patchValue({ price: 3600 });
        component.onSubmit();

        expect(dispatched).toContainEqual(
            ProductActions.productApi.updateProduct({ id: 1, product: { title: 'Notebook', price: 3600, description: 'Potente', category: 'tech', image: 'img' } })
        );
        
        // Navigation should not happen immediately
        expect(router.navigate).not.toHaveBeenCalled();
        
        // Simulate failure action
        actions$.next(ProductActions.productApi.updateProductFailure({ error: 'Network error' }));
        
        // Navigation should still not happen
        expect(router.navigate).not.toHaveBeenCalled();
    });
});
