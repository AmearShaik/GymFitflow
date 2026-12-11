"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";

interface DynamicQrCodeProps {
  value: string;
  size?: number;
  className?: string;
  alt?: string;
}

export function DynamicQrCode({
  value,
  size = 180,
  className = "",
  alt = "FitFlow Dynamic Member Entry QR Code",
}: DynamicQrCodeProps) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(value, {
      width: size,
      margin: 1,
      errorCorrectionLevel: "M",
      color: {
        dark: "#0B0F0E",
        light: "#F8FAF7",
      },
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex items-center justify-center rounded-xl bg-[#F8FAF7] text-xs font-mono text-[#0B0F0E] ${className}`}
      >
        Generating QR...
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={dataUrl}
      width={size}
      height={size}
      alt={alt}
      className={`block rounded-lg ${className}`}
    />
  );
}
