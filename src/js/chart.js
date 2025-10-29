export function drawLineChart(canvas, data, options = {}) {
    console.log(data);
    const ctx = canvas.getContext("2d");
    const padding = 40;

    // Size
    const width = canvas.width;
    const height = canvas.height;

    // Extract values
    const xs = data.map(d => Number(d.x));
    const ys = data.map(d => Number(d.y));

    // Scaling
    const xMin = Math.min(...xs);
    const xMax = Math.max(...xs);
    const yMin = Math.min(...ys);
    const yMax = Math.max(...ys);

    const mapX = (x) => {
        return padding + (x - xMin) / (xMax - xMin) * (width - padding * 2);
    }

    const mapY = (y) => {
        return height - padding - (y - yMin) / (yMax - yMin) * (height - padding * 2);
    }

    // Clear screen
    ctx.clearRect(0, 0, width, height);

    // Draw axes
    ctx.strokeStyle = "#444";
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // Draw Line
    ctx.strokeStyle = "#42a5f5";
    ctx.beginPath();
    ctx.moveTo(mapX(xs[0]), mapY(ys[0]));
    for (let i = 1; i < data.length; i++) {
        ctx.lineTo(mapX(xs[i]), mapY(ys[i]));
    }
    ctx.stroke();

    // Draw data points
    ctx.fillStyle = "red";
    for (let i = 0; i < data.length; i++) {
        ctx.beginPath();
        ctx.arc(mapX(xs[i]), mapY(ys[i]), 4, 0, Math.PI * 2);
        ctx.fill();
    }
}
