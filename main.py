from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd

app = FastAPI()

# Allow frontend to talk to backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change to specific domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load the trained model
model = joblib.load("catboost_model.pkl")
expected_columns = model.feature_names_

# Request schema
class InputData(BaseModel):
    D50: float
    Pressure: float
    Temp: float
    Velocity: float
    Angle: float
    Standoff: float
    Traverse: float
    Material: str
    Substrate: str
    Morphology: str
    Gas: str

@app.get("/")
def root():
    return {"message": "Porosity Predictor API is running. Visit /docs for Swagger UI."}

@app.post("/predict")
def predict(data: InputData):
    base = {
        "D50 (µm)": data.D50,
        "Pressure (MPa)": data.Pressure,
        "Temp (°C)": data.Temp,
        "Velocity (m/s)": data.Velocity,
        "Angle (°)": data.Angle,
        "Standoff (mm)": data.Standoff,
        "Traverse (mm/s)": data.Traverse,
        f"Material_{data.Material}": 1,
        f"Substrate_{data.Substrate}": 1,
        f"Morphology_{data.Morphology}": 1,
        f"Gas_{data.Gas}": 1
    }

    # Ensure correct input schema
    full_input = {col: base.get(col, 0) for col in expected_columns}
    df = pd.DataFrame([full_input])
    prediction = model.predict(df)[0]
    return {"prediction": float(prediction)}
