import { resetUI, setupAudioUnlock, DOM } from './ui.js';
import { onHandsResults } from './hand.js';
import { onFaceResults } from './face.js';

function initMediaPipe() {
    const hands = new Hands({
        locateFile: (file) => `https://unpkg.com/@mediapipe/hands@0.4.1646424915/${file}`,
    });
    hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.6,
    });
    hands.onResults(onHandsResults);

    const faceMesh = new FaceMesh({
        locateFile: (file) => `https://unpkg.com/@mediapipe/face_mesh/${file}`,
    });
    faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
    });
    faceMesh.onResults(onFaceResults);

    return { hands, faceMesh };
}

function startCamera(models) {
    const camera = new Camera(DOM.video, {
        onFrame: async () => {
            await models.hands.send({ image: DOM.video });
            await models.faceMesh.send({ image: DOM.video });
        },
        width: 480,
        height: 360,
    });

    camera.start().then(() => {
        DOM.status.innerText = '?? 炫酷多模态 AI 直播间已就绪！';
    });
}

function init() {
    resetUI();
    setupAudioUnlock();
    const models = initMediaPipe();
    startCamera(models);
}

window.addEventListener('DOMContentLoaded', init);
