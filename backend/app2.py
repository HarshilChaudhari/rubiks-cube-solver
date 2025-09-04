from flask import Flask, request, jsonify
from flask_cors import CORS
import kociemba

app = Flask(__name__)
CORS(app)

@app.route("/")
def home():
    return "Rubik's Cube Solver Backend is running!"


@app.route("/solve", methods=["POST"])
def solve():
    data = request.get_json()
    state = data.get("state")

    if not state or len(state) != 54:
        return jsonify({"error": "Invalid cube state"}), 400

    try:
        solution = kociemba.solve(state)
        return jsonify({"solution": solution})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0")
