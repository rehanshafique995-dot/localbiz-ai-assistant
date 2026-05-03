export const fallbackProfiles = [
  {
    business_id: "royal_dental_clinic",
    business_name: "Royal Dental Clinic",
    business_type: "Dental Clinic",
    short_description: "A family-friendly dental clinic offering preventive, cosmetic, and emergency dental care.",
    services: [
      "Dental consultation",
      "Teeth cleaning",
      "Tooth filling",
      "Teeth whitening",
      "Root canal treatment",
      "Braces consultation",
      "Emergency dental care",
    ],
    opening_hours: "Monday to Saturday, 9:00 AM to 6:00 PM. Closed on Sunday.",
    location: "Main Commercial Area, Sialkot",
    contact: {
      phone: "+92-300-0000000",
      whatsapp: "+92-300-0000000",
      email: "hello@royaldental.example.com",
      website: "https://royaldental.example.com",
    },
    pricing_notes:
      "Consultation fees and treatment prices vary depending on the dental service. A consultation can confirm the exact treatment plan and fee.",
    booking_policy:
      "Appointments are recommended before visiting, but walk-in patients are accepted when slots are available.",
    booking_process: [
      "Call or WhatsApp +92-300-0000000.",
      "Share your name and preferred appointment time.",
      "Mention the dental service you need.",
      "Visit during your confirmed slot.",
    ],
    policies: [
      "Appointments are recommended for all treatments.",
      "Walk-ins are accepted for urgent dental pain when slots are available.",
      "Please arrive 10 minutes early for your first visit.",
    ],
    tone: "professional",
    preferred_language: "English",
    theme_preset: "clinic",
    call_to_action: {
      label: "Book Appointment",
      type: "booking",
      value: "Call +92-300-0000000",
    },
    faqs: [],
    service_details: {
      "teeth cleaning": {
        description: "Teeth cleaning helps remove plaque, tartar, and surface stains for healthier teeth and gums.",
        price_note:
          "The demo profile does not list a fixed teeth cleaning price, so the clinic should confirm the exact fee after consultation.",
      },
    },
  },
  {
    business_id: "urban_bite_restaurant",
    business_name: "Urban Bite Restaurant",
    business_type: "Restaurant",
    short_description: "A modern casual restaurant serving burgers, wraps, rice bowls, desserts, and fresh drinks.",
    services: ["Dine-in", "Takeaway", "Home delivery", "Party platters", "Corporate lunch boxes", "Desserts and drinks"],
    opening_hours: "Every day, 12:00 PM to 12:00 AM.",
    location: "MM Alam Road, Lahore",
    contact: {
      phone: "+92-311-1111111",
      whatsapp: "+92-311-1111111",
      email: "orders@urbanbite.example.com",
      website: "https://urbanbite.example.com",
    },
    pricing_notes: "Main meals usually range from PKR 900 to PKR 2,200. Deals change weekly.",
    booking_policy:
      "Table reservations are recommended on weekends. Delivery and takeaway orders can be placed by phone or WhatsApp.",
    booking_process: [
      "Call or WhatsApp +92-311-1111111.",
      "Choose dine-in reservation, takeaway, or delivery.",
      "Share your order details, location, or preferred table time.",
      "Confirm the order or reservation with the restaurant team.",
    ],
    policies: [
      "Delivery is available within selected nearby areas.",
      "Table reservations are recommended on weekends.",
      "Party platter orders should be placed at least 24 hours in advance.",
    ],
    tone: "friendly",
    preferred_language: "English",
    theme_preset: "restaurant",
    call_to_action: {
      label: "Order Now",
      type: "order",
      value: "WhatsApp +92-311-1111111",
    },
    faqs: [],
    service_details: {},
  },
  {
    business_id: "glowup_salon",
    business_name: "GlowUp Salon",
    business_type: "Salon",
    short_description: "A premium beauty salon offering hair, makeup, skincare, and bridal services.",
    services: ["Haircut and styling", "Hair color", "Facials", "Manicure and pedicure", "Party makeup", "Bridal packages"],
    opening_hours: "Tuesday to Sunday, 11:00 AM to 8:00 PM. Closed on Monday.",
    location: "DHA Phase 5, Lahore",
    contact: {
      phone: "+92-322-2222222",
      whatsapp: "+92-322-2222222",
      email: "care@glowup.example.com",
      website: "https://glowup.example.com",
    },
    pricing_notes: "Basic services start from PKR 1,500. Bridal and premium packages require consultation.",
    booking_policy:
      "Appointments are required for makeup, hair color, and bridal services. Bridal bookings may require an advance deposit.",
    booking_process: [
      "WhatsApp +92-322-2222222.",
      "Share the service you want and your preferred date.",
      "Send reference photos for makeup, hair color, or bridal looks.",
      "Confirm your slot and deposit if required.",
    ],
    policies: [
      "Appointments are required for makeup, hair color, and bridal services.",
      "A deposit may be required for bridal bookings.",
      "Please share reference photos before major styling changes.",
    ],
    tone: "premium",
    preferred_language: "English",
    theme_preset: "salon",
    call_to_action: {
      label: "Reserve Slot",
      type: "booking",
      value: "WhatsApp +92-322-2222222",
    },
    faqs: [],
    service_details: {},
  },
  {
    business_id: "fitcore_gym",
    business_name: "FitCore Gym",
    business_type: "Fitness Gym",
    short_description: "A results-focused gym with strength training, cardio, personal coaching, and group classes.",
    services: [
      "Monthly gym membership",
      "Personal training",
      "Strength training area",
      "Cardio zone",
      "Group fitness classes",
      "Body composition assessment",
    ],
    opening_hours: "Monday to Saturday, 6:00 AM to 11:00 PM. Sunday, 8:00 AM to 4:00 PM.",
    location: "Johar Town, Lahore",
    contact: {
      phone: "+92-333-3333333",
      whatsapp: "+92-333-3333333",
      email: "team@fitcore.example.com",
      website: "https://fitcore.example.com",
    },
    pricing_notes: "Monthly memberships start from PKR 7,500. Personal training packages are quoted separately.",
    booking_policy: "Trial visits are available by appointment. Personal training slots depend on trainer availability.",
    booking_process: [
      "Call +92-333-3333333.",
      "Share whether you want a membership, trial visit, or personal training.",
      "Choose a preferred visit time.",
      "Visit FitCore Gym during the confirmed slot.",
    ],
    policies: [
      "Trial visits are available by appointment.",
      "Members must bring a towel and clean training shoes.",
      "Personal training slots depend on trainer availability.",
    ],
    tone: "energetic",
    preferred_language: "English",
    theme_preset: "gym",
    call_to_action: {
      label: "Start Free Trial",
      type: "consultation",
      value: "Call +92-333-3333333",
    },
    faqs: [],
    service_details: {
      "monthly gym membership": {
        description: "Monthly gym membership includes access to the gym training areas during member hours.",
        price_note: "Monthly memberships start from PKR 7,500.",
      },
    },
  },
  {
    business_id: "smartfix_electronics",
    business_name: "SmartFix Electronics Store",
    business_type: "Electronics Store",
    short_description: "A local electronics store for phones, accessories, repairs, diagnostics, and gadget support.",
    services: [
      "Phone accessories",
      "Laptop accessories",
      "Laptop repair",
      "Mobile repair",
      "Screen replacement",
      "Battery replacement",
      "Device diagnostics",
    ],
    opening_hours: "Monday to Saturday, 10:00 AM to 9:00 PM. Sunday, 1:00 PM to 7:00 PM.",
    location: "Hall Road, Lahore",
    contact: {
      phone: "+92-344-4444444",
      whatsapp: "+92-344-4444444",
      email: "support@smartfix.example.com",
      website: "https://smartfix.example.com",
    },
    pricing_notes: "Diagnostics start from PKR 1,000. Repair cost depends on model, part quality, and availability.",
    booking_policy:
      "Customers can walk in for diagnostics or send the device model by WhatsApp for an initial repair quote.",
    booking_process: [
      "WhatsApp +92-344-4444444 with your device model.",
      "Describe the issue or repair you need.",
      "Confirm parts availability and estimated cost.",
      "Visit the store or proceed with the confirmed repair.",
    ],
    policies: [
      "Repair timelines depend on parts availability.",
      "Warranty applies only to selected parts and services.",
      "Customers should back up data before repair work begins.",
    ],
    tone: "professional",
    preferred_language: "English",
    theme_preset: "store",
    call_to_action: {
      label: "Get Repair Quote",
      type: "consultation",
      value: "WhatsApp +92-344-4444444",
    },
    faqs: [],
    service_details: {},
  },
];

export function fallbackSummaries() {
  return fallbackProfiles.map((profile) => ({
    business_id: profile.business_id,
    business_name: profile.business_name,
    business_type: profile.business_type,
    short_description: profile.short_description,
    theme_preset: profile.theme_preset,
    tone: profile.tone,
  }));
}

export function findFallbackProfile(businessId) {
  return fallbackProfiles.find((profile) => profile.business_id === businessId) ?? fallbackProfiles[0];
}
