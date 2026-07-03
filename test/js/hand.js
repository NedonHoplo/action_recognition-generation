import { getDistance } from './utils.js';
import { canvasCtx, state } from './ui.js';

export function detectHandGesture(landmarks) {
    const wrist = landmarks[0];
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const ringTip = landmarks[16];
    const pinkyTip = landmarks[20];

    const isIndexUp = getDistance(indexTip, wrist) > getDistance(landmarks[5], wrist);
    const isMiddleUp = getDistance(middleTip, wrist) > getDistance(landmarks[9], wrist);
    const isRingUp = getDistance(ringTip, wrist) > getDistance(landmarks[13], wrist);
    const isPinkyUp = getDistance(pinkyTip, wrist) > getDistance(landmarks[17], wrist);

    if (getDistance(thumbTip, indexTip) < 0.06 && isMiddleUp && isRingUp && isPinkyUp) {
        return 'OK';
    }
    if (isIndexUp && isMiddleUp && !isRingUp && !isPinkyUp) {
        return 'YE';
    }
    if (!isIndexUp && !isMiddleUp && !isRingUp && isPinkyUp && getDistance(thumbTip, landmarks[5]) > 0.08) {
        return 'SIX';
    }
    if (isIndexUp && isMiddleUp && isRingUp && isPinkyUp && getDistance(thumbTip, indexTip) > 0.08) {
        return 'STOP';
    }
    if (!isIndexUp && !isMiddleUp && !isRingUp && !isPinkyUp && thumbTip.y < landmarks[2].y) {
        return 'LIKE';
    }
    if (!isIndexUp && !isMiddleUp && !isRingUp && !isPinkyUp) {
        return 'FIST';
    }

    return 'NONE';
}

export function onHandsResults(results) {
    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
        return;
    }

    for (const landmarks of results.multiHandLandmarks) {
        drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, {
            color: '#00ffcc',
            lineWidth: 3,
        });

        const gesture = detectHandGesture(landmarks);
        if (gesture !== 'NONE') {
            state.activeAction = gesture;
            return;
        }
    }
}
