from tensorflow.keras.models import load_model
import os
import numpy as np
import pandas as pd

def data_transformation(pixel_data=[]):
    pixels = np.array(pixel_data, dtype=np.float32) / 255.0
    test_data = pixels.reshape(-1, 28, 28, 1)
    return test_data

def predict_character(pixel_data=[], is_advanced=False) -> dict:
    processed_pixel_data = data_transformation(pixel_data)
    EMNIST_BALANCED_MAP = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabdefghnqrt"
    model_location = os.getenv('ADVANCED_MODEL_LOCATION') if is_advanced else os.getenv('BASIC_MODEL_LOCATION')
    if model_location:
        model_path = os.fspath(model_location)
        if os.path.exists(model_path):
            loaded_model = load_model(model_path)
            predictions = loaded_model.predict(processed_pixel_data)[0]
            top_indices = np.argsort(predictions)[::-1][:5]
            top_matches = [
                {
                    "character": EMNIST_BALANCED_MAP[idx],
                    "probability": f"{round((float(predictions[idx]) * 100), 4)}%",
                } for idx in top_indices
            ] if is_advanced else [
                {
                    "character": int(idx),
                    "probability": f"{round((float(predictions[idx]) * 100), 4)}%",
                } for idx in top_indices
            ]
            return {"success": True, "res": top_matches}
        else:
            return {"success": False, "error": "Model path not found"}
    else:
        return {"success": False, "error": "No model path set in the environmental variable"}
