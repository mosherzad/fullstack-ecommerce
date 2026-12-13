import { MapPin, ExternalLink } from "lucide-react";

const STORE_LOCATION = {
  latitude: 36.850921,
  longitude: 42.9849141,
};

export default function StoreLocation() {
  const { latitude, longitude } = STORE_LOCATION;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <h3 className="mb-5 font-display text-2xl font-bold">موقعنا</h3>

      <div className="overflow-hidden rounded-lg border border-white/10">
        <iframe
          src={`https://maps.google.com/maps?q=${latitude},${longitude}&z=16&output=embed`}
          width="100%"
          height="300"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          title="موقع المتجر على الخريطة"
        />
      </div>

      <a
        href={`https://www.google.com/maps?q=${latitude},${longitude}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-white"
      >
        <MapPin size={16} />
        <span>عرض الموقع على Google Maps</span>
        <ExternalLink size={14} />
      </a>
    </section>
  );
}
