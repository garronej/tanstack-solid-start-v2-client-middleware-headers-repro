# TanStack Solid Start 2.0.0-rc: client middleware headers are not sent as HTTP headers

Minimal reproduction for an issue in `@tanstack/solid-start@2.0.0-rc.12`.

Headers that a client function middleware passes to `next({ headers })` are not sent as HTTP
request headers. They are serialized into the server function payload instead, which for a `GET`
server function is the query string.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000 and click **Call the server functions**.

## What you see

![Screenshot of the reproduction](./screenshot.png)

Both server functions use this middleware:

```ts
const authMiddleware = createMiddleware({ type: "function" }).client(async ({ next }) =>
    next({
        headers: {
            Authorization: `Bearer ${TOKEN}`
        }
    })
);
```

Each server function returns what the server received: the `Authorization` header of the request
returned by `getRequest()`, and the URL of that request.

-   **GET and POST:** the server receives no `Authorization` header (`null`).
-   **GET:** the token is in the URL: `?args=[{"method":"GET","headers":{"authorization":"Bearer my-secret-token"}}]`.

## Expected

The request carries `Authorization: Bearer my-secret-token` as an HTTP header, and the token does
not appear in the URL. This is what happens with `@tanstack/solid-start` 1.x and with
`@tanstack/react-start`.

## Where to look

Everything is in [`src/routes/index.tsx`](./src/routes/index.tsx).
