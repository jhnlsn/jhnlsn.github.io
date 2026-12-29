import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { HtmlValidate, Parser } from "html-validate";

const root = resolve(process.env.SITE_DIR || "..");
const origin = "https://jhnlsn.github.io";
const parser = new Parser(await new HtmlValidate().getConfigFor("../index.html"));
const page = parser.parseHtml(readFileSync(resolve(root, "index.html"), "utf8"));

function asset(url, sizes) {
    const link = new URL(url, origin);
    assert.equal(link.origin, origin, url);
    const bytes = readFileSync(resolve(root, "." + link.pathname));
    assert.ok(bytes.length, url);
    if (sizes) {
        assert.equal(bytes.toString("hex", 0, 8), "89504e470d0a1a0a", url);
        assert.equal(sizes, bytes.readUInt32BE(16) + "x" + bytes.readUInt32BE(20), url);
    }
    return bytes;
}

test("HTML assets and social preview resolve locally", () => {
    for (const element of page.querySelectorAll("[src], [href]")) {
        asset(element.getAttributeValue("src") ?? element.getAttributeValue("href"),
            element.getAttributeValue("sizes"));
    }
    asset(page.querySelector('meta[property="og:image"]').getAttributeValue("content"));
    const tile = parser.parseHtml(readFileSync(resolve(root, "browserconfig.xml"), "utf8"));
    asset(tile.querySelector("[src]").getAttributeValue("src"));
});

test("manifest identifies the site and declares the actual icon sizes", () => {
    const manifest = JSON.parse(asset(page.querySelector('link[rel="manifest"]').getAttributeValue("href")));
    assert.ok(manifest.name.trim());
    assert.equal(manifest.start_url, "/");
    assert.ok(manifest.icons.length > 0);
    for (const icon of manifest.icons) {
        assert.equal(icon.type, "image/png");
        assert.ok(icon.sizes);
        asset(icon.src, icon.sizes);
    }
});

test("refresh shows valid USD quotes, clears stale prices on errors and recovers", async () => {
    const elements = Object.fromEntries(page.querySelectorAll("[id]").map(el => [el.id, {}]));
    const quote = { base: "BTC", currency: "USD", amount: "12345.6" };
    let response = Response.json({ data: quote });
    let refresh;
    const requests = [];
    runInNewContext(asset(page.querySelector("script").getAttributeValue("src")).toString(), {
        document: { getElementById: id => elements[id] },
        AbortSignal,
        fetch: async url => { requests.push(url); return response; },
        setInterval: (callback, delay) => {
            assert.equal(delay, 60000);
            refresh = callback;
        },
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(requests, ["https://api.coinbase.com/v2/prices/BTC-USD/spot"]);
    assert.equal(elements["bt-price"].textContent, "$12,345.60");
    assert.match(elements["btc-updated"].textContent, /Retrieved/);

    for (response of [
        new Response(null, { status: 503 }),
        Response.json({ data: { ...quote, currency: "EUR" } }),
        Response.json({ data: { ...quote, amount: "<script>" } }),
        new Response("invalid JSON"),
    ]) {
        await refresh();
        assert.equal(elements["bt-price"].textContent, "Unavailable");
        assert.match(elements["btc-updated"].textContent, /Retrying/);
    }
    response = Response.json({ data: quote });
    await refresh();
    assert.equal(elements["bt-price"].textContent, "$12,345.60");
});
