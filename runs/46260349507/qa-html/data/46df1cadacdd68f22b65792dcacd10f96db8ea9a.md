# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api/spotify.oauth2.spec.ts >> GET - fetch new releases
- Location: tests/api/spotify.oauth2.spec.ts:30:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 200
Received: 503
```

# Test source

```ts
  1  | import {test,expect} from '@playwright/test';
  2  | import { log } from 'console';
  3  | import { json } from 'stream/consumers';
  4  | import { CLIENT_RENEG_LIMIT } from 'tls';
  5  | 
  6  | 
  7  | const CLIENT_ID = process.env.OAUTH_CLIENT_ID!;
  8  | const CLIENT_SECRET = process.env.OAUTH_CLIENT_SECRET!;
  9  | let accessToken : string;
  10 | 
  11 | test.beforeEach(async ({request}) => {
  12 |     console.log('Starting Spotify OAuth2 API tests...');
  13 |     const response = await request.post('https://accounts.spotify.com/api/token', {
  14 |         headers: {
  15 |             'Content-Type': 'application/x-www-form-urlencoded',
  16 |             'Authorization': 'Basic ' + Buffer.from(CLIENT_ID + ':' + CLIENT_SECRET).toString('base64')
  17 |         },
  18 |         form: {
  19 |             grant_type: 'client_credentials',
  20 |             client_id: CLIENT_ID,
  21 |             client_secret: CLIENT_SECRET
  22 |         }
  23 |     });
  24 |     expect(response.status()).toBe(200);
  25 |     const data = await response.json();
  26 |     accessToken = data.access_token;
  27 |     console.log('Obtained Access Token==>:', accessToken);
  28 | });
  29 | 
  30 | test('GET - fetch new releases', async ({request}) => {
  31 |     const response = await request.get('https://api.spotify.com/v1/albums/4aawyAB9vmqN3uQ7FjRGTy', {
  32 |         headers: {
  33 |             'Authorization': `Bearer ${accessToken}`,
  34 |         }
  35 |     });
> 36 |     expect(response.status()).toBe(200);
     |                               ^ Error: expect(received).toBe(expected) // Object.is equality
  37 |     const data = await response.json();
  38 |     console.log(JSON.stringify(data, null, 2));
  39 | 
  40 | });
```