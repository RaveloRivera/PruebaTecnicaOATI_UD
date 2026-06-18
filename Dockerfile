FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["CuadrangularAPI.csproj", "."]
RUN dotnet restore CuadrangularAPI.csproj
COPY . .
RUN dotnet publish CuadrangularAPI.csproj -c Release -o /app/publish --no-restore

FROM base AS final
WORKDIR /app
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "CuadrangularAPI.dll"]
