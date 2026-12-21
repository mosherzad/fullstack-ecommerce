export type Category = {
  id: number;
  name: string;
  slug: string;
  image: string;
};

export const categories: Category[] = [
  {
    id: 1,
    name: "الأجهزة الطبية",
    slug: "medical-devices",
    image:
      "https://statics.docmorris.de/static/produkte/H0CWVP3N/docmorris/ps420r/iea-medical-oberarm-blutdruckmessgeraet-pulsoximet-H0CWVP3N-default-1776155461251045.jpg",
  },
  {
    id: 2,
    name: "مستلزمات الوقاية",
    slug: "protective-supplies",
    image:
      "https://img.pikbest.com/photo/20251004/personal-protective-equipment-kit-featuring-masks-and-blue-gloves-for-health-safety_11915855.jpg%21sw800",
  },
  {
    id: 3,
    name: "الإسعافات الأولية",
    slug: "first-aid",
    image:
      "https://image.made-in-china.com/2f0j00uRUkyFIhZopO/OEM-Trousse-De-Premier-Soin-Service-Entretien-Convenient-Medical-Emergency-Kit-First-Aid-Kit-with-Whole-Medical-Tools.jpg",
  },
  {
    id: 4,
    name: "مستلزمات طبية",
    slug: "medical-supplies",
    image:
      "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=600&q=80",
  },
  {
    id: 5,
    name: "أجهزة مراقبة الصحة",
    slug: "health-monitoring",
    image:
      "https://statics.docmorris.de/static/produkte/H0CWVP3N/docmorris/ps420r/iea-medical-oberarm-blutdruckmessgeraet-pulsoximet-H0CWVP3N-default-1776155461251045.jpg",
  },
  {
    id: 6,
    name: "المختبرات والتحاليل",
    slug: "laboratory",
    image:
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=600&q=80",
  },
];
