using HomesApi.Models;
using Microsoft.EntityFrameworkCore;

namespace HomesApi.Data;

public class HomesDbContext(DbContextOptions<HomesDbContext> options) : DbContext(options)
{
    private const string BasePhotoUrl = "https://angular.dev/assets/images/tutorials/common";

    public DbSet<HousingLocation> HousingLocations => Set<HousingLocation>();
    public DbSet<RentalApplication> RentalApplications => Set<RentalApplication>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<HousingLocation>(entity =>
        {
            entity.ToTable("HousingLocations");
            entity.HasKey(h => h.Id);
            entity.Property(h => h.Name).IsRequired().HasMaxLength(150);
            entity.Property(h => h.City).IsRequired().HasMaxLength(100);
            entity.Property(h => h.State).IsRequired().HasMaxLength(50);
            entity.Property(h => h.Photo).IsRequired().HasMaxLength(500);
            entity.Property(h => h.MonthlyRent).HasPrecision(10, 2);
            entity.Property(h => h.Description).HasMaxLength(1000);
            entity.HasIndex(h => h.City);
        });

        modelBuilder.Entity<RentalApplication>(entity =>
        {
            entity.ToTable("RentalApplications");
            entity.HasKey(a => a.Id);
            entity.Property(a => a.FirstName).IsRequired().HasMaxLength(100);
            entity.Property(a => a.LastName).IsRequired().HasMaxLength(100);
            entity.Property(a => a.Email).IsRequired().HasMaxLength(200);
            entity.Property(a => a.Status).IsRequired().HasMaxLength(30).HasDefaultValue(ApplicationStatuses.Pending);
            entity.HasIndex(a => a.HousingLocationId);

            entity.HasOne(a => a.HousingLocation)
                .WithMany(h => h.Applications)
                .HasForeignKey(a => a.HousingLocationId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<HousingLocation>().HasData(
            new HousingLocation
            {
                Id = 1,
                Name = "Acme Fresh Start Housing",
                City = "Chicago",
                State = "IL",
                Photo = $"{BasePhotoUrl}/bernard-hermant-CLKGGwIBTaY-unsplash.jpg",
                AvailableUnits = 4,
                Wifi = true,
                Laundry = true,
                MonthlyRent = 1850m,
                Description = "Modern bright apartments with high-speed Wi-Fi and in-unit laundry near downtown transit."
            },
            new HousingLocation
            {
                Id = 2,
                Name = "A113 Transitional Housing",
                City = "Santa Monica",
                State = "CA",
                Photo = $"{BasePhotoUrl}/brandon-griggs-wR11KBaB86U-unsplash.jpg",
                AvailableUnits = 0,
                Wifi = false,
                Laundry = true,
                MonthlyRent = 2400m,
                Description = "Coastal living community featuring shared laundry facilities and quiet courtyard gardens."
            },
            new HousingLocation
            {
                Id = 3,
                Name = "Warm Beds Housing Support",
                City = "Juneau",
                State = "AK",
                Photo = $"{BasePhotoUrl}/i-do-nothing-but-love-lAyXdl1-Wmc-unsplash.jpg",
                AvailableUnits = 1,
                Wifi = false,
                Laundry = false,
                MonthlyRent = 1250m,
                Description = "Cozy timber-framed residence surrounded by scenic mountain views and peaceful trails."
            },
            new HousingLocation
            {
                Id = 4,
                Name = "Homesteady Housing",
                City = "Chicago",
                State = "IL",
                Photo = $"{BasePhotoUrl}/ian-macdonald-W8z6aiwfi1E-unsplash.jpg",
                AvailableUnits = 1,
                Wifi = true,
                Laundry = false,
                MonthlyRent = 1675m,
                Description = "Sunlit neighborhood residence equipped with fiber internet and quick park access."
            },
            new HousingLocation
            {
                Id = 5,
                Name = "Happy Homes Group",
                City = "Gary",
                State = "IN",
                Photo = $"{BasePhotoUrl}/krzysztof-hepner-978RAXoXnH4-unsplash.jpg",
                AvailableUnits = 1,
                Wifi = true,
                Laundry = false,
                MonthlyRent = 1120m,
                Description = "Affordable family-friendly townhome with dedicated workspace connectivity."
            },
            new HousingLocation
            {
                Id = 6,
                Name = "Hopeful Apartment Group",
                City = "Oakland",
                State = "CA",
                Photo = $"{BasePhotoUrl}/r-architecture-JvQ0Q5IkeMM-unsplash.jpg",
                AvailableUnits = 2,
                Wifi = true,
                Laundry = true,
                MonthlyRent = 2150m,
                Description = "Spacious contemporary apartments offering full amenities and private balconies."
            },
            new HousingLocation
            {
                Id = 7,
                Name = "Seriously Safe Towns",
                City = "Oakland",
                State = "CA",
                Photo = $"{BasePhotoUrl}/phil-hearing-IYfp2Ixe9nM-unsplash.jpg",
                AvailableUnits = 5,
                Wifi = true,
                Laundry = true,
                MonthlyRent = 2290m,
                Description = "Gated community living with keyless entry, Wi-Fi, and washer-dryer suites."
            },
            new HousingLocation
            {
                Id = 8,
                Name = "Hopeful Housing Solutions",
                City = "Oakland",
                State = "CA",
                Photo = $"{BasePhotoUrl}/r-architecture-GGupkreKwxA-unsplash.jpg",
                AvailableUnits = 2,
                Wifi = true,
                Laundry = true,
                MonthlyRent = 2075m,
                Description = "Open-concept floor plans designed for remote work and easy everyday comfort."
            },
            new HousingLocation
            {
                Id = 9,
                Name = "Seriously Safe Towns",
                City = "Oakland",
                State = "CA",
                Photo = $"{BasePhotoUrl}/saru-robert-9rP3mxf8qWI-unsplash.jpg",
                AvailableUnits = 10,
                Wifi = false,
                Laundry = false,
                MonthlyRent = 1790m,
                Description = "Quiet suburban complex with generous unit availability and off-street parking."
            },
            new HousingLocation
            {
                Id = 10,
                Name = "Capital Safe Towns",
                City = "Portland",
                State = "OR",
                Photo = $"{BasePhotoUrl}/webaliser-_TPTXZd9mOo-unsplash.jpg",
                AvailableUnits = 6,
                Wifi = true,
                Laundry = true,
                MonthlyRent = 1950m,
                Description = "Energy-efficient homes close to bike lanes, coffee shops, Wi-Fi, and laundry rooms."
            }
        );

        modelBuilder.Entity<RentalApplication>().HasData(
            new RentalApplication
            {
                Id = 1,
                HousingLocationId = 1,
                FirstName = "Maya",
                LastName = "Patel",
                Email = "maya.patel@example.com",
                Status = ApplicationStatuses.Approved,
                SubmittedAt = new DateTime(2026, 12, 18, 14, 30, 0, DateTimeKind.Utc)
            },
            new RentalApplication
            {
                Id = 2,
                HousingLocationId = 10,
                FirstName = "Daniel",
                LastName = "Kim",
                Email = "daniel.kim@example.com",
                Status = ApplicationStatuses.Pending,
                SubmittedAt = new DateTime(2026, 12, 21, 9, 15, 0, DateTimeKind.Utc)
            }
        );
    }
}

