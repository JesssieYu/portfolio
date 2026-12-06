// ===== DOM QUERIES =====
// Query 1: Click-to-swap images on index.html
const swapImages = document.querySelectorAll(".js-swap-img");

// Query 2: Reveal-title headings on resources.html and strategies.html
const revealTitles = document.querySelectorAll(".reveal-title");

// Query 3: Daily fact box (appears on all pages)
const dailyFactBox = document.getElementById("dailyFact");



// ===== FUNCTION 1: Change image on click
// Picsum "Option B" seeds (tech-themed)
const seeds = ["technology", "digital", "future", "innovation", "devices", "tablet", "typing"];

function changeImage(event) {
  const seed = seeds[Math.floor(Math.random() * seeds.length)];
  const newURL = `https://picsum.photos/seed/${seed}/960/540`;

  // Update image
  event.target.src = newURL;

  // Remove srcset to prevent resolution conflicts after swapping
  event.target.removeAttribute("srcset");
}

// Add listener only if images exist on page
if (swapImages.length > 0) {
  swapImages.forEach(img => {
    img.addEventListener("click", changeImage);
  });
}



// ===== FUNCTION 2: Reveal hidden text
function toggleReveal(event) {
  const content = event.target.nextElementSibling;
  if (!content) return;

  const isHidden = content.classList.contains("hidden");

  if (isHidden) {
    content.classList.remove("hidden");
    content.classList.add("revealed");
  } else {
    content.classList.add("hidden");
    content.classList.remove("revealed");
  }
}

// Add listeners to all reveal-title headings
if (revealTitles.length > 0) {
  revealTitles.forEach(title => {
    title.addEventListener("click", toggleReveal);
  });
}



// ===== DAILY EDUCATION FACT
if (dailyFactBox) {
  const d = new Date();
  const day = d.getDay(); // 0 = Sunday

  let fact = "";

  if (day === 0) {
    fact = "Sunday Fact: Students remember more when visuals, audio, and text are combined effectively.";
  } else if (day === 1) {
    fact = "Monday Fact: Formative assessment has one of the highest impacts on student learning outcomes.";
  } else if (day === 2) {
    fact = "Tuesday Fact: Short instructional videos help students revisit challenging steps independently.";
  } else if (day === 3) {
    fact = "Wednesday Fact: Multilingual learners benefit greatly from captioned and multimodal resources.";
  } else if (day === 4) {
    fact = "Thursday Fact: Collaboration tools increase participation from quieter students.";
  } else if (day === 5) {
    fact = "Friday Fact: Clear routines and organized class sites reduce cognitive load for all learners.";
  } else if (day === 6) {
    fact = "Saturday Fact: Technology supports learning best when paired with intentional, human-centered teaching.";
  }

  dailyFactBox.textContent = fact;
}