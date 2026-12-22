namespace HomesApi.Models;

public class RentalApplication
{
    public int Id { get; set; }
    public int HousingLocationId { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Status { get; set; } = ApplicationStatuses.Pending;
    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;

    public HousingLocation? HousingLocation { get; set; }
}

public static class ApplicationStatuses
{
    public const string Pending = "Pending";
    public const string Approved = "Approved";
    public const string Rejected = "Rejected";

    public static readonly string[] All = [Pending, Approved, Rejected];
}

