import { MEME_DATABASE } from './data.js';

export const state = {
    lastKey: 'NONE',
    currentAudio: null,
    activeAction: 'NONE',
};

export const DOM = {
    video: document.getElementById('webcam'),
    canvas: document.getElementById('output_canvas'),
    status: document.getElementById('status'),
    gestureResult: document.getElementById('gesture-result'),
    memeImage: document.getElementById('meme-image'),
    placeholder: document.getElementById('placeholder'),
};

export const canvasCtx = DOM.canvas.getContext('2d');

export function resetUI() {
    DOM.gestureResult.innerText = '等待输入...';
    DOM.memeImage.style.display = 'none';
    DOM.placeholder.style.display = 'block';
}

export function playAudio(url) {
    if (state.currentAudio) {
        state.currentAudio.pause();
        state.currentAudio = null;
    }

    const audio = new Audio(url);
    state.currentAudio = audio;
    audio.play().catch((error) => {
        console.warn('音频需要用户交互解锁', error);
    });
}

export function matchAndTrigger(key) {
    if (key === state.lastKey) {
        return;
    }

    state.lastKey = key;

    const meme = MEME_DATABASE[key];
    if (!meme) {
        resetUI();
        return;
    }

    DOM.gestureResult.innerText = meme.text;
    DOM.memeImage.src = meme.image;
    DOM.memeImage.style.display = 'block';
    DOM.placeholder.style.display = 'none';

    playAudio(meme.audio);
}

export function setupAudioUnlock() {
    function unlockAudio() {
        document.body.removeEventListener('click', unlockAudio);
        DOM.status.innerText = '已解锁声音，开始互动吧！';
    }

    document.body.addEventListener('click', unlockAudio);
}
