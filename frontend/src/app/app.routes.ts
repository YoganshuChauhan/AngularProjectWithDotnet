import { Routes } from '@angular/router';
import { AddLocation } from './add-location/add-location';
import { Applications } from './applications/applications';
import { Details } from './details/details';
import { Home } from './home/home';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'Home — Homes Rental Listings',
  },
  {
    path: 'details/:id',
    component: Details,
    title: 'Property Details — Homes',
  },
  {
    path: 'manage/new',
    component: AddLocation,
    title: 'Add Listing — Homes',
  },
  {
    path: 'manage/edit/:id',
    component: AddLocation,
    title: 'Edit Listing — Homes',
  },
  {
    path: 'applications',
    component: Applications,
    title: 'Applications — Homes',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
