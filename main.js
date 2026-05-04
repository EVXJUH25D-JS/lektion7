const themeBtn = document.getElementById("theme-btn");
const themeDiv = document.getElementById("theme-div");

const theme = localStorage.getItem("theme") ?? "light";
if (theme === "dark") {
  themeDiv.classList.add("dark");
}

themeBtn.addEventListener("click", () => {
  themeDiv.classList.toggle("dark");

  const isDark = themeDiv.classList.contains("dark");

  localStorage.setItem("theme", isDark ? "dark" : "light");
});
