const HAS_SUBMITTED_KEY = "userHasSubmitted";

function initializeFirebase() {
  try {
    if (typeof firebaseConfig === "undefined") {
      console.error("Error: firebaseConfig is not defined. Check config.js.");
      return null;
    }

    const app = firebase.initializeApp(firebaseConfig);

    return firebase.firestore();
  } catch (error) {
    console.error("Error initializing Firebase:", error);
    alert("Terjadi kesalahan saat menginisialisasi Firebase. Periksa konsol.");
    return null;
  }
}

const db = initializeFirebase();

const submitButton = document.getElementById("submitButton");
const usernameInput = document.getElementById("usernameInput");
const walletInput = document.getElementById("walletInput");
const checkbox = document.getElementById("likeRetweetCheck");

function showNotification(message) {
  alert(message);
}

function disableForm() {
  usernameInput.disabled = true;
  walletInput.disabled = true;
  checkbox.disabled = true;
  submitButton.disabled = true;
  submitButton.style.opacity = 0.5;
}

function checkSubmissionStatus() {
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('test') === 'true') {
    return false;
  }
  
  if (localStorage.getItem(HAS_SUBMITTED_KEY) === "true") {
    window.location.href = "congratulation.html";
    return true;
  }
  return false;
}

async function submitData() {
  const username = usernameInput.value.trim();
  const wallet = walletInput.value.trim();
  const isChecked = checkbox.checked;

  if (!username || !wallet) {
    showNotification("Please fill in all required fields.");
    return;
  }

  if (!isChecked) {
    showNotification(
      "U have to like & retweet our post before submitting the form."
    );
    return;
  }

  if (!db) {
    showNotification("Koneksi database gagal.");
    return;
  }

  submitButton.disabled = true;
  submitButton.style.opacity = 0.5;

  try {
    await db.collection("participants").add({
      x_username: username,
      sol_wallet_address: wallet,
      like_retweet_confirmed: isChecked,
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
    });

    localStorage.setItem(HAS_SUBMITTED_KEY, "true");

    disableForm();

    window.location.href = "congratulation.html";
  } catch (error) {
    console.error("Error writing document to Firebase: ", error);
    showNotification(
      `Error writing document. Detail: ${error.message}`
    );

    submitButton.disabled = false;
    submitButton.style.opacity = 1;
  }
}


if (db) {
  document.addEventListener("DOMContentLoaded", () => {
    if (!checkSubmissionStatus()) {
      submitButton.addEventListener("click", submitData);
    }
  });
} else {
  disableForm();
}
