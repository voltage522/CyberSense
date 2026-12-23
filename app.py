from flask import Flask, send_from_directory

app = Flask(__name__, static_folder="site", static_url_path="")


@app.get("/")
def index():
    return send_from_directory(app.static_folder, "index.html")


if __name__ == "__main__":
    app.run(debug=True)
