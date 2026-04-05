# API Standards

These standards define the HTTP contract for the LocalMatch AI API.

They are framework-agnostic, but this project implements them with NestJS using:

- DTOs
- `ValidationPipe`
- Swagger decorators
- interceptors for response shaping
- exception filters for error shaping

These rules are now enforced globally for HTTP responses and HTTP-facing errors.

Unless an endpoint is explicitly documented as an exception, these rules apply to every public API endpoint.

## Base URL

Use the server base URL directly.

Examples:

- `/auth/login`
- `/people`
- `/chat`
- `/places/search`

Do not prepend `/api/v1` by default.

## Authentication

Use bearer token authentication when the endpoint requires auth.

Header:

```http
Authorization: Bearer <token>
```

## Response Envelopes

### Item response

Single-resource responses must use this shape:

```json
{
  "data": {}
}
```

Example:

```json
{
  "data": {
    "id": "chat_123",
    "status": "active"
  }
}
```

### List response

Collection responses must use this shape:

```json
{
  "data": [],
  "meta": {
    "limit": 10,
    "offset": 0,
    "total": 100
  }
}
```

Rules:

- `data` must always be an array
- `meta.limit` is the requested page size
- `meta.offset` is the requested skip/offset
- `meta.total` is the total number of matching records before pagination

### Error response

Errors must use this shape:

```json
{
  "errorId": "STRING_CODE",
  "message": "Human readable message",
  "data": null
}
```

Rules:

- `errorId` must be stable and machine-friendly
- `message` must be safe to expose to clients
- `data` is optional contextual payload and should be `null` when unused
- do not return ad hoc error formats

Example:

```json
{
  "errorId": "CHAT_NOT_FOUND",
  "message": "The requested chat was not found",
  "data": null
}
```

## Query Standard

### Pagination and sorting

Use:

- `options[limit]`
- `options[skip]`
- `options[sort][field]=asc|desc|1|-1`

Examples:

```text
/places?options[limit]=10&options[skip]=0
/places?options[sort][rating]=desc
/places?options[sort][createdAt]=-1
```

Rules:

- `limit` should be validated and bounded by DTOs
- `skip` should be zero or greater
- multiple sortable fields may be supported when explicitly implemented

### Filters

Use:

- `filter[field]=value`

Example:

```text
/places?filter[city]=Buenos%20Aires&filter[category]=restaurant
```

### Canonical free-text search

The canonical free-text key is:

- `filter[search]`

Example:

```text
/places?filter[search]=romantic
```

### Advanced filter payload

Advanced filtering may optionally support:

- `filter=<json>`

This should be treated as an advanced escape hatch, not the default path.

Preferred default:

- `filter[field]=value`

Reason:

- easier DTO validation
- easier Swagger documentation
- easier frontend integration
- easier consistency across endpoints

### Populate

Endpoints that support relationship expansion may expose a `populate` query parameter.

This must be documented per endpoint.

Do not assume `populate` is globally available.

## HTTP Status Codes

Default status codes used by the API:

- `200` OK
- `201` Created
- `400` Bad Request
- `401` Unauthorized
- `403` Forbidden
- `404` Not Found
- `409` Conflict

Additional status codes may be used when justified, but they must be documented explicitly in Swagger.

## NestJS Implementation Notes

These standards do not conflict with NestJS.

Current NestJS enforcement:

- DTOs plus `ValidationPipe` for request validation
- Swagger decorators for contract documentation
- interceptor for `item` and `list` response envelopes
- exception filter for the standard error shape

## Exceptions

Infra-oriented endpoints may still be documented as explicit exceptions when keeping them minimal is more practical.

Typical examples:

- `/health`
- documentation endpoints such as `/docs`

If an endpoint is an exception, document it clearly and keep the exception intentional.

## Final Rule

Do not add endpoints that bypass or dilute these standards.
