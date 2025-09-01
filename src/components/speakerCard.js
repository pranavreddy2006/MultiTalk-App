export function createSpeakerCard(id, speakers) {
  const card = document.createElement("div");
  card.className = "card";
  card.id = `speaker-${id}`;

  const title = document.createElement("h2");
  title.textContent = `🎙️ Speaker ${id}`;
  card.appendChild(title);

  // Audio upload
  const audioLabel = document.createElement("label");
  audioLabel.textContent = "Upload Audio";
  card.appendChild(audioLabel);

  const audioInput = document.createElement("input");
  audioInput.type = "file";
  audioInput.accept = "audio/*";
  audioInput.onchange = (e) => {
    speakers[id - 1].audio = e.target.files[0] || null;
  };
  card.appendChild(audioInput);

  // Avatar iframe
  const avatarLabel = document.createElement("label");
  avatarLabel.textContent = "Customize Avatar";
  card.appendChild(avatarLabel);

  const iframeContainer = document.createElement("div");
  const iframe = document.createElement("iframe");
  iframe.src = "https://readyplayer.me/avatar?frameApi";
  iframe.style.width = "100%";
  iframe.style.height = "400px";
  iframeContainer.appendChild(iframe);
  card.appendChild(iframeContainer);

  // Profile preview container
  const profileContainer = document.createElement("div");
  profileContainer.id = `profile-container-${id}`;
  profileContainer.style.width = "100%";
  profileContainer.style.height = "400px";
  profileContainer.style.display = "none"; // Hidden until avatar is loaded
  profileContainer.style.position = "relative"; // Ensure proper positioning
  card.appendChild(profileContainer);

  const status = document.createElement("p");
  status.className = "glb-status";
  status.textContent = ""; // Will update to "Avatar Loaded ✅"
  card.appendChild(status);

  // Enhanced event listener for Ready Player Me
  const handleMessage = (event) => {
    if (event.data?.source !== "readyplayerme") return;

    if (event.data.eventName === "v1.avatar.exported") {
      const avatarUrl = event.data.data.url;
      console.log("Avatar URL received:", avatarUrl); // Debug log
      speakers[id - 1].avatarUrl = avatarUrl;

      // Hide iframe and show profile container
      iframeContainer.style.display = "none";
      profileContainer.style.display = "block";
      status.textContent = "Avatar Loaded ✅";
      setupProfilePreview(avatarUrl, profileContainer);
    }

    if (event.data.eventName === "v1.frame.ready") {
      iframe.contentWindow.postMessage({
        target: "readyplayerme",
        type: "subscribe",
        eventName: "v1.avatar.exported",
      }, "*");
    }
  };

  window.addEventListener("message", handleMessage);

  // Cleanup listener on card removal
  card.addEventListener("remove", () => {
    window.removeEventListener("message", handleMessage);
  });

  return card;
}

// Setup profile preview with 3D model and copyable URL
function setupProfilePreview(url, container) {
  container.innerHTML = ""; // Clear previous content

  console.log("Setting up preview for URL:", url); // Debug log

  // Create 3D scene
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 1.5, 3);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setClearColor(0x000000, 0); // Transparent background
  container.appendChild(renderer.domElement);

  const light = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
  scene.add(light);

  const loader = new THREE.GLTFLoader();
  loader.load(url, function (gltf) {
    console.log("GLTF loaded successfully:", gltf); // Debug log
    const model = gltf.scene;
    scene.add(model);
    model.position.set(0, 0, 0);
    model.scale.set(1, 1, 1);

    // Animate rotation
    function animate() {
      requestAnimationFrame(animate);
      model.rotation.y += 0.01;
      renderer.render(scene, camera);
    }
    animate();
  }, undefined, function (error) {
    console.error("GLB Load Error:", error);
    status.textContent = "Error loading avatar 😞";
    container.innerHTML = `<p>Error loading 3D model. Check console for details.</p>`;
  });

  // Add profile-like UI (copyable URL)
  const urlContainer = document.createElement("div");
  urlContainer.style.textAlign = "center";
  urlContainer.style.marginTop = "10px";

  const urlText = document.createElement("p");
  urlText.textContent = "Copy the link to share in social media";
  urlText.style.fontSize = "0.9rem";
  urlText.style.color = "#666";

  const link = document.createElement("input");
  link.type = "text";
  link.value = url;
  link.style.width = "80%";
  link.style.padding = "5px";
  link.style.border = "1px solid #ddd";
  link.style.borderRadius = "5px";
  link.readOnly = true;

  const copyButton = document.createElement("button");
  copyButton.textContent = "Copy";
  copyButton.style.padding = "5px 10px";
  copyButton.style.background = "#00c4cc";
  copyButton.style.color = "white";
  copyButton.style.border = "none";
  copyButton.style.borderRadius = "5px";
  copyButton.style.marginLeft = "5px";
  copyButton.style.cursor = "pointer";
  copyButton.onclick = () => {
    link.select();
    document.execCommand("copy");
    alert("Link copied to clipboard!");
  };

  urlContainer.appendChild(urlText);
  urlContainer.appendChild(link);
  urlContainer.appendChild(copyButton);
  container.appendChild(urlContainer);
}