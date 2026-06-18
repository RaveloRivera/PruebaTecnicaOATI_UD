using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using CuadrangularAPI.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;

namespace CuadrangularAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Produces("application/json")]
    public class AuthController(IConfiguration config) : ControllerBase
    {
        /// <summary>
        /// Autentica con credenciales de prueba (usuario: admin, contraseña: admin123) y retorna un token JWT.
        /// No existe gestión de usuarios real: este endpoint cubre el criterio opcional de autenticación de la prueba técnica.
        /// </summary>
        [HttpPost("login")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public IActionResult Login([FromBody] LoginDto dto)
        {
            if (dto.Username != "admin" || dto.Password != "admin123")
                return Unauthorized(new { message = "Credenciales inválidas." });

            var jwtSettings = config.GetSection("Jwt");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["SecretKey"]!));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: jwtSettings["Issuer"],
                audience: jwtSettings["Audience"],
                claims: [new Claim(JwtRegisteredClaimNames.Name, dto.Username)],
                expires: DateTime.UtcNow.AddHours(2),
                signingCredentials: credentials);

            return Ok(new
            {
                token = new JwtSecurityTokenHandler().WriteToken(token),
                expiresAt = token.ValidTo
            });
        }
    }
}
