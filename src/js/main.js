const fileInput = document.querySelector("#fileInput")
const dataInfo = document.querySelector("#dataInfo")
const canvas = document.getElementById("viz");
const ctx = canvas.getContext("2d");
const editor = document.getElementById('editor');
const editorTools = document.querySelector("#editor-tools");
const fullScreen = document.querySelector("#full-screen");

import { drawLineChart } from "./chart.js"

let editorInstance = null;
let editorValue = "";

// File Drag and Drop Functionality 
const dropZone = document.querySelector("#drop-zone");

// addEventListeners 
dropZone.addEventListener("click", () => fileInput.click())
fileInput.addEventListener("change", (e) => handleFile(e.target.files[0]));

// Prevents the basic behaviour, and it tells the browser yes, this is a valid drop target.
dropZone.addEventListener("dragover", (e) => {
    // console.log(e.dataTransfer.files[0]);
    e.preventDefault();
})

// Drop event to access the file 
dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    handleFile(file)

})

fullScreen.addEventListener("click", () => {
    window.open("/Data-viz/show.html")
})


// Handle File Function 
function handleFile(file) {
    editor.innerHTML = ""
    const allowedExtensions = ["json", "csv"];
    const extension = file.name.split('.').pop().toLowerCase();
    localStorage.setItem("fileName", file.name);


    // Accept only .json and .csv files 
    // if (!allowedExtensions.includes(extension)) {
    //     alert("Only .json and .csv files are allowed.");
    //     dropZone.classList.remove("drag-enter");
    //     return;
    // }

    readFile(file, extension).then((res) => {
        try {
            const parsed = parseData(res.result, file.name);
            showData(parsed, extension, file.name);
            editorValue = parsed;
            dropZone.innerHTML = `${file.name}`
            dataInfo.innerHTML = `
            <p>${file.name} <bold>Parsed</bold> Successfully✅</p>
            `;
        } catch (err) {
            console.error("Parsing Error:", err);
            dataInfo.innerHTML = `
            <p>${file.name} Unable to Import❌</p>
            `;
        }
    }).catch((err) => {
        console.log("Error : ", err);
    }).finally(() => {
        dropZone.classList.remove("drag-enter");
    })
}

// readFile function to read file data 
function readFile(file, type) {
    return new Promise((resolve, reject) => {
        if (type === 'xlsx' || type === 'xls') {
            return handleExcel(resolve, reject, file);
        }

        const reader = new FileReader();
        reader.onload = () => resolve(reader);
        reader.onerror = () => reject(reader.error)
        reader.readAsText(file);
    })
}

// Handle Excel File 
function handleExcel(resolve, reject, file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const csv = XLSX.utils.sheet_to_csv(sheet);

        resolve({ result: csv })

    };

    reader.onerror = () => reject(reader.error)
    reader.readAsArrayBuffer(file);

}

// Style the drop-zone on enter the drop zone 
dropZone.addEventListener("dragenter", (e) => {
    // console.log(e);
    dropZone.classList.add("drag-enter");
})

// Style the drop-zone on leave the drop zone 
dropZone.addEventListener("dragleave", (e) => {
    // console.log(e);
    dropZone.classList.remove("drag-enter");
})

// function to parse the file data 
function parseData(text, fileName) {
    if (fileName.endsWith(".json")) {
        return JSON.parse(text);
    }

    if (fileName.endsWith(".csv") || fileName.endsWith(".xlsx") || fileName.endsWith(".xls")) {
        let rows = text.split("\n").map(r => r.split(","));
        const headers = rows.shift();


        return rows.map(r => {
            let obj = {}
            headers.forEach((h, i) => {
                return obj[h] = r[i]
            });
            return obj;
        })
    }

    return text;
}

// Canvas 
// Resize function 
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight * 0.8;
}
resize();

// Call the resize function on window resizing 
// window.addEventListener("resize", resize);


let isDrawing = false;
canvas.addEventListener("mousedown", () => {
    isDrawing = true;
})

canvas.addEventListener("mouseup", () => {
    isDrawing = false;
})

canvas.addEventListener("mousemove", (e) => {
    if (isDrawing) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left + 10;
        const y = e.clientY - rect.top - 2;

        drawAxes(ctx, x, y)
    }
})



// Draw Axes Function 
function drawAxes(ctx, x, y) {
    const w = canvas.width;
    const h = canvas.height;

    const margin = 50;
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 2
    ctx.lineCap = "round"

    ctx.beginPath();

    // Y axis 
    ctx.moveTo(margin, margin);
    ctx.lineTo(margin, h - margin);

    // X Axis 
    ctx.lineTo(w - margin, h - margin);

    // ctx.moveTo(x, y);
    // ctx.lineTo(x + 5, y + 5);
    ctx.stroke();
}


// show data 
function showData(data, type, fileName) {
    editor.style.display = "block"
    fullScreen.style.display = "block"
    // canvas.style.display = "block"

    // javascript 
    type = type == "js" ? "javascript" : type;

    // md file 
    type = type == "md" ? "markdown" : type;

    const code = typeof data === "string" ? data : JSON.stringify(data, null, 2);

    localStorage.setItem("code", JSON.stringify(code))
    localStorage.setItem("type", JSON.stringify(type == "csv" || type == "xlsx" || type == "xls" ? "json" : type))
    require(['vs/editor/editor.main'], function () {
        if (editorInstance) {
            editorInstance.dispose();
        }
        enableDownload(editorValue, fileName, type == "csv" || type == "xlsx" || type == "xls" ? "json" : type)
        editorInstance = monaco.editor.create(editor, {
            value: code,
            language: type == "csv" || type == "xlsx" || type == "xls" ? "json" : type,
            theme: 'vs-dark',
        });

        // 🔁 Listen for changes
        editorInstance.onDidChangeModelContent(() => {
            const currentValue = editorInstance.getValue();
            editorValue = currentValue;
            localStorage.setItem("code", JSON.stringify(currentValue))
            enableDownload(editorValue, fileName, type == "csv" || type == "xlsx" || type == "xls" ? "json" : type)
        });

    });
}

// Downlaod Functionality 
const downloadBtn = document.getElementById("downloadBtn");

// Enable Download
function enableDownload(parsed, fileName, extension) {
    fileName = `${fileName.split(".")[0]}.${extension}`;
    const content = typeof parsed === "string"
        ? parsed
        : JSON.stringify(parsed, null, 2);

    const blob = new Blob([content], {
        type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);

    downloadBtn.style.display = "inline-block";
    downloadBtn.textContent = `Download ${fileName}`;
    downloadBtn.onclick = () => {
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url); // Clean up
    };
}