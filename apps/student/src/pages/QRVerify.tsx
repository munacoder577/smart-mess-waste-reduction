import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Html5QrcodeScanner } from "html5-qrcode";

export default function QRVerify() {
  const [result, setResult] = useState<string>("");
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const token = localStorage.getItem("token");
  async function verify(data: string) {
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/attendance/verify`, { token: data }, { headers: { Authorization: `Bearer ${token}` } });
      setResult(JSON.stringify(res.data));
    } catch (e: any) {
      setResult("error");
    }
  }
  useEffect(() => {
    const scanner = new Html5QrcodeScanner("qr-reader", { fps: 15, qrbox: 300, disableFlip: true });
    scannerRef.current = scanner;
    scanner.render((text) => verify(text), () => {});
    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);
  const ok = result && result !== "error";
  return (
    <div className="container">
      <div className="card">
        <div className="hero-title">Scan QR to Confirm Meal</div>
        <div className="scan-container" style={{ marginTop: 12 }}>
          <div className="accent-orb"></div>
          <div id="qr-reader" style={{ width: 380 }}></div>
        </div>
        <div className={`status ${ok ? "success" : result === "error" ? "error" : ""}`}>
          {ok ? "Verified" : result === "error" ? "Scan failed" : "Point camera at the QR"}
        </div>
      </div>
    </div>
  );
}
