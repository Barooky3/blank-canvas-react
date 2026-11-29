import { motion } from 'framer-motion';
import { FaqList } from '@/components/faq/FaqList';

export const FAQSection = () => {
  return (
    <section id="faq" className="py-14 md:py-20 bg-background">
      <div className="container">
        <motion.div
          className="max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="font-display text-2xl md:text-3xl lg:text-4xl text-foreground text-center mb-8 md:mb-12">
            Frequently Asked Questions
          </h2>
          <FaqList variant="home" />
        </motion.div>
      </div>
    </section>
  );
};
