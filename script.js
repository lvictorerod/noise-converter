
const upload = document.getElementById('upload');
const noiseBtn = document.getElementById('noise-btn');
const imgBtn = document.getElementById('img-btn');
const canvas1 = document.getElementById('canvas1');
const canvas2 = document.getElementById('canvas2');
const ctx1 = canvas1.getContext('2d');
const ctx2 = canvas2.getContext('2d');

let imgData;
let originalImgData;
let noiseKey; // Store the random key for reversible noise

// Set default canvas size
canvas1.width = canvas1.height = 300;
canvas2.width = canvas2.height = 300;

function showError(msg) {
    alert(msg);
}

upload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) {
        showError('No file selected.');
        return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            canvas1.width = img.width;
            canvas1.height = img.height;
            canvas2.width = img.width;
            canvas2.height = img.height;
            ctx1.drawImage(img, 0, 0);
            originalImgData = ctx1.getImageData(0, 0, img.width, img.height);
            ctx2.clearRect(0, 0, canvas2.width, canvas2.height);
            // Do not reset imgData or noiseKey here, so restoration works after noise
            // imgData = null;
            // noiseKey = null;
        }
        img.src = event.target.result;
    }
    reader.readAsDataURL(file);
});

noiseBtn.addEventListener('click', () => {
    console.log('Applying noise...');
    if (!originalImgData) {
        showError('Please upload an image first.');
        return;
    }
    // Generate a random key for each pixel channel, including alpha
    noiseKey = new Uint8ClampedArray(originalImgData.data.length);
    for (let i = 0; i < noiseKey.length; i++) {
        noiseKey[i] = Math.floor(Math.random() * 256);
    }
    // XOR each pixel with the key (including alpha)
    const noiseData = ctx2.createImageData(originalImgData.width, originalImgData.height);
    for (let i = 0; i < originalImgData.data.length; i += 4) {
        noiseData.data[i]     = originalImgData.data[i]     ^ noiseKey[i];     // R
        noiseData.data[i + 1] = originalImgData.data[i + 1] ^ noiseKey[i + 1]; // G
        noiseData.data[i + 2] = originalImgData.data[i + 2] ^ noiseKey[i + 2]; // B
        noiseData.data[i + 3] = originalImgData.data[i + 3] ^ noiseKey[i + 3]; // A
    }
    ctx2.putImageData(noiseData, 0, 0);
    imgData = noiseData;
    console.log('Noise applied. Key and noisy image stored.');
});

imgBtn.addEventListener('click', () => {
    console.log('Restoring image...');
    if (!imgData || !noiseKey) {
        showError('Please apply noise first.');
        return;
    }
    // XOR the noisy image with the key to recover the original (including alpha)
    const restoredData = ctx2.createImageData(imgData.width, imgData.height);
    for (let i = 0; i < imgData.data.length; i += 4) {
        restoredData.data[i]     = imgData.data[i]     ^ noiseKey[i];     // R
        restoredData.data[i + 1] = imgData.data[i + 1] ^ noiseKey[i + 1]; // G
        restoredData.data[i + 2] = imgData.data[i + 2] ^ noiseKey[i + 2]; // B
        // If the original image is opaque, set alpha to 255 for visual consistency
        restoredData.data[i + 3] = 255;
    }
    ctx2.putImageData(restoredData, 0, 0);
    imgData = null;
    noiseKey = null;
    console.log('Image restored.');
});