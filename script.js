function showTab(tabId) {
  let tabs = document.querySelectorAll('.tab-content');
  tabs.forEach(tab => tab.classList.remove('active'));

  document.getElementById(tabId).classList.add('active');
}

// Default open
window.onload = function () {
  showTab('messaging');

  if(localStorage.getItem("theme") === "dark"){
    document.body.classList.add("dark");
  }

  renderHistory();
}
// =============================
// Toast Notifications
// =============================
function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  toast.innerText = message;
  toast.className = `show ${type}`;
  setTimeout(() => {
    toast.className = toast.className.replace("show", "").replace(type, "");
  }, 2000);
}

// =============================
// Copy Function
// =============================
function copyText(text) {
  navigator.clipboard.writeText(text)
    .then(() => showToast("Copied to clipboard ✅"))
    .catch(() => showToast("Copy failed ❌", "error"));
}

// =============================
// History System
// =============================
function saveHistory(item) {
  let history = JSON.parse(localStorage.getItem("waHistory")) || [];
  history.unshift(item);
  if (history.length > 50) history.pop();
  localStorage.setItem("waHistory", JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  const panel = document.getElementById("historyPanel");
  const history = JSON.parse(localStorage.getItem("waHistory")) || [];
  if (history.length === 0) {
    panel.innerHTML = "<p>No history yet.</p>";
    return;
  }
  panel.innerHTML = "";
  history.forEach((item, index) => {
    const div = document.createElement("div");
    div.classList.add("history-item");
    div.innerHTML = `
      <p>
        ${index + 1}. <a href="${item}" target="_blank">${item}</a>
        <button class="copy-btn" onclick="copyText('${item}')">Copy 📋</button>
      </p>
    `;
    panel.appendChild(div);
  });
  // Auto-scroll to latest entry
  if (panel.firstChild) panel.firstChild.scrollIntoView({ behavior: "smooth" });
  // Highlight newly added
  if (panel.firstChild) {
    panel.firstChild.classList.add("new-entry");
    setTimeout(() => panel.firstChild.classList.remove("new-entry"), 1500);
  }
}

function clearHistory() {
  localStorage.removeItem("waHistory");
  renderHistory();
  showToast("History cleared ✅", "warning");
}

// =============================
// Dark Mode Toggle
// =============================
function toggleDark() {
  document.body.classList.toggle("dark");
}

// =============================
// Direct WhatsApp Message
// =============================
const waForm = document.getElementById("waForm");
waForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const phone = document.getElementById("phone").value.trim();
  const message = document.getElementById("message").value.trim();
  if (!phone || !message) { showToast("Enter phone & message ❌", "error"); return; }
  let formattedPhone = phone.replace(/\D/g, "");
  if (formattedPhone.startsWith("0")) formattedPhone = "92" + formattedPhone.substring(1);
  else if (!formattedPhone.startsWith("92")) formattedPhone = "92" + formattedPhone;
  const encodedMessage = encodeURIComponent(message);
  const waURL = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
  document.getElementById("toolOutput").innerHTML = `
    <a href="${waURL}" target="_blank">${waURL}</a>
    <button onclick="copyText('${waURL}')">Copy Link 📋</button>`;
  saveHistory(waURL);
  showToast("Message link generated ✅");
});

// =============================
// Number Formatter
// =============================
function formatNumber() {
  const input = document.getElementById("formatInput").value.trim();
  const resultDiv = document.getElementById("formatResult");
  if (!input) { showToast("Enter a number ❌", "error"); return; }
  let number = input.replace(/\D/g, "");
  if (number.startsWith("0")) number = "92" + number.substring(1);
  else if (!number.startsWith("92")) number = "92" + number;
  resultDiv.innerHTML = `<span>${number}</span>
    <button onclick="copyText('${number}')">Copy 📋</button>`;
  saveHistory(number);
  showToast("Number formatted ✅");
}

// =============================
// QR Generator
// =============================
function generateQR() {
  const phone = document.getElementById("qrPhone").value.trim();
  const message = document.getElementById("qrMessage").value.trim();
  const sizeSelector = document.getElementById("qrSize");
  const qrContainer = document.getElementById("qrResult");
  if (!phone) { showToast("Enter phone number ❌", "error"); return; }
  qrContainer.innerHTML = "";
  let formattedPhone = phone.replace(/\D/g, "");
  if (formattedPhone.startsWith("0")) formattedPhone = "92" + formattedPhone.substring(1);
  else if (!formattedPhone.startsWith("92")) formattedPhone = "92" + formattedPhone;
  const encodedMessage = encodeURIComponent(message);
  const link = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
  const qrSize = sizeSelector ? parseInt(sizeSelector.value) : 200;
  new QRCode(qrContainer, { text: link, width: qrSize, height: qrSize });

  // Copy QR Link
  const copyBtn = document.createElement("button");
  copyBtn.innerText = "Copy QR Link 📋";
  copyBtn.onclick = () => copyText(link);
  qrContainer.appendChild(copyBtn);

  // Download QR
  const downloadBtn = document.createElement("button");
  downloadBtn.innerText = "Download QR PNG ⬇️";
  downloadBtn.onclick = () => {
    const img = qrContainer.querySelector("img");
    if (img) {
      const a = document.createElement("a");
      a.href = img.src;
      a.download = "whatsapp_qr.png";
      a.click();
    }
  };
  qrContainer.appendChild(downloadBtn);

  saveHistory(link);
  showToast("QR code generated ✅");
}

// =============================
// Bulk Message Tool
// =============================
function generateBulk() {
  const numbersInput = document.getElementById("bulkNumbers").value.trim();
  const message = document.getElementById("bulkMessage").value.trim();
  const resultDiv = document.getElementById("bulkResult");
  if (!numbersInput || !message) { showToast("Enter numbers & message ❌", "error"); return; }
  resultDiv.innerHTML = "";
  const numbers = numbersInput.split(",");
  const encodedMessage = encodeURIComponent(message);
  let successCount = 0, failCount = 0;
  let allLinks = [];

  numbers.forEach((num, index) => {
    let cleanNum = num.replace(/\D/g, "");
    if (cleanNum.length < 10) { failCount++; return; }
    if (cleanNum.startsWith("0")) cleanNum = "92" + cleanNum.substring(1);
    else if (!cleanNum.startsWith("92")) cleanNum = "92" + cleanNum;
    const link = `https://wa.me/${cleanNum}?text=${encodedMessage}`;
    allLinks.push(link);
    const div = document.createElement("div");
    div.innerHTML = `<p>${index + 1}. <a href="${link}" target="_blank">${link}</a>
      <button class="copy-btn" onclick="copyText('${link}')">Copy 📋</button></p>`;
    resultDiv.appendChild(div);
    saveHistory(link);
    successCount++;
  });

  // Copy All Button
  if (allLinks.length > 0) {
    const copyAllBtn = document.createElement("button");
    copyAllBtn.innerText = "Copy All Links 📋";
    copyAllBtn.onclick = () => copyText(allLinks.join("\n"));
    resultDiv.appendChild(copyAllBtn);

    // Export CSV
    const exportCSVBtn = document.createElement("button");
    exportCSVBtn.innerText = "Export CSV ⬇️";
    exportCSVBtn.onclick = () => {
      const csvContent = allLinks.join("\n");
      const blob = new Blob([csvContent], { type: "text/csv" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "bulk_links.csv";
      a.click();
    };
    resultDiv.appendChild(exportCSVBtn);

    // Export TXT
    const exportTXTBtn = document.createElement("button");
    exportTXTBtn.innerText = "Export TXT ⬇️";
    exportTXTBtn.onclick = () => {
      const txtContent = allLinks.join("\n");
      const blob = new Blob([txtContent], { type: "text/plain" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "bulk_links.txt";
      a.click();
    };
    resultDiv.appendChild(exportTXTBtn);
  }

  showToast(`Bulk links: ✅${successCount} ❌${failCount}`, failCount > 0 ? "warning" : "success");
}

// =============================
// Link Generator
// =============================
function generateLink() {
  const phone = document.getElementById("linkPhone").value.trim();
  const message = document.getElementById("linkMessage").value.trim();
  const resultDiv = document.getElementById("linkResult");
  if (!phone) { showToast("Enter phone number ❌", "error"); return; }
  let cleanNum = phone.replace(/\D/g, "");
  if (cleanNum.startsWith("0")) cleanNum = "92" + cleanNum.substring(1);
  else if (!cleanNum.startsWith("92")) cleanNum = "92" + cleanNum;
  const encodedMessage = encodeURIComponent(message);
  const link = `https://wa.me/${cleanNum}?text=${encodedMessage}`;
  resultDiv.innerHTML = `<p><a href="${link}" target="_blank">${link}</a>
    <button class="copy-btn" onclick="copyText('${link}')">Copy 📋</button></p>`;
  saveHistory(link);
  showToast("Link generated ✅");
}

// =============================
// Initial Render
// =============================
renderHistory();