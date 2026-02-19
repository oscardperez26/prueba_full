import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { timeout, catchError, throwError } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';


import { ProductsService } from '../../data-access/products.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './product-form.html',
  styleUrls: ['./product-form.scss'],
})
export class ProductForm implements OnInit {
  loading = false;
  saving = false;
  productId: number | null = null;

  form: FormGroup;

constructor(
  private readonly fb: FormBuilder,
  private readonly productsService: ProductsService,
  private readonly route: ActivatedRoute,
  private readonly router: Router,
  private readonly cdr: ChangeDetectorRef
) {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      description: [''],
      price: [null as number | null, [Validators.required, Validators.min(0.01)]],
      stock: [0, [Validators.required, Validators.min(0)]],
    });
  }

  //  getters para template acceder a controles del form de forma más limpia, ej: nameCtrl en vez de form.controls['name']
  get nameCtrl() { return this.form.controls['name']; }
  get priceCtrl() { return this.form.controls['price']; }
  get stockCtrl() { return this.form.controls['stock']; }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.productId = idParam ? Number(idParam) : null;

    if (this.productId) this.loadProduct(this.productId);
  }

  get isEdit(): boolean {
    return this.productId !== null;
  }

private loadProduct(id: number): void {
  this.loading = true;
  this.cdr.detectChanges();

  this.productsService.getById(id)
    .pipe(finalize(() => {
      this.loading = false;
      this.cdr.detectChanges(); //  asegura que se muestre el form
    }))
    .subscribe({
      next: (p) => {
        this.form.patchValue({
          name: p.name,
          description: p.description ?? '',
          price: Number(p.price),
          stock: p.stock,
        });
        this.cdr.detectChanges(); //  pinta valores del form ya que patchValue no los pinta automáticamente al ser async
      },
      error: (err) => {
        console.error(err);
        alert('No se pudo cargar el producto');
        this.router.navigate(['/products']);
      },
    });
}



  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = {
      name: String(this.nameCtrl.value ?? ''),
      description: (this.form.controls['description'].value as string) || null,
      price: Number(this.priceCtrl.value),
      stock: Number(this.stockCtrl.value),
    };

    this.saving = true;

    if (!this.isEdit) {
      this.productsService.create(payload).subscribe({
        next: () => {
          alert('Producto creado');
          this.saving = false;
          this.router.navigate(['/products']);
        },
        error: () => {
          alert('No se pudo crear el producto');
          this.saving = false;
        },
      });
      return;
    }

    this.productsService.update(this.productId!, payload).subscribe({
      next: () => {
        alert('Producto actualizado');
        this.saving = false;
        this.router.navigate(['/products']);
      },
      error: () => {
        alert('No se pudo actualizar el producto');
        this.saving = false;
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/products']);
  }
}
