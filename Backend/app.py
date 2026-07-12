from flask import Flask
from flask_cors import CORS
from flask import request, jsonify
import joblib
from pdf_utils import extract_text_from_pdf,extract_text_with_ocr
import os
from summary_utils import generate_all_ai
from pypdf import PdfReader

from transformers import BertTokenizer, BertModel
import torch

app = Flask(__name__)
CORS(app)

# Current uploaded document
pdf_text = ""

# AI Cache
cached_ai = None

# Load SVM Model

svm_model = joblib.load("svm_model3500.pkl")

# Load BERT

tokenizer = BertTokenizer.from_pretrained("bert-base-uncased")
bert_model = BertModel.from_pretrained("bert-base-uncased")


# Home Route

@app.route("/")
def home():
    return "Student Learning Analyzer Backend Running"

# Prediction Route

@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()
    text = data["text"]
    inputs = tokenizer(
        text,
        return_tensors="pt",
        truncation=True,
        padding=True,
        max_length=512
    )
    with torch.no_grad():
        outputs = bert_model(**inputs)
    embedding = outputs.last_hidden_state[:, 0, :].numpy()
    prediction = svm_model.predict(embedding)[0]

# Convert numeric prediction to text
    if prediction == 1:
        sentiment = "Positive"
        learning_status = "Highly Engaged"
        learning_score = 90
        recommendation = [
            "Continue current learning pace",
            "Try advanced topics",
            "Help peers in discussions"
        ]

    elif prediction == 2:
        sentiment = "Neutral"
        learning_status = "Moderately Engaged"
        learning_score = 60
        recommendation = [
            "Revise concepts regularly",
            "Practice more examples",
            "Participate in discussions"
        ]

    else:
        sentiment = "Negative"
        learning_status = "Needs Support"
        learning_score = 30
        recommendation = [
            "Review fundamentals",
            "Practice more exercises",
            "Attend doubt-clearing sessions"
        ]

    return jsonify({
        "input_text": text,
        "sentiment": sentiment,
        "learning_status": learning_status,
        "learning_score": learning_score,
        "recommendation": recommendation
    })

# PDF Text Extraction Route
@app.route("/upload-pdf", methods=["POST"])
def upload_pdf():
    pdf_file = request.files["file"]
    pdf_path = os.path.join("uploads", pdf_file.filename)
    os.makedirs("uploads", exist_ok=True)
    pdf_file.save(pdf_path)
    extracted_text = extract_text_from_pdf(pdf_path)
    if len(extracted_text.strip()) == 0:
        print("No text found. Using OCR...")
        extracted_text = extract_text_with_ocr(pdf_path)
    reader = PdfReader(pdf_path)
    
    page_count = len(reader.pages)
    word_count = len(extracted_text.split())
    character_count = len(extracted_text)
    reading_time = max(1, round(word_count / 200))
    
    global cached_ai
    global pdf_text

    pdf_text = extracted_text

    try:

        cached_ai = generate_all_ai(pdf_text)

    except Exception as e:

        print(f"AI Generation Error: {e}")

        cached_ai = None

        return jsonify({
            "error": "AI service is temporarily unavailable or the daily API quota has been reached. Please try again later."
        }), 500

    return jsonify({
    "pages": page_count,
    "words": word_count,
    "characters": character_count,
    "reading_time": reading_time,

    "summary": cached_ai["summary"],
    "main_concepts": cached_ai["main_concepts"],
    "roadmap": cached_ai["roadmap"],
    "quiz": cached_ai["quiz"]
})
# Summary Route
@app.route("/summary", methods=["GET"])
def get_summary():

    global cached_ai

    if cached_ai is None:
        return jsonify({"error": "Upload a PDF first."}), 400

    return jsonify({
        "summary": cached_ai["summary"]
    })

# Main Concepts Route
@app.route("/main-concepts", methods=["GET"])
def get_main_concepts():

    global cached_ai

    if cached_ai is None:
        return jsonify({"error": "Upload a PDF first."}), 400

    return jsonify({
        "main_concepts": cached_ai["main_concepts"]
    })

# Roadmap Route
@app.route("/roadmap", methods=["GET"])
def get_roadmap():

    global cached_ai

    if cached_ai is None:
        return jsonify({"error": "Upload a PDF first."}), 400

    return jsonify({
        "roadmap": cached_ai["roadmap"]
    })

# Quiz Route
@app.route("/quiz", methods=["GET"])
def get_quiz():

    global cached_ai

    if cached_ai is None:
        return jsonify({"error": "Upload a PDF first."}), 400

    return jsonify(cached_ai["quiz"])

# Run Flask

if __name__ == "__main__":
    app.run(debug=True)