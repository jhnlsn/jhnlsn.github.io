const price = document.getElementById("bt-price");
const updated = document.getElementById("btc-updated");
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

async function refreshPrice() {
    try {
        const response = await fetch("https://api.coinbase.com/v2/prices/BTC-USD/spot", {
            signal: AbortSignal.timeout(10000),
        });
        if (!response.ok) throw new Error("Quote request failed");

        const { data } = await response.json();
        const amount = Number(data.amount);
        if (data.base !== "BTC" || data.currency !== "USD" ||
            typeof data.amount !== "string" || !Number.isFinite(amount) || amount <= 0) {
            throw new Error("Invalid BTC/USD quote");
        }

        price.textContent = usd.format(amount);
        updated.textContent = "Coinbase · BTC/USD · Retrieved " + new Date().toLocaleString();
    } catch {
        price.textContent = "Unavailable";
        updated.textContent = "Coinbase · BTC/USD · Retrying in one minute";
    }
}

refreshPrice();
setInterval(refreshPrice, 60000);
