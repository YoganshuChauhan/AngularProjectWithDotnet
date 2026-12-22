using HomesApi.Data;
using HomesApi.Dtos;
using HomesApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HomesApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ApplicationsController(HomesDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<RentalApplicationDto>>> GetAll(
        [FromQuery] string? status,
        [FromQuery] int? locationId)
    {
        var query = db.RentalApplications
            .AsNoTracking()
            .Include(a => a.HousingLocation)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(status))
        {
            query = query.Where(a => a.Status == status);
        }

        if (locationId.HasValue)
        {
            query = query.Where(a => a.HousingLocationId == locationId.Value);
        }

        var items = await query
            .OrderByDescending(a => a.SubmittedAt)
            .ThenByDescending(a => a.Id)
            .Select(a => new RentalApplicationDto(
                a.Id,
                a.HousingLocationId,
                a.HousingLocation != null ? a.HousingLocation.Name : "Unknown",
                a.HousingLocation != null ? a.HousingLocation.City : "",
                a.HousingLocation != null ? a.HousingLocation.State : "",
                a.FirstName,
                a.LastName,
                a.Email,
                a.Status,
                a.SubmittedAt))
            .ToListAsync();

        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<RentalApplicationDto>> GetById(int id)
    {
        var item = await db.RentalApplications
            .AsNoTracking()
            .Include(a => a.HousingLocation)
            .Where(a => a.Id == id)
            .Select(a => new RentalApplicationDto(
                a.Id,
                a.HousingLocationId,
                a.HousingLocation != null ? a.HousingLocation.Name : "Unknown",
                a.HousingLocation != null ? a.HousingLocation.City : "",
                a.HousingLocation != null ? a.HousingLocation.State : "",
                a.FirstName,
                a.LastName,
                a.Email,
                a.Status,
                a.SubmittedAt))
            .FirstOrDefaultAsync();

        return item is null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<RentalApplicationDto>> Create([FromBody] CreateApplicationDto dto)
    {
        var location = await db.HousingLocations
            .AsNoTracking()
            .FirstOrDefaultAsync(h => h.Id == dto.HousingLocationId);

        if (location is null)
        {
            return BadRequest(new { message = $"Housing location with id {dto.HousingLocationId} was not found." });
        }

        var application = new RentalApplication
        {
            HousingLocationId = dto.HousingLocationId,
            FirstName = dto.FirstName.Trim(),
            LastName = dto.LastName.Trim(),
            Email = dto.Email.Trim(),
            Status = ApplicationStatuses.Pending,
            SubmittedAt = DateTime.UtcNow
        };

        db.RentalApplications.Add(application);
        await db.SaveChangesAsync();

        var result = new RentalApplicationDto(
            application.Id,
            location.Id,
            location.Name,
            location.City,
            location.State,
            application.FirstName,
            application.LastName,
            application.Email,
            application.Status,
            application.SubmittedAt);

        return CreatedAtAction(nameof(GetById), new { id = application.Id }, result);
    }

    [HttpPatch("{id:int}/status")]
    public async Task<ActionResult<RentalApplicationDto>> UpdateStatus(int id, [FromBody] UpdateApplicationStatusDto dto)
    {
        if (!ApplicationStatuses.All.Contains(dto.Status))
        {
            return BadRequest(new
            {
                message = $"Status must be one of: {string.Join(", ", ApplicationStatuses.All)}."
            });
        }

        var application = await db.RentalApplications
            .Include(a => a.HousingLocation)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (application is null)
        {
            return NotFound();
        }

        application.Status = dto.Status;
        await db.SaveChangesAsync();

        return Ok(new RentalApplicationDto(
            application.Id,
            application.HousingLocationId,
            application.HousingLocation?.Name ?? "Unknown",
            application.HousingLocation?.City ?? "",
            application.HousingLocation?.State ?? "",
            application.FirstName,
            application.LastName,
            application.Email,
            application.Status,
            application.SubmittedAt));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var application = await db.RentalApplications.FindAsync(id);
        if (application is null)
        {
            return NotFound();
        }

        db.RentalApplications.Remove(application);
        await db.SaveChangesAsync();
        return NoContent();
    }
}

