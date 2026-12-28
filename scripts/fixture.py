"""Create synthetic audio for the browser checks. Do not package the voice or output."""
import hashlib
import sys
import pathlib
import tempfile
import urllib.request
import shutil
import wave
from piper_tts import PiperVoice

prefix = "https://huggingface.co/rhasspy/piper-voices/resolve/6992629d6fdfcf57cbf19cae34e747a532a390f6/it/it_IT/paola/medium/"
hashes = {
    "it_IT-paola-medium.onnx": "f9b8658aa8c01f8280aa88488f6e7643a639b6225a81514c40440a01f6364a20",
    "it_IT-paola-medium.onnx.json": "10e46e8534dd2d4051f1534ba6542f189f854454acea44a6d45ff464a83260fa",
}
def make(url, checksums, out, line, pad=0):
    with tempfile.TemporaryDirectory() as tmp:
        for name, digest in checksums.items():
            dest = pathlib.Path(tmp) / name
            with urllib.request.urlopen(url + name, timeout=70) as src, dest.open("wb") as target:
                shutil.copyfileobj(src, target)
            if hashlib.sha256(dest.read_bytes()).hexdigest() != digest:
                raise ValueError("unexpected test fixture")
        voice = PiperVoice.load(pathlib.Path(tmp) / next(iter(checksums)))
        with wave.open(out, "wb") as stream:
            voice.synthesize_wav(line, stream)
            if pad:
                stream.writeframes(bytes(stream.getframerate() * 2 * pad))


if "--pair" in sys.argv:
    make(prefix, hashes, "italiano.wav", "Buongiorno, dove si trova la stazione?")
    make(prefix.split("/it/")[0]+"/ar/ar_JO/kareem/medium/", {
        "ar_JO-kareem-medium.onnx": "4b8adef5312e5fce20abb2b10a2426f423b83a662e1dbb32aa12127a4af38bca",
        "ar_JO-kareem-medium.onnx.json": "09f4f2134f392f7bd006708252bead7e0b836c51d368df0133dbd0f8efce3f22",
    }, "arabic.wav", "فين المطعم لو سمحت؟")
else:
    make(prefix, hashes, "voice.wav", "Buongiorno, dove si trova la stazione?", 4)
