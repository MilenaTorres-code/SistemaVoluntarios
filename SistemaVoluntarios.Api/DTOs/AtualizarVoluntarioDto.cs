using System.ComponentModel.DataAnnotations;

namespace SistemaVoluntarios.Api.DTOs;

public class AtualizarVoluntarioDto
{
    public string? NumeroCadastro { get; set; }

    [Required(ErrorMessage = "O nome do voluntário é obrigatório.")]
    public string Nome { get; set; } = string.Empty;

    public string? Cpf { get; set; }

    public string Celular { get; set; } = string.Empty;

    public string Endereco { get; set; } = string.Empty;

    public string? ComumCongregacao { get; set; }

    public DateTime? DataNascimento { get; set; }

    public string Sexo { get; set; } = string.Empty;
}