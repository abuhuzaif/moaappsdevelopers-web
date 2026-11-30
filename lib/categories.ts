// â”€â”€ Cities grouped by region â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Ads store just the city name, so adding a city here makes it available
// everywhere (post form, filters, city pages). Keep spellings identical in
// the Flutter app (lib/theme/city_manager.dart).
export type Region = { key: string; label: string; labelAr: string; emoji: string; cities: string[] };

export const REGIONS: Region[] = [
  { key: "Central", label: "Central", labelAr: "Ø§Ù„ÙˆØ³Ø·Ù‰", emoji: "ðŸ™ï¸", cities: ["Riyadh", "Al Kharj", "Buraydah"] },
  { key: "Eastern", label: "Eastern", labelAr: "Ø§Ù„Ø´Ø±Ù‚ÙŠØ©", emoji: "ðŸŒŠ", cities: ["Dammam", "Khobar", "Jubail", "Dhahran", "Al Ahsa"] },
  { key: "Western", label: "Western", labelAr: "Ø§Ù„ØºØ±Ø¨ÙŠØ©", emoji: "ðŸ•‹", cities: ["Jeddah", "Makkah", "Madinah", "Yanbu", "Taif"] },
  { key: "Southern", label: "Southern", labelAr: "Ø§Ù„Ø¬Ù†ÙˆØ¨ÙŠØ©", emoji: "â›°ï¸", cities: ["Abha", "Khamis Mushait", "Jazan", "Najran"] },
  { key: "Northern", label: "Northern", labelAr: "Ø§Ù„Ø´Ù…Ø§Ù„ÙŠØ©", emoji: "ðŸœï¸", cities: ["Tabuk", "Hail"] },
];

export const CITIES: string[] = REGIONS.flatMap((r) => r.cities);

export function regionOfCity(city: string | null | undefined): Region | undefined {
  if (!city) return undefined;
  return REGIONS.find((r) => r.cities.includes(city));
}

/** URL slug for a city: "Al Kharj" â†’ "al-kharj", "Riyadh" â†’ "riyadh". */
export function citySlug(city: string): string {
  return city.toLowerCase().replace(/\s+/g, "-");
}

export const CATEGORIES = [
  { key: "Housing", label: "Housing", emoji: "ðŸ " },
  { key: "Car", label: "Car", emoji: "ðŸš—" },
  { key: "Household", label: "Household", emoji: "ðŸ›‹ï¸" },
  { key: "Buy & Sell", label: "Buy & Sell", emoji: "ðŸ›ï¸" },
  { key: "Electronics", label: "Electronics", emoji: "ðŸ’»" },
  { key: "Services", label: "Services", emoji: "ðŸ”§" },
  { key: "Jobs", label: "Jobs", emoji: "ðŸ’¼" },
  { key: "Community", label: "Community", emoji: "ðŸ‘¥" },
  { key: "Classifieds", label: "Classifieds", emoji: "ðŸ“‹" },
];

export const SUB_CATEGORIES: Record<string, string[]> = {
  Housing: [
    "Studio",
    "1BHK",
    "2BHK",
    "3BHK",
    "4BHK+",
    "Villa",
    "Room",
    "Furnished Apartment",
    "Furnished Room",
    "Office",
  ],
  Car: ["Sedan", "SUV", "Pickup", "Van", "Lease Transfer"],
  Household: ["Furniture", "Electronics", "Kitchen", "Other"],
  "Buy & Sell": [
    "Electronics",
    "Clothes & Fashion",
    "Kids & Baby",
    "Books",
    "Sports & Fitness",
    "Gaming",
    "Tools & Equipment",
    "Other",
  ],
  Electronics: [
    "Mobiles",
    "Laptops",
    "TVs",
    "Cameras",
    "Accessories",
    "Home Appliances",
    "Other",
  ],
  Services: [
    "AC Repair",
    "Cleaning",
    "Appliance Repair",
    "Technical",
    "Interior Design",
    "Automotive",
    "Delivery",
    "Relocation",
    "Movers & Packers",
    "Cargo",
    "Other",
  ],
  Jobs: [
    "Driver",
    "Labour",
    "Domestic Help",
    "Office Staff",
    "Delivery Rider",
    "Technician",
    "Engineer",
    "Doctor",
    "Nurse",
    "Pharmacist",
    "Lab Technician",
    "Accountant",
    "IT Professional",
    "Teacher",
    "Sales",
    "Chef",
    "Security Guard",
    "Multiple Positions",
    "Other",
  ],
  Community: [
    "Events",
    "Groups",
    "Lost & Found",
    "Announcements",
    "Volunteering",
    "Other",
  ],
  Classifieds: [
    "Jobs",
    "Electronics & Mobiles",
    "Fashion & Accessories",
    "Pets & Animals",
    "Books & Hobbies",
    "Sports & Fitness",
    "Restaurants",
    "Umrah Packages",
    "Miscellaneous",
  ],
};