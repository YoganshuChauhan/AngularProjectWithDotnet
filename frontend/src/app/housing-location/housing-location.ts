import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HousingLocationInfo } from '../housinglocation';

@Component({
  selector: 'app-housing-location',
  imports: [CurrencyPipe, RouterLink],
  template: `
    <article class="listing-card">
      <div class="photo-wrap">
        <img
          class="listing-photo"
          [src]="housingLocation().photo"
          [alt]="'Exterior photo of ' + housingLocation().name"
          loading="lazy"
          crossorigin
        />
        <span class="rent-pill">
          {{ housingLocation().monthlyRent | currency : 'USD' : 'symbol' : '1.0-0' }}/mo
        </span>
      </div>

      <div class="card-body">
        <h2 class="listing-heading">{{ housingLocation().name }}</h2>

        <p class="listing-location">
          <img src="/location-pin.svg" alt="" width="16" height="16" aria-hidden="true" />
          <span>{{ housingLocation().city }}, {{ housingLocation().state }}</span>
        </p>

        <div class="meta-badges">
          <span
            class="badge"
            [class.success]="housingLocation().availableUnits > 0"
            [class.danger]="housingLocation().availableUnits === 0"
          >
            {{
              housingLocation().availableUnits > 0
                ? housingLocation().availableUnits + ' units open'
                : 'Waitlist'
            }}
          </span>

          @if (housingLocation().wifi) {
            <span class="badge neutral">Wi-Fi</span>
          }
          @if (housingLocation().laundry) {
            <span class="badge neutral">Laundry</span>
          }
        </div>

        <div class="card-footer">
          <span class="applicant-count">
            {{ housingLocation().applicationCount }}
            {{ housingLocation().applicationCount === 1 ? 'application' : 'applications' }}
          </span>
          <a class="learn-more" [routerLink]="['/details', housingLocation().id]">
            Learn More <span aria-hidden="true">&rsaquo;</span>
          </a>
        </div>
      </div>
    </article>
  `,
  styleUrl: './housing-location.css',
})
export class HousingLocation {
  housingLocation = input.required<HousingLocationInfo>();
}

