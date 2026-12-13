/**
 * Меню для /menu и Schema.org Menu.
 * TODO(заказчик): утверждённые позиции, состав, выход и цены. Пока цены не подтверждены,
 * поле price пустое — в вёрстке и разметке оно не выводится.
 */
export type MenuItem = {
  name: string;
  description: string;
  price?: number;
  image?: { src: string; srcSet?: string; width: number; height: number; alt: string };
};

export type MenuSection = { id: string; title: string; items: MenuItem[] };

export const menu: MenuSection[] = [
  {
    id: "grill",
    title: "С гриля",
    items: [
      {
        name: "Ба, мне три!",
        description: "Три котлетки из мраморной говядины на гриле с рисом",
        image: {
          src: "/images/cutlets-full-640.webp",
          srcSet: "/images/cutlets-full-384.webp 384w, /images/cutlets-full-640.webp 640w, /images/cutlets-full-960.webp 960w",
          width: 640,
          height: 754,
          alt: "Три котлетки на гриле на белой тарелке",
        },
      },
      {
        name: "Лосось терияки",
        description: "Филе лосося на гриле с соусом терияки",
        image: {
          src: "/images/salmon-640.webp",
          srcSet: "/images/salmon-384.webp 384w, /images/salmon-640.webp 640w, /images/salmon-960.webp 960w",
          width: 640,
          height: 645,
          alt: "Филе лосося терияки на белой тарелке",
        },
      },
    ],
  },
  {
    id: "bliny",
    title: "Блины",
    items: [
      { name: "Блины со сметаной", description: "Тонкие блины по-бабушкиному" }, // TODO(заказчик)
      { name: "Блины со сгущёнкой", description: "Тонкие блины со сгущённым молоком" }, // TODO(заказчик)
    ],
  },
  {
    id: "drinks",
    title: "Согреться",
    items: [
      { name: "Глинтвейн", description: "Горячий, на красном вине и специях" }, // TODO(заказчик)
      { name: "Чай с облепихой", description: "Алтайская облепиха, мёд, имбирь" }, // TODO(заказчик)
    ],
  },
];
