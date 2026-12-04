import { Star, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import ScrollReveal from "./ui/ScrollReveal";

import kachoriImg from "../../assets/kachori-sabzi.jpg";
import paanImg from "../../assets/banarasi-paan.jpg";
import malaiyyoImg from "../../assets/malaiyyo.jpg";
import pahalwanLassiImg from "../../assets/lassi.jpg";
// import baatichokhaImg from "../../assets/baatichokha.avif";
import tamatarchaatImg from "../../assets/tamatarchaat.jpg";

const foods = [
  {
    name: "Kachori Sabzi",
    image: kachoriImg,
    description:
      "Crispy deep-fried kachori served with spicy potato curry and tangy chutney. The ultimate Banarasi breakfast staple loved by locals and tourists alike.",
    bestAt: "Kachori Gali, Vishwanath Lane",
    bestAtLocation:
      "https://maps.google.com/?q=Kachori+Gali+Vishwanath+Lane+Varanasi",
    rating: 4.8,
  },
  {
    name: "Banarasi Paan",
    image: paanImg,
    description:
      "A legendary betel leaf preparation filled with gulkand, fennel seeds, and special ingredients. A refreshing post-meal tradition of Varanasi.",
    bestAt: "Keshav Tambul Bhandar, Godowlia",
    bestAtLocation:
      "https://maps.google.com/?q=Keshav+Tambul+Bhandar+Godowlia+Varanasi",
    rating: 4.9,
  },
  {
    name: "Malaiyyo",
    image: malaiyyoImg,
    description:
      "A winter-only delicacy — light, frothy milk foam topped with saffron, pistachios, and cardamom. Collected at dawn and sold before sunrise disappears.",
    bestAt: "Chowk area, early morning vendors",
    bestAtLocation: "https://maps.google.com/?q=Chowk+Varanasi",
    rating: 4.7,
  },
  {
    name: "Tamatar Chaat",
    image: tamatarchaatImg,
    description:
      "A signature Varanasi specialty made with mashed potatoes, tangy tomatoes, green peas, Indian spices, and generous helpings of ghee, served hot in a clay kulhad.",
    bestAt: "Kashi Chat Bhandar, Godowlia",
    bestAtLocation: "https://maps.app.goo.gl/G8PknPCpiB3PGYeq9",
    rating: 4.8,
  },
  {
    name: "Pahalwan Lassi",
    image: pahalwanLassiImg,
    description:
      "Thick, hand-churned yogurt topped with a heavy layer of fresh malai and dry fruits. A refreshing and indulgent drink to beat the heat of Varanasi.",
    bestAt: " Pehalwan Lassi Shop Ravidas Gate, lanka",
    bestAtLocation: "https://maps.app.goo.gl/G8PknPCpiB3PGYeq9",
    rating: 4.8,
  },
  //  {
  //   name: "Baati Chokha",
  //   image: baatiChokhaImg,
  //   description:
  //     "A rustic Purvanchal and Bihari specialty of wheat-flour balls (baati) baked over wood or coal fire, served with a spiced mashed mixture (chokha) of roasted eggplant, tomato, and potato, all drenched in desi ghee.",
  //   bestAt: " Baati chokha Restaurant",
  //   bestAtLocation: "https://maps.app.goo.gl/XZzQH1WF2v4mWfTU6",
  //   rating: 4.8,
  // },
];

const FoodSection = () => {
  return (
    <section
      id="food"
      className="py-20 md:py-28 bg-gradient-warm relative overflow-hidden"
    >
      <div className="absolute top-20 left-[50%] translate-x-[-50%] w-82 h-32 rounded-full bg-linear-to-r from-orange-500/50 to-orange-200/50 blur-[60px]" />

      <div className="container mx-auto px-4 relative">
        <ScrollReveal>
          <div className="text-center mb-12">
            <p className="font-sans text-sm tracking-[0.2em] uppercase text-amber-400 font-bold mb-2">
              Taste
            </p>
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
              Famous Varanasi Food
            </h2>
            <div className="w-20 h-1 bg-orange-500/80 rounded-full mx-auto mb-4" />
            <p className="font-sans text-gray-500 max-w-xl mx-auto">
              No trip is complete without savoring the iconic flavors of Banaras
              - from street-side kachoris to the legendary paan.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {foods.map((food, i) => (
            <ScrollReveal key={food.name} delay={i * 0.15}>
              <motion.div
                whileHover={{ y: -8, rotateY: 2 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="bg-white/60 rounded-lg overflow-hidden shadow-gray-400 shadow-lg hover:shadow-xl hover:shadow-gray-600 transition-shadow duration-300"
              >
                <div className="relative h-60 overflow-hidden">
                  <motion.img
                    src={food.image}
                    alt={food.name}
                    className="w-full h-full object-cover"
                    whileHover={{ scale: 1.06 }}
                    transition={{ duration: 0.5 }}
                    loading="lazy"
                  />
                </div>
                <div className="p-6 text-red-800 border-4 border-t-0">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-sans text-xl font-semibold text-foreground">
                      {food.name}
                    </h3>
                    <motion.div
                      className="flex items-center gap-1 text-orange-400"
                      whileHover={{ scale: 1.2 }}
                    >
                      <Star size={16} fill="currentColor" />
                      <span className="font-sans text-sm font-semibold text-foreground">
                        {food.rating}
                      </span>
                    </motion.div>
                  </div>
                  <p className="font-sans text-sm text-gray-700 mb-4">
                    {food.description}
                  </p>
                  <div className="flex w-[80%] items-center gap-2 text-sm font-sans text-white bg-orange-500/70 p-3 rounded-full cursor-pointer shadow-black hover:shadow-inner transition-shadow duration-300">
                    <MapPin size={14} />
                    <button className="font-medium cursor-pointer">
                      <a href={food.bestAtLocation}>{food.bestAt}</a>
                    </button>
                  </div>
                </div>
              </motion.div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FoodSection;