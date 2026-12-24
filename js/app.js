/*
 * Theme and quote box, used on every page. applyTheme keeps the page, the quote box
 * and both theme buttons in step and remembers the choice; the click on .toggle is
 * taken in the capture phase so that older listeners cannot revert it. The quote comes
 * from DummyJSON, with a local list when the service does not answer. The box opens on
 * wide screens and starts folded on phones, where it would cover the page.
 */
document.getElementById("toggle-theme").addEventListener("click", toggleTheme);

document
  .getElementById("expand-collapse-btn")
  .addEventListener("click", toggleChat);

document
  .getElementById("get-quote")
  .addEventListener("click", fetchRandomQuote);

function applyTheme(isDark) {
  document.documentElement.classList.toggle("dark", isDark);

  const chatContainer = document.querySelector(".chat-container");
  if (chatContainer) {
    chatContainer.classList.toggle("dark-mode", isDark);
  }

  const chatButton = document.getElementById("toggle-theme");
  if (chatButton) {
    chatButton.textContent = isDark ? "bright mode" : "change theme";
    chatButton.setAttribute("aria-pressed", String(isDark));
  }

  const navButton = document.querySelector(".toggle");
  if (navButton) {
    navButton.textContent = isDark ? "Bright mode" : "Dark mode";
    navButton.setAttribute("aria-pressed", String(isDark));
  }

  try {
    localStorage.setItem("theme", isDark ? "dark" : "light");
  } catch (e) {
  }
}

function toggleTheme() {
  applyTheme(!document.documentElement.classList.contains("dark"));
}

document.addEventListener(
  "click",
  function (event) {
    const navButton = event.target.closest(".toggle");
    if (!navButton) return;
    event.stopImmediatePropagation();
    event.preventDefault();
    toggleTheme();
  },
  true
);

(function restoreTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch (e) {
    saved = null;
  }

  if (saved === "dark") {
    applyTheme(true);
  }
})();

function toggleChat() {
  const chatContainer = document.querySelector(".chat-container");
  const chatContent = document.querySelector(".chat-content");
  const chatHeaderSpan = chatContainer.querySelector(".chat-header span");
  const toggleThemeButton = chatContainer.querySelector("#toggle-theme");
  const isExpanded = chatContainer.classList.toggle("expanded");
  chatContent.style.display = isExpanded ? "block" : "none";
  document.getElementById("expand-collapse-btn").textContent = isExpanded
    ? "−"
    : "+";
  chatContainer.style.transform = isExpanded
    ? "translateY(0)"
    : "translateY(calc(100% - 50px))";

  if (window.innerWidth <= 600) {
    if (isExpanded) {
      chatContainer.style.width = "350px";
      chatHeaderSpan.style.display = "block";
      toggleThemeButton.style.display = "block";
    } else {
      chatContainer.style.width = "70px";
      chatHeaderSpan.style.display = "none";
      toggleThemeButton.style.display = "none";
    }
  }

  chatContent.style.display = isExpanded ? "block" : "none";

  const expandCollapseBtn = document.getElementById("expand-collapse-btn");
  expandCollapseBtn.textContent = isExpanded ? "−" : "+";
}

function displayProverbAndNavigate(data) {
  const quoteDisplay = document.getElementById("quote-display");
  quoteDisplay.textContent = `"${data.content}", ${data.author}`;
  window.location.hash = "quote";
}

const localQuotes = [
  {
    content: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
  },
  {
    content: "Innovation distinguishes between a leader and a follower.",
    author: "Steve Jobs",
  },
  {
    content: "Life is what happens when you're busy making other plans.",
    author: "John Lennon",
  },
  {
    content:
      "The future belongs to those who believe in the beauty of their dreams.",
    author: "Eleanor Roosevelt",
  },
  {
    content:
      "It is during our darkest moments that we must focus to see the light.",
    author: "Aristotle",
  },
  {
    content: "Be yourself; everyone else is already taken.",
    author: "Oscar Wilde",
  },
  {
    content:
      "The best time to plant a tree was 20 years ago. The second best time is now.",
    author: "Chinese Proverb",
  },
  {
    content: "Your time is limited, don't waste it living someone else's life.",
    author: "Steve Jobs",
  },
];

function fetchQuote() {
  return new Promise((resolve, reject) => {
    fetch("https://dummyjson.com/quotes/random")
      .then((response) => {
        if (!response.ok) throw new Error("Primary API failed");
        return response.json();
      })
      .then((data) => {
        if (data && data.quote) {
          resolve({ content: data.quote, author: data.author });
        } else {
          throw new Error("Invalid response format");
        }
      })
      .catch((error) => {
        console.warn("Primary API failed, using local quotes:", error);
        const randomQuote =
          localQuotes[Math.floor(Math.random() * localQuotes.length)];
        resolve(randomQuote);
      });
  });
}

async function fetchRandomQuote() {
  const chatContainer = document.querySelector(".chat-container");
  const quoteDisplay = document.getElementById("quote-display");

  quoteDisplay.textContent = "Loading quote...";

  try {
    const data = await fetchQuote();
    quoteDisplay.textContent = `"${data.content}", ${data.author}`;
    quoteDisplay.classList.add("quote-style");
    chatContainer.style.backgroundColor = "#7c4200";
  } catch (error) {
    quoteDisplay.textContent = "Could not fetch quote. Please try again later.";
    console.error("Error fetching random quote:", error);
    chatContainer.style.backgroundColor = "";
  }
}

window.addEventListener("DOMContentLoaded", () => {
  toggleChat();
  if (window.innerWidth <= 600) {
    toggleChat();
  }
});
