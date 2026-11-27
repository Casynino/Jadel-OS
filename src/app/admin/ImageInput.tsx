"use client";
// Resizes images in the browser before upload (max 1800px, JPEG ~82%) so uploads stay small and fast.
import { useState } from "react";

async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob: Blob = await new Promise((res) => canvas.toBlob((b) => res(b!), "image/jpeg", 0.82));
  return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
}

export function ImageInput({ name, multiple = false, label }: { name: string; multiple?: boolean; label: string }) {
  const [status, setStatus] = useState("");
  return (
    <label className="block text-sm font-medium sm:col-span-2">
      {label}
      <input type="file" name={name} accept="image/jpeg,image/png,image/webp" multiple={multiple}
        className="mt-1.5 block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-paper file:px-3 file:py-2 file:font-semibold"
        onChange={async (e) => {
          const input = e.currentTarget;
          const files = Array.from(input.files ?? []);
          if (!files.length) return setStatus("");
          setStatus("Optimising…");
          const dt = new DataTransfer();
          for (const f of files) dt.items.add(await shrink(f));
          input.files = dt.files;
          const kb = Math.round(Array.from(dt.files).reduce((a, f) => a + f.size, 0) / 1024);
          setStatus(`${dt.files.length} image${dt.files.length > 1 ? "s" : ""} ready (${kb} KB)${kb > 3800 ? " — too large, upload fewer at once" : ""}`);
        }} />
      <span className="mt-1 block text-xs font-normal text-muted">{status || "JPG, PNG or WebP. Images are resized automatically."}</span>
    </label>
  );
}
