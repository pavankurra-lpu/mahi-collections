import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { OrnamentDivider } from '../components/OrnamentDivider';

export const AboutPage: React.FC = () => {
  const { settings } = useStore();
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <img
          src={settings.logoUrl || '/logo.png'}
          alt="MAHI Sarees and Dresses"
          className="mx-auto h-24 w-24 object-contain bg-transparent"
        />
        <h1 className="mt-4 font-display text-4xl font-bold text-[#3E0A16] sm:text-5xl">
          About MAHI Sarees &amp; Dresses
        </h1>
        <p className="mt-2 text-xs uppercase tracking-[0.25em] text-[#B4235E]">
          Brodipet 5th Line • Guntur, Andhra Pradesh
        </p>
        <OrnamentDivider />
      </div>

      <div className="mt-8 space-y-5 rounded-3xl border border-[#E6D8C3] bg-white p-7 text-sm leading-relaxed text-[#3B2626] sm:p-10">
        <p>
          Located in the heart of Guntur at <strong>Brodipet 5th line</strong>,{' '}
          <strong>MAHI Sarees and Dresses</strong> is a curated luxury boutique celebrating the rich
          textile heritage of Andhra Pradesh and India.
        </p>
        <p>
          From authentic <strong>Mangalagiri Pattu</strong> and <strong>Pochampally Ikkat</strong>{' '}
          to heirloom <strong>Kanjivaram</strong>, <strong>Mysore Silk</strong>,{' '}
          <strong>Soft Silk</strong>, <strong>Jamdani Cotton</strong>, and contemporary{' '}
          <strong>Anarkali &amp; Chinon Dresses</strong>, every piece in our collection is handpicked
          for weave authenticity, vibrant colour, and graceful drape.
        </p>
        <p>
          Whether you are shopping for a grand wedding muhurtham, a festive celebration, or
          everyday elegance, our boutique offers both in-store styling in Guntur and pan-India
          online delivery with dedicated WhatsApp assistance at{' '}
          <strong>+91 {settings.phone}</strong>.
        </p>
        <div className="pt-4">
          <Link
            to="/collections/sarees"
            className="btn-shine inline-block rounded-full bg-[#3E0A16] px-7 py-3 text-xs font-semibold text-[#F2C94C]"
          >
            Explore Our Collections →
          </Link>
        </div>
      </div>
    </main>
  );
};
