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

const ToothIcon = ({ size = 28, color = "#0891b2" }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <path
      d="M16 3C12 3 8 6 8 10c0 2 .8 3.5 1.5 5C10.5 17 11 19 10.5 22c-.5 3-1 5.5-1 6.5C9.5 30 10.5 31 16 31s6.5-1 6.5-2.5c0-1-.5-3.5-1-6.5C21 19 21.5 17 22.5 15c.7-1.5 1.5-3 1.5-5 0-4-4-7-8-7z"
      fill={color} opacity="0.9"
    />
    <path d="M13 3.5C11 4.5 9 7 9 10" stroke="white" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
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

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, [handleFile]);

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
    <div style={{ minHeight: "100vh", fontFamily: "'Nunito', 'DM Sans', sans-serif", position: "relative", overflow: "hidden" }}>

      {/* FULL PAGE REAL DENTAL PHOTO BACKGROUND */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0,
        backgroundImage: `url('https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=1800&q=80')`,
        backgroundSize: "cover",
        backgroundPosition: "center top",
        backgroundRepeat: "no-repeat",
        filter: "brightness(0.9) saturate(1.15)",
      }} />
      {/* Frosted gradient overlay */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 1,
        background: "linear-gradient(180deg, rgba(224,242,254,0.5) 0%, rgba(240,249,255,0.72) 35%, rgba(248,250,252,0.87) 100%)",
      }} />

      {/* Top accent bar */}
      <div style={{ position: "relative", zIndex: 10, height: 4, background: "linear-gradient(90deg,#0369a1,#0891b2,#06b6d4,#0891b2,#0369a1)" }} />

      {/* NAVBAR */}
      <nav style={{
        position: "relative", zIndex: 10,
        background: "rgba(255,255,255,0.72)",
        backdropFilter: "blur(18px)",
        borderBottom: "1px solid rgba(186,230,253,0.6)",
        padding: "0 36px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 64,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: "linear-gradient(135deg,#0891b2,#0369a1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 2px 10px rgba(8,145,178,0.35)",
          }}>
            <ToothIcon size={22} color="white" />
          </div>
          <span style={{ fontSize: 20, fontWeight: 900, color: "#0c4a6e", letterSpacing: "-0.5px" }}>
            Dental<span style={{ color: "#0891b2" }}>yze</span>
          </span>
          <span style={{
            marginLeft: 6, fontSize: 10, fontWeight: 700,
            background: "#e0f2fe", color: "#0369a1",
            padding: "2px 8px", borderRadius: 20, letterSpacing: "0.5px", textTransform: "uppercase",
          }}>AI Beta</span>
        </div>
        <div style={{ display: "flex", gap: 28 }}>
          {["Dashboard", "History", "Reports", "About"].map((l) => (
            <a key={l} href="#" style={{ fontSize: 14, color: "#475569", textDecoration: "none", fontWeight: 700 }}
              onMouseOver={e => e.target.style.color = "#0891b2"}
              onMouseOut={e => e.target.style.color = "#475569"}
            >{l}</a>
          ))}
        </div>
        <button style={{
          padding: "9px 22px", borderRadius: 24,
          background: "linear-gradient(135deg,#0891b2,#0369a1)",
          color: "white", border: "none", fontSize: 14, fontWeight: 800,
          cursor: "pointer", boxShadow: "0 2px 10px rgba(8,145,178,0.35)",
        }}>Sign In</button>
      </nav>

      {/* HERO — BIG CARTOON TITLE CENTERED */}
      <div style={{
        position: "relative", zIndex: 10,
        textAlign: "center",
        padding: "50px 20px 32px",
      }}>
        {/* Pill badge */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          background: "rgba(255,255,255,0.82)", borderRadius: 30,
          padding: "6px 18px", marginBottom: 20,
          border: "1.5px solid #bae6fd",
          boxShadow: "0 2px 14px rgba(8,145,178,0.13)",
          backdropFilter: "blur(8px)",
        }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#22c55e", animation: "pulse 1.8s infinite" }} />
          <span style={{ fontSize: 12, color: "#0369a1", fontWeight: 800, letterSpacing: "0.2px" }}>
            AI-Powered · YOLOv8s · mAP@0.5: 0.49
          </span>
        </div>

        {/* GIANT CARTOON "Dentalyze" */}
        <div style={{ marginBottom: 20, lineHeight: 1 }}>
          <span style={{
            display: "inline-block",
            fontSize: "clamp(58px, 9vw, 104px)",
            fontWeight: 900,
            fontFamily: "'Nunito', sans-serif",
            letterSpacing: "-3px",
            background: "linear-gradient(135deg, #0369a1 0%, #0891b2 35%, #06b6d4 60%, #0284c7 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0px 5px 0px rgba(3,105,161,0.18)) drop-shadow(3px 3px 0px rgba(186,230,253,0.8))",
            textShadow: "none",
          }}>
            Dental
          </span>
          <span style={{
            display: "inline-block",
            fontSize: "clamp(58px, 9vw, 104px)",
            fontWeight: 900,
            fontFamily: "'Nunito', sans-serif",
            letterSpacing: "-3px",
            background: "linear-gradient(135deg, #06b6d4 0%, #0ea5e9 50%, #38bdf8 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0px 5px 0px rgba(6,182,212,0.18)) drop-shadow(3px 3px 0px rgba(186,230,253,0.8))",
          }}>
            yze
          </span>
        </div>

        {/* Subtitle pill */}
        <div style={{
          display: "inline-block",
          fontSize: 16, fontWeight: 700,
          color: "#0c4a6e",
          background: "rgba(255,255,255,0.78)",
          padding: "9px 26px",
          borderRadius: 30,
          backdropFilter: "blur(10px)",
          border: "1.5px solid rgba(186,230,253,0.9)",
          boxShadow: "0 2px 14px rgba(8,145,178,0.10)",
        }}>
          🦷 Panoramic X-Ray Detection &nbsp;·&nbsp; Powered by Deep Learning
        </div>
      </div>

      {/* MAIN PANELS */}
      <div style={{
        position: "relative", zIndex: 10,
        maxWidth: 1100, margin: "0 auto",
        padding: "0 28px 52px",
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 24,
      }}>

        {/* Upload Panel */}
        <div style={{
          background: "rgba(255,255,255,0.86)",
          borderRadius: 22, border: "1.5px solid rgba(186,230,253,0.8)",
          padding: 28,
          boxShadow: "0 8px 32px rgba(8,145,178,0.10)",
          backdropFilter: "blur(18px)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: "linear-gradient(135deg,#e0f2fe,#bae6fd)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M12 16V8M12 8L9 11M12 8l3 3" stroke="#0891b2" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M20 16.7A5 5 0 0017 7h-1.26A8 8 0 104 15.3" stroke="#0369a1" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <h2 style={{ fontSize: 16, fontWeight: 900, color: "#0c4a6e" }}>Upload Panoramic X-Ray</h2>
          </div>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            style={{
              border: `2px dashed ${dragging ? "#0891b2" : "#93c5fd"}`,
              borderRadius: 16, padding: "28px 20px",
              textAlign: "center", cursor: "pointer",
              background: dragging ? "rgba(224,242,254,0.7)" : preview ? "rgba(240,249,255,0.6)" : "rgba(248,250,255,0.5)",
              transition: "all 0.2s", marginBottom: 14,
            }}
          >
            {preview ? (
              <div>
                <img src={preview} alt="preview" style={{
                  maxHeight: 170, maxWidth: "100%", borderRadius: 12,
                  objectFit: "contain", boxShadow: "0 2px 14px rgba(8,145,178,0.18)",
                }} />
                <p style={{ fontSize: 12, color: "#0891b2", marginTop: 8, fontWeight: 700 }}>{file?.name}</p>
              </div>
            ) : (
              <>
                <div style={{
                  width: 54, height: 54, borderRadius: "50%",
                  background: "linear-gradient(135deg,#e0f2fe,#bae6fd)",
                  margin: "0 auto 14px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 2px 12px rgba(8,145,178,0.18)",
                }}>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                    <path d="M12 16V8M12 8L9 11M12 8l3 3" stroke="#0891b2" strokeWidth="2.2" strokeLinecap="round" />
                    <path d="M20 16.7A5 5 0 0017 7h-1.26A8 8 0 104 15.3" stroke="#0369a1" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
                <p style={{ fontSize: 15, fontWeight: 900, color: "#0c4a6e", marginBottom: 4 }}>Drag & drop or click to upload</p>
                <p style={{ fontSize: 13, color: "#94a3b8" }}>Drop your panoramic X-ray here</p>
                <p style={{ fontSize: 11, color: "#cbd5e1", marginTop: 6 }}>JPG, PNG supported · Max 10MB</p>
              </>
            )}
            <input ref={inputRef} type="file" accept="image/*" style={{ display: "none" }}
              onChange={(e) => handleFile(e.target.files[0])} />
          </div>

          <button
            onClick={runDetection}
            disabled={!file || loading}
            style={{
              width: "100%", padding: "14px", borderRadius: 14,
              background: file && !loading ? "linear-gradient(135deg,#0891b2,#0369a1)" : "#e2e8f0",
              color: file && !loading ? "white" : "#94a3b8",
              border: "none", fontSize: 15, fontWeight: 900,
              cursor: file && !loading ? "pointer" : "not-allowed",
              transition: "all 0.2s",
              boxShadow: file && !loading ? "0 4px 18px rgba(8,145,178,0.35)" : "none",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}
          >
            {loading ? (
              <>
                <div style={{
                  width: 18, height: 18,
                  border: "2.5px solid rgba(255,255,255,0.3)",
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
              marginTop: 10, padding: "10px 14px",
              background: "#fee2e2", borderRadius: 10,
              border: "1px solid #fca5a5", fontSize: 13, color: "#991b1b",
            }}>{error}</div>
          )}

          <div style={{ marginTop: 20 }}>
            <p style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 10 }}>
              Detectable Conditions
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {CONDITIONS.map(({ label, color, bg }) => (
                <span key={label} style={{
                  padding: "4px 11px", borderRadius: 20,
                  background: bg, color, fontSize: 12, fontWeight: 700,
                  border: `1px solid ${color}33`,
                }}>{label}</span>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            {[
              { icon: "⚡", label: "Fast", value: "< 3s" },
              { icon: "🎯", label: "Precision", value: "57%" },
              { icon: "📊", label: "Trained on", value: "5,958" },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{
                background: "rgba(240,249,255,0.9)", border: "1px solid #bae6fd",
                borderRadius: 12, padding: "10px 8px", textAlign: "center",
              }}>
                <div style={{ fontSize: 18, marginBottom: 2 }}>{icon}</div>
                <div style={{ fontSize: 16, fontWeight: 900, color: "#0891b2" }}>{value}</div>
                <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 700 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Result Panel */}
        <div style={{
          background: "rgba(255,255,255,0.86)",
          borderRadius: 22, border: "1.5px solid rgba(186,230,253,0.8)",
          padding: 28,
          boxShadow: "0 8px 32px rgba(8,145,178,0.10)",
          backdropFilter: "blur(18px)",
          display: "flex", flexDirection: "column",
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: result ? "linear-gradient(135deg,#d1fae5,#a7f3d0)" : "#f1f5f9",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="3" width="18" height="18" rx="3" stroke={result ? "#059669" : "#94a3b8"} strokeWidth="2" />
                  <path d="M8 12l3 3 5-5" stroke={result ? "#059669" : "#94a3b8"} strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <h2 style={{ fontSize: 16, fontWeight: 900, color: "#0c4a6e" }}>Detection Result</h2>
            </div>
            {result && (
              <span style={{
                padding: "4px 14px", borderRadius: 20,
                background: "#d1fae5", color: "#065f46",
                fontSize: 12, fontWeight: 800, border: "1px solid #a7f3d0",
              }}>{totalDetections} found</span>
            )}
          </div>

          <div style={{
            flex: 1,
            border: `2px dashed ${result ? "#93c5fd" : "#e2e8f0"}`,
            borderRadius: 16, minHeight: 210,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: result ? "rgba(248,250,252,0.8)" : "rgba(248,250,255,0.5)",
            overflow: "hidden", marginBottom: 14,
          }}>
            {result?.image ? (
              <img
                src={`data:image/jpeg;base64,${result.image}`}
                alt="Detection result"
                style={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: 14 }}
              />
            ) : (
              <div style={{ textAlign: "center" }}>
                <div style={{
                  width: 60, height: 60, borderRadius: "50%",
                  background: "#f1f5f9", margin: "0 auto 12px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <ToothIcon size={30} color="#cbd5e1" />
                </div>
                <p style={{ fontSize: 14, color: "#94a3b8", fontWeight: 700 }}>Annotated X-ray appears here</p>
                <p style={{ fontSize: 12, color: "#cbd5e1", marginTop: 4 }}>Upload an image and run detection</p>
              </div>
            )}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: Object.keys(detectionSummary).length ? 14 : 0 }}>
            {[
              { label: "Detections", value: result ? totalDetections : "—", color: "#0891b2" },
              { label: "Avg. Confidence", value: avgConf ? `${avgConf}%` : "—", color: "#0369a1" },
              { label: "Conditions", value: result ? Object.keys(detectionSummary).length : "—", color: "#0891b2" },
            ].map(({ label, value, color }) => (
              <div key={label} style={{
                background: "rgba(240,249,255,0.9)", border: "1px solid #bae6fd",
                borderRadius: 12, padding: "12px 8px", textAlign: "center",
              }}>
                <div style={{ fontSize: 22, fontWeight: 900, color }}>{value}</div>
                <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 700, marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>

          {Object.entries(detectionSummary).length > 0 && (
            <div>
              <p style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 10 }}>
                Breakdown
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {Object.entries(detectionSummary).map(([cls, count]) => {
                  const c = BADGE_COLORS[cls] || { color: "#0369a1", bg: "#e0f2fe" };
                  return (
                    <div key={cls} style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      padding: "8px 14px", borderRadius: 12,
                      background: c.bg, border: `1px solid ${c.color}22`,
                    }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: c.color }}>
                        {cls.replace(/_/g, " ")}
                      </span>
                      <span style={{
                        fontSize: 13, fontWeight: 900, color: c.color,
                        background: "rgba(255,255,255,0.7)",
                        padding: "2px 12px", borderRadius: 20,
                      }}>{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FOOTER */}
      <div style={{
        position: "relative", zIndex: 10,
        borderTop: "1px solid rgba(186,230,253,0.5)",
        background: "rgba(255,255,255,0.65)",
        backdropFilter: "blur(14px)",
        padding: "14px 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <ToothIcon size={18} color="#0891b2" />
          <span style={{ fontSize: 13, color: "#64748b", fontWeight: 800 }}>Dentalyze · AI Dental Analysis</span>
        </div>
        <span style={{ fontSize: 12, color: "#94a3b8" }}>
          Powered by YOLOv8s · Not a substitute for clinical diagnosis
        </span>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&family=DM+Sans:wght@400;500;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{ opacity:1; } 50%{ opacity:0.35; } }
        body { background: #e0f2fe; }
      `}</style>
    </div>
  );
}