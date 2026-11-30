from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from utils import data_transformation, predict_character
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

@app.post("/predict")
def predict(request_data: PixelData):
    processed_pixel_data = data_transformation(request_data.pixel_info)
    result = predict_character(processed_pixel_data)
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
