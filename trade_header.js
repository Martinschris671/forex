document.addEventListener("DOMContentLoaded", () => {
  // This script handles interactive elements in the header on the trade page

  const mobileMenuIcon = document.querySelector(".mobile-menu-icon");
  const sidebar = document.querySelector(".sidebar");
  const notificationLink = document.getElementById("notificationLink");
  const notificationBadge = document.getElementById("notificationBadge");

  // --- Hamburger Menu Logic ---
  if (mobileMenuIcon && sidebar) {
    mobileMenuIcon.addEventListener("click", () => {
      const isPressed = mobileMenuIcon.getAttribute("aria-pressed") === "true";
      mobileMenuIcon.setAttribute("aria-pressed", !isPressed);
      sidebar.classList.toggle("active");
    });
  }

  // --- Notification Logic ---
  function initializeNotifications() {
    let count = parseInt(localStorage.getItem("notificationCount") || "0");
    updateNotificationBadge(count);
  }

  function updateNotificationBadge(count) {
    if (count > 0) {
      notificationBadge.textContent = count > 9 ? "9+" : count;
      notificationBadge.style.display = "flex";
    } else {
      notificationBadge.style.display = "none";
    }
  }

  if (notificationLink) {
    notificationLink.addEventListener("click", (e) => {
      localStorage.setItem("notificationCount", "0");
      updateNotificationBadge(0);
    });
  }

  // --- Initial Call ---
  initializeNotifications();
});
