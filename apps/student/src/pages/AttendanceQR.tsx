import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Html5QrcodeScanner } from "html5-qrcode";

export default function AttendanceQR() {
  const [result, setResult] = useState<string>("");
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const token = localStorage.getItem("token");
  async function verify(data: string) {
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/attendance/verify`, { token: data }, { headers: { Authorization: `Bearer ${token}` } });
      setResult("verified");
    } catch (e: any) {
      setResult("error");
    }
  }
  useEffect(() => {
    const scanner = new Html5QrcodeScanner("attendance-qr-reader", { fps: 15, qrbox: 300, disableFlip: true });
    scannerRef.current = scanner;
    scanner.render((text) => verify(text), () => {});
    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);
  const ok = result === "verified";
  return (
    <div className="container">
      <div className="card">
        <div className="hero-title">Attendance QR</div>
        <div className="scan-container" style={{ marginTop: 12 }}>
          <div className="accent-orb"></div>
          <div id="attendance-qr-reader" style={{ width: 380 }}></div>
        </div>
        <div className={`status ${ok ? "success" : result === "error" ? "error" : ""}`}>
          {ok ? "Verified" : result === "error" ? "Scan failed" : "Scan the meal QR"}
        </div>
      </div>
    </div>
  );
}
