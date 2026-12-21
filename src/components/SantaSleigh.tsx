"use client";

export default function SantaSleigh() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-20 z-[85] h-40 overflow-hidden"
    >
      <img
        src="/images/santa-sleigh.png"
        alt=""
        className="santa-sleigh w-48 sm:w-64 md:w-80 select-none drop-shadow-[0_4px_18px_rgba(250,204,21,0.35)]"
      />
    </div>
  );
}