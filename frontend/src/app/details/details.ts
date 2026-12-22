import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HousingService } from '../housing.service';
import { HousingLocationInfo } from '../housinglocation';

@Component({
  selector: 'app-details',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  template: `
    <div class="top-nav-row">
      <a class="back-link" [routerLink]="['/']">&lsaquo; Back to listings</a>
    </div>

    @if (loading()) {
      <p class="state-message" role="status">Loading property details…</p>
    } @else if (loadError()) {
      <div class="status-banner error" role="alert">
        {{ loadError() }}
      </div>
    } @else if (housingLocation(); as home) {
      <article class="details-layout">
        <div class="details-main">
          <div class="image-card">
            <img
              class="listing-photo"
              [src]="home.photo"
              [alt]="'Exterior photo of ' + home.name"
              crossorigin
            />
          </div>

          <section class="listing-description">
            <div class="heading-row">
              <div>
                <h1 class="listing-heading">{{ home.name }}</h1>
                <p class="listing-location">
                  <img src="/location-pin.svg" alt="" width="18" height="18" aria-hidden="true" />
                  <span>{{ home.city }}, {{ home.state }}</span>
                </p>
              </div>
              <div class="rent-tag">
                <span class="rent-amount">
                  {{ home.monthlyRent | currency : 'USD' : 'symbol' : '1.0-0' }}
                </span>
                <span class="rent-unit">per month</span>
              </div>
            </div>

            @if (home.description) {
              <p class="description-text">{{ home.description }}</p>
            }

            <div class="owner-actions">
              <a class="secondary" [routerLink]="['/manage/edit', home.id]">Edit Listing</a>
              <button
                type="button"
                class="danger"
                (click)="confirmDelete.set(!confirmDelete())"
              >
                Delete Listing
              </button>
            </div>

            @if (confirmDelete()) {
              <div class="confirm-box" role="region" aria-label="Confirm deletion">
                <p>
                  Delete <strong>{{ home.name }}</strong> and its
                  {{ home.applicationCount }} associated
                  {{ home.applicationCount === 1 ? 'application' : 'applications' }}?
                </p>
                <div class="confirm-buttons">
                  <button
                    type="button"
                    class="danger"
                    [disabled]="deleting()"
                    (click)="deleteListing(home.id)"
                  >
                    {{ deleting() ? 'Deleting…' : 'Confirm Delete' }}
                  </button>
                  <button type="button" class="secondary" (click)="confirmDelete.set(false)">
                    Cancel
                  </button>
                </div>
              </div>
            }
          </section>

          <section class="listing-features">
            <h2>About this housing location</h2>
            <dl class="feature-grid">
              <div>
                <dt>Units available</dt>
                <dd>{{ home.availableUnits }}</dd>
              </div>
              <div>
                <dt>Wi-Fi included</dt>
                <dd>{{ home.wifi ? 'Yes' : 'No' }}</dd>
              </div>
              <div>
                <dt>Laundry access</dt>
                <dd>{{ home.laundry ? 'Yes' : 'No' }}</dd>
              </div>
              <div>
                <dt>Submitted applications</dt>
                <dd>{{ home.applicationCount }}</dd>
              </div>
            </dl>
          </section>
        </div>

        <aside class="apply-card">
          <h2 id="apply-form-heading">Apply now to live here</h2>
          <p class="apply-subtitle">
            Your application is saved directly to the C# Entity Framework Core database.
          </p>

          @if (submitSuccess()) {
            <div class="status-banner success" role="status">
              {{ submitSuccess() }}
              <a class="inline-link" [routerLink]="['/applications']">View applications</a>
            </div>
          }

          @if (submitError()) {
            <div class="status-banner error" role="alert">
              {{ submitError() }}
            </div>
          }

          <form
            [formGroup]="applyForm"
            (ngSubmit)="submitApplication()"
            aria-labelledby="apply-form-heading"
            novalidate
          >
            <div class="field">
              <label for="first-name">First Name <span aria-hidden="true">*</span></label>
              <input
                id="first-name"
                type="text"
                formControlName="firstName"
                autocomplete="given-name"
                required
                [attr.aria-invalid]="showError('firstName') ? 'true' : 'false'"
                [attr.aria-describedby]="showError('firstName') ? 'first-name-error' : null"
              />
              @if (showError('firstName')) {
                <span id="first-name-error" class="error-msg">
                  Error: Please enter your first name.
                </span>
              }
            </div>

            <div class="field">
              <label for="last-name">Last Name <span aria-hidden="true">*</span></label>
              <input
                id="last-name"
                type="text"
                formControlName="lastName"
                autocomplete="family-name"
                required
                [attr.aria-invalid]="showError('lastName') ? 'true' : 'false'"
                [attr.aria-describedby]="showError('lastName') ? 'last-name-error' : null"
              />
              @if (showError('lastName')) {
                <span id="last-name-error" class="error-msg">
                  Error: Please enter your last name.
                </span>
              }
            </div>

            <div class="field">
              <label for="email">Email <span aria-hidden="true">*</span></label>
              <span id="email-hint" class="hint">Format: you@example.com</span>
              <input
                id="email"
                type="email"
                formControlName="email"
                autocomplete="email"
                autocorrect="off"
                autocapitalize="none"
                spellcheck="false"
                required
                [attr.aria-invalid]="showError('email') ? 'true' : 'false'"
                [attr.aria-describedby]="
                  showError('email') ? 'email-hint email-error' : 'email-hint'
                "
              />
              @if (showError('email')) {
                <span id="email-error" class="error-msg">
                  Error: Enter an email address in the format you@example.com.
                </span>
              }
            </div>

            <button type="submit" class="primary submit-btn" [disabled]="submitting()">
              {{ submitting() ? 'Submitting…' : 'Submit Application' }}
            </button>
          </form>
        </aside>
      </article>
    }
  `,
  styleUrl: './details.css',
})
export class Details implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly housingService = inject(HousingService);

  protected readonly housingLocation = signal<HousingLocationInfo | null>(null);
  protected readonly loading = signal(true);
  protected readonly loadError = signal('');
  protected readonly submitted = signal(false);
  protected readonly submitting = signal(false);
  protected readonly submitSuccess = signal('');
  protected readonly submitError = signal('');
  protected readonly confirmDelete = signal(false);
  protected readonly deleting = signal(false);

  protected readonly applyForm = new FormGroup({
    firstName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    lastName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(200)],
    }),
  });

  async ngOnInit(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id) || id <= 0) {
      this.loadError.set('Invalid housing location ID.');
      this.loading.set(false);
      return;
    }

    try {
      const location = await this.housingService.getHousingLocationById(id);
      this.housingLocation.set(location);
    } catch {
      this.loadError.set('Housing location not found or the C# API is unavailable.');
    } finally {
      this.loading.set(false);
    }
  }

  protected showError(controlName: 'firstName' | 'lastName' | 'email'): boolean {
    const control = this.applyForm.controls[controlName];
    return control.invalid && (control.touched || this.submitted());
  }

  async submitApplication(): Promise<void> {
    this.submitted.set(true);
    this.submitSuccess.set('');
    this.submitError.set('');

    if (this.applyForm.invalid) {
      this.applyForm.markAllAsTouched();
      return;
    }

    const location = this.housingLocation();
    if (!location) {
      return;
    }

    this.submitting.set(true);
    try {
      const created = await this.housingService.submitApplication({
        housingLocationId: location.id,
        firstName: this.applyForm.controls.firstName.value.trim(),
        lastName: this.applyForm.controls.lastName.value.trim(),
        email: this.applyForm.controls.email.value.trim(),
      });
      this.submitSuccess.set(
        `Application #${created.id} submitted for ${created.firstName} ${created.lastName}.`
      );
      this.housingLocation.set({
        ...location,
        applicationCount: location.applicationCount + 1,
      });
      this.applyForm.reset();
      this.submitted.set(false);
    } catch {
      this.submitError.set(
        'Failed to save application. Please verify the C# API is running and try again.'
      );
    } finally {
      this.submitting.set(false);
    }
  }

  async deleteListing(id: number): Promise<void> {
    this.deleting.set(true);
    try {
      await this.housingService.deleteLocation(id);
      await this.router.navigate(['/']);
    } catch {
      this.submitError.set('Could not delete listing. Please try again.');
      this.deleting.set(false);
    }
  }
}

