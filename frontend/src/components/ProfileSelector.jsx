import { Building2 } from "lucide-react";

export default function ProfileSelector({ businesses, selectedBusinessId, onChange }) {
  return (
    <section className="panel profile-selector" aria-label="Business profiles">
      <div className="section-heading">
        <Building2 size={18} aria-hidden="true" />
        <h2>Business</h2>
      </div>
      <div className="profile-list">
        {businesses.map((business) => (
          <button
            className={`profile-option ${business.business_id === selectedBusinessId ? "is-active" : ""}`}
            key={business.business_id}
            onClick={() => onChange(business.business_id)}
            type="button"
          >
            <span>{business.business_name}</span>
            <small>{business.business_type}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
