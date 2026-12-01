const fileInput = document.getElementById("fileInput");
const dropZone = document.getElementById("dropZone");
const editor = document.getElementById("editor");
const originalPreview = document.getElementById("originalPreview");
const resultCanvas = document.getElementById("resultCanvas");
const ctx = resultCanvas.getContext("2d", { willReadFrequently: true });
const sharpness = document.getElementById("sharpness");
const denoise = document.getElementById("denoise");
const sharpnessValue = document.getElementById("sharpnessValue");
const denoiseValue = document.getElementById("denoiseValue");
const imageInfo = document.getElementById("imageInfo");
const statusText = document.getElementById("status");

let sourceImage = null;
let sourceUrl = null;
let originalFileName = "imagen";

fileInput.addEventListener("change", event => {
  if (event.target.files[0]) loadImage(event.target.files[0]);
});

["dragenter", "dragover"].forEach(type => dropZone.addEventListener(type, event => {
  event.preventDefault();
  dropZone.classList.add("dragover");
}));
["dragleave", "drop"].forEach(type => dropZone.addEventListener(type, event => {
  event.preventDefault();
  dropZone.classList.remove("dragover");
}));
dropZone.addEventListener("drop", event => {
  const file = event.dataTransfer.files[0];
  if (file) loadImage(file);
});

function loadImage(file) {
  if (!file.type.startsWith("image/")) {
    alert("Selecciona un archivo de imagen válido.");
    return;
  }
  if (sourceUrl) URL.revokeObjectURL(sourceUrl);
  sourceUrl = URL.createObjectURL(file);
  originalFileName = file.name.replace(/\.[^.]+$/, "") || "imagen";
  const img = new Image();
  img.onload = () => {
    sourceImage = img;
    resultCanvas.width = img.naturalWidth;
    resultCanvas.height = img.naturalHeight;
    originalPreview.src = sourceUrl;
    imageInfo.textContent = `${img.naturalWidth} × ${img.naturalHeight} píxeles · ${formatBytes(file.size)}`;
    dropZone.classList.add("hidden");
    editor.classList.remove("hidden");
    sharpness.value = 35;
    denoise.value = 10;
    updateLabels();
    processImage();
  };
  img.onerror = () => alert("No se pudo abrir esta imagen.");
  img.src = sourceUrl;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

function updateLabels() {
  sharpnessValue.value = `${sharpness.value}%`;
  denoiseValue.value = `${denoise.value}%`;
}

function processImage() {
  if (!sourceImage) return;
  const width = sourceImage.naturalWidth;
  const height = sourceImage.naturalHeight;
  // Siempre se dibuja a las dimensiones exactas del archivo cargado.
  const work = document.createElement("canvas");
  work.width = width;
  work.height = height;
  const workCtx = work.getContext("2d", { willReadFrequently: true });
  workCtx.drawImage(sourceImage, 0, 0, width, height);
  let imageData = workCtx.getImageData(0, 0, width, height);

  const amount = Number(denoise.value) / 100;
  if (amount > 0) imageData = softenNoise(imageData, amount);

  const strength = Number(sharpness.value) / 100;
  if (strength > 0) imageData = sharpen(imageData, strength);

  ctx.putImageData(imageData, 0, 0);
  statusText.textContent = `Procesada · ${width} × ${height} píxeles`;
}

function softenNoise(imageData, amount) {
  // Suavizado local moderado para reducir ruido fino; mezcla con el original
  // para evitar que los bordes y rasgos se difuminen demasiado.
  const { data, width, height } = imageData;
  const source = new Uint8ClampedArray(data);
  const mix = amount * 0.42;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        const avg = (
          source[i - 4 + c] + source[i + 4 + c] +
          source[i - width * 4 + c] + source[i + width * 4 + c]
        ) / 4;
        data[i + c] = source[i + c] * (1 - mix) + avg * mix;
      }
    }
  }
  return imageData;
}

function sharpen(imageData, amount) {
  const { data, width, height } = imageData;
  const source = new Uint8ClampedArray(data);
  const strength = amount * 0.9;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        const neighbors = (
          source[i - 4 + c] + source[i + 4 + c] +
          source[i - width * 4 + c] + source[i + width * 4 + c]
        );
        const blur = neighbors / 4;
        const value = source[i + c] + (source[i + c] - blur) * strength;
        data[i + c] = Math.max(0, Math.min(255, value));
      }
    }
  }
  return imageData;
}

sharpness.addEventListener("input", () => { updateLabels(); processImage(); });
denoise.addEventListener("input", () => { updateLabels(); processImage(); });
document.getElementById("restoreDefaults").addEventListener("click", () => {
  sharpness.value = 35;
  denoise.value = 10;
  updateLabels();
  processImage();
});
document.getElementById("resetBtn").addEventListener("click", () => {
  sourceImage = null;
  fileInput.value = "";
  editor.classList.add("hidden");
  dropZone.classList.remove("hidden");
});
document.getElementById("downloadBtn").addEventListener("click", () => {
  if (!sourceImage) return;
  resultCanvas.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${originalFileName}_mejorada.png`;
    link.click();
    URL.revokeObjectURL(url);
  }, "image/png");
});
