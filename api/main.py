from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from utils import predict_character, get_model_metrics
from dotenv import load_dotenv
from pydantic import BaseModel

app = FastAPI()
origins = [
    "http://localhost:8081"
]
load_dotenv()
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/")
def read_root():
    return {"res": "Hello World"}

class PixelData(BaseModel):
    pixel_info: list

@app.post("/basic-predict")
def basic_predict(request_data: PixelData):
    result = predict_character(request_data.pixel_info, False)
    if result.get('success'):
        return JSONResponse(
            content={"res": result.get('res')},
            status_code=201
        )
    else:
        return JSONResponse(
                    content={"error": result.get('error')},
                    status_code=500
                )

@app.post("/advance-predict")
def advanced_predict(request_data: PixelData):
    result = predict_character(request_data.pixel_info, True)
    if result.get('success'):
        return JSONResponse(
            content={"res": result.get('res')},
            status_code=201
        )
    else:
        return JSONResponse(
                    content={"error": result.get('error')},
                    status_code=500
                )

@app.post("/metrics")
def model_metrics():
    try:
        metrics = get_model_metrics()
        return JSONResponse(
            content={"metrics": metrics},
            status_code=200
        )
    except Exception as e:
        return JSONResponse(
            content={"error": str(e)},
            status_code=500
        )