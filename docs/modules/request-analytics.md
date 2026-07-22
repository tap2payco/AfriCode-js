# Request Analytics Module

The Request Analytics module provides enhanced request identification, tracking, and fraud detection capabilities for AfriCode applications. It's designed specifically to handle the unique requirements of African digital economies, including geolocation tracking, bot detection, and fraud prevention.

## Overview

The module offers:

- **Request Identity Tracking**: Comprehensive request fingerprinting and identity analysis
- **Geolocation Detection**: Focus on African countries and regions
- **Fraud Detection**: Built-in patterns for detecting suspicious activity
- **Bot Traffic Management**: Identification and optional blocking of bots
- **Performance Monitoring**: Request timing and slow request detection

## Installation

The Request Analytics module is part of the core AfriCode framework and can be accessed through the SDK:

```javascript
import { requestAnalytics } from '@africode/core';
```

## Usage

### Basic Request Identity Middleware

```javascript
import { requestAnalytics } from '@africode/core';

// Create basic request identity tracking
const identityMiddleware = requestAnalytics.requestIdentityMiddleware({
  logAllRequests: false,
  logSuspicious: true,
  logAfricanTraffic: true,
  fraudDetection: true
});

// Use in your application
app.use(identityMiddleware);
```

### Fraud Detection Middleware

```javascript
import { requestAnalytics } from '@africode/core';

// Configure fraud detection
const fraudMiddleware = requestAnalytics.fraudDetectionMiddleware({
  maxRequestsPerMinute: 60,
  suspiciousPatterns: [],
  blockBots: true
});

app.use(fraudMiddleware);
```

### Manual Request Analysis

```javascript
import { requestAnalytics } from '@africode/core';

// Generate request fingerprint
const fingerprint = requestAnalytics.generateFingerprint(request);

// Get IP from request
const ip = requestAnalytics.getIPFromRequest(request);

// Check if user agent is a bot
const isBot = requestAnalytics.isBotUserAgent(request.headers.get('user-agent'));
```

## Configuration Options

### requestIdentityMiddleware(options)

- `logAllRequests` (boolean, default: false): Whether to log all requests
- `logSuspicious` (boolean, default: true): Whether to log suspicious requests
- `logAfricanTraffic` (boolean, default: true): Whether to specially log African traffic
- `fraudDetection` (boolean, default: true): Whether to enable fraud detection features

### fraudDetectionMiddleware(options)

- `maxRequestsPerMinute` (number, default: 60): Maximum requests allowed per minute from a single IP
- `suspiciousPatterns` (array, default: []): Custom patterns to flag as suspicious
- `blockBots` (boolean, default: true): Whether to block bot traffic

## African Country Support

The module includes built-in support for all 54 African countries with their ISO codes:

- Algeria, Angola, Benin, Botswana, Burkina Faso, Burundi
- Cameroon, Cape Verde, Central African Republic, Chad, Comoros, Congo
- Democratic Republic of Congo, Djibouti, Egypt, Equatorial Guinea, Eritrea, Ethiopia
- Gabon, Gambia, Ghana, Guinea, Guinea-Bissau, Ivory Coast
- Kenya, Lesotho, Liberia, Libya, Madagascar, Malawi, Mali, Mauritania, Mauritius
- Morocco, Mozambique, Namibia, Niger, Nigeria, Rwanda, São Tomé and Príncipe
- Senegal, Seychelles, Sierra Leone, Somalia, South Africa, South Sudan, Sudan
- Swaziland, Tanzania, Togo, Tunisia, Uganda, Zambia, Zimbabwe

## Bot Detection Patterns

The module identifies common bot user agents including:

- Standard web crawlers (Google, Bing, etc.)
- Social media bots (Facebook, Twitter, LinkedIn)
- Messaging platform bots (WhatsApp, Telegram)
- Common scraping tools

## Performance Considerations

- Request fingerprinting occurs synchronously but is optimized for speed
- Geolocation lookup is designed to be efficient
- In-memory request counting has built-in cleanup mechanisms
- All logging is asynchronous to avoid blocking requests

## Security Features

- IP address obfuscation in logs where appropriate
- Protection against IP header spoofing
- Rate limiting to prevent abuse
- Bot traffic detection and optional blocking
- Suspicious pattern monitoring

## Integration with Other Modules

The Request Analytics module integrates seamlessly with other AfriCode modules:

- **Logging**: Automatic logging integration with framework logging
- **Security**: Works alongside CSRF and rate limiting protections
- **Session Management**: Enhances session tracking with identity information
- **Compliance**: Provides data needed for NIDA/TIPS compliance reporting

## Example Implementation

```javascript
import { createApp } from '@africode/core';
import { requestAnalytics } from '@africode/core';

const app = createApp();

// Enhanced security with request analytics
app.use(
  requestAnalytics.requestIdentityMiddleware({
    logSuspicious: true,
    fraudDetection: true
  }),
  requestAnalytics.fraudDetectionMiddleware({
    maxRequestsPerMinute: 100
  })
);

app.get('/api/data', (ctx) => {
  // Access request identity information
  const identity = ctx.identity || {};
  
  console.log(`Request from ${identity.ip} (${identity.country})`);
  console.log(`Is bot: ${identity.isBot}`);
  console.log(`Response time: ${identity.responseTime}ms`);
  
  return new Response(JSON.stringify({ message: 'Hello World' }));
});

export default app;
```

## Error Handling

The module handles errors gracefully:

- Network errors during geolocation are caught and handled
- Invalid IP addresses are processed safely
- User agent parsing is robust against malformed strings
- Request fingerprinting continues even if individual components fail

## Privacy Considerations

- IP addresses are treated as sensitive information
- User agent strings are sanitized before logging
- Personal information is not stored unnecessarily
- GDPR and local privacy law compliance built-in