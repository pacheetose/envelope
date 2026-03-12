const envelopeButton = document.getElementById("envelopeButton");
const envelopeStage = document.getElementById("envelopeStage");
const reader = document.getElementById("reader");
const track = document.getElementById("track");
const counter = document.getElementById("counter");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const resetBtn = document.getElementById("resetBtn");
const viewport = document.getElementById("viewport");
const musicBtn = document.getElementById("musicBtn");
const musicStatus = document.getElementById("musicStatus");
const bgMusic = document.getElementById("bgMusic");

function syncViewportDimensions() {
  const viewportHeight = window.visualViewport?.height || window.innerHeight;
  const viewportWidth = window.visualViewport?.width || window.innerWidth;
  document.documentElement.style.setProperty("--app-height", `${Math.round(viewportHeight)}px`);
  document.documentElement.style.setProperty("--app-width", `${Math.round(viewportWidth)}px`);
}

const letters = [
  {
    greeting: "My love,",
    body: [
      "I just wanted to say thank you for everything that you've done and all sacrifices you did for this relationship and for me. I may not seem to show you the appreciation you deserved, but please know that I notice and cherish every little things you do. I may be a piece of shit for doing all the things that destroyed you and that could end our relationship, and yet you're here to make me want to be a better person. Thank you for you unconditional love.",
      "I still catch myself smiling at little things that remind me of you, especially this tweety bird and kuromi XD"
    ],
    image: "tweetybird.jpg",
    sign: "Forever yours,\nJames"
  },
  {
    greeting: "Sweetheart,",
    image: "kuromi.jpg",
    body: [
      "Please bare with me baby, I'll assure you that I'll change the way you want me to be :) and treat you the way you wanted to be treated",
      "Let's remove the past and build a bright future together. I wish that I can make you smile everyday c:."
    ],
    sign: "Always,\nJames"
  },
  {
    greeting: "Beloved,",
    body: [
      "I love you so much my baby Carel, I don't know what I would do without you in my arms. I hope that we can create more memories together and make our love story one for the books <3(meganon XD)",
      "I choose you in every season, in every chapter, every single day. I want to be with you through it all, and I want to make you happy for the rest of our lives.",
    ],
    sign: "With endless love and kiss,\nJames"
  }
];

let totalLetters = letters.length;
let current = 0;
let touchStartX = 0;
let touchEndX = 0;
let opened = false;
let typingTimer = null;

function parseSignature(signatureText) {
  return signatureText.split("\n").filter(Boolean);
}

function createLetterMarkup(letter) {
  const article = document.createElement("article");
  article.className = "letter";

  const paper = document.createElement("div");
  paper.className = "paper";

  const greeting = document.createElement("p");
  greeting.textContent = letter.greeting;
  paper.appendChild(greeting);

  for (const paragraph of letter.body) {
    const p = document.createElement("p");
    p.textContent = paragraph;
    paper.appendChild(p);
  }

  if (letter.image) {
    const img = document.createElement("img");
    img.src = letter.image;
    img.alt = "Letter attachment";
    img.style.maxWidth = "100%";
    img.style.height = "auto";
    img.style.borderRadius = "8px";
    img.style.marginTop = "12px";
    img.style.marginBottom = "12px";
    paper.appendChild(img);
  }

  const sign = document.createElement("p");
  sign.className = "sign";
  sign.textContent = "";
  paper.appendChild(sign);

  article.appendChild(paper);
  return article;
}

function renderLetters() {
  track.innerHTML = "";
  for (const letter of letters) {
    track.appendChild(createLetterMarkup(letter));
  }
  totalLetters = letters.length;
}

function setButtonState(button, disabled) {
  button.disabled = disabled;
  button.style.opacity = disabled ? "0.45" : "1";
}

function typeLetter(index) {
  if (typingTimer) {
    clearInterval(typingTimer);
    typingTimer = null;
  }

  const card = track.children[index];
  if (!card) {
    return;
  }

  const bodyParagraphs = card.querySelectorAll(".paper p:not(.sign)");
  const signNode = card.querySelector(".sign");
  const original = letters[index];

  const fullTexts = [original.greeting, ...original.body];
  const signLines = parseSignature(original.sign);

  bodyParagraphs.forEach((node) => {
    node.textContent = "";
  });
  signNode.textContent = "";

  let paragraphIndex = 0;
  let charIndex = 0;

  typingTimer = setInterval(() => {
    if (paragraphIndex < fullTexts.length) {
      const activeText = fullTexts[paragraphIndex];
      bodyParagraphs[paragraphIndex].textContent = activeText.slice(0, charIndex + 1);
      charIndex += 1;

      if (charIndex >= activeText.length) {
        paragraphIndex += 1;
        charIndex = 0;
      }
      return;
    }

    signNode.textContent = signLines.join("\n");
    signNode.style.whiteSpace = "pre-line";
    clearInterval(typingTimer);
    typingTimer = null;
  }, 18);
}

function updateSlider(animateTypewriter = true) {
  track.style.transform = `translateX(-${current * 100}%)`;
  counter.textContent = `Letter ${current + 1} of ${totalLetters}`;
  setButtonState(prevBtn, current === 0);
  setButtonState(nextBtn, current === totalLetters - 1);

  if (animateTypewriter) {
    typeLetter(current);
  }
}

function openEnvelope() {
  if (opened) {
    return;
  }
  opened = true;
  envelopeButton.classList.add("envelope-open");

  setTimeout(() => {
    envelopeStage.classList.add("hidden");
    reader.classList.add("active");
    typeLetter(current);
    playMusic(true);
  }, 480);
}

function closeEnvelope() {
  opened = false;
  current = 0;
  updateSlider(false);
  reader.classList.remove("active");
  envelopeButton.classList.remove("envelope-open");
  envelopeStage.classList.remove("hidden");

  bgMusic.currentTime = 0;
  bgMusic.pause();
  musicBtn.textContent = "Play Music";
  musicStatus.textContent = "Music paused.";
}

function goNext() {
  if (current < totalLetters - 1) {
    current += 1;
    updateSlider(true);
  }
}

function goPrev() {
  if (current > 0) {
    current -= 1;
    updateSlider(true);
  }
}

async function playMusic(autoStart = false) {
  if (!bgMusic.paused) {
    musicBtn.textContent = "Pause Music";
    musicStatus.textContent = "Music is playing.";
    return;
  }

  try {
    await bgMusic.play();
    musicBtn.textContent = "Pause Music";
    musicStatus.textContent = "Music is playing.";
  } catch (error) {
    musicStatus.textContent = autoStart
      ? "Autoplay was blocked. Tap Play Music."
      : "Add music.mp3 to this folder, then tap Play Music.";
  }
}

async function toggleMusic() {
  if (bgMusic.paused) {
    await playMusic(false);
    return;
  }

  bgMusic.pause();
  musicBtn.textContent = "Play Music";
  musicStatus.textContent = "Music paused.";
}

envelopeButton.addEventListener("click", openEnvelope);
nextBtn.addEventListener("click", goNext);
prevBtn.addEventListener("click", goPrev);
resetBtn.addEventListener("click", closeEnvelope);
musicBtn.addEventListener("click", toggleMusic);

viewport.addEventListener(
  "touchstart",
  (event) => {
    touchStartX = event.changedTouches[0].screenX;
  },
  { passive: true }
);

viewport.addEventListener(
  "touchend",
  (event) => {
    touchEndX = event.changedTouches[0].screenX;
    const delta = touchEndX - touchStartX;
    if (Math.abs(delta) < 40) {
      return;
    }
    if (delta < 0) {
      goNext();
    } else {
      goPrev();
    }
  },
  { passive: true }
);

renderLetters();
updateSlider(false);
syncViewportDimensions();

window.addEventListener("resize", syncViewportDimensions, { passive: true });
window.visualViewport?.addEventListener("resize", syncViewportDimensions, { passive: true });
