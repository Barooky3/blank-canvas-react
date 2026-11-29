import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HelpCircle } from 'lucide-react';
import { FaqList } from '@/components/faq/FaqList';

const FAQ = () => {
  const [searchParams] = useSearchParams();
  const openId = searchParams.get('open') ?? undefined;

  return (
    <div className="min-h-screen py-14 md:py-20 bg-background">
      <div className="container">
        <motion.div
          className="max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-10 md:mb-14">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/10 mb-4">
              <HelpCircle className="h-6 w-6 text-accent" />
            </div>
            <h1 className="font-display text-3xl md:text-4xl lg:text-5xl text-foreground mb-3">
              Frequently Asked Questions
            </h1>
            <p className="text-sm text-muted-foreground">
              Everything you need to know about ordering, shipping, and returns.
            </p>
          </div>

          <FaqList variant="page" defaultOpenId={openId} />
        </motion.div>
      </div>
    </div>
  );
};

export default FAQ;
