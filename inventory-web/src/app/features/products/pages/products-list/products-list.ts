import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ProductsService } from '../../data-access/products.service';
import { Product } from '../../../../core/models/product.model';
import { finalize } from 'rxjs/operators';
import { timeout, catchError, throwError } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';
/**
 * Pantalla: Lista de productos
 * Requisitos:
 * - Tabla para listar productos
 * - Botón eliminar con confirmación
 * - Mensajes de éxito/error
 */
@Component({
  selector: 'app-products-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './products-list.html',
  styleUrl: './products-list.scss',
})
export class ProductsList implements OnInit {
  products: Product[] = [];
  loading = false;
  error: string | null = null;

constructor(
  private readonly productsService: ProductsService,
  private readonly router: Router,
  private readonly cdr: ChangeDetectorRef
) {}

  ngOnInit(): void {
    this.load();
  }

load(): void {
  this.loading = true;
  this.error = null;
  this.cdr.detectChanges(); // pinta "Cargando..." inmediatamente

  this.productsService.getAll()
    .pipe(finalize(() => {
      this.loading = false;
      this.cdr.detectChanges(); //  asegura que se quite el loading y se pinte tabla aunque haya error
    }))
    .subscribe({
      next: (data) => {
        this.products = data;
        this.cdr.detectChanges(); //  pinta los datos sin esperar click en ordenar o paginar, ya que el subscribe es async y Angular no detecta cambios automáticamente al llegar los datos
      },
      error: (err) => {
        console.error(err);
        this.error = 'No se pudieron cargar los productos.';
        this.cdr.detectChanges();
      },
    });
}


  goNew(): void {
    this.router.navigate(['/products/new']);
  }

  goEdit(id: number): void {
    this.router.navigate(['/products', id, 'edit']);
  }

  remove(p: Product): void {
    const ok = confirm(`¿Seguro que deseas eliminar "${p.name}"?`);
    if (!ok) return;

    this.productsService.remove(p.id).subscribe({
      next: () => {
        alert('Producto eliminado');
        this.load();
      },
      error: () => alert('No se pudo eliminar el producto'),
    });
  }

  trackById(_: number, item: Product) {
    return item.id;
  }
  // Modelo simple de filtros por columna
filters = {
  id: '',
  name: '',
  description: '',
  priceMin: '',
  priceMax: '',
  stockMin: '',
  stockMax: '',
  createdFrom: '', // yyyy-mm-dd
  createdTo: '',   // yyyy-mm-dd
};

// Productos filtrados (sin tocar backend)
get filteredProducts(): Product[] {
  const f = this.filters;

  const id = f.id ? Number(f.id) : null;
  const name = f.name.trim().toLowerCase();
  const desc = f.description.trim().toLowerCase();

  const priceMin = f.priceMin ? Number(f.priceMin) : null;
  const priceMax = f.priceMax ? Number(f.priceMax) : null;

  const stockMin = f.stockMin ? Number(f.stockMin) : null;
  const stockMax = f.stockMax ? Number(f.stockMax) : null;

  const createdFrom = f.createdFrom ? new Date(f.createdFrom + 'T00:00:00') : null;
  const createdTo = f.createdTo ? new Date(f.createdTo + 'T23:59:59') : null;

  return this.products.filter((p) => {
    // id
    if (id !== null && p.id !== id) return false;

    // name
    if (name && !p.name.toLowerCase().includes(name)) return false;

    // description
    const pDesc = (p.description ?? '').toString().toLowerCase();
    if (desc && !pDesc.includes(desc)) return false;

    // price (viene como string del backend)
    const pPrice = Number(p.price);
    if (priceMin !== null && !(pPrice >= priceMin)) return false;
    if (priceMax !== null && !(pPrice <= priceMax)) return false;

    // stock
    if (stockMin !== null && !(p.stock >= stockMin)) return false;
    if (stockMax !== null && !(p.stock <= stockMax)) return false;

    // createdAt
    const pCreated = new Date(p.createdAt);
    if (createdFrom && pCreated < createdFrom) return false;
    if (createdTo && pCreated > createdTo) return false;

    return true;
  });
}

// Helpers para actualizar filtros desde el template
setFilter(key: keyof typeof this.filters, value: string) {
  this.filters = { ...this.filters, [key]: value };
}

resetFilters() {
  this.filters = {
    id: '',
    name: '',
    description: '',
    priceMin: '',
    priceMax: '',
    stockMin: '',
    stockMax: '',
    createdFrom: '',
    createdTo: '',
  };
}

}
