let editor = document.querySelector("#full-editor")
let data = JSON.parse(localStorage.getItem("code"));
let type = JSON.parse(localStorage.getItem("type"));
let fileName = localStorage.getItem("fileName");


// Downlaod Functionality 
const downloadBtn = document.getElementById("downloadBtn");

initMonaco(data, type);

let editorValue = data;


let editorInstance = null;
function initMonaco(data, type) {
    require(['vs/editor/editor.main'], function () {
        if (editorInstance) {
            editorInstance.dispose();
        }
        editorInstance = monaco.editor.create(editor, {
            value: data,
            language: type == "csv" ? "json" : type,
            theme: 'vs-dark',
        });

        // 🔁 Listen for changes
        editorInstance.onDidChangeModelContent(() => {
            const currentValue = editorInstance.getValue();
            editorValue = currentValue;
            enableDownload(editorValue, fileName, type == "csv" || type == "xlsx" || type == "xls" ? "json" : type)
            localStorage.setItem("code", JSON.stringify(currentValue))
        });
    });
}

enableDownload(editorValue, fileName, type == "csv" || type == "xlsx" || type == "xls" ? "json" : type)
console.log("yes");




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