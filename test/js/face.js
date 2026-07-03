import { getDistance } from './utils.js';
import { canvasCtx, DOM, state, matchAndTrigger } from './ui.js';

export function onFaceResults(results) {
    canvasCtx.drawImage(results.image, 0, 0, DOM.canvas.width, DOM.canvas.height);

    if (state.activeAction !== 'NONE') {
        matchAndTrigger(state.activeAction);
        state.activeAction = 'NONE';
        return;
    }

    if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
        matchAndTrigger('NONE');
        return;
    }

    const landmarks = results.multiFaceLandmarks[0];
    drawConnectors(canvasCtx, landmarks, FACEMESH_TESSELATION, {
        color: '#444444',
        lineWidth: 1,
    });

    const topLip = landmarks[13];
    const bottomLip = landmarks[14];
    const leftCorner = landmarks[61];
    const rightCorner = landmarks[291];

    const mouthOpenDist = getDistance(topLip, bottomLip);
    const mouthWidth = getDistance(leftCorner, rightCorner);
    const mouthCenterY = (topLip.y + bottomLip.y) / 2;
    const mouthCornerY = (leftCorner.y + rightCorner.y) / 2;
    const mouthCurl = mouthCornerY - mouthCenterY;

    if (mouthOpenDist > 0.045) {
        state.activeAction = 'SHOCKED';
    } else if (mouthCurl < -0.02 && mouthWidth > 0.085) {
        state.activeAction = 'HAPPY';
    } else if (mouthCurl > 0.02 && mouthWidth > 0.065) {
        state.activeAction = 'SAD';
    } else if (mouthWidth > 0.085) {
        state.activeAction = 'SMILE';
    }

    matchAndTrigger(state.activeAction);
    state.activeAction = 'NONE';
}
