import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  ApplicationStatus,
  CreateApplicationPayload,
  CreateOrUpdateLocationPayload,
  HousingLocationInfo,
  RentalApplicationInfo,
} from './housinglocation';

@Injectable({
  providedIn: 'root',
})
export class HousingService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = 'http://localhost:5000/api';

  getAllHousingLocations(filters?: {
    city?: string;
    wifi?: boolean;
    laundry?: boolean;
  }): Promise<HousingLocationInfo[]> {
    let params = new HttpParams();
    if (filters?.city?.trim()) {
      params = params.set('city', filters.city.trim());
    }
    if (filters?.wifi) {
      params = params.set('wifi', 'true');
    }
    if (filters?.laundry) {
      params = params.set('laundry', 'true');
    }
    return firstValueFrom(
      this.http.get<HousingLocationInfo[]>(`${this.apiBase}/locations`, { params })
    );
  }

  getHousingLocationById(id: number): Promise<HousingLocationInfo> {
    return firstValueFrom(
      this.http.get<HousingLocationInfo>(`${this.apiBase}/locations/${id}`)
    );
  }

  createLocation(payload: CreateOrUpdateLocationPayload): Promise<HousingLocationInfo> {
    return firstValueFrom(
      this.http.post<HousingLocationInfo>(`${this.apiBase}/locations`, payload)
    );
  }

  updateLocation(
    id: number,
    payload: CreateOrUpdateLocationPayload
  ): Promise<HousingLocationInfo> {
    return firstValueFrom(
      this.http.put<HousingLocationInfo>(`${this.apiBase}/locations/${id}`, payload)
    );
  }

  deleteLocation(id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.apiBase}/locations/${id}`));
  }

  getApplications(status?: string): Promise<RentalApplicationInfo[]> {
    let params = new HttpParams();
    if (status && status !== 'All') {
      params = params.set('status', status);
    }
    return firstValueFrom(
      this.http.get<RentalApplicationInfo[]>(`${this.apiBase}/applications`, { params })
    );
  }

  submitApplication(payload: CreateApplicationPayload): Promise<RentalApplicationInfo> {
    return firstValueFrom(
      this.http.post<RentalApplicationInfo>(`${this.apiBase}/applications`, payload)
    );
  }

  updateApplicationStatus(
    id: number,
    status: ApplicationStatus
  ): Promise<RentalApplicationInfo> {
    return firstValueFrom(
      this.http.patch<RentalApplicationInfo>(`${this.apiBase}/applications/${id}/status`, {
        status,
      })
    );
  }

  deleteApplication(id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.apiBase}/applications/${id}`));
  }
}

