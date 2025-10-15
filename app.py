# app.py (use this or merge relevant parts into your main file)
import os
import requests
import io
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import torch
import torchvision.transforms as transforms
import torchvision.models as models

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # for testing; specify your frontend origin in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Download labels if missing
LABELS_URL = "https://raw.githubusercontent.com/pytorch/hub/master/imagenet_classes.txt"
labels_path = "imagenet_classes.txt"
if not os.path.exists(labels_path):
    response = requests.get(LABELS_URL)
    with open(labels_path, "w") as f:
        f.write(response.text)
imagenet_classes = [line.strip() for line in open(labels_path)]

# Load pre-trained model
model = models.resnet18(pretrained=True)
model.eval()
transform = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    try:
        image_bytes = await file.read()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        input_tensor = transform(image).unsqueeze(0)
        with torch.no_grad():
            outputs = model(input_tensor)
            _, predicted = outputs.max(1)
            predicted_class = imagenet_classes[predicted.item()]
        return {"filename": file.filename, "prediction": predicted_class}
    except Exception as e:
        return {"error": str(e)}