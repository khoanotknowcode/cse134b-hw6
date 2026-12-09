function saveCompact(compact) {
    try {
        localStorage.setItem('compact-mode', compact);
    } catch (error) {
        console.warn('Could not save compact mode.');
    }
}

function loadCompact() {
    try {
        return localStorage.getItem('compact-mode');
    } catch (error) {
        return null;
    }
}

const panel = document.querySelector('fact-panel');

// Handle compact mode button
const buttonCompact = document.getElementById('toggle-compact');

buttonCompact.addEventListener('click', () => {
    // Switch on/off when the button is clicked
    panel.toggleAttribute('compact');

    const compactMode = panel.hasAttribute('compact');
    buttonCompact.setAttribute('aria-pressed', compactMode);

    // Save compact mode in click
    saveCompact(compactMode);
});

// Load compact mode
const compactMode = loadCompact();
if (compactMode === 'true') {
    panel.setAttribute('compact', '');
    buttonCompact.setAttribute('aria-pressed', compactMode);
}