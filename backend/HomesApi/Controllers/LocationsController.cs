using HomesApi.Data;
using HomesApi.Dtos;
using HomesApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HomesApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LocationsController(HomesDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<HousingLocationDto>>> GetAll(
        [FromQuery] string? city,
        [FromQuery] bool? wifi,
        [FromQuery] bool? laundry)
    {
        var query = db.HousingLocations.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(city))
        {
            var term = city.Trim().ToLower();
            query = query.Where(h =>
                h.City.ToLower().Contains(term) ||
                h.State.ToLower().Contains(term) ||
                h.Name.ToLower().Contains(term));
        }

        if (wifi == true)
        {
            query = query.Where(h => h.Wifi);
        }

        if (laundry == true)
        {
            query = query.Where(h => h.Laundry);
        }

        var items = await query
            .OrderBy(h => h.Id)
            .Select(h => new HousingLocationDto(
                h.Id,
                h.Name,
                h.City,
                h.State,
                h.Photo,
                h.AvailableUnits,
                h.Wifi,
                h.Laundry,
                h.MonthlyRent,
                h.Description,
                h.Applications.Count))
            .ToListAsync();

        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<HousingLocationDto>> GetById(int id)
    {
        var item = await db.HousingLocations
            .AsNoTracking()
            .Where(h => h.Id == id)
            .Select(h => new HousingLocationDto(
                h.Id,
                h.Name,
                h.City,
                h.State,
                h.Photo,
                h.AvailableUnits,
                h.Wifi,
                h.Laundry,
                h.MonthlyRent,
                h.Description,
                h.Applications.Count))
            .FirstOrDefaultAsync();

        return item is null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<HousingLocationDto>> Create([FromBody] CreateOrUpdateLocationDto dto)
    {
        var entity = new HousingLocation
        {
            Name = dto.Name.Trim(),
            City = dto.City.Trim(),
            State = dto.State.Trim().ToUpperInvariant(),
            Photo = dto.Photo.Trim(),
            AvailableUnits = dto.AvailableUnits,
            Wifi = dto.Wifi,
            Laundry = dto.Laundry,
            MonthlyRent = dto.MonthlyRent,
            Description = dto.Description.Trim()
        };

        db.HousingLocations.Add(entity);
        await db.SaveChangesAsync();

        var result = new HousingLocationDto(
            entity.Id,
            entity.Name,
            entity.City,
            entity.State,
            entity.Photo,
            entity.AvailableUnits,
            entity.Wifi,
            entity.Laundry,
            entity.MonthlyRent,
            entity.Description,
            0);

        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, result);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<HousingLocationDto>> Update(int id, [FromBody] CreateOrUpdateLocationDto dto)
    {
        var entity = await db.HousingLocations
            .Include(h => h.Applications)
            .FirstOrDefaultAsync(h => h.Id == id);

        if (entity is null)
        {
            return NotFound();
        }

        entity.Name = dto.Name.Trim();
        entity.City = dto.City.Trim();
        entity.State = dto.State.Trim().ToUpperInvariant();
        entity.Photo = dto.Photo.Trim();
        entity.AvailableUnits = dto.AvailableUnits;
        entity.Wifi = dto.Wifi;
        entity.Laundry = dto.Laundry;
        entity.MonthlyRent = dto.MonthlyRent;
        entity.Description = dto.Description.Trim();

        await db.SaveChangesAsync();

        return Ok(new HousingLocationDto(
            entity.Id,
            entity.Name,
            entity.City,
            entity.State,
            entity.Photo,
            entity.AvailableUnits,
            entity.Wifi,
            entity.Laundry,
            entity.MonthlyRent,
            entity.Description,
            entity.Applications.Count));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var entity = await db.HousingLocations.FindAsync(id);
        if (entity is null)
        {
            return NotFound();
        }

        db.HousingLocations.Remove(entity);
        await db.SaveChangesAsync();
        return NoContent();
    }
}

