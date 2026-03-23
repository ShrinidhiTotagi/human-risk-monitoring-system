chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.url) {

    if (tab.url.includes("localhost")) return;

    console.log("🌐 Visited:", tab.url);

    const USER_ID = 1; // 🔥 your working ID

    fetch(
      `http://localhost:8000/api/log-event?user_id=${USER_ID}&event=LINK_CLICK&url=${encodeURIComponent(tab.url)}`,
      { method: "POST" }
    )
      .then(async (res) => {
        const data = await res.json();

        console.log("✅ Event Logged!");
        console.log("👉 Score:", data.total_score);
      })
      .catch((err) => {
        console.error("❌ Backend Error:", err);
      });
  }
});