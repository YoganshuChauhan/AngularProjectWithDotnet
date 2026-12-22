export interface HousingLocationInfo {
  id: number;
  name: string;
  city: string;
  state: string;
  photo: string;
  availableUnits: number;
  wifi: boolean;
  laundry: boolean;
  monthlyRent: number;
  description: string;
  applicationCount: number;
}

export interface CreateOrUpdateLocationPayload {
  name: string;
  city: string;
  state: string;
  photo: string;
  availableUnits: number;
  wifi: boolean;
  laundry: boolean;
  monthlyRent: number;
  description: string;
}

export type ApplicationStatus = 'Pending' | 'Approved' | 'Rejected';

export interface RentalApplicationInfo {
  id: number;
  housingLocationId: number;
  housingLocationName: string;
  housingLocationCity: string;
  housingLocationState: string;
  firstName: string;
  lastName: string;
  email: string;
  status: ApplicationStatus;
  submittedAt: string;
}

export interface CreateApplicationPayload {
  housingLocationId: number;
  firstName: string;
  lastName: string;
  email: string;
}

