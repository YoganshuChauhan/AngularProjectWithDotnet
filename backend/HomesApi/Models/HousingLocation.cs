namespace HomesApi.Models;

public class HousingLocation
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string Photo { get; set; } = string.Empty;
    public int AvailableUnits { get; set; }
    public bool Wifi { get; set; }
    public bool Laundry { get; set; }
    public decimal MonthlyRent { get; set; }
    public string Description { get; set; } = string.Empty;

    public ICollection<RentalApplication> Applications { get; set; } = new List<RentalApplication>();
}

