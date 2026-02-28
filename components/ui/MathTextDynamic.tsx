"use client";

import dynamic from "next/dynamic";

const MathText = dynamic(() => import("./MathText"), {
  ssr: false,
  loading: () => null,
});

export default MathText;
