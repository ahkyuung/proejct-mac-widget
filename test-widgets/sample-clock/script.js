// test-widgets/sample-clock/script.js
const clockEl = document.getElementById("clock");
let format = "24h";
let color = "#ffffff";

const updateClock = () => {
  const now = new Date();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");

  if (format === "12h") {
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    clockEl.textContent = `${hours}:${minutes}:${seconds} ${ampm}`;
  } else {
    clockEl.textContent = `${String(hours).padStart(2, "0")}:${minutes}:${seconds}`;
  }
  clockEl.style.color = color;
};

const init = async () => {
  if (window.widget) {
    const options = await window.widget.getOptions();
    format = options.format || "24h";
    color = options.color || "#ffffff";

    window.widget.onOptionsChange((newOptions) => {
      format = newOptions.format || format;
      color = newOptions.color || color;
      updateClock();
    });
  }
  updateClock();
  setInterval(updateClock, 1000);
};

init();
