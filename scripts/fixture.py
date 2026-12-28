"""Generate an Italian test utterance. Do not package the voice or output."""
import hashlib
import pathlib
import tempfile
import urllib.request
import wave
from piper_tts import PiperVoice

prefix = "https://huggingface.co/rhasspy/piper-voices/resolve/6992629d6fdfcf57cbf19cae34e747a532a390f6/it/it_IT/paola/medium/"
hashes = {
    "it_IT-paola-medium.onnx": "f9b8658aa8c01f8280aa88488f6e7643a639b6225a81514c40440a01f6364a20",
    "it_IT-paola-medium.onnx.json": "10e46e8534dd2d4051f1534ba6542f189f854454acea44a6d45ff464a83260fa",
}
with tempfile.TemporaryDirectory() as tmp:
    for name, digest in hashes.items():
        dest = pathlib.Path(tmp) / name
        urllib.request.urlretrieve(prefix + name, dest)
        if hashlib.sha256(dest.read_bytes()).hexdigest() != digest:
            raise ValueError("unexpected test fixture")
    voice = PiperVoice.load(pathlib.Path(tmp) / "it_IT-paola-medium.onnx")
    with wave.open("voice.wav", "wb") as stream:
        voice.synthesize_wav("Buongiorno, dove si trova la stazione?", stream)
        stream.writeframes(bytes(stream.getframerate() * 7))
