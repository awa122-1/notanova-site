// Keep the native dialog, its focus handling and the host's existing exit action.
(() => {
  const dialog = document.getElementById('prompt');
  const title = dialog.querySelector('h2');
  const message = dialog.querySelector('p');
  title.id = 'exit-title';
  message.id = 'exit-copy';
  dialog.setAttribute('aria-labelledby', title.id);
  dialog.setAttribute('aria-describedby', message.id);
  dialog.insertAdjacentHTML('afterbegin', `
    <svg class="goodnight" viewBox="0 0 270 120" aria-hidden="true">
      <defs>
        <path id="sleepStar" d="M0-16Q1.9-2.1 16 0Q1.9 2.1 0 16Q-1.9 2.1-16 0Q-1.9-2.1 0-16Z"/>
        <linearGradient id="bedtime" x1="0" x2="1" y1="0" y2="0">
          <stop stop-color="#ffced9"/><stop offset="1" stop-color="#ff6f8e"/>
        </linearGradient>
      </defs>
      <ellipse cx="135" cy="112" rx="32" ry="3.6" fill="#fce4ea"/>
      <g class="orbitBits">
        <use href="#sleepStar" transform="translate(40 59) scale(.61)" fill="#56dfbf"/>
        <use href="#sleepStar" transform="translate(225 75) scale(.72)" fill="#ff7897"/>
        <use href="#sleepStar" transform="translate(213 26) scale(.42)" fill="currentColor"/>
        <circle cx="76" cy="21" r="3.8" fill="#ffabc0"/>
        <circle cx="61" cy="94" r="2.8" fill="currentColor"/>
        <circle cx="239" cy="52" r="3" fill="#ffcf58"/>
      </g>
      <g class="nightOrbit">
        <g class="nightBody" transform-origin="135 58">
          <g transform="rotate(-15 135 58)" fill="none" stroke-linecap="round">
            <path d="M57 58a78 19 0 0 1 156 0" stroke="#ffc7d4" stroke-width="7"/>
            <circle cx="135" cy="58" r="47" stroke="currentColor" stroke-width="3.5" stroke-dasharray="138 9.65"/>
            <circle cx="135" cy="58" r="42" fill="currentColor"/>
            <path d="M57 58a78 19 0 0 0 156 0" stroke="url(#bedtime)" stroke-width="7.5"/>
            <circle cx="213" cy="58" r="6.7" fill="#ff738f" stroke="#fff" stroke-width="2.2"/>
          </g>
          <g class="goodnightFace" transform="translate(135 48)">
            <g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round">
              <path class="sleepyEyes" d="M-21 0q5 7 10 0M11 0q5 7 10 0"/>
              <path class="awakeEyes" d="M-21 3q5-9 10 0M11 3q5-9 10 0"/>
              <path d="M-4 6q4 5 8 0" stroke-width="2.8"/>
            </g>
            <path d="M-25 8h5M20 8h5" stroke="#ff91ab" stroke-linecap="round" stroke-width="3.8"/>
          </g>
          <g transform="translate(105 23)">
            <use class="sleepTwinkle" href="#sleepStar" fill="#ffce58" stroke="white" stroke-width="2.3"/>
          </g>
        </g>
      </g>
    </svg>`);
})();
