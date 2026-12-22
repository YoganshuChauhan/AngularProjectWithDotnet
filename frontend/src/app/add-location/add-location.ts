import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HousingService } from '../housing.service';

@Component({
  selector: 'app-add-location',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="top-nav-row">
      <a class="back-link" [routerLink]="['/']">&lsaquo; Back to listings</a>
    </div>

    <section class="form-shell">
      <h1 id="manage-heading">
        {{ isEditMode() ? 'Edit Housing Listing' : 'Add New Housing Listing' }}
      </h1>
      <p class="subtitle">
        {{
          isEditMode()
            ? 'Update this property in the C# Entity Framework Core database.'
            : 'Create a new rental property stored in the C# Entity Framework Core database.'
        }}
      </p>

      @if (errorMessage()) {
        <div class="status-banner error" role="alert">
          {{ errorMessage() }}
        </div>
      }

      @if (loading()) {
        <p role="status">Loading listing details…</p>
      } @else {
        <form
          [formGroup]="locationForm"
          (ngSubmit)="saveListing()"
          aria-labelledby="manage-heading"
          novalidate
        >
          <div class="field">
            <label for="loc-name">Property Name <span aria-hidden="true">*</span></label>
            <input
              id="loc-name"
              type="text"
              formControlName="name"
              placeholder="e.g. Harbor View Residences"
              required
              [attr.aria-invalid]="showError('name') ? 'true' : 'false'"
            />
            @if (showError('name')) {
              <span class="error-msg">Error: Enter a property name (at least 2 characters).</span>
            }
          </div>

          <div class="row-two">
            <div class="field">
              <label for="loc-city">City <span aria-hidden="true">*</span></label>
              <input
                id="loc-city"
                type="text"
                formControlName="city"
                placeholder="e.g. Seattle"
                required
                [attr.aria-invalid]="showError('city') ? 'true' : 'false'"
              />
              @if (showError('city')) {
                <span class="error-msg">Error: Enter a valid city name.</span>
              }
            </div>

            <div class="field">
              <label for="loc-state">State <span aria-hidden="true">*</span></label>
              <input
                id="loc-state"
                type="text"
                formControlName="state"
                placeholder="e.g. WA"
                required
                [attr.aria-invalid]="showError('state') ? 'true' : 'false'"
              />
              @if (showError('state')) {
                <span class="error-msg">Error: Enter a state code or name.</span>
              }
            </div>
          </div>

          <div class="row-two">
            <div class="field">
              <label for="loc-rent">Monthly Rent (USD) <span aria-hidden="true">*</span></label>
              <input
                id="loc-rent"
                type="number"
                formControlName="monthlyRent"
                min="100"
                max="100000"
                required
                [attr.aria-invalid]="showError('monthlyRent') ? 'true' : 'false'"
              />
              @if (showError('monthlyRent')) {
                <span class="error-msg">Error: Rent must be between 100 and 100,000.</span>
              }
            </div>

            <div class="field">
              <label for="loc-units">Available Units <span aria-hidden="true">*</span></label>
              <input
                id="loc-units"
                type="number"
                formControlName="availableUnits"
                min="0"
                max="1000"
                required
                [attr.aria-invalid]="showError('availableUnits') ? 'true' : 'false'"
              />
              @if (showError('availableUnits')) {
                <span class="error-msg">Error: Units must be between 0 and 1,000.</span>
              }
            </div>
          </div>

          <div class="field">
            <label for="loc-photo">Photo URL <span aria-hidden="true">*</span></label>
            <span class="hint">Use an https:// image URL or choose a sample photo below.</span>
            <input
              id="loc-photo"
              type="url"
              formControlName="photo"
              autocorrect="off"
              autocapitalize="none"
              spellcheck="false"
              required
              [attr.aria-invalid]="showError('photo') ? 'true' : 'false'"
            />
            @if (showError('photo')) {
              <span class="error-msg">Error: Enter a valid URL starting with http:// or https://.</span>
            }

            <div class="sample-photos" aria-label="Sample photo presets">
              @for (preset of samplePhotos; track preset.url) {
                <button
                  type="button"
                  class="preset-btn"
                  (click)="locationForm.controls.photo.setValue(preset.url)"
                >
                  {{ preset.label }}
                </button>
              }
            </div>
          </div>

          @if (locationForm.controls.photo.valid && locationForm.controls.photo.value) {
            <figure class="preview-card">
              <img
                [src]="locationForm.controls.photo.value"
                alt="Preview of selected listing photo"
                crossorigin
              />
              <figcaption>Photo preview</figcaption>
            </figure>
          }

          <fieldset class="amenities-box">
            <legend>Included Amenities</legend>
            <label class="check-label">
              <input type="checkbox" formControlName="wifi" />
              <span>High-speed Wi-Fi</span>
            </label>
            <label class="check-label">
              <input type="checkbox" formControlName="laundry" />
              <span>Laundry facilities</span>
            </label>
          </fieldset>

          <div class="field">
            <label for="loc-desc">Description</label>
            <textarea
              id="loc-desc"
              rows="3"
              formControlName="description"
              placeholder="Highlight neighborhood perks, floor plan, or parking."
            ></textarea>
          </div>

          <div class="form-actions">
            <button type="submit" class="primary" [disabled]="saving()">
              {{
                saving()
                  ? 'Saving…'
                  : isEditMode()
                    ? 'Save Changes'
                    : 'Create Listing'
              }}
            </button>
            <a
              class="secondary"
              [routerLink]="isEditMode() ? ['/details', editingId()] : ['/']"
            >
              Cancel
            </a>
          </div>
        </form>
      }
    </section>
  `,
  styleUrl: './add-location.css',
})
export class AddLocation implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly housingService = inject(HousingService);

  private readonly defaultPhoto =
    'https://angular.dev/assets/images/tutorials/common/example-house.jpg';

  protected readonly samplePhotos = [
    {
      label: 'Classic House',
      url: 'https://angular.dev/assets/images/tutorials/common/example-house.jpg',
    },
    {
      label: 'Modern Loft',
      url: 'https://angular.dev/assets/images/tutorials/common/bernard-hermant-CLKGGwIBTaY-unsplash.jpg',
    },
    {
      label: 'Suburban Home',
      url: 'https://angular.dev/assets/images/tutorials/common/webaliser-_TPTXZd9mOo-unsplash.jpg',
    },
    {
      label: 'Garden Villa',
      url: 'https://angular.dev/assets/images/tutorials/common/r-architecture-JvQ0Q5IkeMM-unsplash.jpg',
    },
  ];

  protected readonly isEditMode = signal(false);
  protected readonly editingId = signal<number | null>(null);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly submitted = signal(false);
  protected readonly errorMessage = signal('');

  protected readonly locationForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(150)],
    }),
    city: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)],
    }),
    state: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(50)],
    }),
    photo: new FormControl(this.defaultPhoto, {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^https?:\/\/.+/)],
    }),
    availableUnits: new FormControl(1, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0), Validators.max(1000)],
    }),
    monthlyRent: new FormControl(1800, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(100), Validators.max(100000)],
    }),
    wifi: new FormControl(true, { nonNullable: true }),
    laundry: new FormControl(true, { nonNullable: true }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
  });

  async ngOnInit(): Promise<void> {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      return;
    }

    const id = Number(idParam);
    if (!Number.isFinite(id) || id <= 0) {
      this.errorMessage.set('Invalid listing ID.');
      return;
    }

    this.isEditMode.set(true);
    this.editingId.set(id);
    this.loading.set(true);
    try {
      const existing = await this.housingService.getHousingLocationById(id);
      this.locationForm.setValue({
        name: existing.name,
        city: existing.city,
        state: existing.state,
        photo: existing.photo,
        availableUnits: existing.availableUnits,
        monthlyRent: existing.monthlyRent,
        wifi: existing.wifi,
        laundry: existing.laundry,
        description: existing.description ?? '',
      });
    } catch {
      this.errorMessage.set('Could not load listing from the C# API.');
    } finally {
      this.loading.set(false);
    }
  }

  protected showError(
    controlName: 'name' | 'city' | 'state' | 'photo' | 'availableUnits' | 'monthlyRent'
  ): boolean {
    const control = this.locationForm.controls[controlName];
    return control.invalid && (control.touched || this.submitted());
  }

  async saveListing(): Promise<void> {
    this.submitted.set(true);
    this.errorMessage.set('');

    if (this.locationForm.invalid) {
      this.locationForm.markAllAsTouched();
      return;
    }

    const raw = this.locationForm.getRawValue();
    const payload = {
      name: raw.name.trim(),
      city: raw.city.trim(),
      state: raw.state.trim().toUpperCase(),
      photo: raw.photo.trim(),
      availableUnits: Number(raw.availableUnits),
      monthlyRent: Number(raw.monthlyRent),
      wifi: raw.wifi,
      laundry: raw.laundry,
      description: raw.description.trim(),
    };

    this.saving.set(true);
    try {
      const id = this.editingId();
      const saved =
        this.isEditMode() && id !== null
          ? await this.housingService.updateLocation(id, payload)
          : await this.housingService.createLocation(payload);
      await this.router.navigate(['/details', saved.id]);
    } catch {
      this.errorMessage.set(
        'Failed to save housing location. Make sure the C# API is running and check your inputs.'
      );
    } finally {
      this.saving.set(false);
    }
  }
}

