from flask import Flask, jsonify
from flask_socketio import SocketIO
from flask_cors import CORS
from vosk import Model, KaldiRecognizer
import sounddevice as sd
import json
from datetime import datetime
import os
from detoxify import Detoxify
import spacy

# ---------------- Flask Setup ----------------
app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# ---------------- Load Models ----------------
# Vosk model for speech-to-text
model = Model("models/vosk-model-small-en-us-0.15")
recognizer = KaldiRecognizer(model, 16000)

# spaCy model for NLP
nlp = spacy.load("en_core_web_sm")

# Detoxify model for toxicity detection
detox_model = Detoxify('original')

# File to store messages
MESSAGES_FILE = "messages.json"

# Load existing messages
if os.path.exists(MESSAGES_FILE):
    with open(MESSAGES_FILE, "r") as f:
        try:
            messages = json.load(f)
        except json.JSONDecodeError:
            messages = []
else:
    messages = []

# ---------------- Utility Functions ----------------
def save_messages():
    """Save messages to JSON file with error handling."""
    try:
        with open(MESSAGES_FILE, "w") as f:
            json.dump(messages, f, indent=2)
    except Exception as e:
        print("Error saving messages:", e)

def classify_severity(score):
    """Classify severity based on Detoxify toxicity score."""
    if score < 0.1:
        return "None"
    elif score < 0.3:
        return "Low"
    elif score < 0.6:
        return "Medium"
    else:
        return "High"

# ---------------- Audio Callback ----------------
def audio_callback(indata, frames, time, status):
    data_bytes = indata.tobytes()
    if recognizer.AcceptWaveform(data_bytes):
        result = json.loads(recognizer.Result())
        text = result.get("text", "")
        if text:
            timestamp = datetime.now().strftime("%d-%m-%Y %H:%M:%S")

            # ---------------- Detoxify NLP ----------------
            detox_results = detox_model.predict(text)
            toxic_score = float(detox_results.get("toxicity", 0))
            is_offensive = toxic_score >= 0.3
            severity = classify_severity(toxic_score)

            # ---------------- spaCy NLP ----------------
            doc = nlp(text)
            entities = [{"text": str(ent.text), "label": str(ent.label_)} for ent in doc.ents]
            dependencies = [{"text": str(token.text), "dep": str(token.dep_), "head": str(token.head.text)} for token in doc]

            # ---------------- Prepare message ----------------
            message_data = {
                "time": timestamp,
                "text": text,
                "flagged": int(is_offensive),  # convert bool → int for JSON
                "severity": severity,
                "toxicity_score": round(toxic_score, 3),
                "entities": entities,
                "dependencies": dependencies
            }

            # Save and emit
            messages.append(message_data)
            save_messages()
            socketio.emit("new_message", message_data)

            print(f"[{timestamp}] {text} | Flagged: {is_offensive} | Severity: {severity} | Score: {toxic_score}")

# ---------------- Flask Routes ----------------
@app.route("/messages")
def get_messages():
    """Return all messages as JSON."""
    return jsonify({"messages": messages})

# ---------------- Start Audio Stream ----------------
def start_stream():
    print("🎤 Listening for voice... Speak into your microphone.")
    with sd.InputStream(channels=1, samplerate=16000, dtype='int16', callback=audio_callback):
        socketio.run(app, host="0.0.0.0", port=5001)

# ---------------- Main ----------------
if __name__ == "__main__":
    try:
        start_stream()
    except KeyboardInterrupt:
        print("\n🛑 Server stopped.")
