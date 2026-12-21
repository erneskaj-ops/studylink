const PREFIX = "oku-jospary-";

const CACHE = PREFIX + "v1";

const FILES = [

    "./",

    "./index.html",

    "./style.css",

    "./app.js",

    "./manifest.webmanifest",

    "./icons/icon-192.png",

    "./icons/icon-512.png",

    "./materials/html.pdf",

    "./materials/js.pdf",

    "./materials/ui.pdf"

];


self.addEventListener("install", event => {

    event.waitUntil(

        caches.open(CACHE).then(cache => {

            return cache.addAll(

                FILES.map(url =>

                    new Request(url, {

                        cache: "reload"

                    })

                )

            );

        })

    );

});


self.addEventListener("activate", event => {

    event.waitUntil(

        (async () => {

            const keys = await caches.keys();

            for (const key of keys) {

                if (
                    key.startsWith(PREFIX) &&
                    key !== CACHE
                ) {

                    await caches.delete(key);

                }

            }

            await self.clients.claim();

        })()

    );

});


self.addEventListener("fetch", event => {

    const request = event.request;

    if (request.method !== "GET") {

        return;

    }

    if (
        new URL(request.url).origin !==
        self.location.origin
    ) {

        return;

    }

    if (
        !request.url.startsWith(
            self.registration.scope
        )
    ) {

        return;

    }


    if (request.mode === "navigate") {

        event.respondWith(

            (async () => {

                try {

                    const response =
                        await fetch(request);

                    if (!response.ok) {

                        throw new Error();

                    }

                    return response;

                } catch (error) {

                    const cache =
                        await caches.open(CACHE);

                    return (

                        await cache.match(request) ||

                        await cache.match("./index.html")

                    );

                }

            })()

        );

    } else {

        event.respondWith(

            (async () => {

                const cache =
                    await caches.open(CACHE);

                const cachedResponse =
                    await cache.match(request);

                if (cachedResponse) {

                    return cachedResponse;

                }

                return fetch(request);

            })()

        );

    }

});