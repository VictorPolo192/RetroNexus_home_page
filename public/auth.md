# Autenticación en RetroNexus

**La API pública y el servidor MCP de RetroNexus no necesitan credenciales.** No hay que registrarse, pedir una clave ni obtener un token: cualquier agente puede llamar directamente a los endpoints.

## Discover

- Catálogo de APIs (RFC 9727): https://web-prin.vercel.app/.well-known/api-catalog
- Especificación OpenAPI 3.1: https://web-prin.vercel.app/openapi.json
- Servidor MCP (Streamable HTTP): https://web-prin.vercel.app/mcp
- Documentación: https://web-prin.vercel.app/developers

## Pick a method

Solo hay un método: **acceso anónimo**. Todas las operaciones son de solo lectura y no modifican ningún dato, así que no se usan OAuth, claves de API ni scopes.

## Use

Haz la petición sin cabecera `Authorization`:

```bash
curl https://web-prin.vercel.app/api/v1/communities
```

## Errors

Los errores siguen RFC 9457 (`application/problem+json`). Nunca se devuelve `401` ni `403`, porque no hay recursos protegidos.

## Futuro

Cuando RetroNexus tenga cuentas de usuario, las operaciones que escriban datos (publicar mensajes, guardar el progreso) usarán OAuth 2.0, y este documento se actualizará con el flujo para agentes.
