import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HousingService } from '../housing.service';
import { ApplicationStatus, RentalApplicationInfo } from '../housinglocation';

@Component({
  selector: 'app-applications',
  imports: [DatePipe, RouterLink],
  template: `
    <section class="page-head">
      <div>
        <h1>Rental Applications</h1>
        <p>Live applications retrieved from the C# ASP.NET Core &amp; Entity Framework Core database.</p>
      </div>

      <div class="status-filters" role="group" aria-label="Filter applications by status">
        @for (option of statusOptions; track option) {
          <button
            type="button"
            class="chip"
            [class.active]="selectedStatus() === option"
            [attr.aria-pressed]="selectedStatus() === option"
            (click)="selectStatus(option)"
          >
            {{ option }}
          </button>
        }
      </div>
    </section>

    @if (feedbackMessage()) {
      <div class="status-banner success" role="status">
        {{ feedbackMessage() }}
      </div>
    }

    @if (errorMessage()) {
      <div class="status-banner error" role="alert">
        {{ errorMessage() }}
      </div>
    }

    @if (loading()) {
      <p class="state-message" role="status">Loading applications from the database…</p>
    } @else if (applications().length === 0) {
      <section class="empty-state">
        <h2>No applications found</h2>
        <p>
          {{
            selectedStatus() === 'All'
              ? 'Submit an application from any housing listing detail page to see it here.'
              : 'No applications match the selected status filter.'
          }}
        </p>
        <a class="primary" [routerLink]="['/']">Browse Listings</a>
      </section>
    } @else {
      <div
        tabindex="0"
        role="region"
        aria-labelledby="applications-table-caption"
        class="table-wrapper"
      >
        <table>
          <caption id="applications-table-caption" class="visually-hidden">
            Submitted rental applications
          </caption>
          <thead>
            <tr>
              <th scope="col">Applicant</th>
              <th scope="col">Email</th>
              <th scope="col">Property</th>
              <th scope="col">Submitted</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (app of applications(); track app.id) {
              <tr>
                <th scope="row">{{ app.firstName }} {{ app.lastName }}</th>
                <td>
                  <a [href]="'mailto:' + app.email">{{ app.email }}</a>
                </td>
                <td>
                  <a class="property-link" [routerLink]="['/details', app.housingLocationId]">
                    {{ app.housingLocationName }}
                  </a>
                  <span class="sub-location">
                    {{ app.housingLocationCity }}, {{ app.housingLocationState }}
                  </span>
                </td>
                <td>{{ app.submittedAt | date : 'mediumDate' }}</td>
                <td>
                  <span
                    class="badge"
                    [class.success]="app.status === 'Approved'"
                    [class.warning]="app.status === 'Pending'"
                    [class.danger]="app.status === 'Rejected'"
                  >
                    {{ app.status }}
                  </span>
                </td>
                <td>
                  <div class="action-buttons">
                    @if (app.status !== 'Approved') {
                      <button
                        type="button"
                        class="btn-sm approve"
                        (click)="changeStatus(app, 'Approved')"
                      >
                        Approve
                      </button>
                    }
                    @if (app.status !== 'Rejected') {
                      <button
                        type="button"
                        class="btn-sm reject"
                        (click)="changeStatus(app, 'Rejected')"
                      >
                        Reject
                      </button>
                    }
                    @if (app.status !== 'Pending') {
                      <button
                        type="button"
                        class="btn-sm neutral"
                        (click)="changeStatus(app, 'Pending')"
                      >
                        Reset
                      </button>
                    }
                    <button
                      type="button"
                      class="btn-sm delete"
                      (click)="removeApplication(app)"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styleUrl: './applications.css',
})
export class Applications implements OnInit {
  private readonly housingService = inject(HousingService);

  protected readonly statusOptions = ['All', 'Pending', 'Approved', 'Rejected'] as const;
  protected readonly selectedStatus = signal<string>('All');
  protected readonly applications = signal<RentalApplicationInfo[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal('');
  protected readonly feedbackMessage = signal('');

  async ngOnInit(): Promise<void> {
    await this.loadApplications();
  }

  async selectStatus(status: string): Promise<void> {
    this.selectedStatus.set(status);
    this.feedbackMessage.set('');
    await this.loadApplications();
  }

  async changeStatus(app: RentalApplicationInfo, status: ApplicationStatus): Promise<void> {
    this.errorMessage.set('');
    this.feedbackMessage.set('');
    try {
      const updated = await this.housingService.updateApplicationStatus(app.id, status);
      this.applications.update((list) =>
        list
          .map((item) => (item.id === updated.id ? updated : item))
          .filter(
            (item) => this.selectedStatus() === 'All' || item.status === this.selectedStatus()
          )
      );
      this.feedbackMessage.set(
        `Updated ${updated.firstName} ${updated.lastName}'s application to ${updated.status}.`
      );
    } catch {
      this.errorMessage.set('Could not update application status.');
    }
  }

  async removeApplication(app: RentalApplicationInfo): Promise<void> {
    this.errorMessage.set('');
    this.feedbackMessage.set('');
    try {
      await this.housingService.deleteApplication(app.id);
      this.applications.update((list) => list.filter((item) => item.id !== app.id));
      this.feedbackMessage.set(
        `Deleted application for ${app.firstName} ${app.lastName}.`
      );
    } catch {
      this.errorMessage.set('Could not delete application.');
    }
  }

  private async loadApplications(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set('');
    try {
      const data = await this.housingService.getApplications(this.selectedStatus());
      this.applications.set(data);
    } catch {
      this.applications.set([]);
      this.errorMessage.set(
        'Could not load applications from the C# API (http://localhost:5000). Make sure the backend is running.'
      );
    } finally {
      this.loading.set(false);
    }
  }
}

