import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductsList } from './pages/products-list/products-list';
import { ProductForm } from './pages/product-form/product-form';

const routes: Routes = [
  { path: '', component: ProductsList },
  { path: 'new', component: ProductForm },
  { path: ':id/edit', component: ProductForm },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProductsRoutingModule { }
