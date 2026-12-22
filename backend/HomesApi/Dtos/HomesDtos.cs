using System.ComponentModel.DataAnnotations;

namespace HomesApi.Dtos;

public record HousingLocationDto(
    int Id,
    string Name,
    string City,
    string State,
    string Photo,
    int AvailableUnits,
    bool Wifi,
    bool Laundry,
    decimal MonthlyRent,
    string Description,
    int ApplicationCount
);

public class CreateOrUpdateLocationDto
{
    [Required, StringLength(150, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [Required, StringLength(100, MinimumLength = 2)]
    public string City { get; set; } = string.Empty;

    [Required, StringLength(50, MinimumLength = 2)]
    public string State { get; set; } = string.Empty;

    [Required, Url, StringLength(500)]
    public string Photo { get; set; } = string.Empty;

    [Range(0, 1000)]
    public int AvailableUnits { get; set; }

    public bool Wifi { get; set; }
    public bool Laundry { get; set; }

    [Range(100, 100000)]
    public decimal MonthlyRent { get; set; } = 1500m;

    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;
}

public record RentalApplicationDto(
    int Id,
    int HousingLocationId,
    string HousingLocationName,
    string HousingLocationCity,
    string HousingLocationState,
    string FirstName,
    string LastName,
    string Email,
    string Status,
    DateTime SubmittedAt
);

public class CreateApplicationDto
{
    [Range(1, int.MaxValue)]
    public int HousingLocationId { get; set; }

    [Required, StringLength(100, MinimumLength = 1)]
    public string FirstName { get; set; } = string.Empty;

    [Required, StringLength(100, MinimumLength = 1)]
    public string LastName { get; set; } = string.Empty;

    [Required, EmailAddress, StringLength(200)]
    public string Email { get; set; } = string.Empty;
}

public class UpdateApplicationStatusDto
{
    [Required]
    public string Status { get; set; } = string.Empty;
}

