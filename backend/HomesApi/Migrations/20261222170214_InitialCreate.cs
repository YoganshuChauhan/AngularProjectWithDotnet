using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace HomesApi.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "HousingLocations",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Name = table.Column<string>(type: "TEXT", maxLength: 150, nullable: false),
                    City = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                    State = table.Column<string>(type: "TEXT", maxLength: 50, nullable: false),
                    Photo = table.Column<string>(type: "TEXT", maxLength: 500, nullable: false),
                    AvailableUnits = table.Column<int>(type: "INTEGER", nullable: false),
                    Wifi = table.Column<bool>(type: "INTEGER", nullable: false),
                    Laundry = table.Column<bool>(type: "INTEGER", nullable: false),
                    MonthlyRent = table.Column<decimal>(type: "TEXT", precision: 10, scale: 2, nullable: false),
                    Description = table.Column<string>(type: "TEXT", maxLength: 1000, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_HousingLocations", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "RentalApplications",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    HousingLocationId = table.Column<int>(type: "INTEGER", nullable: false),
                    FirstName = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                    LastName = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                    Email = table.Column<string>(type: "TEXT", maxLength: 200, nullable: false),
                    Status = table.Column<string>(type: "TEXT", maxLength: 30, nullable: false, defaultValue: "Pending"),
                    SubmittedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RentalApplications", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RentalApplications_HousingLocations_HousingLocationId",
                        column: x => x.HousingLocationId,
                        principalTable: "HousingLocations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "HousingLocations",
                columns: new[] { "Id", "AvailableUnits", "City", "Description", "Laundry", "MonthlyRent", "Name", "Photo", "State", "Wifi" },
                values: new object[,]
                {
                    { 1, 4, "Chicago", "Modern bright apartments with high-speed Wi-Fi and in-unit laundry near downtown transit.", true, 1850m, "Acme Fresh Start Housing", "https://angular.dev/assets/images/tutorials/common/bernard-hermant-CLKGGwIBTaY-unsplash.jpg", "IL", true },
                    { 2, 0, "Santa Monica", "Coastal living community featuring shared laundry facilities and quiet courtyard gardens.", true, 2400m, "A113 Transitional Housing", "https://angular.dev/assets/images/tutorials/common/brandon-griggs-wR11KBaB86U-unsplash.jpg", "CA", false },
                    { 3, 1, "Juneau", "Cozy timber-framed residence surrounded by scenic mountain views and peaceful trails.", false, 1250m, "Warm Beds Housing Support", "https://angular.dev/assets/images/tutorials/common/i-do-nothing-but-love-lAyXdl1-Wmc-unsplash.jpg", "AK", false },
                    { 4, 1, "Chicago", "Sunlit neighborhood residence equipped with fiber internet and quick park access.", false, 1675m, "Homesteady Housing", "https://angular.dev/assets/images/tutorials/common/ian-macdonald-W8z6aiwfi1E-unsplash.jpg", "IL", true },
                    { 5, 1, "Gary", "Affordable family-friendly townhome with dedicated workspace connectivity.", false, 1120m, "Happy Homes Group", "https://angular.dev/assets/images/tutorials/common/krzysztof-hepner-978RAXoXnH4-unsplash.jpg", "IN", true },
                    { 6, 2, "Oakland", "Spacious contemporary apartments offering full amenities and private balconies.", true, 2150m, "Hopeful Apartment Group", "https://angular.dev/assets/images/tutorials/common/r-architecture-JvQ0Q5IkeMM-unsplash.jpg", "CA", true },
                    { 7, 5, "Oakland", "Gated community living with keyless entry, Wi-Fi, and washer-dryer suites.", true, 2290m, "Seriously Safe Towns", "https://angular.dev/assets/images/tutorials/common/phil-hearing-IYfp2Ixe9nM-unsplash.jpg", "CA", true },
                    { 8, 2, "Oakland", "Open-concept floor plans designed for remote work and easy everyday comfort.", true, 2075m, "Hopeful Housing Solutions", "https://angular.dev/assets/images/tutorials/common/r-architecture-GGupkreKwxA-unsplash.jpg", "CA", true },
                    { 9, 10, "Oakland", "Quiet suburban complex with generous unit availability and off-street parking.", false, 1790m, "Seriously Safe Towns", "https://angular.dev/assets/images/tutorials/common/saru-robert-9rP3mxf8qWI-unsplash.jpg", "CA", false },
                    { 10, 6, "Portland", "Energy-efficient homes close to bike lanes, coffee shops, Wi-Fi, and laundry rooms.", true, 1950m, "Capital Safe Towns", "https://angular.dev/assets/images/tutorials/common/webaliser-_TPTXZd9mOo-unsplash.jpg", "OR", true }
                });

            migrationBuilder.InsertData(
                table: "RentalApplications",
                columns: new[] { "Id", "Email", "FirstName", "HousingLocationId", "LastName", "Status", "SubmittedAt" },
                values: new object[,]
                {
                    { 1, "maya.patel@example.com", "Maya", 1, "Patel", "Approved", new DateTime(2026, 12, 18, 14, 30, 0, 0, DateTimeKind.Utc) },
                    { 2, "daniel.kim@example.com", "Daniel", 10, "Kim", "Pending", new DateTime(2026, 12, 21, 9, 15, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.CreateIndex(
                name: "IX_HousingLocations_City",
                table: "HousingLocations",
                column: "City");

            migrationBuilder.CreateIndex(
                name: "IX_RentalApplications_HousingLocationId",
                table: "RentalApplications",
                column: "HousingLocationId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "RentalApplications");

            migrationBuilder.DropTable(
                name: "HousingLocations");
        }
    }
}
