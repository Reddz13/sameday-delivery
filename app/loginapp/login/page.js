"use client";
import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const [method, setMethod] = useState("email");
  const [contact, setContact] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [step, setStep] = useState("send");
  const [loading, setLoading] = useState(false);

  async function handleSendCode(e) {
    e.preventDefault();
    setLoading(true);
    const { error } =
      method === "email"
        ? await supabase.auth.signInWithOtp({ email: contact })
        : await supabase.auth.signInWithOtp({ phone: contact });

    setLoading(false);
    if (error) {
      alert("Error sending code: " + error.message);
    } else {
      setStep("verify");
    }
  }

  async function handleVerifyCode(e) {
    e.preventDefault();
    setLoading(true);
    const { error } =
      method === "email"
        ? await supabase.auth.verifyOtp({ email: contact, token: otpCode, type: "email" })
        : await supabase.auth.verifyOtp({ phone: contact, token: otpCode, type: "sms" });

    setLoading(false);
    if (error) {
      alert("Invalid code: " + error.message);
    } else {
      window.location.href = "/driver";
    }
  }

  const cardStyle = {
    backgroundColor: "#141414",
    padding: "22px",
    borderRadius: "12px",
    border: "1px solid #262626",
  };
  const inputStyle = {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #404040",
    backgroundColor: "#0a0a0a",
    color: "#ffffff",
    fontSize: "15px",
    marginTop: "6px",
    marginBottom: "14px",
    boxSizing: "border-box",
  };

  return (
    <div>
      <h1 style={{ fontSize: "22px", margin: "0 0 6px 0", color: "#ffffff" }}>
        Sign In / <span style={{ color: "#f97316" }}>Create Account</span>
      </h1>
      <p style={{ color: "#a3a3a3", fontSize: "14px", margin: "0 0 18px 0" }}>
        We will send a 6-digit verification code to log you in securely.
      </p>

      <div style={cardStyle}>
        <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
          <button
            type="button"
            onClick={() => { setMethod("email"); setStep("send"); }}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "8px",
              border: method === "email" ? "1px solid #f97316" : "1px solid #262626",
              backgroundColor: method === "email" ? "rgba(249, 115, 22, 0.15)" : "#0a0a0a",
              color: method === "email" ? "#f97316" : "#a3a3a3",
              fontWeight: "700",
            }}
          >
            Email Address
          </button>
          <button
            type="button"
            onClick={() => { setMethod("phone"); setStep("send"); }}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "8px",
              border: method === "phone" ? "1px solid #f97316" : "1px solid #262626",
              backgroundColor: method === "phone" ? "rgba(249, 115, 22, 0.15)" : "#0a0a0a",
              color: method === "phone" ? "#f97316" : "#a3a3a3",
              fontWeight: "700",
            }}
          >
            Phone Number
          </button>
        </div>

        {step === "send" ? (
          <form onSubmit={handleSendCode}>
            <label style={{ fontSize: "13px", fontWeight: "600", color: "#d4d4d4" }}>
              {method === "email" ? "Enter Your Email Address" : "Enter Mobile Number (with +353)"}
            </label>
            <input
              required
              type={method === "email" ? "email" : "tel"}
              placeholder={method === "email" ? "driver@example.com" : "+353871234567"}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              style={inputStyle}
            />
            <button
              disabled={loading}
              type="submit"
              style={{
                width: "100%",
                padding: "14px",
                backgroundColor: "#f97316",
                color: "#000000",
                border: "none",
                borderRadius: "8px",
                fontSize: "15px",
                fontWeight: "800",
              }}
            >
              {loading ? "Sending Code..." : "Send 6-Digit Login Code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode}>
            <div style={{ fontSize: "13px", color: "#fb923c", marginBottom: "12px" }}>
              ✓ Code sent to <strong>{contact}</strong>
            </div>
            <label style={{ fontSize: "13px", fontWeight: "600", color: "#d4d4d4" }}>
              Enter 6-Digit Verification Code
            </label>
            <input
              required
              maxLength={6}
              placeholder="123456"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              style={{ ...inputStyle, textAlign: "center", fontSize: "22px", letterSpacing: "6px" }}
            />
            <button
              disabled={loading}
              type="submit"
              style={{
                width: "100%",
                padding: "14px",
                backgroundColor: "#f97316",
                color: "#000000",
                border: "none",
                borderRadius: "8px",
                fontSize: "15px",
                fontWeight: "800",
              }}
            >
              {loading ? "Verifying..." : "Verify & Continue"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
