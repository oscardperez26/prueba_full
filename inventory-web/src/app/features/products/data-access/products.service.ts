import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environments';
import { Observable } from 'rxjs';
import { Product, CreateProductDto, UpdateProductDto } from '../../../core/models/product.model';

/**
 * Servicio encargado de consumir la API REST del backend (Nest).
 * Cumple requisito: uso obligatorio de HttpClient + servicios.
 */
@Injectable({ providedIn: 'root' }) //
export class ProductsService {
  
  private readonly baseUrl = `${environment.apiUrl}/products`;

  constructor(private readonly http: HttpClient) {}
// Cumple requisito: uso obligatorio de HttpClient + servicios.
getAll(): Observable<Product[]> {
  console.log('[ProductsService] GET', this.baseUrl);
  return this.http.get<Product[]>(this.baseUrl);
}
//
  getById(id: number): Observable<Product> { //
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }

  create(payload: CreateProductDto): Observable<Product> {
    return this.http.post<Product>(this.baseUrl, payload);
  }

  update(id: number, payload: UpdateProductDto): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/${id}`, payload);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
