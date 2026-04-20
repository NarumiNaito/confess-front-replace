'use client'

import { motion } from 'framer-motion'
import ProductHero from '@/components/home/top/ProductHero'
import ProductHowItWork from '@/components/home/top/ProductHowItWork'
import ProductCategories from '@/components/home/top/ProductCategories'
import ProductHowItWorks from '@/components/home/top/ProductHowItWorks'
import ProductCTA from '@/components/home/top/ProductCTA'

export default function TopContent() {
  return (
    <>
      <ProductHero />
      <motion.div initial={{ opacity: 0 }} transition={{ duration: 2 }} whileInView={{ opacity: 1 }}>
        <ProductHowItWork />
      </motion.div>
      <motion.div initial={{ opacity: 0 }} transition={{ duration: 2 }} whileInView={{ opacity: 1 }}>
        <ProductCategories />
      </motion.div>
      <motion.div initial={{ opacity: 0 }} transition={{ duration: 2 }} whileInView={{ opacity: 1 }}>
        <ProductHowItWorks />
      </motion.div>
      <motion.div initial={{ opacity: 0 }} transition={{ duration: 2 }} whileInView={{ opacity: 1 }}>
        <ProductCTA />
      </motion.div>
    </>
  )
}
