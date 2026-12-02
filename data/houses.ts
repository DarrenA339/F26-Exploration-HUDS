// one line of info
// label is  sometimes optional, but text is required

export type InfoRow = {
    label?: string;
    text: string;
};

export type HouseInfo = {
    name: string;
    imageSrc: string;
    hours: InfoRow[];
    location: InfoRow[];
    restrictions?: InfoRow[]; // Hillel & Fly-By don't have this
    highlights?: InfoRow[]; // "Location Highlights" (e.g. Halal station)
    goodToKnow: InfoRow[];  // Fly-By only has this
    email: string;
    phone: string;
};

export const houses: HouseInfo[] = [
  {
      name: "Adams",
      imageSrc: "/images/houses/adams.jpg",
      hours: [
          { label: "Continental Breakfast", text: "Mon–Sun, 7:30–10:30 a.m." },
          { label: "Lunch", text: "Mon–Fri, 11:30 a.m.–2:00 p.m." },
          { label: "Brunch", text: "Sat & Sun, 11:30 a.m.–2:00 p.m." },
          { label: "Dinner", text: "Daily, 5:00–7:30 p.m." },
          { label: "Brain Break", text: "Sun–Thu, starting at 9:00 p.m." },
      ],
      location: [
          { label: "Location", text: "Adams Dining Hall" },
          { label: "Address", text: "26 Plympton Street" },
      ],
      restrictions: [
          { text: "No interhouse (incl. Cronkhite) during House special events" },
          { label: "Breakfast & Brunch", text: "No restrictions; no first-years" },
          { label: "Lunch", text: "Pfoho students anytime (no guests); +1 with Adams resident; no first-years" },
          { label: "Dinner", text: "Open except Thursday (Adams only); no first-years" },
      ],
      email: "Ds_adams@calists.harvard.edu",
      phone: "617-495-5546",
      goodToKnow: []
  },
  {
      name: "Annenberg",
      imageSrc: "/images/houses/annenberg.jpg",
      hours: [
          { label: "Full Breakfast", text: "Mon–Sat, 7:30–10:30 a.m." },
          { label: "Continental Breakfast", text: "Sun, 7:30–10:30 a.m." },
          { label: "Lunch", text: "Mon–Fri, 11:30 a.m.–2:00 p.m." },
          { label: "Brunch", text: "Sat & Sun, 11:30 a.m.–2:00 p.m." },
          { label: "Dinner", text: "Daily, 4:30–7:30 p.m." },
          { label: "Brain Break", text: "Sun–Thu, 9:00–11:00 p.m." },
      ],
      location: [
          { label: "Location", text: "Annenberg Dining Hall" },
          { label: "Address", text: "Memorial Hall, 45 Quincy Street" },
      ],
      highlights: [
          { text: "Halal station" },
          { text: "Kosher station" },
          { text: "Gluten-free fridge, toaster & microwave" },
      ],
      email: "Ds_annenberg@calists.harvard.edu",
      phone: "617-495-5554",
      goodToKnow: [],
  },
  {
      name: "Cabot",
      imageSrc: "/images/houses/cabot.jpg",
      hours: [
          { label: "Continental Breakfast", text: "Mon–Sun, 7:30–10:30 a.m." },
          { label: "Lunch", text: "Mon–Fri, 11:30 a.m.–2:00 p.m." },
          { label: "Brunch", text: "Sat & Sun, 11:30 a.m.–2:00 p.m." },
          { label: "Dinner", text: "Daily, 5:00–7:30 p.m." },
          { label: "Brain Break", text: "Sun–Thu, starting at 9:00 p.m." },
      ],
      location: [
          { label: "Location", text: "Cabot House Dining Hall" },
          { label: "Address", text: "Moors Hall, 60 Linnaean Street" },
      ],
      restrictions: [
          { text: "No interhouse (incl. Cronkhite) during House special events" },
      ],
      highlights: [
          { text: "Halal station" },
      ],
      email: "Ds_cabot_pfoho@calists.harvard.edu",
      phone: "617-495-8630",
      goodToKnow: [],
  },
  {
      name: "Currier",
      imageSrc: "/images/houses/currier.jpg",
      hours: [
          { label: "Continental Breakfast", text: "Mon–Sun, 7:30–10:30 a.m." },
          { label: "Lunch", text: "Mon–Fri, 11:30 a.m.–2:00 p.m." },
          { label: "Brunch", text: "Sat & Sun, 11:30 a.m.–2:00 p.m." },
          { label: "Dinner", text: "Sun–Thu, 5:00–8:00 p.m.; Fri & Sat, 5:00–7:30 p.m." },
          { label: "Brain Break", text: "Sun–Thu, starting at 9:00 p.m." },
      ],
      location: [
          { label: "Location", text: "Currier House Dining Hall" },
          { label: "Address", text: "Moors Hall, 64 Linnaean Street" },
      ],
      restrictions: [
          { text: "No interhouse (incl. Cronkhite) during House special events" },
          { label: "Breakfast & Brunch", text: "No interhouse on Sundays" },
          { label: "Dinner", text: "No interhouse Mon, Thu & Sun, 5:00–7:30 p.m." },
      ],
      email: "Ds_currier@calists.harvard.edu",
      phone: "617-496-6107",
      goodToKnow: [],
  },
  {
      name: "Dunster",
      imageSrc: "/images/houses/dunster.jpg",
      hours: [
          { label: "Continental Breakfast", text: "Mon–Sun, 7:30–10:30 a.m." },
          { label: "Lunch", text: "Mon–Fri, 11:30 a.m.–2:00 p.m." },
          { label: "Brunch", text: "Sat & Sun, 11:30 a.m.–2:00 p.m." },
          { label: "Dinner", text: "Daily, 5:00–7:30 p.m." },
          { label: "Brain Break", text: "Sun–Thu, starting at 9:00 p.m." },
      ],
      location: [
          { label: "Location", text: "Dunster House Dining Hall" },
          { label: "Address", text: "945 Memorial Drive" },
      ],
      restrictions: [
          { text: "No interhouse (incl. Cronkhite) during House special events" },
          { label: "Dinner, Mon–Wed", text: "+1 with resident 6:00–7:15; Dunster + in-season athletes 7:15–8:30" },
          { label: "Dinner, Thu", text: "Community Night until 7:15 (Dunster only); Dunster + athletes 7:15–8:30" },
          { label: "Dinner, Fri–Sun", text: "No restrictions" },
      ],
      email: "Ds_dunster_mather@calists.harvard.edu",
      phone: "617-496-5521",
      goodToKnow: [],
  },
  {
      name: "Eliot",
      imageSrc: "/images/houses/eliot.jpg",
      hours: [
          { label: "Continental Breakfast", text: "Mon–Sun, 7:30–10:30 a.m." },
          { label: "Lunch", text: "Mon–Fri, 11:30 a.m.–2:00 p.m." },
          { label: "Brunch", text: "Sat & Sun, 11:30 a.m.–2:00 p.m." },
          { label: "Dinner", text: "Daily, 5:00–7:30 p.m." },
          { label: "Brain Break", text: "Sun–Thu, starting at 9:00 p.m." },
      ],
      location: [
          { label: "Location", text: "Eliot House Dining Hall" },
          { label: "Address", text: "1201 Mass Ave" },
      ],
      restrictions: [
          { text: "No interhouse (incl. Cronkhite) during House special events" },
          { label: "Lunch", text: "1 guest per Eliot student" },
          { label: "Dinner, Sun–Wed", text: "Open 5–6 p.m. & after 7 p.m.; +1 with resident 6–7 p.m." },
          { label: "Dinner, Thu", text: "Community Night (Eliot only)" },
          { label: "Dinner, Fri & Sat", text: "No restrictions" },
          { text: "No first-years unless a guest of an Eliot student" },
      ],
      email: "Ds_eliot_kirkland@calists.harvard.edu",
      phone: "617-496-1101",
      goodToKnow: [],
  },
  {
      name: "Kirkland",
      imageSrc: "/images/houses/kirkland.jpg",
      hours: [
          { label: "Continental Breakfast", text: "Mon–Sun, 7:30–10:30 a.m." },
          { label: "Lunch", text: "Mon–Fri, 11:30 a.m.–2:00 p.m." },
          { label: "Brunch", text: "Sat & Sun, 11:30 a.m.–2:00 p.m." },
          { label: "Dinner", text: "Daily, 5:00–7:30 p.m." },
          { label: "Brain Break", text: "Sun–Thu, starting at 9:00 p.m." },
      ],
      location: [
          { label: "Location", text: "Kirkland House Dining Hall" },
          { label: "Address", text: "95 Dunster Street" },
      ],
      restrictions: [
          { text: "No interhouse (incl. Cronkhite) during House special events" },
          { label: "Brunch", text: "+1 with resident only" },
          { label: "Dinner", text: "+1 per resident Sun–Wed; no interhouse Thursday" },
      ],
      email: "Ds_eliot_kirkland@calists.harvard.edu",
      phone: "617-496-1101",
      goodToKnow: [],
  },
  {
      name: "Leverett",
      imageSrc: "/images/houses/leverett.jpg",
      hours: [
          { label: "Continental Breakfast", text: "Mon–Sun, 7:30–10:30 a.m." },
          { label: "Lunch", text: "Mon–Fri, 11:30 a.m.–2:00 p.m." },
          { label: "Brunch", text: "Sat & Sun, 11:30 a.m.–2:00 p.m." },
          { label: "Dinner", text: "Daily, 5:00–7:30 p.m." },
          { label: "Brain Break", text: "Sun–Thu, starting at 9:00 p.m." },
      ],
      location: [
          { label: "Location", text: "Leverett House Dining Hall" },
          { label: "Address", text: "28 DeWolfe Street" },
      ],
      restrictions: [
          { text: "No interhouse (incl. Cronkhite) during House special events" },
          { label: "Lunch", text: "+2 with resident (open on Fridays)" },
          { label: "Brunch", text: "+2 with resident; no first-years" },
          { label: "Dinner", text: "+2 with resident (open on Fridays); Thursday Community Night (Leverett only); no first-years" },
      ],
      email: "Ds_leverett@calists.harvard.edu",
      phone: "617-495-4931",
      goodToKnow: [],
  },
  {
      name: "Lowell",
      imageSrc: "/images/houses/lowell.jpg",
      hours: [
          { label: "Continental Breakfast", text: "Mon–Sun, 7:30–10:30 a.m." },
          { label: "Lunch", text: "Mon–Fri, 11:30 a.m.–2:00 p.m." },
          { label: "Brunch", text: "Sat & Sun, 11:30 a.m.–2:00 p.m." },
          { label: "Dinner", text: "Daily, 5:00–7:30 p.m." },
          { label: "Brain Break", text: "Sun–Thu, starting at 9:00 p.m." },
      ],
      location: [
          { label: "Location", text: "Lowell House Dining Hall" },
          { label: "Address", text: "10 Holyoke Place" },
      ],
      restrictions: [
          { text: "No interhouse (incl. Cronkhite) during House special events" },
          { text: "Cabot students welcome anytime (no guests)" },
          { label: "Lunch", text: "No guests 11:30 a.m.–1 p.m.; +1 with resident 1–2 p.m.; no first-years" },
          { label: "Brunch", text: "+1 with resident 1–2 p.m." },
          { label: "Dinner", text: "Mon–Fri +1 with resident 5:45–7 p.m.; Thursday Community Night (Lowell only); no first-years Mon–Fri" },
      ],
      email: "Ds_lowell_winthrop@calists.harvard.edu",
      phone: "617-495-5889",
      goodToKnow: [],
  },
  {
      name: "Mather",
      imageSrc: "/images/houses/mather.jpg",
      hours: [
          { label: "Continental Breakfast", text: "Mon–Sun, 7:30–10:30 a.m." },
          { label: "Lunch", text: "Mon–Fri, 11:30 a.m.–2:00 p.m." },
          { label: "Brunch", text: "Sat & Sun, 11:30 a.m.–2:00 p.m." },
          { label: "Dinner", text: "Daily, 5:00–7:30 p.m." },
          { label: "Brain Break", text: "Sun–Thu, starting at 9:00 p.m." },
      ],
      location: [
          { label: "Location", text: "Mather House Dining Hall" },
          { label: "Address", text: "10 Cowperthwaite Street" },
      ],
      restrictions: [
          { text: "No interhouse (incl. Cronkhite) during House special events" },
          { label: "Dinner", text: "Thursday Community Night (Mather only)" },
      ],
      email: "Ds_dunster_mather@calists.harvard.edu",
      phone: "617-496-5521",
      goodToKnow: [],
  },
  {
      name: "Pforzheimer",
      imageSrc: "/images/houses/pforzheimer.jpg",
      hours: [
          { label: "Continental Breakfast", text: "Mon–Sun, 7:30–10:30 a.m." },
          { label: "Lunch", text: "Mon–Fri, 11:30 a.m.–2:00 p.m." },
          { label: "Brunch", text: "Sat & Sun, 11:30 a.m.–2:00 p.m." },
          { label: "Dinner", text: "Daily, 5:00–7:30 p.m." },
          { label: "Brain Break", text: "Sun–Thu, starting at 9:00 p.m." },
      ],
      location: [
          { label: "Location", text: "Pforzheimer House Dining Hall" },
          { label: "Address", text: "Moors Hall, 56 Linnaean Street" },
      ],
      restrictions: [
          { text: "No interhouse (incl. Cronkhite) during House special events" },
      ],
      highlights: [
          { text: "Kosher station" },
      ],
      email: "Ds_cabot_pfoho@calists.harvard.edu",
      phone: "617-495-8630",
      goodToKnow: [],
  },
  {
      name: "Quincy",
      imageSrc: "/images/houses/quincy.jpg",
      hours: [
          { label: "Full Breakfast", text: "Mon–Fri, 7:30–10:30 a.m." },
          { label: "Continental Breakfast", text: "Sat & Sun, 7:30–10:30 a.m." },
          { label: "Lunch", text: "Mon–Fri, 11:30 a.m.–2:00 p.m." },
          { label: "Brunch", text: "Sat & Sun, 11:30 a.m.–2:00 p.m." },
          { label: "Dinner", text: "Daily, 5:00–7:30 p.m." },
          { label: "Brain Break", text: "Sun–Thu, starting at 9:00 p.m." },
      ],
      location: [
          { label: "Location", text: "Quincy Dining Hall" },
          { label: "Address", text: "58 Plympton Street" },
      ],
      restrictions: [
          { text: "No interhouse (incl. Cronkhite) during House special events" },
          { label: "Lunch", text: "+1 with resident; no first-years" },
          { label: "Brunch", text: "No first-years" },
          { label: "Dinner", text: "Thursday Community Night (Quincy only); no first-years" },
      ],
      highlights: [
          { text: "Full breakfast Mon–Fri" },
      ],
      email: "Ds_quincy@calists.harvard.edu",
      phone: "617-495-5536",
      goodToKnow: [],
  },
  {
      name: "Winthrop",
      imageSrc: "/images/houses/winthrop.jpg",
      hours: [
          { label: "Continental Breakfast", text: "Mon–Sun, 7:30–10:30 a.m." },
          { label: "Lunch", text: "Mon–Fri, 11:30 a.m.–2:00 p.m." },
          { label: "Brunch", text: "Sat & Sun, 11:30 a.m.–2:00 p.m." },
          { label: "Dinner", text: "Daily, 5:00–7:30 p.m." },
          { label: "Brain Break", text: "Sun–Thu, starting at 9:00 p.m." },
      ],
      location: [
          { label: "Location", text: "Winthrop House Dining Hall" },
          { label: "Address", text: "Mill Street — enter at Kaneb Courtyard, Gore Hall Entryway G" },
      ],
      restrictions: [
          { text: "No interhouse (incl. Cronkhite) during House special events" },
          { text: "No first-years at lunch, brunch, or dinner" },
          { label: "Dinner", text: "Currier students anytime (no guests); +1 with resident 6–7 p.m.; Thursday Community Night (Winthrop only)" },
      ],
      email: "Ds_lowell_winthrop@calists.harvard.edu",
      phone: "617-495-5889",
      goodToKnow: [],
  },
  {
      name: "Fly-By",
      imageSrc: "/images/houses/flyby.jpg",
      hours: [
          { label: "Mon–Fri", text: "11:00 a.m.–2:30 p.m." },
          { text: "Closed weekends & University holidays" },
          { text: "Open first through last day of classes" },
      ],
      location: [
          { label: "Memorial Hall", text: "45 Quincy St, Cambridge" },
          { label: "Science & Engineering Complex", text: "150 Western Ave, Boston" },
      ],
      email: "",
      phone: "",
      goodToKnow: [
          { text: "To-go sandwiches, salads, soups & snacks" },
          { text: "Unlimited meal plan; no pre-order needed" },
          { text: "Kosher & halal selections" },
      ],
  },
  {
      name: "Hillel",
      imageSrc: "/images/houses/hillel.jpg",
      hours: [
          { label: "Lunch", text: "Sun–Fri, 11:30 a.m.–2:00 p.m.; plus Saturday Shabbat lunch" },
          { label: "Dinner", text: "Sat–Thu, 5:00–7:30 p.m.; plus Friday Shabbat dinner" },
      ],
      location: [
          { label: "Location", text: "Hillel Kosher Kitchen" },
          { label: "Address", text: "52 Mt Auburn Street" },
      ],
      email: "ds_quincy@calists.harvard.edu",
      phone: "617-496-6447",
      goodToKnow: [],
  },
];
