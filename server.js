const express = require("express");
const multer = require("multer");
const fs = require("fs");
const os = require("os");
const { spawn } = require("child_process");

const app = express();
const upload = multer({
  dest: os.tmpdir(),
  limits: { fileSize: 200 * 1024 * 1024 }
});

app.use(express.static("public"));

app.post("/convert", upload.single("video"), (req, res) => {
  if (!req.file) return res.status(400).send("Pilih video terlebih dahulu.");

  const input = req.file.path;
  const output = input + ".mp3";
  const ffmpeg = spawn("ffmpeg", ["-i", input, "-vn", "-b:a", "192k", "-y", output]);

  ffmpeg.on("close", code => {
    fs.unlink(input, () => {});
    if (code !== 0) {
      fs.unlink(output, () => {});
      return res.status(500).send("Konversi gagal.");
    }
    res.download(output, "JARR-JARINGAN-MP3.mp3", () => {
      fs.unlink(output, () => {});
    });
  });
});

app.listen(process.env.PORT || 3000, "0.0.0.0", () => {
  console.log("JARR JARINGAN MP3 aktif");
});