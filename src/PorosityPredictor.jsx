
import React, { useState } from "react";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import "./PorosityPredictor.css";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const PorosityPredictor = () => {
  const [inputs, setInputs] = useState({
    D50: 30,
    Pressure: 3,
    Temp: 500,
    Velocity: 600,
    Angle: 45,
    Standoff: 25,
    Traverse: 5,
    Material: "Cu",
    Substrate: "Al",
    Morphology: "Irregular",
    Gas: "Air",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const materials = ["304SS", "316L SS", "Al", "Al 6061", "CP-Ti", "Cu", "Inconel 718", "Ti", "Ti-6Al-4V"];
  const substrates = ["6061 Al", "6061-T6 Al", "AZ91E Mg", "Al", "Al 6061", "CP-Ti", "Cu", "IF Steel", "Inconel 718", "SS", "Ti", "Ti-6Al-4V"];
  const morphologies = ["Irregular", "Spherical"];
  const gases = ["Air", "He", "N₂"];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInputs((prev) => ({
      ...prev,
      [name]: ["D50", "Pressure", "Temp", "Velocity", "Angle", "Standoff", "Traverse"].includes(name)
        ? parseFloat(value)
        : value,
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await axios.post("http://127.0.0.1:8000/predict", inputs);
      setResult(res.data.prediction);
    } catch (err) {
      alert("Error fetching prediction");
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    const csv = `Input,Value\n${Object.entries(inputs).map(([k, v]) => `${k},${v}`).join("\n")}\nPredicted Porosity,${result.toFixed(2)}%`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "porosity_prediction.csv";
    a.click();
  };

  const barData = {
    labels: [
      "D50",
      "Pressure",
      "Temp",
      "Velocity",
      "Angle",
      "Standoff",
      "Traverse",
      "Prediction"
    ],
    datasets: [
      {
        label: "Values",
        data: [
          inputs.D50,
          inputs.Pressure,
          inputs.Temp,
          inputs.Velocity,
          inputs.Angle,
          inputs.Standoff,
          inputs.Traverse,
          result || 0
        ],
        backgroundColor: [
          "#3498db",
          "#9b59b6",
          "#e67e22",
          "#1abc9c",
          "#f39c12",
          "#e74c3c",
          "#95a5a6",
          "#2ecc71"
        ]
      }
    ]
  };

  return (
    <div className={`container ${darkMode ? "dark" : ""}`}>
      <div className="top-bar">
        <h1 className="title">Cold Spray Porosity Predictor</h1>
        <label className="toggle">
          <input type="checkbox" checked={darkMode} onChange={() => setDarkMode(!darkMode)} />
          <span>Dark Mode</span>
        </label>
      </div>

      <div className="form">
        {Object.entries({
          D50: "D50 (µm)",
          Pressure: "Pressure (MPa)",
          Temp: "Temp (°C)",
          Velocity: "Velocity (m/s)",
          Angle: "Angle (°)",
          Standoff: "Standoff (mm)",
          Traverse: "Traverse (mm/s)"
        }).map(([key, label]) => (
          <div className="form-group" key={key}>
            <label>{label}</label>
            <input type="number" name={key} value={inputs[key]} onChange={handleChange} />
          </div>
        ))}

        {["Material", "Substrate", "Morphology", "Gas"].map((key) => (
          <div className="form-group" key={key}>
            <label>{key}</label>
            <select name={key} value={inputs[key]} onChange={handleChange}>
              {(key === "Material" ? materials :
                key === "Substrate" ? substrates :
                key === "Morphology" ? morphologies : gases
              ).map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        ))}

        <button className="predict-button" onClick={handleSubmit} disabled={loading}>
          {loading ? "Predicting..." : "Predict Porosity"}
        </button>

        {result !== null && (
          <>
            <div className="result">
              Predicted Porosity: <strong>{result.toFixed(2)}%</strong>
              <div style={{ marginTop: "10px" }}>
                <button onClick={exportCSV} className="export-button">Export CSV</button>
              </div>
            </div>
            <div className="chart-wrapper">
              <Bar data={barData} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PorosityPredictor;
