// Vercel serverless function: captures the PayPal order, checks it, then unlocks Premium for the signed-in user.
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

if (!getApps().length) initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });

const PRICE = "3.82";
const base = process.env.PAYPAL_ENV === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const idToken = (req.headers.authorization || "").replace("Bearer ", "");
    const { uid } = await getAuth().verifyIdToken(idToken);
    const { orderID } = req.body || {};
    if (!orderID) return res.status(400).json({ error: "Missing orderID" });

    const basic = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString("base64");
    const auth = await (await fetch(`${base}/v1/oauth2/token`, {
      method: "POST",
      headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: "grant_type=client_credentials",
    })).json();
    const order = await (await fetch(`${base}/v2/checkout/orders/${encodeURIComponent(orderID)}/capture`, {
      method: "POST",
      headers: { Authorization: `Bearer ${auth.access_token}`, "Content-Type": "application/json" },
    })).json();

    const paid = order.purchase_units?.[0]?.payments?.captures?.[0];
    if (order.status !== "COMPLETED" || paid?.amount?.value !== PRICE || paid?.amount?.currency_code !== "USD") {
      return res.status(402).json({ error: "Payment not completed" });
    }
    await getFirestore().doc(`users/${uid}`).set(
      { subscription: "premium", paypalOrderId: orderID, premiumSince: new Date().toISOString() },
      { merge: true }
    );
    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Could not verify payment" });
  }
}
