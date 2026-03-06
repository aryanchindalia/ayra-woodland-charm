import { MessageCircle } from "lucide-react";
import { getWhatsAppGeneral } from "@/data/products";

const WhatsAppFloat = () => {
  return (
    <a
      href={getWhatsAppGeneral()}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-[hsl(142,70%,35%)] text-[hsl(0,0%,100%)] px-5 py-3 rounded-full shadow-lg hover:bg-[hsl(142,70%,30%)] transition-all duration-300 hover:scale-105"
    >
      <MessageCircle size={20} />
      <span className="hidden md:inline font-body text-sm font-medium">Chat with us</span>
    </a>
  );
};

export default WhatsAppFloat;
