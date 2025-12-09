export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 0.61, 0.36, 1] },
  },
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4, ease: [0.22, 0.61, 0.36, 1] } },
};

export const staggerChildren = (delay = 0.06) => ({
  hidden: {},
  visible: {
    transition: { staggerChildren: delay },
  },
});
