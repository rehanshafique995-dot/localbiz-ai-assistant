import { Clock, Globe, Mail, MapPin, MessageCircle, Phone, Sparkles } from "lucide-react";

function cleanPhone(value) {
  return String(value ?? "").replace(/[^\d+]/g, "");
}

function websiteHref(value) {
  if (!value) return null;
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

export default function BusinessInfoCard({ profile }) {
  if (!profile) {
    return null;
  }

  const phone = profile.contact?.phone;
  const whatsapp = profile.contact?.whatsapp;
  const email = profile.contact?.email;
  const website = profile.contact?.website;
  const websiteUrl = websiteHref(website);
  const websiteLabel = String(website ?? "").replace(/^https?:\/\//i, "");
  const visibleServices = profile.services?.slice(0, 6) ?? [];
  const remainingServices = Math.max((profile.services?.length ?? 0) - visibleServices.length, 0);

  return (
    <section className="panel business-card" aria-label="Business information">
      <div className="business-card__top">
        <div>
          <p className="eyebrow">{profile.business_type}</p>
          <h2>{profile.business_name}</h2>
        </div>
        <span className="brand-mark" aria-hidden="true">
          {profile.business_name.slice(0, 1)}
        </span>
      </div>

      <p className="business-description">{profile.short_description}</p>

      <div className="info-list business-contact-list">
        {profile.opening_hours && (
          <span>
            <Clock size={16} aria-hidden="true" />
            {profile.opening_hours}
          </span>
        )}

        {profile.location && (
          <span>
            <MapPin size={16} aria-hidden="true" />
            {profile.location}
          </span>
        )}

        {phone && (
          <a href={`tel:${cleanPhone(phone)}`}>
            <Phone size={16} aria-hidden="true" />
            {phone}
          </a>
        )}

        {whatsapp && (
          <a href={`tel:${cleanPhone(whatsapp)}`}>
            <MessageCircle size={16} aria-hidden="true" />
            WhatsApp: {whatsapp}
          </a>
        )}

        {email && (
          <a href={`mailto:${email}`}>
            <Mail size={16} aria-hidden="true" />
            {email}
          </a>
        )}

        {websiteUrl && (
          <a href={websiteUrl} rel="noreferrer" target="_blank">
            <Globe size={16} aria-hidden="true" />
            {websiteLabel}
          </a>
        )}
      </div>

      <div className="service-cloud" aria-label="Services">
        {visibleServices.map((service) => (
          <span key={service}>
            <Sparkles size={13} aria-hidden="true" />
            {service}
          </span>
        ))}

        {remainingServices > 0 && <span className="service-cloud__more">+{remainingServices} more</span>}
      </div>
    </section>
  );
}
