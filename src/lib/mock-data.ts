import type { PortfolioData } from "@/types/portfolio";

export const mockPortfolioData: PortfolioData = {
  globalSettings: {
    profileImageUrl: "",
    profileImageAlt: "Portrait profile photo",
    completedProjectsMeter: 8,
    meterAutoSync: false,
    socialLinks: {
      x: "https://x.com/",
      github: "https://github.com/",
      linkedin: "https://linkedin.com/",
      extra: [],
    },
  },
  categories: {
    web: [
      { id: "web-1", division: "web", name: "Online Business", order: 1, visible: true },
      { id: "web-2", division: "web", name: "Tech-related", order: 2, visible: true },
      { id: "web-3", division: "web", name: "Travel Agencies", order: 3, visible: true },
      { id: "web-4", division: "web", name: "Transport Agencies", order: 4, visible: true },
      { id: "web-5", division: "web", name: "Hotel-related", order: 5, visible: true },
    ],
    erp_pos: [
      { id: "erp-1", division: "erp_pos", name: "Manufacturing & Inventory", order: 1, visible: true },
      { id: "erp-2", division: "erp_pos", name: "Retail POS", order: 2, visible: true },
    ],
  },
  projects: [
    {
      id: "proj-web-1",
      division: "web",
      category: "Tech-related",
      name: "Electrical Engineering Company Website",
      companyName: "Sample Electrical Engineering Co.",
      ceoNames: [],
      description:
        "Fast, mobile-friendly business website showcasing engineering services, project portfolio, and direct client inquiry flows.",
      media: {
        images: [],
        videoUrl: "",
        galleryUrl: "",
      },
      liveDemoUrl: "",
      featuredHomeSlot: 1,
      published: true,
      order: 1,
    },
    {
      id: "proj-erp-1",
      division: "erp_pos",
      category: "Manufacturing & Inventory",
      name: "Incense Management Agency ERP System",
      companyName: "Sample Incense Management Agency",
      ceoNames: [],
      description:
        "Custom ERP platform replacing manual notebooks and spreadsheets with inventory tracking, billing, and daily operational dashboards.",
      media: {
        images: [],
        videoUrl: "",
        galleryUrl: "",
      },
      liveDemoUrl: "",
      featuredHomeSlot: 2,
      published: true,
      order: 1,
    },
  ],
};
