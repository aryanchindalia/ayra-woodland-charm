import productKitchen from "@/assets/product-kitchen.jpg";
import productTrays from "@/assets/product-trays.jpg";
import productDecorCandleStand from "@/assets/product-decor-candle-stand.png";
import productDecorIncenseHolder from "@/assets/product-decor-incense-holder.png";
import productOrganizers from "@/assets/product-organizers.jpg";
import productOrgDining from "@/assets/product-organizer-dining.png";
import productOrgTable from "@/assets/product-organizer-table.png";
import productOrgOfficeDrawer from "@/assets/product-organizer-office-drawer.png";
import productOrgOfficeSlots from "@/assets/product-organizer-office-slots.png";
import productOrgCupStand from "@/assets/product-organizer-cup-stand.png";
import productOrgPenStand from "@/assets/product-organizer-pen-stand.png";
import productOrgPenMinimal from "@/assets/product-organizer-pen-minimal.png";
import productUtility from "@/assets/product-utility.jpg";
import productUtilTissueBox from "@/assets/product-utility-tissue-box.png";
import productUtilTissueStand from "@/assets/product-utility-tissue-stand.png";
import productUtilStorageBox from "@/assets/product-utility-storage-box.png";
import productBar from "@/assets/product-bar.jpg";
import productTraditionalCamel from "@/assets/product-traditional-camel.png";
import productTraditionalBandhej from "@/assets/product-traditional-bandhej.png";
import productTraditionalWedding from "@/assets/product-traditional-wedding.png";
import productPrintedGoldenFloral from "@/assets/product-printed-golden-floral.png";
import productPrintedDarkSeaGreen from "@/assets/product-printed-dark-sea-green.png";
import productPrintedWhiteMulticolor from "@/assets/product-printed-white-multicolor.png";
import productPrintedPurple from "@/assets/product-printed-purple.png";
import productChaklaBelan from "@/assets/product-chakla-belan.jpg";
import productChopperRect from "@/assets/product-chopper-rect.jpg";
import productOvalChopper from "@/assets/product-oval-chopper.jpg";
import productCupsTray from "@/assets/product-cups-tray.jpg";
import productStorageJars from "@/assets/product-storage-jars.jpg";
import productTrivet from "@/assets/product-trivet.jpg";
import productTrayExquisite from "@/assets/product-tray-exquisite.jpg";
import productTrayBluePottery from "@/assets/product-tray-blue-pottery.jpg";
import productTrayDualTone from "@/assets/product-tray-dual-tone.png";
import productTrayElegant from "@/assets/product-tray-elegant.png";
import productTrayOval from "@/assets/product-tray-oval.png";
import productTrayApple from "@/assets/product-tray-apple.png";
import productTableLampL1 from "@/assets/product-table-lamp-l1.png";
import productTableLampL2 from "@/assets/product-table-lamp-l2.png";
import productTableLampL3 from "@/assets/product-table-lamp-l3.png";
import productTableLampL4 from "@/assets/product-table-lamp-l4.png";
import productTableLampL5 from "@/assets/product-table-lamp-l5.png";
import productTableLampL6 from "@/assets/product-table-lamp-l6.png";
import productTableLampL7 from "@/assets/product-table-lamp-l7.png";
import productTableLampL8 from "@/assets/product-table-lamp-l8.png";
import productTableLampL9 from "@/assets/product-table-lamp-l9.png";

export type Product = {
  id: string;
  name: string;
  description: string;
  material: string;
  category: string;
  image: string;
};

export const categories = [
  "All",
  "Table Lamps",
  "Kitchen Essentials",
  "Wooden Trays",
  "Home Decor",
  "Organizers",
  "Utility Products",
  "Bar Accessories",
  "Printed Series Trays",
  "Traditional Series Trays",
];

export const products: Product[] = [
  // Kitchen
  { id: "k1", name: "Rectangular Wooden Chopper Board", description: "Expertly crafted natural wood chopper board with an ergonomic handle cut, designed to enhance functionality while adding elegance to your kitchen.", material: "Natural Wood", category: "Kitchen Essentials", image: productChopperRect },
  { id: "k2", name: "Oval Wooden Chopper Board", description: "A stylish oval wooden cutting board combining elegance and practicality, perfect for culinary enthusiasts and home chefs.", material: "Natural Wood", category: "Kitchen Essentials", image: productOvalChopper },
  { id: "k3", name: "Wooden Rolling Pin & Board Set", description: "Premium Sheesham wood chakla belan set with smooth polished surface ensuring effortless rolling and traditional cooking convenience.", material: "Sheesham Wood", category: "Kitchen Essentials", image: productChaklaBelan },
  { id: "k4", name: "Wooden Storage Jars", description: "Elegant wooden storage jars crafted from natural wood, ideal for storing kitchen essentials while adding rustic charm.", material: "Natural Wood", category: "Kitchen Essentials", image: productStorageJars },
  { id: "k5", name: "Wooden Cups & Tray Set", description: "Beautiful wooden tray and cup set crafted from sustainable wood, blending rustic aesthetics with modern elegance.", material: "Natural Wood", category: "Kitchen Essentials", image: productCupsTray },
  { id: "k6", name: "Blue Pottery Trivet", description: "Circular wooden trivet featuring handcrafted blue pottery tile inlay, protecting surfaces while adding artistic flair.", material: "Wood + Blue Pottery Tile", category: "Kitchen Essentials", image: productTrivet },

  // Trays
  { id: "t1", name: "Exquisite Wooden Tray Set", description: "Natural wooden tray set showcasing rich wood grains, combining timeless beauty with functional serving design.", material: "Natural Wood", category: "Wooden Trays", image: productTrayExquisite },
  { id: "t2", name: "Blue Pottery Wooden Tray", description: "Elegant tray combining natural wood with handcrafted blue pottery tiles, creating a beautiful serving piece.", material: "Wood + Blue Pottery", category: "Wooden Trays", image: productTrayBluePottery },
  { id: "t3", name: "Classic Wooden Tray", description: "Handcrafted tray made from Sheesham creating striking dual-tone contrast.", material: "Sheesham", category: "Wooden Trays", image: productTrayDualTone },
  { id: "t4", name: "Elegant Wooden Tray", description: "Round serving tray made from sheesham wood with smooth finish and built-in handles for easy serving.", material: "Sheesham Wood", category: "Wooden Trays", image: productTrayElegant },
  { id: "t5", name: "Oval Wooden Tray / Platter", description: "Elegant oval wooden tray designed for serving or decorative display.", material: "Natural Wood", category: "Wooden Trays", image: productTrayOval },
  { id: "t6", name: "Apple Tray / Platter", description: "Handcrafted apple-shaped wooden tray ideal for snacks, decor, or small item organization.", material: "Natural Wood", category: "Wooden Trays", image: productTrayApple },

  // Decor
  { id: "d1", name: "Wooden Candle Stand Set", description: "Handcrafted 3-piece carved wooden candle stands that add warmth and sophistication to any space.", material: "Solid Wood", category: "Home Decor", image: productDecorCandleStand },
  { id: "d2", name: "Wooden Incense & Dhoop Holder", description: "Elegant handcrafted wooden incense holder designed for safe and stylish aromatic experiences.", material: "Natural Wood", category: "Home Decor", image: productDecorIncenseHolder },

  // Organizers
  { id: "o1", name: "Dining Table Organizer", description: "Handcrafted Sheesham wood dining organizer designed to keep essentials tidy with rustic elegance.", material: "Sheesham Wood", category: "Organizers", image: productOrgDining },
  { id: "o2", name: "Wooden Table Organizer", description: "Versatile wooden organizer designed to declutter essentials while adding natural warmth.", material: "Natural Wood", category: "Organizers", image: productOrgTable },
  { id: "o3", name: "Office Organizer with Drawer", description: "Desk organizer featuring compartments for stationery and a sliding drawer for improved organization.", material: "Sheesham Wood", category: "Organizers", image: productOrgOfficeDrawer },
  { id: "o4", name: "Office Organizer with Slots", description: "Compact organizer designed with ventilated slots for holding remote controls, phones, and stationery.", material: "Sheesham Wood", category: "Organizers", image: productOrgOfficeSlots },
  { id: "o5", name: "Cup Plate Stand", description: "Wooden stand with angled slots for organizing cups and plates elegantly.", material: "Natural Wood", category: "Organizers", image: productOrgCupStand },
  { id: "o6", name: "Wooden Pen Stand", description: "Modern slatted wooden pen stand combining traditional craftsmanship with contemporary design.", material: "Sheesham Wood", category: "Organizers", image: productOrgPenStand },
  { id: "o7", name: "Minimal Wooden Pen Stand", description: "Minimal pen stand with elegant cut-out slots designed for stylish desk organization.", material: "Natural Wood", category: "Organizers", image: productOrgPenMinimal },

  // Utility
  { id: "u1", name: "Wooden Tissue Paper Box", description: "Sleek handcrafted wooden tissue box that enhances interior decor with natural elegance.", material: "Sheesham Wood", category: "Utility Products", image: productUtilTissueBox },
  { id: "u2", name: "Wooden Tissue Paper Stand", description: "Elegant tissue holder inspired by vintage post barrier designs, perfect for desks or entryways.", material: "Sheesham Wood", category: "Utility Products", image: productUtilTissueStand },
  { id: "u3", name: "Round Lid Storage Box", description: "Elegant wooden container featuring checkered wood pattern and a round lid with metal knob.", material: "Mixed Wood", category: "Utility Products", image: productUtilStorageBox },

  // Bar
  { id: "b1", name: "Wooden Shot Glass Stand", description: "Elegant wooden stand designed to showcase shot glasses while adding sophistication to your bar.", material: "Natural Wood", category: "Bar Accessories", image: productBar },

  // Traditional
  { id: "tr1", name: "Camel Print Tray", description: "Traditional Rajasthani camel print wooden serving tray, blending heritage art with functional design.", material: "Wood + Traditional Prints", category: "Traditional Series Trays", image: productTraditionalCamel },
  { id: "tr2", name: "Bandhej Print Tray", description: "Vibrant Bandhej pattern printed wooden tray celebrating traditional Indian tie-dye artistry.", material: "Wood + Traditional Prints", category: "Traditional Series Trays", image: productTraditionalBandhej },
  { id: "tr3", name: "Traditional Wedding Print Tray", description: "Festive wedding-themed printed wooden tray perfect for celebrations and gifting.", material: "Wood + Traditional Prints", category: "Traditional Series Trays", image: productTraditionalWedding },

  // Printed
  { id: "p1", name: "Golden Floral Print Tray", description: "Elegant golden floral pattern printed on premium wood, creating a luxurious serving piece.", material: "Wood + Decorative Prints", category: "Printed Series Trays", image: productPrintedGoldenFloral },
  { id: "p2", name: "Dark Sea Green Print Tray", description: "Soothing dark sea green printed wooden tray with intricate floral motifs.", material: "Wood + Decorative Prints", category: "Printed Series Trays", image: productPrintedDarkSeaGreen },
  { id: "p3", name: "White Multicolor Print Tray", description: "Vibrant multicolor floral design on a white base wooden tray for cheerful serving.", material: "Wood + Decorative Prints", category: "Printed Series Trays", image: productPrintedWhiteMulticolor },
  { id: "p4", name: "Purple Print Tray", description: "Rich purple printed wooden tray with ornate patterns for a regal serving experience.", material: "Wood + Decorative Prints", category: "Printed Series Trays", image: productPrintedPurple },

  // Table Lamps
  { id: "l1", name: "The Ember Arch", description: "A minimalist fusion of reclaimed wood and industrial warmth, designed to cast the perfect glow on your brightest ideas.", material: "Wood + Edison Bulb", category: "Table Lamps", image: productTableLampL1 },
  { id: "l2", name: "The Luminous Lattice", description: "A handcrafted wooden beacon that transforms light into art through its architectural slatted design.", material: "Wood + Slatted Shade", category: "Table Lamps", image: productTableLampL2 },
  { id: "l3", name: "The Woven Weaver", description: "An elegant blend of mid-century cane textures and rich wood, casting a soft, dappled glow across your desk.", material: "Wood + Cane Weave", category: "Table Lamps", image: productTableLampL3 },
  { id: "l4", name: "The Jute Junction", description: "A rustic-chic accent featuring hand-wrapped jute twine that grounds your decor with an earthy, artisanal touch.", material: "Wood + Jute Twine", category: "Table Lamps", image: productTableLampL4 },
  { id: "l5", name: "The Jaali Jewel", description: "An intricate decorative masterpiece that uses traditional floral fretwork to transform light into a mesmerizing pattern of shadows.", material: "Wood + Jaali Panel", category: "Table Lamps", image: productTableLampL5 },
  { id: "l6", name: "The Glow Weave", description: "Artisanal hand-woven rattan meets a circular solid wood base to create a cozy, modern ambiance for any room.", material: "Wood + Hand-Woven Rattan", category: "Table Lamps", image: productTableLampL6 },
  { id: "l7", name: "The Azure Prism", description: "A bold contemporary accent featuring a vibrant blue geometric cutout that projects sharp, modern shadows across your space.", material: "Wood + Geometric Accent Panel", category: "Table Lamps", image: productTableLampL7 },
  { id: "l8", name: "The Timber Tesla", description: "A gravity-defying industrial statement piece that pairs a suspended Edison bulb with a bold, architectural wooden frame.", material: "Wood + Edison Bulb", category: "Table Lamps", image: productTableLampL8 },
  { id: "l9", name: "The Rattan Radiance", description: "A cozy bedside companion featuring a cylindrical hand-woven rattan shade supported by a sturdy, cross-base wooden frame.", material: "Wood + Hand-Woven Rattan", category: "Table Lamps", image: productTableLampL9 },
];

export const WHATSAPP_NUMBER = "916377853655";

export const getWhatsAppLink = (productName: string) => {
  const message = encodeURIComponent(
    `Hello AYRA™,\nI would like to order the following product:\n\nProduct Name: ${productName}\nQuantity:\nCity:\n\nPlease share price and delivery details.`
  );
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
};

export const getWhatsAppQuoteLink = () => {
  const message = encodeURIComponent(
    `Hello AYRA™,\nI would like a quote for a corporate order.\n\nProducts:\nQuantity:\nCity:\n\nPlease share price and delivery details.`
  );
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
};

export const getWhatsAppGeneral = () => {
  return `https://wa.me/${WHATSAPP_NUMBER}`;
};
