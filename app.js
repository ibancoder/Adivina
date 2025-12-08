//Variables estado
let contadorErrores = 0;
let score = 0;
const modes = {
  easy: { maxErrors: 10, minLen: 3, maxLen: 5 },
  medium: { maxErrors: 10, minLen: 5, maxLen: 8 },
  hard: { maxErrors: 8, minLen: 8, maxLen: 50 },
};
let currentMode = "easy";
let secretWord = "";
let currentWord = "";
let guessedLetters = new Set();

const wordApiUrl = "https://random-word-api.herokuapp.com/all?lang=es";

const maxErrorsDisplay = document.getElementById("max-errors");
const errorsDisplay = document.getElementById("errors");
const currentWordDisplay = document.getElementById("current-word");
const messageDisplay = document.getElementById("message");
const letterInput = document.getElementById("letter-input");
const scoreDisplay = document.getElementById("score");
const btnSubmit = document.getElementById("btnSubmit");
const btnRestart = document.getElementById("btnRestart");

//Actualiza el texto del maximo de errores permitidos segun la dificultad
function updateMaxErrorsDisplay() {
  maxErrorsDisplay.textContent = modes[currentMode].maxErrors;
}

//Obtiene una palabra aleatoria de la API segun la dificultad seleccionada
async function fetchWordFromMode(mode) {
  const { minLen, maxLen } = modes[mode];
  try {
    const response = await fetch(wordApiUrl);
    if (!response.ok) throw new Error("Error al obtener la palabra");
    const words = await response.json();

    // Filtrar palabras segun la longitud requerida
    const filteredWords = words.filter(
      (word) =>
        word.length >= minLen &&
        word.length <= maxLen &&
        /^[a-zñ]+$/i.test(word)
    );
    if (filteredWords.length === 0)
      throw new Error("No se encontraron palabras adecuadas");

    // Seleccionar una palabra aleatoria del conjunto filtrado
    const randomIndex = Math.floor(Math.random() * filteredWords.length);
    return filteredWords[randomIndex].toLowerCase();
  } catch (error) {
    console.error("Error fetching word:", error);
    alert(
      "Hubo un error al obtener la palabra. Por favor, intenta nuevamente."
    );
    return null;
  }
}
//Inicia el juego
async function iniciarJuego() {
  contadorErrores = 0;
  //score = 0;
  guessedLetters.clear();
  errorsDisplay.textContent = contadorErrores;
  scoreDisplay.textContent = `Puntuacion: ${score}`;
  messageDisplay.style.display = "none";
  currentWordDisplay.classList.remove("win");
  currentWordDisplay.style.color = "";
  btnRestart.style.display = "none";
  letterInput.disabled = false;
  btnSubmit.disabled = false;
  letterInput.value = "";
  letterInput.focus();

  updateMaxErrorsDisplay();

  fetchWordFromMode(currentMode).then((word) => {
    if (word) {
      secretWord = word;
      currentWord = "_".repeat(secretWord.length).trim();
      currentWordDisplay.textContent = currentWord;
    }
  });
}

//Reemplaza _ en posiciones correctas
function replaceAt(str, index, replacement) {
  return str.substr(0, index) + replacement + str.substr(index + 1);
}

function checkLetter() {
  const letter = letterInput.value.toLowerCase();
  letterInput.value = "";
  letterInput.focus();

  if (!letter.match(/^[a-zñ]$/i)) return;

  if (guessedLetters.has(letter)) {
    messageDisplay.textContent = "❌ Ya se ha usado esta letra";
    //alert("Ya has intentado con esa letra. Intenta con otra.");
    messageDisplay.style.display = "block";
    animateMessage();
    return;
  }

  messageDisplay.style.display = "none";
  guessedLetters.add(letter);

  if (secretWord.includes(letter)) {
    for (let i = 0; i < secretWord.length; i++) {
      if (secretWord[i] === letter) {
        currentWord = replaceAt(currentWord, i, letter);
      }
    }
    currentWordDisplay.textContent = currentWord;

    if (!currentWord.includes("_")) {
      score += 10;
      currentWordDisplay.textContent = `🎉 ¡Ganaste! La palabra era "${secretWord.toUpperCase()}" 🎉`;
      currentWordDisplay.classList.add("win");
      letterInput.disabled = true;
      btnSubmit.disabled = true;
      btnRestart.style.display = "inline-block";
      scoreDisplay.textContent = `Puntuacion: ${score}`;
    }
  } else {
    contadorErrores++;
    errorsDisplay.textContent = contadorErrores;
    if (contadorErrores >= modes[currentMode].maxErrors) {
      currentWordDisplay.textContent = `💀 ¡Perdiste! La palabra era "${secretWord.toUpperCase()}" 💀`;
      currentWordDisplay.classList.remove("win");
      currentWordDisplay.style.color = "red";
      letterInput.disabled = true;
      btnSubmit.disabled = true;
      btnRestart.style.display = "inline-block";
      scoreDisplay.textContent = `Puntuacion: ${score}`;
    } else {
      messageDisplay.textContent = `❌ La letra "${letter.toUpperCase()}" no está en la palabra.`;
      messageDisplay.style.display = "block";
      animateMessage();
    }
  }
}

function animateMessage() {
  const animation = messageDisplay.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(-10px)" },
      { transform: "translateX(10px)" },
      { transform: "translateX(0)" },
    ],
    { duration: 300 }
  );
  animation.onfinish = () => {
    messageDisplay.style.display = "none";
  };
}

btnSubmit.addEventListener("click", checkLetter);
letterInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") checkLetter();
});

document.querySelectorAll('input[name="mode"]').forEach((radio) => {
  radio.addEventListener("change", (e) => {
    currentMode = e.target.value;
    iniciarJuego();
  });
});
btnRestart.addEventListener("click", iniciarJuego);

//Inicia el juego al cargar la pagina
window.onload = iniciarJuego;
