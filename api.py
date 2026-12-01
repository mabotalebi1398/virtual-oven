from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from main import plc

app = FastAPI()

@app.get("/status")
def get_status():
    return {
        "Temperature": plc.temperature,
        "Heater": plc.heater,
        "Alarm": plc.alarm
        }

@app.post("/alarm/reset")
def reset_alarm():
    plc.reset_alarm()
    return {"Alarm": plc.alarm}

app.mount("/", StaticFiles(directory="statics", html=True), name="static")