import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'products',
    loadChildren: () =>
      import('../app/features/products/products-module').then((m) => m.ProductsModule), 
     // aqui se carga el modulo de productos  (lazy loading) 

  },
  { path: '', redirectTo: 'products', pathMatch: 'full' },
  { path: '**', redirectTo: 'products' },
];
