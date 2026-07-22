# Middleware System

The AfriCode Middleware System provides a flexible pipeline for request processing, authentication, logging, and other cross-cutting concerns. The system follows a functional approach with composable middleware functions that can modify request/response cycles.

## Overview

The middleware system consists of:

- **MiddlewareManager**: Central orchestrator for the middleware pipeline
- **Built-in Middlewares**: Pre-built middlewares for common use cases
- **Pipeline Execution**: Sequential execution with early termination capability
- **Error Handling**: Robust error handling and logging
- **Context Mutation**: Ability to modify request/response context

## Middleware Manager

The `MiddlewareManager` class manages the execution of middleware functions in a pipeline:

```javascript
import { MiddlewareManager } from '@africode/core';

const manager = new MiddlewareManager();

// Add middleware functions
manager.use(myMiddlewareFunction);

// Execute the pipeline
await manager.run(context);
```

### Methods

#### `use(fn, name)`
Adds a middleware function to the pipeline.

- `fn`: The middleware function to add (required)
- `name`: Optional name for debugging purposes

Returns the MiddlewareManager instance for chaining.

```javascript
manager.use(myMiddleware, 'my-custom-middleware');
```

#### `run(context)`
Executes the middleware pipeline with the given context.

- `context`: The request/response context object

Returns a Promise that resolves to either a Response object (early termination) or null.

```javascript
const result = await manager.run(context);
if (result instanceof Response) {
  // Middleware terminated early with a response
  return result;
}
```

#### `count()`
Returns the number of middlewares in the pipeline.

#### `clear()`
Removes all middlewares from the pipeline.

Returns the MiddlewareManager instance for chaining.

## Writing Middleware Functions

Middleware functions follow a specific pattern and can return different types of results:

```javascript
async function myMiddleware(context) {
  // Perform operations before the main handler
  
  // Option 1: Continue processing (return empty object)
  return {};
  
  // Option 2: Short-circuit with a response
  return {
    response: new Response('Unauthorized', { status: 401 })
  };
  
  // Option 3: Modify the context
  return {
    context: { ...context, customData: 'value' }
  };
  
  // Option 4: Return a direct Response object
  return new Response('Direct response');
}
```

### Context Object

The context object typically contains:

- `req`: The incoming request object
- `pathname`: The request path
- `res`: The response object (if available)
- Additional properties added by other middlewares

## Built-in Middlewares

### Logger Middleware

Logs all incoming requests for debugging and monitoring:

```javascript
import { loggerMiddleware } from '@africode/core';

app.use(loggerMiddleware());
// Logs: [AfriCode] GET /api/users
```

### Authentication Middleware

Provides opt-in authentication for protected routes:

```javascript
import { authMiddleware } from '@africode/core';

const auth = authMiddleware({
  protectedPaths: ['/admin', '/api/private'], // Paths requiring authentication
  authorize: async (ctx) => {
    // Implement your authorization logic
    return ctx.session?.user?.isAdmin || false;
  },
  unauthorizedResponse: (ctx) => new Response('Access Denied', { status: 403 })
});

app.use(auth);
```

## Advanced Middleware Patterns

### Conditional Middleware

Apply middleware based on request conditions:

```javascript
function conditionalMiddleware(condition, middleware) {
  return async (ctx) => {
    if (condition(ctx)) {
      return await middleware(ctx);
    }
    return {};
  };
}

// Apply rate limiting only to POST requests
const postOnlyRateLimit = conditionalMiddleware(
  ctx => ctx.req.method === 'POST',
  rateLimitMiddleware()
);

app.use(postOnlyRateLimit);
```

### Error Handling Middleware

Handle errors in the middleware chain:

```javascript
function errorHandlerMiddleware() {
  return async (ctx) => {
    try {
      // Continue with the rest of the pipeline
      return {};
    } catch (error) {
      console.error('Middleware error:', error);
      
      return {
        response: new Response(
          JSON.stringify({ error: 'Internal Server Error' }), 
          { status: 500, headers: { 'Content-Type': 'application/json' } }
        )
      };
    }
  };
}
```

## Error Handling

The refactored middleware system includes comprehensive error handling:

- **Runtime Errors**: Caught and converted to AfriCodeError instances
- **Debugging Information**: Middleware names and execution times logged
- **Structured Errors**: Consistent error format with codes and context
- **Error Propagation**: Proper error bubbling through the application

## Performance Considerations

- **Execution Time**: Each middleware execution time is measured and logged
- **Concurrent Protection**: Prevention of concurrent pipeline execution
- **Memory Efficiency**: Minimal overhead for middleware storage and execution
- **Async Operations**: Full support for asynchronous middleware functions

## Security Features

- **Input Validation**: Middleware functions are validated before registration
- **Execution Isolation**: Each middleware runs in isolation with proper error boundaries
- **Context Integrity**: Protected context modification to prevent tampering
- **Logging Security**: Secure logging that doesn't expose sensitive information

## Integration Examples

### Complete Application Setup

```javascript
import { createApp, MiddlewareManager, loggerMiddleware, authMiddleware } from '@africode/core';

const app = createApp();
const middlewareManager = new MiddlewareManager();

// Add middleware in order of execution
middlewareManager
  .use(loggerMiddleware(), 'request-logger')
  .use(authMiddleware({
    protectedPaths: ['/admin'],
    authorize: (ctx) => ctx.session?.user?.isLoggedIn
  }), 'authentication')
  .use(rateLimitMiddleware(), 'rate-limiter');

// Integrate with your application
app.use(async (ctx) => {
  const result = await middlewareManager.run(ctx);
  if (result instanceof Response) {
    return result;
  }
  
  // Continue with normal request handling
  return new Response('Success');
});

export default app;
```

### Testing Middlewares

Middlewares are designed to be easily testable:

```javascript
import { describe, it, expect } from 'bun:test';

describe('My Middleware', () => {
  it('should handle valid requests', async () => {
    const context = {
      req: { method: 'GET' },
      pathname: '/test'
    };
    
    const result = await myMiddleware(context);
    
    expect(result).toEqual({});
  });
  
  it('should block invalid requests', async () => {
    const context = {
      req: { method: 'GET' },
      pathname: '/admin'
    };
    
    const result = await myMiddleware(context);
    
    expect(result).toHaveProperty('response');
    expect(result.response.status).toBe(401);
  });
});
```

## Best Practices

1. **Keep Middlewares Focused**: Each middleware should have a single responsibility
2. **Order Matters**: Place authentication before authorization, logging early in the chain
3. **Error Handling**: Always handle potential errors in async operations
4. **Performance**: Avoid heavy computations in middleware; cache where possible
5. **Security**: Validate inputs and sanitize outputs from middlewares
6. **Monitoring**: Use the built-in timing features to monitor performance

## Troubleshooting

- **Middleware Not Executing**: Verify the middleware is added to the manager before execution
- **Context Not Modified**: Check that the middleware returns the context in the proper format
- **Early Termination**: Ensure Response objects are returned correctly for early termination
- **Concurrent Issues**: The system prevents concurrent execution of the same manager instance