import { For, Show, createSignal } from "solid-js";
import { createFileRoute } from "@tanstack/solid-router";
import { createMiddleware, createServerFn } from "@tanstack/solid-start";
import { getRequest } from "@tanstack/solid-start/server";

const TOKEN = "my-secret-token";

// The usual way to authenticate a server function:
// the client part of the middleware attaches a header to the request.
const authMiddleware = createMiddleware({ type: "function" }).client(async ({ next }) =>
    next({
        headers: {
            Authorization: `Bearer ${TOKEN}`
        }
    })
);

// The server function reports what the server actually received.
function inspectRequest() {
    const request = getRequest();
    const url = new URL(request.url);

    return {
        authorizationHeader: request.headers.get("Authorization"),
        requestPathAndQuery: decodeURIComponent(url.pathname + url.search)
    };
}

const inspectWithGet = createServerFn({ method: "GET" })
    .middleware([authMiddleware])
    .handler(async () => inspectRequest());

const inspectWithPost = createServerFn({ method: "POST" })
    .middleware([authMiddleware])
    .handler(async () => inspectRequest());

export const Route = createFileRoute("/")({
    ssr: false,
    component: Home
});

type Result = {
    method: "GET" | "POST";
    authorizationHeader: string | null;
    requestPathAndQuery: string;
};

function Home() {
    const [results, setResults] = createSignal<Result[]>([]);

    async function run() {
        setResults([
            { method: "GET", ...(await inspectWithGet()) },
            { method: "POST", ...(await inspectWithPost()) }
        ]);
    }

    return (
        <>
            <h1>Client middleware headers are not sent as HTTP headers</h1>
            <p>
                Both server functions use a middleware whose client part calls{" "}
                <code>next({`{ headers: { Authorization: "Bearer ${TOKEN}" } }`})</code>. Each one returns
                what the server received.
            </p>
            <button type="button" onClick={run}>
                Call the server functions
            </button>
            <For each={results()}>
                {result => {
                    const isHeaderReceived = result.authorizationHeader === `Bearer ${TOKEN}`;
                    const isTokenInUrl = result.requestPathAndQuery.includes(TOKEN);

                    return (
                        <section style={{ "margin-top": "1.5rem", padding: "1rem", border: "1px solid #ccc" }}>
                            <h2>{result.method} server function</h2>
                            <p>
                                <strong style={{ color: isHeaderReceived ? "green" : "crimson" }}>
                                    {isHeaderReceived ? "OK" : "BUG"}
                                </strong>{" "}
                                <code>Authorization</code> HTTP header received by the server:{" "}
                                <code>{JSON.stringify(result.authorizationHeader)}</code>
                                <br />
                                Expected: <code>{JSON.stringify(`Bearer ${TOKEN}`)}</code>
                            </p>
                            <p>
                                <strong style={{ color: isTokenInUrl ? "crimson" : "green" }}>
                                    {isTokenInUrl ? "BUG" : "OK"}
                                </strong>{" "}
                                URL requested by the browser{isTokenInUrl ? " (it contains the token)" : ""}:
                                <br />
                                <code style={{ "word-break": "break-all" }}>{result.requestPathAndQuery}</code>
                            </p>
                        </section>
                    );
                }}
            </For>
            <Show when={results().length === 0}>
                <p>Nothing called yet.</p>
            </Show>
        </>
    );
}
