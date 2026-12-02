import { useState, useEffect } from "react";
import { PayPalButtons } from "@paypal/react-paypal-js";
import { getPersistedItem } from "../services/persist";
import { useAuth } from "../contexts/AuthContext";

const PRICE = "3.82";

const Plan = ({ title, price, items, current, children }) => (
  <div className="card" style={{ minWidth: 300, textAlign: "center", border: current ? "2px solid #207985" : "1px solid #ccc" }}>
    <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", marginBottom: "1rem" }}>{title}</h2>
    <p style={{ fontSize: "2rem", fontWeight: "bold", color: "#207985" }}>{price}</p>
    <ul style={{ textAlign: "left", margin: "1rem 0" }}>{items.map((i) => <li key={i}>{i}</li>)}</ul>
    {current ? <button className="btn" style={{ background: "#ccc" }} disabled>Current Plan</button> : children}
  </div>
);

const Pricing = () => {
  const { currentUser, openAuthModal } = useAuth();
  const [plan, setPlan] = useState("free");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    getPersistedItem("subscription", "free").then(setPlan);
  }, [currentUser]);

  // The server captures the payment, checks it, and only then unlocks Premium.
  const unlock = async (orderID) => {
    const token = await currentUser.getIdToken();
    const res = await fetch("/api/paypal-capture", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ orderID }),
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Payment could not be verified");
    setPlan("premium");
    setMsg("Payment verified. You are now a Premium member!");
  };

  return (
    <div className="container" style={{ padding: "3rem 0" }}>
      <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", textAlign: "center", marginBottom: "2rem" }}>Choose Your Plan</h1>
      <div style={{ display: "flex", gap: "2rem", justifyContent: "center", flexWrap: "wrap" }}>
        <Plan title="Free Plan" price="$0" current={plan === "free"}
          items={["Access to basic courses", "Interactive quizzes", "Progress tracking", "Community support"]} />
        <Plan title="Premium Plan" price={`$${PRICE} one-time`} current={plan === "premium"}
          items={["All free features", "Course assignments and projects", "Verifiable completion certificates", "Advanced courses", "Priority support"]}>
          {!currentUser ? (
            <button className="btn" onClick={openAuthModal}>Log in to upgrade</button>
          ) : (
            <PayPalButtons
              style={{ layout: "vertical", color: "blue" }}
              createOrder={(d, a) => a.order.create({ purchase_units: [{ amount: { value: PRICE, currency_code: "USD" }, description: "CourseCode Premium" }] })}
              onApprove={(d) => unlock(d.orderID).catch((e) => setMsg(e.message))}
              onError={() => setMsg("Payment failed. Please try again.")}
            />
          )}
        </Plan>
      </div>
      {msg && <p style={{ textAlign: "center", marginTop: "1.5rem", fontWeight: 600 }}>{msg}</p>}
    </div>
  );
};

export default Pricing;
