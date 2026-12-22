import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HousingLocation } from '../housing-location/housing-location';
import { HousingService } from '../housing.service';
import { HousingLocationInfo } from '../housinglocation';

@Component({
  selector: 'app-home',
  imports: [FormsModule, RouterLink, HousingLocation],
  template: `
    <section class="hero">
      <div class="hero-copy">
        <h1>Find your next home</h1>
        <p>Browse live rental listings powered by ASP.NET Core 8 and Entity Framework Core.</p>
      </div>

      <div class="stats" aria-label="Database summary">
        <div class="stat-card">
          <span class="stat-value">{{ locationList().length }}</span>
          <span class="stat-label">Matching Listings</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ totalUnits() }}</span>
          <span class="stat-label">Available Units</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ totalApplications() }}</span>
          <span class="stat-label">Applications</span>
        </div>
      </div>
    </section>

    <search class="filter-bar">
      <form class="filter-form" (ngSubmit)="applyFilters()">
        <div class="search-field">
          <label for="city-filter">City, state, or property name</label>
          <input
            id="city-filter"
            name="city"
            type="search"
            placeholder="e.g. Chicago, Oakland, CA"
            [ngModel]="searchQuery()"
            (ngModelChange)="searchQuery.set($event)"
            autocorrect="off"
            spellcheck="false"
          />
        </div>

        <fieldset class="amenity-filters">
          <legend>Amenities</legend>
          <label class="checkbox-pill">
            <input
              type="checkbox"
              name="wifi"
              [ngModel]="wifiOnly()"
              (ngModelChange)="wifiOnly.set($event)"
            />
            <span>Wi-Fi</span>
          </label>
          <label class="checkbox-pill">
            <input
              type="checkbox"
              name="laundry"
              [ngModel]="laundryOnly()"
              (ngModelChange)="laundryOnly.set($event)"
            />
            <span>Laundry</span>
          </label>
        </fieldset>

        <div class="filter-actions">
          <button class="primary" type="submit">Search</button>
          <button class="secondary" type="button" (click)="resetFilters()">Reset</button>
        </div>
      </form>
    </search>

    @if (errorMessage()) {
      <div class="status-banner error" role="alert">
        {{ errorMessage() }}
      </div>
    }

    @if (loading()) {
      <p class="state-message" role="status">Loading housing locations from the database…</p>
    } @else if (locationList().length === 0) {
      <section class="empty-state">
        <h2>No matching homes found</h2>
        <p>Try clearing your filters or add a new housing location to the database.</p>
        <div class="empty-actions">
          <button class="secondary" type="button" (click)="resetFilters()">Show all homes</button>
          <a class="primary" [routerLink]="['/manage/new']">Add Listing</a>
        </div>
      </section>
    } @else {
      <section class="results" aria-label="Housing locations">
        @for (housingLocation of locationList(); track housingLocation.id) {
          <app-housing-location [housingLocation]="housingLocation" />
        }
      </section>
    }
  `,
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private readonly housingService = inject(HousingService);

  protected readonly locationList = signal<HousingLocationInfo[]>([]);
  protected readonly searchQuery = signal('');
  protected readonly wifiOnly = signal(false);
  protected readonly laundryOnly = signal(false);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal('');

  protected readonly totalUnits = computed(() =>
    this.locationList().reduce((sum, item) => sum + item.availableUnits, 0)
  );

  protected readonly totalApplications = computed(() =>
    this.locationList().reduce((sum, item) => sum + item.applicationCount, 0)
  );

  async ngOnInit(): Promise<void> {
    await this.loadLocations();
  }

  async applyFilters(): Promise<void> {
    await this.loadLocations();
  }

  async resetFilters(): Promise<void> {
    this.searchQuery.set('');
    this.wifiOnly.set(false);
    this.laundryOnly.set(false);
    await this.loadLocations();
  }

  private async loadLocations(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set('');
    try {
      const results = await this.housingService.getAllHousingLocations({
        city: this.searchQuery(),
        wifi: this.wifiOnly(),
        laundry: this.laundryOnly(),
      });
      this.locationList.set(results);
    } catch {
      this.locationList.set([]);
      this.errorMessage.set(
        'Could not load housing locations from the C# API (http://localhost:5000). Make sure the backend is running.'
      );
    } finally {
      this.loading.set(false);
    }
  }
}

