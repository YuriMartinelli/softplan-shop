import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, throwError } from 'rxjs';
import { ProductEffects } from './product.effects';
import { ProductsService } from '../products.service';
import { ProductActions } from './product.actions';
import { Product, CreateProductDTO } from '../../models/product.model';

describe('ProductEffects', () => {
  let actions$: Observable<any>;
  let effects: ProductEffects;
  let productsService: jest.Mocked<ProductsService>;

  const mockProduct: Product = {
    id: 1,
    title: 'Test Product',
    price: 99.99,
    description: 'Test Description',
    category: 'Test Category',
    image: 'https://example.com/image.jpg',
    rating: {
      rate: 4.5,
      count: 100,
    },
  };

  const mockCreateProductDTO: CreateProductDTO = {
    title: 'New Product',
    price: 49.99,
    description: 'New Description',
    category: 'New Category',
    image: 'https://example.com/new-image.jpg',
  };

  beforeEach(() => {
    const productsServiceMock = {
      create: jest.fn(),
      update: jest.fn(),
      getAll: jest.fn(),
      getOne: jest.fn(),
      delete: jest.fn(),
    } as any;

    TestBed.configureTestingModule({
      providers: [
        ProductEffects,
        provideMockActions(() => actions$),
        { provide: ProductsService, useValue: productsServiceMock },
      ],
    });

    effects = TestBed.inject(ProductEffects);
    productsService = TestBed.inject(ProductsService) as jest.Mocked<ProductsService>;
  });

  describe('createProduct$', () => {
    it('should return createProductSuccess action on successful product creation', (done) => {
      const action = ProductActions.productApi.createProduct({ product: mockCreateProductDTO });
      const outcome = ProductActions.productApi.createProductSuccess({ product: mockProduct });

      actions$ = of(action);
      productsService.create.mockReturnValue(of(mockProduct));

      effects.createProduct$.subscribe((result) => {
        expect(result).toEqual(outcome);
        expect(productsService.create).toHaveBeenCalledWith(mockCreateProductDTO);
        done();
      });
    });

    it('should return createProductFailure action on failed product creation', (done) => {
      const error = new Error('Failed to create product');
      const action = ProductActions.productApi.createProduct({ product: mockCreateProductDTO });
      const outcome = ProductActions.productApi.createProductFailure({
        error: 'Failed to create product',
      });

      actions$ = of(action);
      productsService.create.mockReturnValue(throwError(() => error));

      effects.createProduct$.subscribe((result) => {
        expect(result).toEqual(outcome);
        expect(productsService.create).toHaveBeenCalledWith(mockCreateProductDTO);
        done();
      });
    });

    it('should handle network errors during product creation', (done) => {
      const error = new Error('Network error');
      const action = ProductActions.productApi.createProduct({ product: mockCreateProductDTO });
      const outcome = ProductActions.productApi.createProductFailure({
        error: 'Network error',
      });

      actions$ = of(action);
      productsService.create.mockReturnValue(throwError(() => error));

      effects.createProduct$.subscribe((result) => {
        expect(result).toEqual(outcome);
        done();
      });
    });
  });

  describe('updateProduct$', () => {
    it('should return updateProductSuccess action on successful product update', (done) => {
      const updatedProduct = { ...mockProduct, title: 'Updated Title' };
      const productUpdate: Partial<Product> = { title: 'Updated Title' };
      const action = ProductActions.productApi.updateProduct({
        id: mockProduct.id,
        product: productUpdate,
      });
      const outcome = ProductActions.productApi.updateProductSuccess({
        product: updatedProduct,
      });

      actions$ = of(action);
      productsService.update.mockReturnValue(of(updatedProduct));

      effects.updateProduct$.subscribe((result) => {
        expect(result).toEqual(outcome);
        expect(productsService.update).toHaveBeenCalledWith(mockProduct.id, productUpdate);
        done();
      });
    });

    it('should return updateProductFailure action on failed product update', (done) => {
      const error = new Error('Failed to update product');
      const productUpdate: Partial<Product> = { title: 'Updated Title' };
      const action = ProductActions.productApi.updateProduct({
        id: mockProduct.id,
        product: productUpdate,
      });
      const outcome = ProductActions.productApi.updateProductFailure({
        error: 'Failed to update product',
      });

      actions$ = of(action);
      productsService.update.mockReturnValue(throwError(() => error));

      effects.updateProduct$.subscribe((result) => {
        expect(result).toEqual(outcome);
        expect(productsService.update).toHaveBeenCalledWith(mockProduct.id, productUpdate);
        done();
      });
    });

    it('should handle network errors during product update', (done) => {
      const error = new Error('Network timeout');
      const productUpdate: Partial<Product> = { price: 79.99 };
      const action = ProductActions.productApi.updateProduct({
        id: mockProduct.id,
        product: productUpdate,
      });
      const outcome = ProductActions.productApi.updateProductFailure({
        error: 'Network timeout',
      });

      actions$ = of(action);
      productsService.update.mockReturnValue(throwError(() => error));

      effects.updateProduct$.subscribe((result) => {
        expect(result).toEqual(outcome);
        done();
      });
    });

    it('should handle partial product updates correctly', (done) => {
      const partialUpdate: Partial<Product> = {
        price: 59.99,
        description: 'Updated description',
      };
      const updatedProduct = { ...mockProduct, ...partialUpdate };
      const action = ProductActions.productApi.updateProduct({
        id: mockProduct.id,
        product: partialUpdate,
      });
      const outcome = ProductActions.productApi.updateProductSuccess({
        product: updatedProduct,
      });

      actions$ = of(action);
      productsService.update.mockReturnValue(of(updatedProduct));

      effects.updateProduct$.subscribe((result) => {
        expect(result).toEqual(outcome);
        expect(productsService.update).toHaveBeenCalledWith(mockProduct.id, partialUpdate);
        done();
      });
    });
  });
});
