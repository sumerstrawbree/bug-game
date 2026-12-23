/* BLESS UP GOD GAME */
const GAME_TITLE = "BLESS UP GOD";
const STARTING_LIVES = 3;
const HIGH_SCORE_KEY = "blessUpGodGameHighScore";
const COLORS = {
  white: "#ffffff",
  black: "#000000",
  red: "#ff0000",
  paleRed: "#FCE8E8",
  gray: "#666666",
  lightGray: "#EDEDED"
};
const characterFiles = [
  "assets/Organ.gif",
  "assets/Tambourine.gif"
];
const characterNames = [
  "PLAYER 1",
  "PLAYER 2"
];
const COIN_FILE = "assets/BUGCoin.png";
/* ASSETS */
let HomeFadeImage;
let BUGLogoImage;
let AngelImage;
let BoulderImage;
let BUGCoinImage;
let BGTESTImage;
let characterElements = [];
/* INTRO LOADING */
let introLoadingStartedAt = 0;
const INTRO_LOADING_DURATION = 2400;
/* AUDIO */
const AUDIO_FILES = {
  home: "audio/HomeScreen.mp3",
  character: "audio/ChooseYourCharacter.mp3",
  menu: "audio/Difficulty_DirectionsScreen.mp3",
  gameplay: "audio/GamePlay.mp3",
  effect: "audio/Effect.mp3",
  coin: "audio/Coin.mp3",
  rock: "audio/Rock.mp3"
};
let backgroundAudio = null;
let effectAudio = null;
let coinAudio = null;
let rockAudio = null;
let currentAudioKey = null;
let backgroundAudioPaused = false;
let audioUnlocked = false;
let audioUnlocking = false;
/* GAME STATE */
let selectedCharacter = 0;
let selectedDifficulty = "easy";
let gameState = "introLoading";
let gameCanvas;
let player = {
  x: 200,
  y: 325,
  width: 100,
  height: 120,
  speed: 5
};
/* GAMEPLAY VARIABLES */
let fallingNotes = [];
let fallingBoulders = [];
let spawnInterval = 1050;
let noteSpeed = 2.5;
let boulderSpawnInterval = 4500;
let nextSpawnAt = 0;
let nextBoulderSpawnAt = 0;
let score = 0;
let lives = STARTING_LIVES;
let highScore = 0;
let remainingTime = 90;
let lastTimerUpdate = 0;
/* COMBO SYSTEM */
let comboStreak = 0;
let floatingMessages = [];
/* MILESTONE TRACKING */
let milestonesShown = {
  25: false,
  50: false,
  75: false,
  100: false
};
/* SCREEN TIMERS */
let loadingStartedAt = 0;
let preparationStartedAt = 0;
let characterSelectionStartedAt = 0;
let difficultySelectionStartedAt = 0;
let pausedAt = 0;
const CHARACTER_SELECTION_DURATION = 10000;
const DIFFICULTY_SELECTION_DURATION = 10000;
const GET_READY_DURATION = 1000;
const COUNTDOWN_DURATION = 3000;
const GO_DURATION = 500;
let pausedFromPreparation = false;
let movingLeft = false;
let movingRight = false;
let touchTargetX = null;
let lastPointerActionTime = 0;
let gameOverReason = "";
/* PRELOAD */
function preload() {
  BUGLogoImage = loadImage("assets/BUGLogo.png");
  HomeFadeImage = loadImage("assets/HomeFade.png");
  AngelImage = loadImage("assets/Angel.png");
  BoulderImage = loadImage("assets/Boulder.png");
  BUGCoinImage = loadImage(COIN_FILE);
  BGTESTImage = loadImage("assets/BGTEST.png");
}
/* INITIALIZE GAME */
function setup() {
  gameCanvas = createCanvas(400, 400);
  gameCanvas.elt.setAttribute("tabindex", "0");
  gameCanvas.elt.addEventListener("pointerdown", () => {
    gameCanvas.elt.focus();
  });
  textAlign(CENTER, CENTER);
  imageMode(CENTER);
  introLoadingStartedAt = millis();
  loadHighScore();
  setupAudio();
  createCharacterImages();
  window.addEventListener(
    "keydown",
    handleKeyboardDown,
    { passive: false }
  );
  window.addEventListener(
    "keyup",
    handleKeyboardUp,
    { passive: false }
  );
  window.addEventListener("resize", positionVisibleCharacters);
  window.addEventListener("scroll", positionVisibleCharacters);
}
/* CREATE CHARACTER GIF ELEMENTS */
function createCharacterImages() {
  characterElements = characterFiles.map((file) => {
    const img = document.createElement("img");
    img.src = file;
    img.alt = "Bless Up God Game character";
    img.draggable = false;
    img.decoding = "async";
    img.style.position = "absolute";
    img.style.pointerEvents = "none";
    img.style.zIndex = "10";
    img.style.objectFit = "contain";
    img.style.display = "block";
    img.style.visibility = "hidden";
    img.style.maxWidth = "none";
    img.style.maxHeight = "none";
    img.style.margin = "0";
    img.style.padding = "0";
    img.style.border = "0";
    document.body.appendChild(img);
    return img;
  });
}
/* AUDIO SETUP */
function setupAudio() {
  backgroundAudio = new Audio();
  backgroundAudio.loop = true;
  backgroundAudio.volume = 0.5;
  backgroundAudio.preload = "auto";
  backgroundAudio.playsInline = true;
  effectAudio = new Audio(AUDIO_FILES.effect);
  effectAudio.loop = false;
  effectAudio.volume = 0.8;
  effectAudio.preload = "auto";
  effectAudio.playsInline = true;
  coinAudio = new Audio(AUDIO_FILES.coin);
  coinAudio.loop = false;
  coinAudio.volume = 0.7;
  coinAudio.preload = "auto";
  coinAudio.playsInline = true;
  rockAudio = new Audio(AUDIO_FILES.rock);
  rockAudio.loop = false;
  rockAudio.volume = 0.8;
  rockAudio.preload = "auto";
  rockAudio.playsInline = true;
  backgroundAudio.load();
  effectAudio.load();
  coinAudio.load();
  rockAudio.load();
}
/* MOBILE AUDIO UNLOCKING */
function unlockAudio() {
  if (audioUnlocked || audioUnlocking) {
    return;
  }
  audioUnlocking = true;
  const sounds = [effectAudio, coinAudio, rockAudio];
  Promise.all(
    sounds.map((audio) => unlockSoundEffect(audio))
  )
    .then((results) => {
      audioUnlocked = results.every(
        (result) => result === true
      );
      audioUnlocking = false;
    })
    .catch(() => {
      audioUnlocking = false;
    });
}
function unlockSoundEffect(audio) {
  return new Promise((resolve) => {
    if (!audio) {
      resolve(false);
      return;
    }
    const originalMuted = audio.muted;
    audio.muted = true;
    try {
      audio.currentTime = 0;
    } catch (error) {
      // Audio may not have loaded yet.
    }
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          audio.pause();
          try {
            audio.currentTime = 0;
          } catch (error) {
            // Audio may not have loaded yet.
          }
          audio.muted = originalMuted;
          resolve(true);
        })
        .catch(() => {
          audio.muted = originalMuted;
          resolve(false);
        });
    } else {
      audio.pause();
      audio.muted = originalMuted;
      resolve(true);
    }
  });
}
/* BACKGROUND AUDIO CONTROL */
function getAudioForGameState() {
  if (gameState === "start") {
    return {
      key: "home",
      file: AUDIO_FILES.home
    };
  }
  if (gameState === "characterSelect") {
    return {
      key: "character",
      file: AUDIO_FILES.character
    };
  }
  if (gameState === "difficultySelect") {
    return {
      key: "menu",
      file: AUDIO_FILES.menu
    };
  }
  if (
    gameState === "playing" ||
    gameState === "paused"
  ) {
    return {
      key: "gameplay",
      file: AUDIO_FILES.gameplay
    };
  }
  return null;
}
function syncBackgroundAudio() {
  if (!backgroundAudio) {
    return;
  }
  if (gameState === "paused") {
    if (!backgroundAudio.paused) {
      backgroundAudio.pause();
      backgroundAudioPaused = true;
    }
    return;
  }
  const desiredAudio = getAudioForGameState();
  if (!desiredAudio) {
    if (currentAudioKey !== null) {
      backgroundAudio.pause();
      try {
        backgroundAudio.currentTime = 0;
      } catch (error) {
        // Audio may not have loaded yet.
      }
      currentAudioKey = null;
      backgroundAudioPaused = false;
    }
    return;
  }
  if (currentAudioKey !== desiredAudio.key) {
    backgroundAudio.pause();
    backgroundAudio.src = desiredAudio.file;
    backgroundAudio.loop = true;
    try {
      backgroundAudio.currentTime = 0;
    } catch (error) {
      // Audio may not have loaded yet.
    }
    currentAudioKey = desiredAudio.key;
    backgroundAudioPaused = false;
  }
  if (
    backgroundAudio.paused ||
    backgroundAudioPaused
  ) {
    const playPromise = backgroundAudio.play();
    backgroundAudioPaused = false;
    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        console.log(
          "Background audio is waiting for user interaction.",
          error
        );
      });
    }
  }
}
/* SOUND EFFECTS */
function playMilestoneEffect() {
  if (!effectAudio) {
    return;
  }
  effectAudio.pause();
  try {
    effectAudio.currentTime = 0;
  } catch (error) {
    // Audio may not have loaded yet.
  }
  const playPromise = effectAudio.play();
  if (playPromise !== undefined) {
    playPromise.catch((error) => {
      console.log("Milestone sound could not play.", error);
    });
  }
}
function playCoinSound() {
  if (!coinAudio) {
    return;
  }
  coinAudio.pause();
  try {
    coinAudio.currentTime = 0;
  } catch (error) {
    // Audio may not have loaded yet.
  }
  const playPromise = coinAudio.play();
  if (playPromise !== undefined) {
    playPromise.catch((error) => {
      console.log("Coin sound could not play.", error);
    });
  }
}
/* BOULDER HIT SOUND */
function playRockSound() {
  if (!rockAudio) {
    return;
  }
  rockAudio.pause();
  try {
    rockAudio.currentTime = 0;
  } catch (error) {
    // Audio may not have loaded yet.
  }
  const playPromise = rockAudio.play();
  if (playPromise !== undefined) {
    playPromise.catch((error) => {
      console.log("Rock sound could not play.", error);
    });
  }
}
/* MAIN DRAW LOOP */
function draw() {
  syncCharacterVisibility();
  positionVisibleCharacters();
  syncBackgroundAudio();
  if (
    gameState === "playing" ||
    gameState === "preparation" ||
    gameState === "paused"
  ) {
    if (BGTESTImage && BGTESTImage.width > 0) {
      image(
        BGTESTImage,
        width / 2,
        height / 2,
        width,
        height
      );
    } else {
      background(COLORS.white);
    }
  } else {
    background(
      gameState === "start" || gameState === "introLoading"
        ? COLORS.black
        : COLORS.white
    );
  }
  if (gameState === "introLoading") {
    drawIntroLoadingScreen();
  } else if (gameState === "start") {
    drawStartScreen();
  } else if (gameState === "characterSelect") {
    drawCharacterSelectScreen();
  } else if (gameState === "difficultySelect") {
    drawDifficultyScreen();
  } else if (gameState === "loading") {
    drawLoadingScreen();
  } else if (gameState === "preparation") {
    drawPreparationScreen();
  } else if (gameState === "playing") {
    playGame();
  } else if (gameState === "paused") {
    drawPauseScreen();
  } else if (gameState === "gameover") {
    drawGameOverScreen();
  }
}
/* INTRO LOADING SCREEN */
function drawIntroLoadingScreen() {
  const elapsed = millis() - introLoadingStartedAt;
  if (
    HomeFadeImage &&
    HomeFadeImage.width > 0
  ) {
    image(
      HomeFadeImage,
      width / 2,
      height / 2,
      width,
      height
    );
  } else {
    background(COLORS.black);
  }
  const progress = constrain(
    elapsed / INTRO_LOADING_DURATION,
    0,
    1
  );
  drawIntroLoadingBar(progress);
  if (progress >= 1) {
    gameState = "start";
  }
}
/* INTRO LOADING BAR */
function drawIntroLoadingBar(progress) {
  const barWidth = 240;
  const barHeight = 12;
  const barX = (width - barWidth) / 2;
  const barY = 300;
  noStroke();
  fill(0, 0, 0, 110);
  rect(
    barX - 5,
    barY - 5,
    barWidth + 10,
    barHeight + 10,
    10
  );
  noFill();
  stroke(COLORS.white);
  strokeWeight(2);
  rect(
    barX,
    barY,
    barWidth,
    barHeight,
    8
  );
  noStroke();
  fill(COLORS.white);
  rect(
    barX,
    barY,
    barWidth * progress,
    barHeight,
    8
  );
}
/* CHARACTER VISIBILITY */
function syncCharacterVisibility() {
  let visibleCharacters = [];
  if (
    gameState === "start" ||
    gameState === "characterSelect"
  ) {
    visibleCharacters = [0, 1];
  } else if (
    gameState === "preparation" ||
    gameState === "playing" ||
    gameState === "paused"
  ) {
    visibleCharacters = [selectedCharacter];
  }
  characterElements.forEach((img, index) => {
    img.style.visibility =
      visibleCharacters.includes(index)
        ? "visible"
        : "hidden";
    img.style.opacity = "1";
  });
}
/* HIGH SCORE */
function loadHighScore() {
  try {
    highScore =
      Number(localStorage.getItem(HIGH_SCORE_KEY)) || 0;
  } catch (error) {
    highScore = 0;
  }
}
function updateHighScore() {
  if (score > highScore) {
    highScore = score;
    try {
      localStorage.setItem(
        HIGH_SCORE_KEY,
        String(highScore)
      );
    } catch (error) {
      // Local storage is optional.
    }
  }
}
/* MILESTONE MESSAGES */
function checkMilestoneMessage() {
  const milestones = [
    { score: 100, message: "Overcomer!" },
    { score: 75, message: "Ultra Blessed!" },
    { score: 50, message: "Super Blessed!" },
    { score: 25, message: "Blessed!" }
  ];
  for (const milestone of milestones) {
    if (
      score >= milestone.score &&
      !milestonesShown[milestone.score]
    ) {
      milestonesShown[milestone.score] = true;
      return milestone.message;
    }
  }
  return null;
}
/* UI ELEMENTS */
function drawPanel(x, y, w, h) {
  noStroke();
  fill(COLORS.white);
  rect(x, y, w, h, 18);
  noFill();
  stroke(COLORS.black);
  strokeWeight(2);
  rect(x, y, w, h, 18);
}
function drawButton(
  label,
  x,
  y,
  w,
  h,
  primary = true
) {
  stroke(COLORS.black);
  strokeWeight(1.5);
  fill(primary ? COLORS.red : COLORS.white);
  rect(x, y, w, h, 12);
  noStroke();
  fill(primary ? COLORS.white : COLORS.black);
  textFont("Arial");
  textStyle(BOLD);
  textSize(16);
  text(label, x + w / 2, y + h / 2);
}
/* ICON BUTTONS */
function drawIconButton(symbol, x, y, size) {
  stroke(COLORS.black);
  strokeWeight(1.5);
  fill(COLORS.black);
  rect(x, y, size, size, 12);
  noStroke();
  fill(COLORS.white);
  if (symbol === "X") {
    textFont("Arial");
    textStyle(BOLD);
    textSize(31);
    text("×", x + size / 2, y + size / 2 - 1);
  } else if (symbol === "RESTART") {
    textFont("Arial");
    textStyle(BOLD);
    textSize(34);
    text("↻", x + size / 2, y + size / 2 - 1);
  } else {
    noStroke();
    fill(COLORS.white);
    triangle(
      x + size * 0.38,
      y + size * 0.27,
      x + size * 0.38,
      y + size * 0.73,
      x + size * 0.72,
      y + size * 0.50
    );
  }
}
/* TOP-RIGHT PAUSE ICON */
function drawPauseIcon() {
  noStroke();
  fill(COLORS.black);
  rect(352, 5, 40, 38, 10);
  fill(COLORS.white);
  rect(364, 15, 5, 18, 2);
  rect(375, 15, 5, 18, 2);
}
/* LIFE INDICATORS */
function drawLifeIcons() {
  for (let i = 0; i < STARTING_LIVES; i++) {
    const x = 298 + i * 38;
    const y = 68;
    if (AngelImage && AngelImage.width > 0) {
      push();
      if (i >= lives) {
        tint(110, 110, 110, 110);
      } else {
        noTint();
      }
      image(
        AngelImage,
        x,
        y,
        34,
        34
      );
      pop();
    } else {
      noStroke();
      fill(i < lives ? COLORS.red : 110);
      textSize(25);
      text("♥", x, y);
    }
  }
}
/* GAME HEADER - NO RED UNDERLINE */
function drawHeader(subtitle) {
  fill(COLORS.black);
  noStroke();
  textFont("Arial");
  textStyle(BOLD);
  textSize(25);
  text(GAME_TITLE, 200, 35);
  if (subtitle) {
    textStyle(NORMAL);
    textSize(12);
    fill(COLORS.gray);
    text(subtitle, 200, 62);
  }
}
/* BACK BUTTON */
function drawBackButton() {
  noStroke();
  fill(COLORS.red);
  rect(15, 355, 38, 30, 5);
  stroke(COLORS.white);
  strokeWeight(3);
  strokeCap(ROUND);
  strokeJoin(ROUND);
  line(37, 370, 24, 370);
  line(24, 370, 30, 364);
  line(24, 370, 30, 376);
  strokeCap(SQUARE);
  strokeJoin(MITER);
}
/* HOME SCREEN */
function drawStartScreen() {
  background(COLORS.black);
  if (BUGLogoImage && BUGLogoImage.width > 0) {
    const maxWidth = 260;
    const maxHeight = 105;
    const scale = Math.min(
      maxWidth / BUGLogoImage.width,
      maxHeight / BUGLogoImage.height
    );
    image(
      BUGLogoImage,
      200,
      90,
      BUGLogoImage.width * scale,
      BUGLogoImage.height * scale
    );
  }
  drawCharacterImage(0, 145, 225, 130, 150);
  drawCharacterImage(1, 255, 225, 130, 150);
  noStroke();
  fill(COLORS.white);
  textFont("Arial");
  textStyle(BOLD);
  textSize(16);
  text(
    "BEST: " + highScore,
    200,
    310
  );
  drawButton("PLAY", 115, 330, 170, 38);
}
/* ANIMATED CHARACTER GIFS */
function drawCharacterImage(index, x, y, maxW, maxH) {
  const img = characterElements[index];
  if (!img || !gameCanvas) {
    return;
  }
  const canvasRect = gameCanvas.elt.getBoundingClientRect();
  const scaleX = canvasRect.width / width;
  const scaleY = canvasRect.height / height;
  const imageScale = Math.min(
    maxW / 1500,
    maxH / 1500
  );
  const imageWidth = 1500 * imageScale;
  const imageHeight = 1500 * imageScale;
  img.style.width =
    imageWidth * scaleX + "px";
  img.style.height =
    imageHeight * scaleY + "px";
  img.style.left =
    canvasRect.left +
    window.scrollX +
    (x - imageWidth / 2) * scaleX +
    "px";
  img.style.top =
    canvasRect.top +
    window.scrollY +
    (y - imageHeight / 2) * scaleY +
    "px";
  img.style.opacity = "1";
  img.style.visibility = "visible";
}
function positionVisibleCharacters() {
  if (!gameCanvas || !characterElements.length) {
    return;
  }
}
/* CHARACTER SELECTION */
function openCharacterSelect() {
  gameState = "characterSelect";
  characterSelectionStartedAt = millis();
}
function drawCharacterSelectScreen() {
  drawHeader();
  drawBackButton();
  const elapsed =
    millis() - characterSelectionStartedAt;
  const secondsLeft = max(
    0,
    ceil(
      (CHARACTER_SELECTION_DURATION - elapsed) / 1000
    )
  );
  const cardXs = [45, 215];
  for (let i = 0; i < 2; i++) {
    stroke(
      selectedCharacter === i
        ? COLORS.red
        : COLORS.black
    );
    strokeWeight(
      selectedCharacter === i ? 4 : 1.5
    );
    fill(
      selectedCharacter === i
        ? COLORS.paleRed
        : COLORS.white
    );
    rect(cardXs[i], 95, 140, 165, 14);
    drawCharacterImage(
      i,
      cardXs[i] + 70,
      160,
      125,
      120
    );
    noStroke();
    fill(COLORS.black);
    textStyle(BOLD);
    textSize(11);
    text(
      characterNames[i],
      cardXs[i] + 70,
      230
    );
    if (selectedCharacter === i) {
      fill(COLORS.red);
      textSize(10);
      text(
        "SELECTED",
        cardXs[i] + 70,
        245
      );
    }
  }
  noStroke();
  fill(COLORS.black);
  textFont("Arial");
  textStyle(BOLD);
  textSize(15);
  text("CHOOSE PLAYER", 200, 290);
  fill(COLORS.black);
  textSize(23);
  text(
    secondsLeft,
    200,
    313
  );
  drawButton("NEXT", 115, 330, 170, 38);
  if (elapsed >= CHARACTER_SELECTION_DURATION) {
    openDifficultySelect();
  }
}
/* DIFFICULTY SELECTION */
function openDifficultySelect() {
  gameState = "difficultySelect";
  difficultySelectionStartedAt = millis();
}
function drawDifficultyScreen() {
  drawHeader();
  drawBackButton();
  const elapsed =
    millis() - difficultySelectionStartedAt;
  const secondsLeft = max(
    0,
    ceil(
      (DIFFICULTY_SELECTION_DURATION - elapsed) / 1000
    )
  );
  const choices = [
    {
      name: "EASY",
      key: "easy",
      detail: "90 seconds",
      y: 90
    },
    {
      name: "MEDIUM",
      key: "medium",
      detail: "60 seconds",
      y: 150
    },
    {
      name: "DIFFICULT",
      key: "hard",
      detail: "45 seconds",
      y: 210
    }
  ];
  choices.forEach((choice) => {
    const selected =
      selectedDifficulty === choice.key;
    stroke(
      selected ? COLORS.red : COLORS.black
    );
    strokeWeight(
      selected ? 3 : 1
    );
    fill(
      selected ? COLORS.paleRed : COLORS.white
    );
    rect(
      65,
      choice.y,
      270,
      55,
      12
    );
    noStroke();
    fill(COLORS.black);
    textStyle(BOLD);
    textSize(17);
    text(
      choice.name,
      200,
      choice.y + 19
    );
    textStyle(NORMAL);
    textSize(11);
    text(
      choice.detail,
      200,
      choice.y + 38
    );
  });
  noStroke();
  fill(COLORS.black);
  textFont("Arial");
  textStyle(BOLD);
  textSize(15);
  text("CHOOSE DIFFICULTY", 200, 290);
  fill(COLORS.black);
  textSize(23);
  text(
    secondsLeft,
    200,
    313
  );
  drawButton("START", 115, 330, 170, 38);
  if (elapsed >= DIFFICULTY_SELECTION_DURATION) {
    beginGame();
  }
}
/* LOADING SCREEN */
function drawLoadingScreen() {
  fill(COLORS.black);
  noStroke();
  textSize(15);
  text("Loading...", 200, 185);
  const progress = constrain(
    (millis() - loadingStartedAt) / 1800,
    0,
    1
  );
  noFill();
  stroke(COLORS.black);
  strokeWeight(2);
  rect(75, 225, 250, 16, 8);
  noStroke();
  fill(COLORS.red);
  rect(
    75,
    225,
    250 * progress,
    16,
    8
  );
  if (progress >= 1) {
    gameState = "preparation";
    preparationStartedAt = millis();
  }
}
/* PREPARATION COUNTDOWN */
function drawPreparationScreen() {
  drawGameplayHUD(true);
  drawPlayer();
  const elapsed =
    millis() - preparationStartedAt;
  if (elapsed < GET_READY_DURATION) {
    fill(COLORS.red);
    noStroke();
    textStyle(BOLD);
    textSize(27);
    text("GET READY...", 200, 175);
    return;
  }
  const countdownElapsed =
    elapsed - GET_READY_DURATION;
  if (countdownElapsed < COUNTDOWN_DURATION) {
    const countdown =
      3 - floor(countdownElapsed / 1000);
    fill(COLORS.red);
    noStroke();
    textStyle(BOLD);
    textSize(38);
    text(countdown, 200, 175);
    return;
  }
  if (
    countdownElapsed <
    COUNTDOWN_DURATION + GO_DURATION
  ) {
    fill(COLORS.red);
    noStroke();
    textStyle(BOLD);
    textSize(38);
    text("GO!", 200, 175);
    return;
  }
  gameState = "playing";
  pausedFromPreparation = false;
  lastTimerUpdate = millis();
  nextSpawnAt = millis() + 400;
  nextBoulderSpawnAt = millis() + 2500;
  fallingNotes = [];
  fallingBoulders = [];
  comboStreak = 0;
}
/* DIFFICULTY SETTINGS */
function setDifficulty() {
  if (selectedDifficulty === "easy") {
    remainingTime = 90;
    noteSpeed = 2.4;
    spawnInterval = 1150;
    boulderSpawnInterval = 5500;
    player.speed = 5;
  } else if (selectedDifficulty === "medium") {
    remainingTime = 60;
    noteSpeed = 3.3;
    spawnInterval = 900;
    boulderSpawnInterval = 4500;
    player.speed = 5.5;
  } else {
    remainingTime = 45;
    noteSpeed = 4.2;
    spawnInterval = 720;
    boulderSpawnInterval = 3500;
    player.speed = 6;
  }
}
/* PLAYER */
function drawPlayer() {
  drawCharacterImage(
    selectedCharacter,
    player.x,
    player.y,
    player.width,
    player.height
  );
}
function movePlayer() {
  if (movingLeft) {
    player.x -= player.speed;
  }
  if (movingRight) {
    player.x += player.speed;
  }
  if (touchTargetX !== null) {
    player.x = lerp(
      player.x,
      touchTargetX,
      0.35
    );
  }
  player.x = constrain(
    player.x,
    player.width / 2 + 5,
    width - player.width / 2 - 5
  );
}
/* COIN SPAWNING */
function spawnNote() {
  const activeTypes = fallingNotes.map(
    (note) => note.type
  );
  const availableTypes = [0].filter(
    (type) => !activeTypes.includes(type)
  );
  if (availableTypes.length === 0) {
    return;
  }
  fallingNotes.push({
    type: 0,
    x: random(28, width - 28),
    y: -43,
    size: 43,
    speed: noteSpeed * random(0.88, 1.12)
  });
}
/* BOULDER SPAWNING */
function spawnBoulder() {
  fallingBoulders.push({
    x: random(30, width - 30),
    y: -45,
    size: 38,
    speed: noteSpeed * random(0.9, 1.2)
  });
}
/* DRAW BOULDERS */
function drawBoulder(boulder) {
  if (BoulderImage && BoulderImage.width > 0) {
    image(
      BoulderImage,
      boulder.x,
      boulder.y,
      boulder.size,
      boulder.size
    );
  } else {
    fill(COLORS.gray);
    noStroke();
    circle(
      boulder.x,
      boulder.y,
      boulder.size
    );
  }
}
/* BOULDER COLLISION */
function isBoulderCaught(boulder) {
  const playerLeft = player.x - 43;
  const playerRight = player.x + 43;
  const playerTop = player.y - 48;
  const playerBottom = player.y + 48;
  return (
    boulder.x + boulder.size / 2 > playerLeft &&
    boulder.x - boulder.size / 2 < playerRight &&
    boulder.y + boulder.size / 2 > playerTop &&
    boulder.y - boulder.size / 2 < playerBottom
  );
}
/* UPDATE BOULDERS */
function updateAndDrawBoulders() {
  for (
    let i = fallingBoulders.length - 1;
    i >= 0;
    i--
  ) {
    const boulder = fallingBoulders[i];
    boulder.y += boulder.speed;
    drawBoulder(boulder);
    if (isBoulderCaught(boulder)) {
      fallingBoulders.splice(i, 1);
      playRockSound();
      lives -= 1;
      comboStreak = 0;
      floatingMessages.push({
        text: "BOULDER HIT!",
        x: constrain(boulder.x, 50, 350),
        y: 345,
        until: millis() + 850
      });
      if (lives <= 0) {
        endGame("lives");
        return;
      }
    } else if (
      boulder.y - boulder.size / 2 > height
    ) {
      fallingBoulders.splice(i, 1);
    }
  }
}
/* MAIN GAMEPLAY */
function playGame() {
  updateTimer();
  movePlayer();
  if (gameState !== "playing") {
    return;
  }
  if (millis() >= nextSpawnAt) {
    spawnNote();
    nextSpawnAt =
      millis() +
      spawnInterval * random(0.8, 1.2);
  }
  if (millis() >= nextBoulderSpawnAt) {
    spawnBoulder();
    nextBoulderSpawnAt =
      millis() +
      boulderSpawnInterval * random(0.8, 1.2);
  }
  updateAndDrawNotes();
  if (gameState !== "playing") {
    return;
  }
  updateAndDrawBoulders();
  if (gameState !== "playing") {
    return;
  }
  drawPlayer();
  drawFloatingMessages();
  drawGameplayHUD(true);
}
/* TIMER */
function updateTimer() {
  const now = millis();
  remainingTime = max(
    0,
    remainingTime -
      (now - lastTimerUpdate) / 1000
  );
  lastTimerUpdate = now;
  if (remainingTime <= 0) {
    remainingTime = 0;
    endGame("time");
  }
}
/* GAMEPLAY HUD */
function drawGameplayHUD(showPause) {
  noStroke();
  fill(COLORS.black);
  rect(0, 0, width, 48);
  const secs = ceil(remainingTime);
  fill(
    secs <= 15
      ? "#FF7777"
      : COLORS.white
  );
  textFont("Arial");
  textStyle(BOLD);
  textSize(25);
  text(
    floor(secs / 60) +
      ":" +
      String(secs % 60).padStart(2, "0"),
    200,
    24
  );
  fill(COLORS.black);
  noStroke();
  textStyle(BOLD);
  textSize(14);
  text(
    "BLESSINGS RECEIVED" + score,
    80,
    68
  );
  drawLifeIcons();
  if (showPause) {
    drawPauseIcon();
  }
}
/* COIN MOVEMENT AND COLLISION */
function updateAndDrawNotes() {
  for (
    let i = fallingNotes.length - 1;
    i >= 0;
    i--
  ) {
    const note = fallingNotes[i];
    note.y += note.speed;
    if (BUGCoinImage && BUGCoinImage.width > 0) {
      image(
        BUGCoinImage,
        note.x,
        note.y,
        note.size,
        note.size
      );
    } else {
      fill("#FFD700");
      stroke(COLORS.black);
      strokeWeight(2);
      circle(
        note.x,
        note.y,
        note.size
      );
      noStroke();
      fill(COLORS.black);
      textStyle(BOLD);
      textSize(17);
      text(
        "B",
        note.x,
        note.y
      );
    }
    if (isNoteCaught(note)) {
      playCoinSound();
      score += 1;
      comboStreak += 1;
      floatingMessages.push({
        text: "+1",
        x: note.x,
        y: note.y,
        until: millis() + 650
      });
      let earnedComboBonus = false;
      if (comboStreak % 5 === 0) {
        score += 5;
        earnedComboBonus = true;
      }
      const milestoneMessage = checkMilestoneMessage();
      if (milestoneMessage) {
        floatingMessages.push({
          text: milestoneMessage,
          x: note.x,
          y: note.y - 24,
          until: millis() + 1200
        });
        playMilestoneEffect();
      } else if (earnedComboBonus) {
        floatingMessages.push({
          text: "COMBO +5",
          x: note.x,
          y: note.y - 24,
          until: millis() + 1200
        });
      }
      updateHighScore();
      fallingNotes.splice(i, 1);
    } else if (
      note.y - note.size / 2 > height
    ) {
      fallingNotes.splice(i, 1);
    }
  }
}
/* COIN COLLISION DETECTION */
function isNoteCaught(note) {
  const playerLeft = player.x - 43;
  const playerRight = player.x + 43;
  const playerTop = player.y - 48;
  const playerBottom = player.y + 48;
  return (
    note.x + note.size / 2 > playerLeft &&
    note.x - note.size / 2 < playerRight &&
    note.y + note.size / 2 > playerTop &&
    note.y - note.size / 2 < playerBottom
  );
}
/* FLOATING SCORE MESSAGES */
function drawFloatingMessages() {
  floatingMessages = floatingMessages.filter(
    (message) => message.until > millis()
  );
  floatingMessages.forEach((message) => {
    const alpha = map(
      message.until - millis(),
      0,
      1200,
      0,
      255,
      true
    );
    fill(214, 40, 40, alpha);
    noStroke();
    textStyle(BOLD);
    textSize(15);
    text(
      message.text,
      message.x,
      message.y -
        (1200 - (message.until - millis())) * 0.025
    );
  });
}
/* PAUSE SCREEN */
function drawPauseScreen() {
  drawGameplayHUD(false);
  drawPlayer();
  fill(0, 0, 0, 150);
  rect(0, 0, width, height);
  drawPanel(55, 115, 290, 190);
  fill(COLORS.black);
  noStroke();
  textStyle(BOLD);
  textSize(27);
  text("PAUSED", 200, 155);
  drawIconButton("X", 88, 215, 52);
  drawIconButton("RESTART", 174, 215, 52);
  drawIconButton("PLAY", 260, 215, 52);
}
/* GAME OVER SCREEN */
function drawGameOverScreen() {
  drawHeader("ROUND COMPLETE");
  drawPanel(35, 105, 330, 250);
  fill(COLORS.black);
  noStroke();
  textStyle(BOLD);
  textSize(26);
  text(
    gameOverReason === "time"
      ? "WELL DONE!"
      : "GAME OVER",
    200,
    140
  );
  textSize(15);
  text(
    "BLESSINGS",
    200,
    169
  );
  text(
    "RECEIVED:",
    200,
    188
  );
  textSize(19);
  text(
    score,
    200,
    211
  );
  textSize(14);
  text(
    "BEST:",
    200,
    239
  );
  textSize(19);
  text(
    highScore,
    200,
    259
  );
  drawButton(
    "RESTART",
    105,
    275,
    190,
    34
  );
  drawButton(
    "CHANGE PLAYER",
    85,
    315,
    230,
    32,
    false
  );
}
/* END GAME */
function endGame(reason) {
  if (gameState !== "playing") {
    return;
  }
  gameOverReason = reason;
  gameState = "gameover";
  movingLeft = false;
  movingRight = false;
  touchTargetX = null;
  updateHighScore();
}
/* START AND RESTART */
function beginGame() {
  score = 0;
  lives = STARTING_LIVES;
  fallingNotes = [];
  fallingBoulders = [];
  floatingMessages = [];
  comboStreak = 0;
  milestonesShown = {
    25: false,
    50: false,
    75: false,
    100: false
  };
  movingLeft = false;
  movingRight = false;
  touchTargetX = null;
  pausedFromPreparation = false;
  setDifficulty();
  player.x = width / 2;
  player.y = height - 72;
  gameState = "loading";
  loadingStartedAt = millis();
}
function restartGame() {
  beginGame();
}
/* EXIT TO HOME SCREEN */
function exitToHome() {
  gameState = "start";
  pausedFromPreparation = false;
  movingLeft = false;
  movingRight = false;
  touchTargetX = null;
  fallingNotes = [];
  fallingBoulders = [];
  floatingMessages = [];
  comboStreak = 0;
  syncBackgroundAudio();
}
/* MOUSE AND TOUCH CONTROLS */
function handlePointerPress(x, y) {
  if (
    millis() - lastPointerActionTime < 100
  ) {
    return;
  }
  lastPointerActionTime = millis();
  /* BACK BUTTON */
  if (
    [
      "characterSelect",
      "difficultySelect"
    ].includes(gameState) &&
    x >= 15 &&
    x <= 53 &&
    y >= 355 &&
    y <= 385
  ) {
    if (gameState === "characterSelect") {
      gameState = "start";
    } else if (gameState === "difficultySelect") {
      openCharacterSelect();
    }
    return;
  }
  /* HOME SCREEN */
  if (
    gameState === "start" &&
    x >= 115 && x <= 285 &&
    y >= 330 && y <= 368
  ) {
    openCharacterSelect();
    return;
  }
  /* CHARACTER SELECTION */
  else if (gameState === "characterSelect") {
    if (y > 95 && y < 260) {
      if (x > 45 && x < 185) {
        selectedCharacter = 0;
      }
      if (x > 215 && x < 355) {
        selectedCharacter = 1;
      }
    }
    if (
      x > 115 && x < 285 &&
      y > 330 && y < 370
    ) {
      openDifficultySelect();
    }
  }
  /* DIFFICULTY SELECTION */
  else if (gameState === "difficultySelect") {
    if (x >= 65 && x <= 335) {
      if (y >= 90 && y <= 145) {
        selectedDifficulty = "easy";
      } else if (y >= 150 && y <= 205) {
        selectedDifficulty = "medium";
      } else if (y >= 210 && y <= 265) {
        selectedDifficulty = "hard";
      }
    }
    if (
      x > 115 && x < 285 &&
      y > 330 && y < 370
    ) {
      beginGame();
    }
  }
  /* PAUSE BUTTON */
  else if (
    (
      gameState === "playing" ||
      gameState === "preparation"
    ) &&
    x >= 352 && x <= 392 &&
    y >= 5 && y <= 43
  ) {
    pauseGame();
  }
  /* PAUSE SCREEN */
  else if (gameState === "paused") {
    if (
      x >= 88 && x <= 140 &&
      y >= 215 && y <= 267
    ) {
      exitToHome();
    } else if (
      x >= 174 && x <= 226 &&
      y >= 215 && y <= 267
    ) {
      restartGame();
    } else if (
      x >= 260 && x <= 312 &&
      y >= 215 && y <= 267
    ) {
      resumeGame();
    }
  }
  /* GAME OVER SCREEN */
  else if (gameState === "gameover") {
    if (
      x > 105 && x < 295 &&
      y > 270 && y < 309
    ) {
      restartGame();
    } else if (
      x > 85 && x < 315 &&
      y > 310 && y < 347
    ) {
      openCharacterSelect();
    }
  }
}
/* PAUSE AND RESUME */
function pauseGame() {
  if (
    gameState === "playing" ||
    gameState === "preparation"
  ) {
    pausedFromPreparation =
      gameState === "preparation";
    gameState = "paused";
    pausedAt = millis();
    movingLeft = false;
    movingRight = false;
    touchTargetX = null;
  }
}
function resumeGame() {
  if (gameState === "paused") {
    const pauseDuration = millis() - pausedAt;
    if (pausedFromPreparation) {
      preparationStartedAt += pauseDuration;
      gameState = "preparation";
      pausedFromPreparation = false;
    } else {
      gameState = "playing";
      lastTimerUpdate = millis();
      nextSpawnAt += pauseDuration;
      nextBoulderSpawnAt += pauseDuration;
    }
  }
}
/* MOUSE INPUT */
function mousePressed() {
  unlockAudio();
  if (gameCanvas) {
    gameCanvas.elt.focus();
  }
  handlePointerPress(mouseX, mouseY);
  syncBackgroundAudio();
  return false;
}
/* TOUCH INPUT */
function touchStarted() {
  unlockAudio();
  if (gameCanvas) {
    gameCanvas.elt.focus();
  }
  if (touches.length) {
    handlePointerPress(
      touches[0].x,
      touches[0].y
    );
    if (
      gameState === "playing" ||
      gameState === "preparation"
    ) {
      touchTargetX = touches[0].x;
    }
  }
  syncBackgroundAudio();
  return false;
}
function touchMoved() {
  if (
    touchTargetX !== null &&
    touches.length
  ) {
    touchTargetX = touches[0].x;
    return false;
  }
}
function touchEnded() {
  if (!touches.length) {
    touchTargetX = null;
  }
}
/* KEYBOARD CONTROLS */
function handleKeyboardDown(event) {
  const key = (event.key || "").toLowerCase();
  if (
    event.code === "ArrowLeft" ||
    key === "a"
  ) {
    event.preventDefault();
    movingLeft = true;
  }
  if (
    event.code === "ArrowRight" ||
    key === "d"
  ) {
    event.preventDefault();
    movingRight = true;
  }
  if (
    (key === "p" ||
      event.key === "Escape") &&
    (
      gameState === "playing" ||
      gameState === "preparation"
    )
  ) {
    pauseGame();
  } else if (
    (key === "p" ||
      event.key === "Escape") &&
    gameState === "paused"
  ) {
    resumeGame();
  }
}
function handleKeyboardUp(event) {
  const key = (event.key || "").toLowerCase();
  if (
    event.code === "ArrowLeft" ||
    key === "a"
  ) {
    movingLeft = false;
  }
  if (
    event.code === "ArrowRight" ||
    key === "d"
  ) {
    movingRight = false;
  }
}
/* RESET MOVEMENT WHEN WINDOW LOSES FOCUS */
window.addEventListener("blur", () => {
  movingLeft = false;
  movingRight = false;
  touchTargetX = null;
});
