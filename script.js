// Motion and interactions for the 28th monthsary page
window.addEventListener("load", () => {
  const loader = document.getElementById("loader");
  if (loader) setTimeout(() => loader.classList.add("done"), 850);
});

// Scroll-triggered entrance for the memory gallery
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.10 });
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add("show"));
}

// Floating hearts, falling tulip petals and tiny sparkles
const heartLayer = document.getElementById("hearts");
const symbols = ["♥", "♡", "✦", "✧"];
function addParticle(className, symbol, config = {}) {
  if (!heartLayer || document.hidden) return;
  const particle = document.createElement("span");
  particle.className = className;
  particle.textContent = symbol;
  particle.style.left = (Math.random() * 100) + "vw";
  particle.style.fontSize = (config.min || 11 + Math.random() * 14) + "px";
  particle.style.animationDuration = (config.duration || 7 + Math.random() * 7) + "s";
  if (className === "petal-particle") {
    particle.style.setProperty("--drift", (Math.random() * 180 - 90) + "px");
    particle.style.setProperty("--spin", (Math.random() * 700 - 350) + "deg");
  }
  if (className === "sparkle-particle") {
    particle.style.top = (10 + Math.random() * 78) + "vh";
    particle.style.animationDuration = "2.8s";
  }
  heartLayer.appendChild(particle);
  setTimeout(() => particle.remove(), 15000);
}
if (heartLayer) {
  setInterval(() => addParticle("heart-particle", Math.random() > .45 ? "♥" : "♡"), 520);
  setInterval(() => addParticle("petal-particle", "✿", {min: 12 + Math.random()*10, duration: 9 + Math.random()*8}), 1050);
  setInterval(() => addParticle("sparkle-particle", Math.random() > .5 ? "✦" : "✧"), 700);
}

// The letter button always attempts music playback directly from the click.
// The letter modal also has a fallback, so it does not depend on Bootstrap JavaScript.
const openLetterButton = document.getElementById("openLetterBtn");
const monthsaryMusic = document.getElementById("monthsaryMusic");
const loveLetterModalElement = document.getElementById("loveLetterModal");
const musicStatus = document.getElementById("musicStatus");
const retryMusicButton = document.getElementById("retryMusicBtn");
let manualBackdrop = null;

if (monthsaryMusic) {
  monthsaryMusic.volume = 0.5;
  monthsaryMusic.addEventListener("error", () => {
    if (musicStatus) musicStatus.textContent = "The song file could not be loaded. Check that Music.mp3 is beside index.html.";
    if (retryMusicButton) retryMusicButton.classList.add("visible");
  });
}

function playOurSong() {
  if (!monthsaryMusic) {
    if (musicStatus) musicStatus.textContent = "Audio element is missing from the page.";
    return;
  }

  // This is invoked directly by the letter button's click handler.
  monthsaryMusic.muted = false;
  monthsaryMusic.volume = 0.65;

  const playRequest = monthsaryMusic.play();
  if (playRequest && typeof playRequest.then === "function") {
    playRequest.then(() => {
      if (musicStatus) musicStatus.textContent = "♫ our song is playing";
      if (retryMusicButton) retryMusicButton.classList.remove("visible");
    }).catch(error => {
      if (musicStatus) {
        musicStatus.textContent = "Audio couldn't start (" + (error && error.name ? error.name : "playback error") + "). Tap Play our song.";
      }
      if (retryMusicButton) retryMusicButton.classList.add("visible");
      console.warn("Monthsary audio playback failed:", error);
    });
  }
}

window.startMonthsaryExperience = function () {
  // Start playback first, while still inside the user's actual click gesture.
  playOurSong();
  openLetterModal();
  sparkleBurst();
};

function closeLetterModal() {
  if (!loveLetterModalElement) return;
  loveLetterModalElement.classList.remove("show", "manual-open");
  loveLetterModalElement.style.display = "none";
  loveLetterModalElement.setAttribute("aria-hidden", "true");
  loveLetterModalElement.removeAttribute("aria-modal");
  document.body.classList.remove("modal-open");
  if (manualBackdrop) {
    manualBackdrop.remove();
    manualBackdrop = null;
  }
}

function openLetterModal() {
  if (!loveLetterModalElement) return;

  // Use Bootstrap when available; otherwise show the same modal without its JS plugin.
  if (window.bootstrap && window.bootstrap.Modal) {
    window.bootstrap.Modal.getOrCreateInstance(loveLetterModalElement).show();
    return;
  }

  loveLetterModalElement.style.display = "block";
  loveLetterModalElement.classList.add("show", "manual-open");
  loveLetterModalElement.setAttribute("aria-hidden", "false");
  loveLetterModalElement.setAttribute("aria-modal", "true");
  document.body.classList.add("modal-open");

  manualBackdrop = document.createElement("div");
  manualBackdrop.className = "manual-modal-backdrop";
  manualBackdrop.addEventListener("click", closeLetterModal);
  document.body.appendChild(manualBackdrop);
  // Bootstrap-free fallback: start the typewriter after the letter is visible.
  window.setTimeout(() => startLetterTyping(loveLetterModalElement.querySelector(".letter-card")), 120);
}


if (retryMusicButton) {
  retryMusicButton.addEventListener("click", playOurSong);
}

if (loveLetterModalElement) {
  const closeButton = loveLetterModalElement.querySelector(".letter-close");
  if (closeButton) {
    closeButton.addEventListener("click", () => {
      if (!(window.bootstrap && window.bootstrap.Modal)) closeLetterModal();
    });
  }

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && loveLetterModalElement.classList.contains("manual-open")) {
      closeLetterModal();
    }
  });
}

// Add a small animated burst when the letter is opened
function sparkleBurst() {
  for (let i = 0; i < 18; i++) {
    setTimeout(() => addParticle("sparkle-particle", "✦"), i * 65);
  }
}
if (loveLetterModalElement) {
  loveLetterModalElement.addEventListener("shown.bs.modal", sparkleBurst);
}


// WORD-BY-WORD LOVE LETTER: preserves formatting and lets the reader scroll.
function startLetterTyping(letterCard) {
  if (!letterCard || letterCard.dataset.typingStarted === 'true') return;
  letterCard.dataset.typingStarted = 'true';

  const textBlocks = letterCard.querySelectorAll('h1, p');
  const words = [];

  // Wrap words inside existing text nodes so emphasis and other markup remain intact.
  const walker = document.createTreeWalker(letterCard, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      const parent = node.parentElement;
      if (parent && parent.closest('.letter-top, .music-status, #retryMusicBtn')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  textNodes.forEach(node => {
    const fragment = document.createDocumentFragment();
    const parts = node.nodeValue.split(/(\s+)/);
    parts.forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        fragment.appendChild(document.createTextNode(part));
      } else {
        const span = document.createElement('span');
        span.className = 'type-word';
        span.textContent = part;
        fragment.appendChild(span);
        words.push(span);
      }
    });
    node.parentNode.replaceChild(fragment, node);
  });

  if (!words.length) return;
  letterCard.classList.add('typing-letter');

  let index = 0;
  let autoFollow = true;
  let userInteracted = false;
  const markUserScroll = () => { userInteracted = true; autoFollow = false; };
  letterCard.addEventListener('wheel', markUserScroll, { passive: true, once: true });
  letterCard.addEventListener('touchstart', markUserScroll, { passive: true, once: true });
  letterCard.addEventListener('pointerdown', markUserScroll, { passive: true, once: true });
  window.addEventListener('wheel', markUserScroll, { passive: true, once: true });
  window.addEventListener('touchstart', markUserScroll, { passive: true, once: true });

  const revealNext = () => {
    if (index >= words.length) {
      letterCard.classList.add('typing-complete');
      return;
    }
    const word = words[index++];
    word.classList.add('is-typed');

    // Follow the typing gently until the reader takes control of scrolling.
    if (autoFollow && !userInteracted) {
      word.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    window.setTimeout(revealNext, 105);
  };
  window.setTimeout(revealNext, 450);
}

// The separate full-page letter starts typing as soon as it opens.
if (document.body.classList.contains('message-page')) {
  document.addEventListener('DOMContentLoaded', () => {
    startLetterTyping(document.querySelector('.message-page .letter-card'));
  });
}

// The home-page letter begins typing only when she opens the letter.
if (loveLetterModalElement) {
  loveLetterModalElement.addEventListener('shown.bs.modal', () => {
    startLetterTyping(loveLetterModalElement.querySelector('.letter-card'));
  });
}
