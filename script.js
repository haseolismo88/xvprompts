const storyboardGrid = document.querySelector("#storyboardGrid");
const panelTemplate = document.querySelector("#panelTemplate");
const panelButtons = document.querySelectorAll(".panel-option");
const storyTitle = document.querySelector("#storyTitle");
const storyGoal = document.querySelector("#storyGoal");
const visualStyle = document.querySelector("#visualStyle");
const aspectRatio = document.querySelector("#aspectRatio");
const promptPreview = document.querySelector("#promptPreview");
const previewTitle = document.querySelector("#previewTitle");
const panelCountBadge = document.querySelector("#panelCountBadge");
const statusMessage = document.querySelector("#statusMessage");

const samplePanels = [
  ["A quiet city street wakes up as morning light reflects from glass buildings.", "Slow tilt from skyline to street", "A new day begins."],
  ["The main character studies a sketchbook full of ambitious ideas.", "Close push toward the sketchbook", "What if this could be real?"],
  ["A team gathers around a table, pointing at concepts and mood boards.", "Handheld orbit around the group", "Let's build the first version."],
  ["Prototype pieces snap together while screens glow with progress.", "Fast montage cuts", "Every detail matters."],
  ["A challenge appears: warning icons and crossed-out notes cover the workspace.", "Tense close-up with slight shake", "We need another approach."],
  ["The team tests a better solution and celebrates a small breakthrough.", "Smooth dolly across smiling faces", "That works."],
  ["The finished idea is revealed in a clean, dramatic hero shot.", "Wide shot with gentle crane up", "Ready for launch."],
  ["The audience reacts with excitement as the final message appears.", "Pull back to show the crowd", "Start your story today."],
  ["A detail shot highlights texture, color, and craftsmanship.", "Macro rack focus", "Designed with care."],
  ["The product or hero moves through a vibrant real-world environment.", "Tracking shot from the side", "Made for motion."],
  ["A final emotional beat connects the idea to people using it.", "Warm close-up", "Built for moments like this."],
  ["End card with title, call-to-action, and memorable visual symbol.", "Static centered composition", "Create yours now."],
];

let panelCount = 4;

function showStatus(message) {
  statusMessage.textContent = message;
  window.setTimeout(() => {
    if (statusMessage.textContent === message) statusMessage.textContent = "";
  }, 2500);
}

function renderPanels(count) {
  const existing = collectPanels();
  storyboardGrid.innerHTML = "";

  for (let index = 0; index < count; index += 1) {
    const panel = panelTemplate.content.firstElementChild.cloneNode(true);
    const saved = existing[index] || {};

    panel.querySelector(".panel-number").textContent = index + 1;
    panel.querySelector(".shot-type").value = saved.shotType || "Wide shot";
    panel.querySelector(".scene-action").value = saved.sceneAction || "";
    panel.querySelector(".camera-motion").value = saved.cameraMotion || "";
    panel.querySelector(".dialogue").value = saved.dialogue || "";
    panel.addEventListener("input", updatePrompt);
    panel.addEventListener("change", updatePrompt);
    storyboardGrid.append(panel);
  }

  panelCountBadge.textContent = `${count} panels`;
  updatePrompt();
}

function collectPanels() {
  return [...document.querySelectorAll(".story-panel")].map((panel, index) => ({
    number: index + 1,
    shotType: panel.querySelector(".shot-type").value,
    sceneAction: panel.querySelector(".scene-action").value.trim(),
    cameraMotion: panel.querySelector(".camera-motion").value.trim(),
    dialogue: panel.querySelector(".dialogue").value.trim(),
  }));
}

function buildPrompt() {
  const title = storyTitle.value.trim() || "Untitled storyboard";
  const goal = storyGoal.value.trim() || "Describe the story goal here.";
  const panels = collectPanels();

  return [
    `Storyboard title: ${title}`,
    `Goal: ${goal}`,
    `Visual style: ${visualStyle.value}`,
    `Aspect ratio: ${aspectRatio.value}`,
    "",
    "Create the following storyboard panels:",
    ...panels.map((panel) => [
      `Panel ${panel.number}:`,
      `- Shot: ${panel.shotType}`,
      `- Scene action: ${panel.sceneAction || "Add the action for this panel."}`,
      `- Camera / motion: ${panel.cameraMotion || "Add camera direction."}`,
      `- Dialogue / caption: ${panel.dialogue || "No dialogue."}`,
    ].join("\n")),
  ].join("\n");
}

function updatePrompt() {
  const title = storyTitle.value.trim() || "Untitled storyboard";
  previewTitle.textContent = title;
  promptPreview.textContent = buildPrompt();
}

function setPanelCount(count) {
  panelCount = count;
  panelButtons.forEach((button) => {
    const isActive = Number(button.dataset.panels) === count;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  renderPanels(count);
}

function autoFillStoryboard() {
  if (!storyTitle.value.trim()) storyTitle.value = "Launch day storyboard";
  if (!storyGoal.value.trim()) {
    storyGoal.value = "Show a clear beginning, challenge, breakthrough, and inspiring call-to-action.";
  }

  document.querySelectorAll(".story-panel").forEach((panel, index) => {
    const sample = samplePanels[index];
    panel.querySelector(".scene-action").value = sample[0];
    panel.querySelector(".camera-motion").value = sample[1];
    panel.querySelector(".dialogue").value = sample[2];
  });

  updatePrompt();
  showStatus("Sample storyboard added.");
}

async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(buildPrompt());
    showStatus("Storyboard prompt copied.");
  } catch {
    showStatus("Copy failed. Select the prompt text manually.");
  }
}

function downloadJson() {
  const payload = {
    title: storyTitle.value.trim() || "Untitled storyboard",
    goal: storyGoal.value.trim(),
    visualStyle: visualStyle.value,
    aspectRatio: aspectRatio.value,
    panels: collectPanels(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "storyboard"}.json`;
  link.click();
  URL.revokeObjectURL(url);
  showStatus("Storyboard JSON downloaded.");
}

function resetBoard() {
  storyTitle.value = "";
  storyGoal.value = "";
  visualStyle.value = "Cinematic realistic";
  aspectRatio.value = "16:9 widescreen";
  setPanelCount(4);
  showStatus("Storyboard reset.");
}

panelButtons.forEach((button) => {
  button.addEventListener("click", () => setPanelCount(Number(button.dataset.panels)));
});

[storyTitle, storyGoal, visualStyle, aspectRatio].forEach((element) => {
  element.addEventListener("input", updatePrompt);
  element.addEventListener("change", updatePrompt);
});

document.querySelector("#autoFill").addEventListener("click", autoFillStoryboard);
document.querySelector("#copyPrompt").addEventListener("click", copyPrompt);
document.querySelector("#downloadJson").addEventListener("click", downloadJson);
document.querySelector("#resetBoard").addEventListener("click", resetBoard);

renderPanels(panelCount);
