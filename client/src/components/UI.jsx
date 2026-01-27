import { motion } from 'framer-motion';

export const AnimatedButton = ({ children, className, ...props }) => (
    <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.95 }}
        className={`transition-colors shadow-lg ${className}`}
        {...props}
    >
        {children}
    </motion.button>
);

export const AnimatedCard = ({ children, className, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.4 }}
        whileHover={{ y: -5, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
        className={`bg-white rounded-xl shadow-md overflow-hidden ${className}`}
    >
        {children}
    </motion.div>
);
