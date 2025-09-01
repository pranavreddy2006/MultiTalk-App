import { createSpeakerCard } from "./components/speakerCard.js";

export let speakers = [];

export function initApp() {
  const speakersContainer = document.getElementById("speakersContainer");
  const speakerCountSelect = document.getElementById("speakerCount");

  function renderSpeakers(count) {
    speakersContainer.innerHTML = "";
    speakers = Array.from({ length: count }, (_, i) => ({ id: i + 1, audio: null, avatarUrl: null }));
    speakers.forEach((sp) => {
      const card = createSpeakerCard(sp.id, speakers);
      speakersContainer.appendChild(card);
    });
  }

  // Initial render
  renderSpeakers(parseInt(speakerCountSelect.value));

  // Update on speaker count change
  speakerCountSelect.onchange = (e) => {
    renderSpeakers(parseInt(e.target.value));
  };

  // Generate button
  document.getElementById("generateBtn").onclick = () => {
    const textPrompt = document.getElementById("textPrompt").value;
    // Basic validation
    const incomplete = speakers.some(sp => !sp.audio || !sp.avatarUrl);
    if (incomplete) {
      alert("Please upload audio and customize avatars for all speakers!");
      return;
    }
    console.log({ textPrompt, speakers });
    alert("Success! Check console for data ready to send to MultiTalk pipeline.");
  };
}