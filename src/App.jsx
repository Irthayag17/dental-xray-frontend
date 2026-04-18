import { useState, useRef } from "react"

const API = import.meta.env.VITE_API_URL || "http://localhost:8000"

const CLASS_COLORS = {
  Caries: "bg-red-100 text-red-700 border-red-300",
  Crown: "bg-blue-100 text-blue-700 border-blue-300",
  Missing_Teeth: "bg-yellow-100 text-yellow-700 border-yellow-300",
  Periapical_Lesion: "bg-purple-100 text-purple-700 border-purple-300",
  Root_Canal_Treatment: "bg-green-100 text-green-700 border-green-300",
  Bone_Loss: "bg-orange-100 text-orange-700 border-orange-300",
}

export default function App() {
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [file, setFile] = useState(null)
  const inputRef = useRef()

  const handleFile = (f) => {
    setFile(f); setResult(null); setError(null)
    setPreview(URL.createObjectURL(f))
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  const handlePredict = async () => {
    if (!file) return
    setLoading(true); setError(null)
    try {
      const form = new FormData()
      form.append("file", file)
      const res = await fetch(`${API}/api/predict`, { method: "POST", body: form })
      if (!res.ok) throw new Error("Server error")
      const data = await res.json()
      setResult(data)
    } catch (e) {
      setError("Prediction failed. Is the backend running?")
    } finally {
      setLoading(false)
    }
  }

  const summary = result
    ? Object.entries(result.detections.reduce((acc, d) => {
        acc[d.class] = (acc[d.class] || 0) + 1; return acc
      }, {}))
    : []

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans">
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-sm font-bold">X</div>
        <div>
          <h1 className="font-bold text-lg leading-none">Dental X-Ray Detector</h1>
          <p className="text-xs text-gray-400">YOLOv8s · 6 Classes · Panoramic OPG</p>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h2 className="font-semibold text-gray-300">Upload Panoramic X-Ray</h2>
          <div onDrop={handleDrop} onDragOver={(e) => e.preventDefault()}
            onClick={() => inputRef.current.click()}
            className="border-2 border-dashed border-gray-700 rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-blue-500 transition min-h-[180px] bg-gray-900">
            {preview
              ? <img src={preview} alt="preview" className="max-h-40 rounded object-contain" />
              : (<><p className="text-sm text-gray-400">Drag and drop or click to upload</p>
                  <p className="text-xs text-gray-600">JPG, PNG supported</p></>)}
            <input ref={inputRef} type="file" accept="image/*" className="hidden"
              onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])} />
          </div>
          <button onClick={handlePredict} disabled={!file || loading}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed font-semibold transition">
            {loading ? "Analysing..." : "Run Detection"}
          </button>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="bg-gray-900 rounded-xl p-4">
            <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">Detectable Conditions</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(CLASS_COLORS).map(([cls, color]) => (
                <span key={cls} className={`text-xs px-2 py-1 rounded-full border ${color}`}>
                  {cls.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <h2 className="font-semibold text-gray-300">Detection Result</h2>
          {result ? (
            <>
              <img src={result.image} alt="annotated" className="w-full rounded-xl border border-gray-700" />
              <div className="bg-gray-900 rounded-xl p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Total detections</span>
                  <span className="font-bold text-white">{result.count}</span>
                </div>
                <hr className="border-gray-800" />
                {summary.map(([cls, count]) => (
                  <div key={cls} className="flex justify-between items-center">
                    <span className={`text-xs px-2 py-1 rounded-full border ${CLASS_COLORS[cls] || "bg-gray-700 text-white"}`}>
                      {cls.replace(/_/g, " ")}
                    </span>
                    <span className="text-sm font-semibold">{count}x</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="border-2 border-dashed border-gray-800 rounded-xl flex items-center justify-center min-h-[300px] bg-gray-900">
              <p className="text-gray-600 text-sm">Results will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
