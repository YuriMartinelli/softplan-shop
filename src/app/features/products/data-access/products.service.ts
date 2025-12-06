import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Product, CreateProductDTO } from '../models/product.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProductsService {
    private readonly apiUrl = 'https://fakestoreapi.com/products';
    private readonly _http = inject(HttpClient);

    getAll(): Observable<Product[]> {
        return this._http.get<Product[]>(this.apiUrl);
    }

    getOne(id: number): Observable<Product> {
        return this._http.get<Product>(`${this.apiUrl}/${id}`);
    }

    create(product: CreateProductDTO): Observable<Product> {
        return this._http.post<Product>(this.apiUrl, product);
    }

    update(id: number, product: Partial<Product>): Observable<Product> {
        return this._http.put<Product>(`${this.apiUrl}/${id}`, product);
    }

    delete(id: number): Observable<void> {
        return this._http.delete<void>(`${this.apiUrl}/${id}`);
    }
}