# app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
import kociemba
import random

app = Flask(__name__)
CORS(app)

SOLVED_STATE = "UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB"

# Standard move set for generating random scrambles
MOVES = [
    "U", "U'", "U2",
    "D", "D'", "D2",
    "L", "L'", "L2",
    "R", "R'", "R2",
    "F", "F'", "F2",
    "B", "B'", "B2"
]

def generate_scramble(n_moves=20):
    """Generate a random scramble move sequence."""
    scramble = []
    prev = ""
    for _ in range(n_moves):
        move = random.choice(MOVES)
        # avoid consecutive moves on the same face
        while prev and move[0] == prev[0]:
            move = random.choice(MOVES)
        scramble.append(move)
        prev = move
    return " ".join(scramble)

@app.route("/")
def home():
    return "Rubik's Cube Solver Backend is running!"

@app.route("/solve", methods=["POST"])
def solve():
    data = request.json
    state = data.get("state")
    if not state or len(state) != 54:
        return jsonify({"error": "Invalid cube state"}), 400
    try:
        solution = kociemba.solve(state)
        return jsonify({"solution": solution})
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route("/scramble", methods=["GET"])
def scramble():
    try:
        scramble_moves = generate_scramble()
        # return solved state; frontend will animate moves
        return jsonify({
            "scramble": scramble_moves,
            "state": SOLVED_STATE
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400

if __name__ == "__main__":
    app.run(debug=True)
