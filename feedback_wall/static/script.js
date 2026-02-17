/*
 * Positive Feedback Wall — Carousel logic
 *
 * - Fetches feedback from /api/feedback
 * - Rotates through items with a fade transition
 * - Refreshes data every 5 minutes
 */

(function () {
  const SLIDE_INTERVAL_MS = 12000;      // 12 seconds per slide
  const DATA_REFRESH_MS = 5 * 60 * 1000; // 5 minutes
  const FADE_DURATION_MS = 800;
  const MAX_MESSAGE_LENGTH = 500;

  let feedbackItems = [];
  let currentIndex = 0;

  const slideEl = document.getElementById("slide");
  const messageEl = document.getElementById("message");
  const nameEl = document.getElementById("customer-name");
  const dateEl = document.getElementById("date");
  const counterEl = document.getElementById("counter");
  const wallEl = document.getElementById("wall");
  const emptyEl = document.getElementById("empty-state");

  function formatDate(isoString) {
    if (!isoString) return "";
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return "";
    }
  }

  function truncate(text, max) {
    if (text.length <= max) return text;
    return text.slice(0, max).replace(/\s+\S*$/, "") + "\u2026";
  }

  function showSlide(index) {
    if (feedbackItems.length === 0) return;

    const item = feedbackItems[index];
    messageEl.textContent = truncate(item.message, MAX_MESSAGE_LENGTH);
    nameEl.textContent = "\u2014 " + item.customer_name;
    dateEl.textContent = formatDate(item.created_at);
    counterEl.textContent = (index + 1) + " / " + feedbackItems.length;

    // Fade in
    slideEl.classList.remove("fade-out");
  }

  function advance() {
    if (feedbackItems.length === 0) return;

    // Fade out
    slideEl.classList.add("fade-out");

    setTimeout(function () {
      currentIndex = (currentIndex + 1) % feedbackItems.length;
      showSlide(currentIndex);
    }, FADE_DURATION_MS);
  }

  function updateVisibility() {
    if (feedbackItems.length === 0) {
      wallEl.style.display = "none";
      emptyEl.style.display = "flex";
    } else {
      wallEl.style.display = "flex";
      emptyEl.style.display = "none";
    }
  }

  function fetchFeedback() {
    fetch("/api/feedback")
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (Array.isArray(data) && data.length > 0) {
          feedbackItems = data;
        }
        updateVisibility();
        // If this is the first load, kick off the first slide
        if (feedbackItems.length > 0 && currentIndex === 0) {
          showSlide(0);
        }
      })
      .catch(function (err) {
        console.error("Failed to fetch feedback:", err);
      });
  }

  // Initial fetch
  fetchFeedback();

  // Rotate slides
  setInterval(advance, SLIDE_INTERVAL_MS);

  // Refresh data periodically
  setInterval(fetchFeedback, DATA_REFRESH_MS);
})();
