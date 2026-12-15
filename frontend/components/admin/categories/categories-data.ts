export type Category = {
  id: number;
  name: string;
  description: string;
  productCount: number;
  image: string;
};

export const initialCategories: Category[] = [
  {
    id: 1,
    name: "أجهزة القياس والتشخيص",
    description: "أجهزة الضغط، السكر، الحرارة، والأكسجين",
    productCount: 48,
    image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c",
  },
  {
    id: 2,
    name: "مستلزمات الوقاية والتعقيم",
    description: "قفازات طبية، كمامات، ومعقمات سريرية",
    productCount: 64,
    image: "https://images.unsplash.com/photo-1583947215259-38e31be8751f",
  },
  {
    id: 3,
    name: "الإسعافات الأولية والطوارئ",
    description: "حقائب الطوارئ، الضمادات، وأدوات الجروح",
    productCount: 35,
    image: "https://images.unsplash.com/photo-1615486511484-92e172cc4fe0",
  },
];
