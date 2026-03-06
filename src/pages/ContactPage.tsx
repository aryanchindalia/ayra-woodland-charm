import { motion } from "framer-motion";
import { MessageCircle, Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getWhatsAppGeneral } from "@/data/products";

const ContactPage = () => {
  return (
    <div className="pt-20 md:pt-24">
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <p className="font-body text-xs tracking-[0.3em] uppercase text-copper mb-4">Get in Touch</p>
            <h1 className="font-heading text-4xl md:text-6xl font-bold text-foreground">Contact & Order</h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              {/* WhatsApp */}
              <div className="flex items-start gap-4">
                <Phone size={20} className="text-copper mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-heading text-xl font-semibold text-foreground mb-1">WhatsApp Orders</h3>
                  <p className="font-body text-muted-foreground mb-3">+91 6377853655</p>
                  <Button variant="whatsapp" size="default" asChild>
                    <a href={getWhatsAppGeneral()} target="_blank" rel="noopener noreferrer">
                      <MessageCircle size={16} />
                      Order via WhatsApp
                    </a>
                  </Button>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-4">
                <Mail size={20} className="text-copper mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-heading text-xl font-semibold text-foreground mb-1">Email</h3>
                  <a href="mailto:ayrathewoodenstudio@gmail.com" className="font-body text-muted-foreground hover:text-copper transition-colors">
                    ayrathewoodenstudio@gmail.com
                  </a>
                </div>
              </div>
            </motion.div>

            {/* Locations */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              <div className="flex items-start gap-4">
                <MapPin size={20} className="text-copper mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-1">Store</h3>
                  <p className="font-body text-sm text-muted-foreground leading-relaxed">
                    Hotel Highway Haveli NH-52<br />
                    Jaipur-Bikaner Bypass Rd Tiraha<br />
                    Bhadhadar-332315, Rajasthan
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MapPin size={20} className="text-copper mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-1">Head Office</h3>
                  <p className="font-body text-sm text-muted-foreground leading-relaxed">
                    3rd Floor, Ganpati Plaza<br />
                    Near Ghantaghar, Sardarshahr – 331403<br />
                    District Churu, Rajasthan
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MapPin size={20} className="text-copper mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-1">Branch Office</h3>
                  <p className="font-body text-sm text-muted-foreground leading-relaxed">
                    Office 314, Okay Plus Spaces<br />
                    Malviya Nagar Industrial Area<br />
                    Jaipur – 302017, Rajasthan
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
