import { useState, useRef, useCallback } from "react";

const API_URL = import.meta.env.VITE_API_URL || "https://dental-xray-backend-fyd8.onrender.com";

const CONDITIONS = [
  { label: "Caries", color: "#1d4ed8", bg: "#dbeafe" },
  { label: "Crown", color: "#065f46", bg: "#d1fae5" },
  { label: "Missing Teeth", color: "#92400e", bg: "#fef3c7" },
  { label: "Periapical Lesion", color: "#9d174d", bg: "#fce7f3" },
  { label: "Root Canal Treatment", color: "#4c1d95", bg: "#ede9fe" },
  { label: "Bone Loss", color: "#991b1b", bg: "#fee2e2" },
];

const BADGE_COLORS = {
  Caries: { color: "#1d4ed8", bg: "#dbeafe" },
  Crown: { color: "#065f46", bg: "#d1fae5" },
  Missing_Teeth: { color: "#92400e", bg: "#fef3c7" },
  Periapical_Lesion: { color: "#9d174d", bg: "#fce7f3" },
  Root_Canal_Treatment: { color: "#4c1d95", bg: "#ede9fe" },
  Bone_Loss: { color: "#991b1b", bg: "#fee2e2" },
};

// SVG tooth icon for branding
const ToothIcon = ({ size = 28, color = "#0891b2" }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <path
      d="M16 3C12 3 8 6 8 10c0 2 .8 3.5 1.5 5C10.5 17 11 19 10.5 22c-.5 3-1 5.5-1 6.5C9.5 30 10.5 31 16 31s6.5-1 6.5-2.5c0-1-.5-3.5-1-6.5C21 19 21.5 17 22.5 15c.7-1.5 1.5-3 1.5-5 0-4-4-7-8-7z"
      fill={color}
      opacity="0.9"
    />
    <path
      d="M13 3.5C11 4.5 9 7 9 10"
      stroke="white"
      strokeWidth="1"
      strokeLinecap="round"
      opacity="0.4"
    />
  </svg>
);

// Decorative dental SVG bg pattern
const DentalBgPattern = () => (
  <svg
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      opacity: 0.04,
      pointerEvents: "none",
    }}
    viewBox="0 0 800 600"
    preserveAspectRatio="xMidYMid slice"
  >
    {/* Large tooth shapes scattered */}
    {[
      [60, 80, 1.2], [200, 300, 0.8], [400, 50, 1.0], [620, 200, 0.9],
      [720, 420, 1.1], [100, 480, 0.7], [500, 350, 0.85], [330, 500, 1.0],
    ].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x},${y}) scale(${s})`}>
        <path
          d="M20 0C12 0 4 6 4 13c0 3 1 5 2 7.5C7.5 23.5 8 27 7.5 31c-.5 4-1.2 7-1.2 8.5C6.3 41.5 8 43 20 43s13.7-1.5 13.7-3.5c0-1.5-.7-4.5-1.2-8.5C32 27 32.5 23.5 34 20.5c1-2.5 2-4.5 2-7.5C36 6 28 0 20 0z"
          fill="#0891b2"
        />
      </g>
    ))}
    {/* Circular dental mirror shapes */}
    {[
      [150, 150], [500, 100], [700, 320], [250, 400], [600, 500],
    ].map(([x, y], i) => (
      <circle key={`c${i}`} cx={x} cy={y} r="18" fill="none" stroke="#0891b2" strokeWidth="2.5" />
    ))}
    {/* Cross/plus shapes (medical) */}
    {[
      [350, 200], [80, 350], [680, 100], [440, 460],
    ].map(([x, y], i) => (
      <g key={`p${i}`}>
        <rect x={x - 3} y={y - 12} width="6" height="24" fill="#0369a1" />
        <rect x={x - 12} y={y - 3} width="24" height="6" fill="#0369a1" />
      </g>
    ))}
  </svg>
);

// Right-side decorative illustration
const DentalIllustration = () => (
  <svg viewBox="0 0 280 400" fill="none" style={{ width: "100%", maxWidth: 260, opacity: 0.9 }}>
    {/* Background circle */}
    <circle cx="140" cy="200" r="160" fill="#e0f2fe" opacity="0.5" />
    <circle cx="140" cy="200" r="120" fill="#bae6fd" opacity="0.3" />

    {/* Main large tooth */}
    <g transform="translate(75, 60)">
      <path
        d="M65 0C45 0 20 16 20 35c0 8 3 14 6 20C31 63 33 73 31 85c-2 12-5 22-5 28C26 120 32 126 65 126s39-6 39-13c0-6-3-16-5-28C97 73 99 63 104 55c3-6 6-12 6-20C110 16 85 0 65 0z"
        fill="url(#toothGrad)"
        filter="url(#shadow)"
      />
      {/* Tooth shine */}
      <path d="M42 8C34 14 28 24 28 33" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
      <path d="M55 4C48 7 42 13 40 20" stroke="white" strokeWidth="3" strokeLinecap="round" opacity="0.4" />
      {/* Root lines */}
      <path d="M50 108 Q48 118 46 128" stroke="#7dd3fc" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      <path d="M65 112 Q65 122 65 132" stroke="#7dd3fc" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      <path d="M80 108 Q82 118 84 128" stroke="#7dd3fc" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
    </g>

    {/* Smaller teeth flanking */}
    <g transform="translate(30, 110) scale(0.55)">
      <path d="M40 0C25 0 10 10 10 22c0 5 2 9 4 13C17 40 18 47 17 54c-1 7-3 13-3 17C14 75 18 78 40 78s26-3 26-7c0-4-2-10-3-17C62 47 63 40 66 35c2-4 4-8 4-13C70 10 55 0 40 0z" fill="#7dd3fc" />
    </g>
    <g transform="translate(192, 105) scale(0.55)">
      <path d="M40 0C25 0 10 10 10 22c0 5 2 9 4 13C17 40 18 47 17 54c-1 7-3 13-3 17C14 75 18 78 40 78s26-3 26-7c0-4-2-10-3-17C62 47 63 40 66 35c2-4 4-8 4-13C70 10 55 0 40 0z" fill="#7dd3fc" />
    </g>

    {/* Dental tools floating */}
    {/* Mirror */}
    <g transform="translate(30, 250)">
      <circle cx="20" cy="20" r="16" fill="none" stroke="#0891b2" strokeWidth="3" />
      <circle cx="20" cy="20" r="10" fill="#e0f2fe" opacity="0.8" />
      <line x1="20" y1="36" x2="20" y2="60" stroke="#0891b2" strokeWidth="3" strokeLinecap="round" />
    </g>
    {/* Scaler / probe */}
    <g transform="translate(195, 240) rotate(-30)">
      <rect x="8" y="0" width="6" height="50" rx="3" fill="#0369a1" opacity="0.7" />
      <path d="M11 50 Q14 60 18 55" stroke="#0369a1" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.7" />
    </g>
    {/* Toothbrush */}
    <g transform="translate(115, 280)">
      <rect x="0" y="0" width="14" height="55" rx="7" fill="#0891b2" opacity="0.6" />
      <rect x="2" y="0" width="10" height="18" rx="5" fill="#0369a1" opacity="0.8" />
      {[0, 3, 6, 9].map((x) =>
        [0, 4, 8, 12].map((y, i) => (
          <line key={`b${x}${i}`} x1={3 + x / 3} y1={2 + y} x2={3 + x / 3} y2={y - 2} stroke="white" strokeWidth="1" strokeLinecap="round" opacity="0.9" />
        ))
      )}
    </g>

    {/* Medical cross */}
    <g transform="translate(210, 300)" opacity="0.35">
      <rect x="8" y="0" width="10" height="32" rx="2" fill="#0891b2" />
      <rect x="0" y="8" width="26" height="10" rx="2" fill="#0891b2" />
    </g>

    {/* Sparkle dots */}
    {[[50, 50], [220, 70], [35, 190], [240, 195], [130, 30]].map(([x, y], i) => (
      <circle key={`d${i}`} cx={x} cy={y} r="4" fill="#0891b2" opacity="0.25" />
    ))}

    <defs>
      <linearGradient id="toothGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor="#e0f2fe" />
        <stop offset="100%" stopColor="#bae6fd" />
      </linearGradient>
      <filter id="shadow" x="-10%" y="-5%" width="120%" height="120%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#0891b2" floodOpacity="0.15" />
      </filter>
    </defs>
  </svg>
);

export default function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const handleFile = useCallback((f) => {
    if (!f) return;
    setFile(f);
    setResult(null);
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(f);
  }, []);

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragging(false);
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const runDetection = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`${API_URL}/api/predict`, { method: "POST", body: fd });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Count detections per class
  const detectionSummary = result?.detections
    ? result.detections.reduce((acc, d) => {
        acc[d.class] = (acc[d.class] || 0) + 1;
        return acc;
      }, {})
    : {};

  const totalDetections = result?.detections?.length || 0;
  const avgConf = result?.detections?.length
    ? (result.detections.reduce((s, d) => s + d.confidence, 0) / result.detections.length * 100).toFixed(1)
    : null;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f0f9ff",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Background dental pattern */}
      <DentalBgPattern />

      {/* Top gradient accent */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0,
        height: 4,
        background: "linear-gradient(90deg, #0369a1, #0891b2, #06b6d4, #0891b2, #0369a1)",
      }} />

      {/* Navbar */}
      <nav style={{
        position: "relative", zIndex: 10,
        background: "rgba(255,255,255,0.9)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid #e0f2fe",
        padding: "0 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 64,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: "linear-gradient(135deg, #0891b2, #0369a1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 2px 8px rgba(8,145,178,0.3)",
          }}>
            <ToothIcon size={22} color="white" />
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, color: "#0c4a6e", letterSpacing: "-0.5px" }}>
            Dental<span style={{ color: "#0891b2" }}>yze</span>
          </span>
          <span style={{
            marginLeft: 8, fontSize: 10, fontWeight: 600,
            background: "#e0f2fe", color: "#0369a1",
            padding: "2px 8px", borderRadius: 20,
            letterSpacing: "0.5px", textTransform: "uppercase",
          }}>AI Beta</span>
        </div>
        <div style={{ display: "flex", gap: 28 }}>
          {["Dashboard", "History", "Reports", "About"].map((l) => (
            <a key={l} href="#" style={{
              fontSize: 14, color: "#64748b", textDecoration: "none",
              fontWeight: 500, transition: "color 0.2s",
            }}
              onMouseOver={(e) => (e.target.style.color = "#0891b2")}
              onMouseOut={(e) => (e.target.style.color = "#64748b")}
            >{l}</a>
          ))}
        </div>
        <button style={{
          padding: "8px 20px", borderRadius: 24,
          background: "linear-gradient(135deg, #0891b2, #0369a1)",
          color: "white", border: "none", fontSize: 13, fontWeight: 600,
          cursor: "pointer", boxShadow: "0 2px 8px rgba(8,145,178,0.3)",
        }}>Sign In</button>
      </nav>

      {/* Hero section */}
      <div style={{
        position: "relative", zIndex: 10,
        display: "grid",
        gridTemplateColumns: "1fr auto",
        gap: 0,
        maxWidth: 1200,
        margin: "0 auto",
        padding: "32px 32px 0",
        alignItems: "start",
      }}>
        {/* Left: heading */}
        <div style={{ paddingTop: 8 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            background: "#e0f2fe", borderRadius: 20,
            padding: "4px 14px", marginBottom: 14,
            border: "1px solid #bae6fd",
          }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#0891b2" }} />
            <span style={{ fontSize: 12, color: "#0369a1", fontWeight: 600 }}>
              YOLOv8s · mAP@0.5: 0.49
            </span>
          </div>
          <h1 style={{
            fontSize: 34, fontWeight: 800, color: "#0c4a6e",
            letterSpacing: "-0.8px", lineHeight: 1.2, marginBottom: 10,
          }}>
            Panoramic X-Ray<br />
            <span style={{ color: "#0891b2" }}>Detection</span>
          </h1>
          <p style={{ fontSize: 15, color: "#64748b", lineHeight: 1.6, maxWidth: 460 }}>
            Upload a dental panoramic X-ray and let our AI identify conditions instantly — powered by deep learning trained on 5,958 clinical images.
          </p>
        </div>

        {/* Right: dental illustration */}
        <div style={{ width: 200, marginTop: -16 }}>
          <DentalIllustration />
        </div>
      </div>

      {/* Main content */}
      <div style={{
        position: "relative", zIndex: 10,
        maxWidth: 1200, margin: "0 auto",
        padding: "20px 32px 48px",
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 24,
      }}>

        {/* Upload Panel */}
        <div style={{
          background: "rgba(255,255,255,0.95)",
          borderRadius: 20, border: "1px solid #bae6fd",
          padding: 28,
          boxShadow: "0 4px 24px rgba(8,145,178,0.08)",
        }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 8, marginBottom: 20,
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: "#e0f2fe",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M4 16l4-4 4 4 4-8 4 8" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: "#0c4a6e" }}>Upload Panoramic X-Ray</h2>
          </div>

          {/* Drop zone */}
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            style={{
              border: `2px dashed ${dragging ? "#0891b2" : "#93c5fd"}`,
              borderRadius: 14,
              padding: "32px 20px",
              textAlign: "center",
              cursor: "pointer",
              background: dragging ? "#e0f2fe" : preview ? "#f0f9ff" : "#fafeff",
              transition: "all 0.2s",
              marginBottom: 16,
              position: "relative",
              overflow: "hidden",
            }}
          >
            {preview ? (
              <div>
                <img src={preview} alt="preview" style={{
                  maxHeight: 180, maxWidth: "100%", borderRadius: 10,
                  objectFit: "contain",
                  boxShadow: "0 2px 12px rgba(8,145,178,0.15)",
                }} />
                <p style={{ fontSize: 12, color: "#0891b2", marginTop: 8, fontWeight: 500 }}>
                  {file?.name}
                </p>
              </div>
            ) : (
              <>
                <div style={{
                  width: 52, height: 52, borderRadius: "50%",
                  background: "linear-gradient(135deg, #e0f2fe, #bae6fd)",
                  margin: "0 auto 14px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 2px 12px rgba(8,145,178,0.15)",
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M12 16V8M12 8L9 11M12 8l3 3" stroke="#0891b2" strokeWidth="2.2" strokeLinecap="round" />
                    <path d="M20 16.7A5 5 0 0017 7h-1.26A8 8 0 104 15.3" stroke="#0369a1" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
                <p style={{ fontSize: 15, fontWeight: 700, color: "#0c4a6e", marginBottom: 4 }}>
                  Drag & drop or click to upload
                </p>
                <p style={{ fontSize: 13, color: "#94a3b8" }}>
                  Drop your panoramic X-ray here
                </p>
                <p style={{ fontSize: 11, color: "#cbd5e1", marginTop: 6 }}>
                  JPG, PNG supported · Max 10MB
                </p>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => handleFile(e.target.files[0])}
            />
          </div>

          {/* Run button */}
          <button
            onClick={runDetection}
            disabled={!file || loading}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: 12,
              background: file && !loading
                ? "linear-gradient(135deg, #0891b2, #0369a1)"
                : "#e2e8f0",
              color: file && !loading ? "white" : "#94a3b8",
              border: "none",
              fontSize: 15, fontWeight: 700,
              cursor: file && !loading ? "pointer" : "not-allowed",
              transition: "all 0.2s",
              letterSpacing: "-0.2px",
              boxShadow: file && !loading ? "0 4px 16px rgba(8,145,178,0.3)" : "none",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}
          >
            {loading ? (
              <>
                <div style={{
                  width: 18, height: 18, border: "2.5px solid rgba(255,255,255,0.3)",
                  borderTopColor: "white", borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                }} />
                Analyzing X-Ray...
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                  <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M8 11h6M11 8v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                Run Detection
              </>
            )}
          </button>

          {error && (
            <div style={{
              marginTop: 12, padding: "10px 14px",
              background: "#fee2e2", borderRadius: 10,
              border: "1px solid #fca5a5",
              fontSize: 13, color: "#991b1b",
            }}>
              {error}
            </div>
          )}

          {/* Conditions */}
          <div style={{ marginTop: 22 }}>
            <p style={{
              fontSize: 11, fontWeight: 700, color: "#94a3b8",
              textTransform: "uppercase", letterSpacing: "1px", marginBottom: 10,
            }}>Detectable Conditions</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {CONDITIONS.map(({ label, color, bg }) => (
                <span key={label} style={{
                  padding: "4px 11px", borderRadius: 20,
                  background: bg, color, fontSize: 12, fontWeight: 600,
                  border: `1px solid ${color}22`,
                }}>{label}</span>
              ))}
            </div>
          </div>

          {/* Info cards */}
          <div style={{
            marginTop: 22, display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr", gap: 10,
          }}>
            {[
              { icon: "⚡", label: "Fast", value: "< 3s" },
              { icon: "🎯", label: "Precision", value: "57%" },
              { icon: "📊", label: "Trained on", value: "5,958" },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{
                background: "#f0f9ff", border: "1px solid #bae6fd",
                borderRadius: 10, padding: "10px 12px", textAlign: "center",
              }}>
                <div style={{ fontSize: 16, marginBottom: 2 }}>{icon}</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#0891b2" }}>{value}</div>
                <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 600 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Result Panel */}
        <div style={{
          background: "rgba(255,255,255,0.95)",
          borderRadius: 20, border: "1px solid #bae6fd",
          padding: 28,
          boxShadow: "0 4px 24px rgba(8,145,178,0.08)",
          display: "flex", flexDirection: "column",
        }}>
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            marginBottom: 20,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: result ? "#d1fae5" : "#f1f5f9",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="3" width="18" height="18" rx="3" stroke={result ? "#059669" : "#94a3b8"} strokeWidth="2" />
                  <path d="M8 12l3 3 5-5" stroke={result ? "#059669" : "#94a3b8"} strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: "#0c4a6e" }}>Detection Result</h2>
            </div>
            {result && (
              <span style={{
                padding: "3px 12px", borderRadius: 20,
                background: "#d1fae5", color: "#065f46",
                fontSize: 12, fontWeight: 700,
                border: "1px solid #a7f3d0",
              }}>
                {totalDetections} found
              </span>
            )}
          </div>

          {/* Result image */}
          <div style={{
            flex: 1,
            border: `2px dashed ${result ? "#93c5fd" : "#e2e8f0"}`,
            borderRadius: 14,
            minHeight: 200,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: result ? "#f8fafc" : "#fafeff",
            overflow: "hidden",
            marginBottom: 16,
            position: "relative",
          }}>
            {result?.image ? (
              <img
                src={`data:image/jpeg;base64,${result.image}`}
                alt="Detection result"
                style={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: 12 }}
              />
            ) : (
              <div style={{ textAlign: "center" }}>
                <div style={{
                  width: 56, height: 56, borderRadius: "50%",
                  background: "#f1f5f9",
                  margin: "0 auto 12px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <ToothIcon size={28} color="#cbd5e1" />
                </div>
                <p style={{ fontSize: 14, color: "#94a3b8", fontWeight: 500 }}>
                  Annotated X-ray appears here
                </p>
                <p style={{ fontSize: 12, color: "#cbd5e1", marginTop: 4 }}>
                  Upload an image and run detection
                </p>
              </div>
            )}
          </div>

          {/* Stats row */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10,
            marginBottom: result?.detections?.length ? 16 : 0,
          }}>
            {[
              { label: "Detections", value: result ? totalDetections : "—", color: "#0891b2" },
              { label: "Avg. Confidence", value: avgConf ? `${avgConf}%` : "—", color: "#0369a1" },
              { label: "Conditions", value: result ? Object.keys(detectionSummary).length : "—", color: "#0891b2" },
            ].map(({ label, value, color }) => (
              <div key={label} style={{
                background: "#f0f9ff", border: "1px solid #bae6fd",
                borderRadius: 10, padding: "12px 8px", textAlign: "center",
              }}>
                <div style={{ fontSize: 22, fontWeight: 800, color }}>{value}</div>
                <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 600, marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Detection breakdown */}
          {Object.entries(detectionSummary).length > 0 && (
            <div>
              <p style={{
                fontSize: 11, fontWeight: 700, color: "#94a3b8",
                textTransform: "uppercase", letterSpacing: "1px", marginBottom: 10,
              }}>Breakdown</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {Object.entries(detectionSummary).map(([cls, count]) => {
                  const colors = BADGE_COLORS[cls] || { color: "#0369a1", bg: "#e0f2fe" };
                  return (
                    <div key={cls} style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      padding: "8px 12px", borderRadius: 10,
                      background: colors.bg,
                      border: `1px solid ${colors.color}22`,
                    }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: colors.color }}>
                        {cls.replace(/_/g, " ")}
                      </span>
                      <span style={{
                        fontSize: 13, fontWeight: 800, color: colors.color,
                        background: "rgba(255,255,255,0.6)",
                        padding: "2px 10px", borderRadius: 20,
                      }}>{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div style={{
        position: "relative", zIndex: 10,
        borderTop: "1px solid #bae6fd",
        background: "rgba(255,255,255,0.7)",
        padding: "16px 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <ToothIcon size={18} color="#0891b2" />
          <span style={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}>
            Dentalyze · AI Dental Analysis
          </span>
        </div>
        <span style={{ fontSize: 12, color: "#94a3b8" }}>
          Powered by YOLOv8s · Not a substitute for clinical diagnosis
        </span>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
        body { background: #f0f9ff; }
        a:hover { color: #0891b2 !important; }
      `}</style>
    </div>
  );
}