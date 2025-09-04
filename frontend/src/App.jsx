// App.jsx
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useState } from "react";
import Cube from "./Cube";

const colorMap = {
  U: "white",
  D: "yellow",
  F: "green",
  B: "blue",
  R: "red",
  L: "orange",
};

export default function App() {
  const solvedState =
    "UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB";

  const [cubeState, setCubeState] = useState(solvedState);
  const [selectedColor, setSelectedColor] = useState("U");
  const [solution, setSolution] = useState(""); // store solution string
  const [scramble, setScramble] = useState(""); // store scramble string

  // Reset
  const handleReset = () => {
    setCubeState(solvedState);
    setSolution("");
    setScramble("");
  };

  // Scramble → call backend
const handleScramble = async () => {
  try {
    const res = await fetch("https://491dc3c7fe7d.ngrok-free.app/scramble", {
      headers: {
        "ngrok-skip-browser-warning": "true"
      }
    });
    const data = await res.json();
    if (data.state) {
      setCubeState(data.state);
      setScramble(data.scramble);
      setSolution("");
    } else {
      alert("Scramble failed: " + (data.error || "Unknown error"));
    }
  } catch (err) {
    console.error("Error fetching scramble:", err);
  }
};


  // Copy
  const handleCopy = () => {
    navigator.clipboard.writeText(cubeState);
    alert("Cube state copied to clipboard!");
  };

  // Solve → call backend
  const handleSolve = async () => {
    try {
      const res = await fetch("https://491dc3c7fe7d.ngrok-free.app/solve", {
        method: "POST",
        headers: { "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",

         },
        body: JSON.stringify({ state: cubeState }),
      });
      const data = await res.json();
      if (data.solution) {
        setSolution(data.solution);
      } else {
        setSolution("Error: " + (data.error || "Unknown issue"));
      }
    } catch (err) {
      setSolution("Error connecting to backend",err);
    }
  };

  return (
    <div style={{ width: "100vw", height: "100vh", background: "black" }}>
      <Canvas camera={{ position: [6, 6, 6], fov: 50 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <Cube
          cubeState={cubeState}
          setCubeState={setCubeState}
          selectedColor={selectedColor}
        />
        <OrbitControls />
      </Canvas>

      {/* Color Picker */}
      <div
        style={{
          position: "absolute",
          top: "10px",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: "10px",
          padding: "8px",
          background: "rgba(0,0,0,0.7)",
          borderRadius: "8px",
        }}
      >
        {Object.entries(colorMap).map(([key, color]) => (
          <div
            key={key}
            onClick={() => setSelectedColor(key)}
            style={{
              width: "24px",
              height: "24px",
              background: color,
              border: selectedColor === key ? "3px solid cyan" : "1px solid #333",
              cursor: "pointer",
            }}
            title={key}
          />
        ))}
      </div>

      {/* Control Panel */}
      <div
        style={{
          position: "absolute",
          top: "60px",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: "12px",
          padding: "8px 12px",
          background: "rgba(0,0,0,0.7)",
          borderRadius: "8px",
        }}
      >
        <button onClick={handleReset} style={btnStyle}>Reset</button>
        <button onClick={handleScramble} style={btnStyle}>Scramble</button>
        <button onClick={handleCopy} style={btnStyle}>Copy State</button>
        <button onClick={handleSolve} style={btnStyle}>Solve</button>
      </div>

      {/* Debug Panel */}
      <div
        style={{
          position: "absolute",
          bottom: "80px",
          left: "50%",
          transform: "translateX(-50%)",
          background: "rgba(0,0,0,0.7)",
          color: "white",
          padding: "8px 12px",
          borderRadius: "8px",
          fontFamily: "monospace",
          fontSize: "14px",
          maxWidth: "90%",
          whiteSpace: "pre-wrap",
          wordBreak: "break-all",
        }}
      >
        {cubeState}
      </div>

      {/* Scramble Display */}
      {scramble && (
        <div
          style={{
            position: "absolute",
            bottom: "50px",
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgba(0,0,0,0.7)",
            color: "orange",
            padding: "8px 12px",
            borderRadius: "8px",
            fontFamily: "monospace",
            fontSize: "14px",
          }}
        >
          Scramble: {scramble}
        </div>
      )}

      {/* Solution Display */}
      <div
        style={{
          position: "absolute",
          bottom: "10px",
          left: "50%",
          transform: "translateX(-50%)",
          background: "rgba(0,0,0,0.7)",
          color: "cyan",
          padding: "8px 12px",
          borderRadius: "8px",
          fontFamily: "monospace",
          fontSize: "14px",
        }}
      >
        {solution ? `Solution: ${solution}` : "No solution yet"}
      </div>
    </div>
  );
}

const btnStyle = {
  background: "#222",
  color: "white",
  border: "1px solid #555",
  borderRadius: "6px",
  padding: "4px 8px",
  cursor: "pointer",
};
