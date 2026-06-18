using CuadrangularAPI.Controllers;
using CuadrangularAPI.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;

namespace CuadrangularAPI.Tests.Controllers
{
    public class AuthControllerTests
    {
        private static AuthController BuildController()
        {
            var config = new ConfigurationBuilder()
                .AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["Jwt:Issuer"] = "TestIssuer",
                    ["Jwt:Audience"] = "TestAudience",
                    ["Jwt:SecretKey"] = "Test-Secret-Key-With-At-Least-32-Characters-Long-1234567890"
                })
                .Build();

            return new AuthController(config);
        }

        [Fact]
        public void Login_ReturnsToken_WhenCredentialsAreValid()
        {
            var controller = BuildController();
            var result = controller.Login(new LoginDto { Username = "admin", Password = "admin123" });

            Assert.IsType<OkObjectResult>(result);
        }

        [Fact]
        public void Login_ReturnsUnauthorized_WhenCredentialsAreInvalid()
        {
            var controller = BuildController();
            var result = controller.Login(new LoginDto { Username = "admin", Password = "wrong" });

            Assert.IsType<UnauthorizedObjectResult>(result);
        }
    }
}
