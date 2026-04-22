const vcfInput = document.getElementById('vcfFiles');
const outputBox = document.getElementById('output');
const downloadBtn = document.getElementById('downloadBtn');
const fileNameInput = document.getElementById('fileName');
const countDisplay = document.getElementById('countDisplay');
const cleanSymbols = document.getElementById('cleanSymbols');

const detect1 = document.getElementById('detect1');
const detect2 = document.getElementById('detect2');
const detectInfo = document.getElementById('detectInfo');

const fileListDiv = document.getElementById('fileList');

let fileArray = [];

// ================= DETECT FUNCTIONS =================

// Detect 1 (bebas)
function extractNumbers(text) {
  const regex = /[\+\d][\d\s\-().]{9,}/g;
  const matches = text.match(regex) || [];

  return matches
    .map(num => num.replace(/[^+\d]/g, ''))
    .filter(n => n.length >= 10);
}

// Detect 2 (TEL)
function extractTEL(text) {
  return text
    .split(/\r?\n/)
    .filter(line => line.startsWith("TEL"))
    .map(line => line.split(':')[1]?.trim() || '')
    .filter(n => n.length >= 10);
}

// Hapus simbol
function removeSymbols(text) {
  return text.split("\n").map(n => n.replace(/[+-]/g, "")).join("\n");
}

// ================= FILE LIST =================

function renderFileList() {
  fileListDiv.innerHTML = "";

  fileArray.forEach((file, index) => {
    const div = document.createElement("div");
    div.className = "file-item";

    div.innerHTML = `
      ${file.name}
      <div>
        <button onclick="moveUp(${index})">↑</button>
        <button onclick="moveDown(${index})">↓</button>
      </div>
    `;

    fileListDiv.appendChild(div);
  });
}

window.moveUp = function(index) {
  if (index === 0) return;
  [fileArray[index], fileArray[index - 1]] = [fileArray[index - 1], fileArray[index]];
  renderFileList();
  processFiles();
}

window.moveDown = function(index) {
  if (index === fileArray.length - 1) return;
  [fileArray[index], fileArray[index + 1]] = [fileArray[index + 1], fileArray[index]];
  renderFileList();
  processFiles();
}

// ================= PROCESS =================

function processFiles() {
  if (!fileArray.length) return;

  let detect1List = [];
  let detect2List = [];

  let readers = fileArray.map(file => {
    return new Promise(resolve => {
      const reader = new FileReader();

      reader.onload = e => {
        const text = e.target.result;

        detect1List = detect1List.concat(extractNumbers(text));
        detect2List = detect2List.concat(extractTEL(text));

        resolve();
      };

      reader.readAsText(file);
    });
  });

  Promise.all(readers).then(() => {

    const d1 = [...new Set(detect1List)];
    const d2 = [...new Set(detect2List)];

    detectInfo.textContent = `Detect1 = ${d1.length} | Detect2 = ${d2.length}`;

    let finalList = [];

    // ================= LOGIC PILIH =================

    if (detect1.checked && detect2.checked) {
      finalList = d1; // OPSI B → default detect1
    } else if (detect1.checked) {
      finalList = d1;
    } else if (detect2.checked) {
      finalList = d2;
    } else {
      finalList = [];
    }

    let finalText = finalList.join("\n");

    if (cleanSymbols.checked) {
      finalText = removeSymbols(finalText);
    }

    outputBox.value = finalText;

    const count = finalText.trim() ? finalText.split("\n").length : 0;
    countDisplay.textContent = `Total nomor: ${count}`;
  });
}

// ================= EVENTS =================

vcfInput.addEventListener('change', () => {
  fileArray = Array.from(vcfInput.files);
  renderFileList();
  processFiles();
});

detect1.addEventListener('change', processFiles);
detect2.addEventListener('change', processFiles);
cleanSymbols.addEventListener('change', processFiles);

// ================= DOWNLOAD =================

downloadBtn.addEventListener('click', () => {
  const text = outputBox.value.trim();

  if (!text) {
    alert("Belum ada data!");
    return;
  }

  let filename = fileNameInput.value.trim();
  if (!filename) {
    filename = text.split("\n").length.toString();
  }

  const blob = new Blob([text], { type: "text/plain" });
  const a = document.createElement("a");

  a.href = URL.createObjectURL(blob);
  a.download = filename + ".txt";
  a.click();
});
