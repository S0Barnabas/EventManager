using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EventManager.Database.Models;

public class Event
{
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int Id { get; set; }
    
    [Required]
    public string Name { get; set; } = null!;
    
    [Required]
    [StringLength(255)]
    public string City { get; set; } = null!;
    
    [StringLength(128)]
    public string? Country { get; set; }

    [Range(1, int.MaxValue)]
    public int? Capacity { get; set; }
}