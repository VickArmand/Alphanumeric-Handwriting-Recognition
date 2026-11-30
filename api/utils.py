from tensorflow.keras.models import load_model
import os
import numpy as np
import pandas as pd

def data_transformation(pixel_data=[]):
    pixels = [int(p) for p in pixel_data]
    pixel_data_df = (pd.DataFrame(pixels).values) / 255.0
    test_data = pixel_data_df.reshape(-1, 28, 28, 1)
    return test_data 

def predict_character(pixel_data=[]) -> dict:
    model_location = os.getenv('MODEL_LOCATION')
    if model_location:
        model_path = os.fspath(model_location)
        if os.path.exists(model_path):
            loaded_model = load_model(model_path)
            predictions = loaded_model.predict(pixel_data)
            predicted_label = np.argmax(predictions, axis=1)
            return {"success": True, "res": str(predicted_label[0])}
        else:
            return {"success": False, "error": "Model path not found"}
    else:
        return {"success": False, "error": "No model path set in the environmental variable"}