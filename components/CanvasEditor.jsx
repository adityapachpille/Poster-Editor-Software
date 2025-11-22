"use client";
import { useRef, useState, useEffect } from "react";
import Cropper from "react-easy-crop";

export default function CanvasEditor() {
  const canvasRef = useRef(null);
  const fileRef = useRef(null);
  const [image, setImage] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const canvasSize = 600;
  const [imageWidth, setImageWidth] = useState(170);
  const [imageHeight, setImageHeight] = useState(190);
  const [position, setPosition] = useState({ x: 50, y: canvasSize / 2 - 95 });

  // Cropper states
  const [cropSrc, setCropSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [showCropper, setShowCropper] = useState(false);

  const handleUpload = (e) => {
    const file = e.dataTransfer?.files?.[0] || e.target.files?.[0];
    if (!file) return;
    const src = URL.createObjectURL(file);
    setCropSrc(src);
    setShowCropper(true);
  };

  const applyCrop = () => {
    const img = new Image();
    img.onload = () => {
      setImage(img);
      setShowCropper(false);
    };
    img.src = cropSrc;
  };

  const drawRoundedRect = (ctx, x, y, width, height, radius) => {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  };

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvasSize, canvasSize);
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvasSize, canvasSize);

    const candidate = new Image();
    candidate.src = "/candidate.jpg";
    candidate.onload = () => {
      ctx.drawImage(candidate, 0, 0, canvasSize, canvasSize);

      if (image) {
        ctx.save();
        const borderRadius = 20;
        drawRoundedRect(ctx, position.x, position.y, imageWidth, imageHeight, borderRadius);
        ctx.clip();
        ctx.drawImage(image, position.x, position.y, imageWidth, imageHeight);
        ctx.restore();
      }
    };
  };

  useEffect(() => {
    drawCanvas();
  }, [image, position, imageWidth, imageHeight]);

  const handlePointerDown = (e) => {
    if (!image) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (
      x > position.x &&
      x < position.x + imageWidth &&
      y > position.y &&
      y < position.y + imageHeight
    ) {
      setDragging(true);
      setOffset({ x: x - position.x, y: y - position.y });
    }
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    e.preventDefault();
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setPosition({ x: x - offset.x, y: y - offset.y });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    const link = document.createElement("a");
    link.download = "election-compare.jpg";
    link.href = canvas.toDataURL("image/jpeg", 0.95);
    link.click();
  };

  const handleShare = async () => {
    try {
      await navigator.share({
        title: "मी मतदार",
        text: "माझा नगराध्यक्ष डॉ. दिलीप रामकृष्ण रत्नपारखी",
        url: window.location.href,
      });
    } catch {
      alert("Sharing not supported. Link copied.");
      await navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <>
      {/* Top bar */}
      <div className="topBarWrapper">
        <h2 className="title">📲🗳️ LokNetaa Poster Editor Software 👥📸✨</h2>
        <div className="topBar">
          <button className="button" onClick={() => fileRef.current?.click()}>
            📤 Import Photo
          </button>
          <button className="button" onClick={handleDownload} disabled={!image}>
            📥 Download
          </button>
          <button className="button" onClick={handleShare}>
            🔗 Share
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="canvasWrapper pt-10" style={{ position: "relative" }}>
        {!image && !showCropper && (
          <div
            className="uploadPatch"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleUpload}
          >
            <p>📤 Import Image (click or drag)</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              style={{ display: "none" }}
            />
          </div>
        )}
        <canvas
          ref={canvasRef}
          width={canvasSize}
          height={canvasSize}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{ touchAction: "none" }}
        />

        {/* Cropper overlay on canvas */}
        {showCropper && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: canvasSize,
              height: canvasSize,
              background: "rgba(0,0,0,0.6)",
              zIndex: 20,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <div style={{ width: 300, height: 300, position: "relative" }}>
              <Cropper
                image={cropSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
              />
            </div>
            <input
              type="range"
              min={1}
              max={3}
              step={0.1}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              style={{ marginTop: 12 }}
            />
            <button className="button" style={{ marginTop: 12 }} onClick={applyCrop}>
              ✅ Done
            </button>
          </div>
        )}
      </div>
    </>
  );
}
