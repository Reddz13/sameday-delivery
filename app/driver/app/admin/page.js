"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function AdminApp() {
  const [pin, setPin] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [orders, setOrders] = useState([]);

  async function loadAllOrders() {
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (data) setOrders(data);
  }

  useEffect(() => {
    if (unlocked) {
      loadAllOrders();
    }
  }, [unlocked]);

  async function cancelOrder(id) {
    await supabase.from("orders").update({ status: "cancelled" }).eq("id", id);
    loadAllOrders();
  }

  if (!unlocked) {
    return (
      <div
        style={{
          backgroundColor: "#141414",
          padding: "24px",
          borderRadius: "12px",
          border: "1px solid #262626",
          textAlign: "center",
        }}
      >
        <h2 style={{ margin: "0 0 8px 0", color: "#ffffff" }}>
          Admin <span style={{ color: "#f97316" }}>Control Center</span>
        </h2>
        <p style={{ fontSize: "14px", color: "#a3a3a3", marginBottom: "16px" }}>
          Enter your 4-digit operations PIN (Default: 1234)
        </p>
        <input
          type="password"
          maxLength={4}
          placeholder="••••"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          style={{
            padding: "12px",
            fontSize: "18px",
            textAlign: "center",
            letterSpacing: "6px",
            width: "140px",
            borderRadius: "8px",
            border: "1px solid #f97316",
            backgroundColor: "#0a0a0a",
            color: "#ffffff",
            marginBottom: "14px",
          }}
        />
        <br />
        <button
          onClick={() => (pin === "1234" ? setUnlocked(true) : alert("Incorrect PIN"))}
          style={{
            padding: "12px 24px",
            backgroundColor: "#f97316",
            color: "#000000",
            border: "none",
            borderRadius: "8px",
            fontWeight: "800",
          }}
        >
          Unlock Dashboard
        </button>
      </div>
    );
  }

  const activeOrders = orders.filter((o) => o.status !== "cancelled");
  const totalRevenue = activeOrders.reduce((sum, o) => sum + Number(o.price_eur), 0);
  const platformFee = (totalRevenue * 0.2).toFixed(2);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h1 style={{ fontSize: "22px", margin: 0, color: "#ffffff" }}>
          Operations & <span style={{ color: "#f97316" }}>Dispatch</span>
        </h1>
        <button
          onClick={loadAllOrders}
          style={{
            padding: "6px 12px",
            borderRadius: "6px",
            border: "1px solid #f97316",
            backgroundColor: "#141414",
            color: "#f97316",
            fontSize: "12px",
            fontWeight: "700",
          }}
        >
          Refresh
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "20px" }}>
        <div style={{ backgroundColor: "#141414", padding: "12px", borderRadius: "10px", border: "1px solid #262626" }}>
          <div style={{ fontSize: "11px", color: "#a3a3a3" }}>TOTAL ORDERS</div>
          <div style={{ fontSize: "20px", fontWeight: "800", color: "#ffffff" }}>{activeOrders.length}</div>
        </div>
        <div style={{ backgroundColor: "#141414", padding: "12px", borderRadius: "10px", border: "1px solid #262626" }}>
          <div style={{ fontSize: "11px", color: "#a3a3a3" }}>GROSS VOLUME</div>
          <div style={{ fontSize: "20px", fontWeight: "800", color: "#ffffff" }}>€{totalRevenue.toFixed(2)}</div>
        </div>
        <div style={{ backgroundColor: "#141414", padding: "12px", borderRadius: "10px", border: "1px solid #f97316" }}>
          <div style={{ fontSize: "11px", color: "#fb923c" }}>YOUR 20% CUT</div>
          <div style={{ fontSize: "20px", fontWeight: "800", color: "#f97316" }}>€{platformFee}</div>
        </div>
      </div>

      {orders.map((o) => (
        <div
          key={o.id}
          style={{
            backgroundColor: "#141414",
            padding: "14px",
            borderRadius: "10px",
            border: "1px solid #262626",
            marginBottom: "10px",
            opacity: o.status === "cancelled" ? 0.5 : 1,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "700", fontSize: "14px" }}>
            <span style={{ color: "#ffffff" }}>
              {o.pickup_city} → {o.dropoff_city} (<span style={{ color: "#f97316" }}>€{o.price_eur}</span>)
            </span>
            <span style={{ textTransform: "uppercase", fontSize: "12px", color: "#fb923c" }}>{o.status}</span>
          </div>
          <div style={{ fontSize: "12px", color: "#a3a3a3", marginTop: "4px" }}>
            Customer: {o.customer_name} • Driver: {o.driver_name || "Unassigned"}
          </div>
          {o.status !== "cancelled" && o.status !== "delivered" && (
            <button
              onClick={() => cancelOrder(o.id)}
              style={{
                marginTop: "8px",
                padding: "6px 10px",
                fontSize: "12px",
                backgroundColor: "#450a0a",
                color: "#fca5a5",
                border: "1px solid #991b1b",
                borderRadius: "6px",
              }}
            >
              Cancel Order
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
