import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/solid-router";
import type { JSX } from "@solidjs/web";

export const Route = createRootRoute({
    head: () => ({
        meta: [
            { charset: "utf-8" },
            { name: "viewport", content: "width=device-width, initial-scale=1" },
            { title: "Client middleware headers repro" }
        ]
    }),
    shellComponent: Shell,
    component: () => <Outlet />
});

function Shell(props: { children: JSX.Element }) {
    return (
        <html lang="en">
            <head>
                <HeadContent />
            </head>
            <body style={{ "font-family": "system-ui, sans-serif", margin: "2rem", "max-width": "60rem" }}>
                {props.children}
                <Scripts />
            </body>
        </html>
    );
}
