# Homes Rental App (Angular + C# ASP.NET Core 8 & Entity Framework Core)

Full-stack completion of the **Your First Angular App** tutorial (Lessons 1–14), upgraded from static arrays / `json-server` to a real **C# ASP.NET Core 8 Web API** backed by an **Entity Framework Core + SQLite** relational database.

## Architecture

- **`backend/HomesApi`** — C# ASP.NET Core 8 Web API with Entity Framework Core
  - `Models/HousingLocation.cs` — Property entity
  - `Models/RentalApplication.cs` — Rental application entity (foreign key to `HousingLocation`)
  - `Data/HomesDbContext.cs` — EF Core `DbContext`, Fluent API configuration, and seeded sample data (all 10 homes from the tutorial + 2 sample applications)
  - `Migrations/` — EF Core migrations (`InitialCreate`), automatically applied on startup
  - `Controllers/LocationsController.cs` — Full CRUD & filtering (`GET`, `POST`, `PUT`, `DELETE /api/locations`)
  - `Controllers/ApplicationsController.cs` — Application listing, submission, status updates, and deletion (`GET`, `POST`, `PATCH`, `DELETE /api/applications`)
  - Swagger UI available in Development at `http://localhost:5000/swagger`

- **`frontend/`** — Angular standalone frontend with **6 components**
  1. `App` (`src/app/app.ts`) — Application shell, header navigation bar with active-page indicator, and `<router-outlet />`
  2. `Home` (`src/app/home/home.ts`) — Search/filter catalog (city/state/name, Wi-Fi, Laundry), live database summary stats, and listing grid
  3. `HousingLocation` (`src/app/housing-location/housing-location.ts`) — Reusable listing card component receiving `input.required<HousingLocationInfo>()`
  4. `Details` (`src/app/details/details.ts`) — Route-parameter detail view (`/details/:id`) with Edit/Delete actions and a Reactive Form that submits applications to EF Core (`POST /api/applications`)
  5. `AddLocation` (`src/app/add-location/add-location.ts`) — Reactive Form component for creating (`/manage/new`) and editing (`/manage/edit/:id`) housing listings in the database
  6. `Applications` (`src/app/applications/applications.ts`) — Responsive data table displaying submitted rental applications joined with their housing location, with status filters, Approve/Reject/Pending updates, and Delete actions

## Prerequisites

- **Node.js** (v20+ / v22+ / v24+ LTS) & npm
- **.NET 8 SDK** (`dotnet --version`)

> If `.NET 8 SDK` was installed locally to `%LOCALAPPDATA%\Microsoft\dotnet`, add it to your session PATH before running `dotnet`:
> ```powershell
> $env:PATH = "$env:LOCALAPPDATA\Microsoft\dotnet;$env:PATH"
> ```

## Running the Project

### 1. Start the C# EF Core Backend (`http://localhost:5000`)

```powershell
cd backend\HomesApi
dotnet restore
dotnet run
```

On first launch, `HomesDbContext` automatically applies the EF Core migration, creates `homes.db`, and seeds all 10 housing locations and 2 sample applications.

### 2. Start the Angular Frontend (`http://localhost:4200`)

In a second terminal:

```powershell
cd frontend
npm install
npm start
```

Open **http://localhost:4200** in your browser.

## Switching to SQL Server (Optional)

To switch from SQLite to SQL Server or SQL Server LocalDB:
1. Install `Microsoft.EntityFrameworkCore.SqlServer` in `HomesApi.csproj`.
2. Replace `options.UseSqlite(connectionString)` with `options.UseSqlServer(connectionString)` in `Program.cs`.
3. Update `ConnectionStrings:DefaultConnection` in `appsettings.json`.
4. Regenerate migrations (`dotnet ef migrations add InitialCreate`) and run `dotnet ef database update`.

## API Endpoints

| Method | Route | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/locations?city=&wifi=&laundry=` | List/filter housing locations with application count |
| `GET` | `/api/locations/{id}` | Get a single housing location |
| `POST` | `/api/locations` | Create a new housing location |
| `PUT` | `/api/locations/{id}` | Update an existing housing location |
| `DELETE` | `/api/locations/{id}` | Delete a housing location (cascades to applications) |
| `GET` | `/api/applications?status=&locationId=` | List rental applications with property details |
| `GET` | `/api/applications/{id}` | Get a single rental application |
| `POST` | `/api/applications` | Submit a new rental application |
| `PATCH` | `/api/applications/{id}/status` | Update status (`Pending`, `Approved`, `Rejected`) |
| `DELETE` | `/api/applications/{id}` | Delete a rental application |

