'use client'
import React from 'react'
import Link from 'next/link'
import { BookOpen, FileText, Zap, Sparkles, Brain, Rocket, ArrowRight } from 'lucide-react'
import { useTheme } from 'next-themes'
import { motion } from 'framer-motion'
import { Poppins } from 'next/font/google'

const poppins = Poppins({
  weight: ['300', '400', '500', '600', '700', '800'],
  subsets: ['latin'],
  display: 'swap',
})

const FloatingIcon = ({ Icon, label, style, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay }}
    className={`absolute flex items-center space-x-2 p-3 rounded-xl shadow-xl backdrop-blur-md bg-white/80 dark:bg-gray-800/80 border border-gray-200/50 dark:border-gray-700/50 text-sm ${style}`}
    whileHover={{ scale: 1.05, y: -5 }}
    aria-hidden
  >
    <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
    <span className={`font-medium text-gray-800 dark:text-gray-100 ${poppins.className}`}>{label}</span>
  </motion.div>
)

const FloatingGradient = ({ style, delay = 0, size = 'w-96 h-96' }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ 
      opacity: [0.3, 0.5, 0.3],
      scale: [1, 1.1, 1],
      x: [0, 30, 0],
      y: [0, -30, 0],
    }}
    transition={{ 
      duration: 8,
      repeat: Infinity,
      delay,
      ease: "easeInOut"
    }}
    className={`absolute ${size} rounded-full blur-3xl ${style} -z-10`}
    aria-hidden
  />
)

const GridLines = () => (
  <div className="absolute inset-0 overflow-hidden -z-10" aria-hidden>
    <div className="absolute inset-0" style={{
      backgroundImage: `
        linear-gradient(to right, rgba(148, 163, 184, 0.1) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(148, 163, 184, 0.1) 1px, transparent 1px)
      `,
      backgroundSize: '40px 40px',
    }} />
  </div>
)

const Hero = () => {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <section className={`relative overflow-hidden py-24 px-6 sm:px-8 lg:px-16 min-h-[90vh] flex items-center ${isDark ? 'bg-gray-950' : 'bg-white'} -z-10`}>
      {/* Grid Lines Background */}
      <GridLines />

      {/* Floating Blurred Gradients */}
      <FloatingGradient 
        style="bg-blue-500/20 dark:bg-blue-500/10 top-20 left-10" 
        delay={0}
        size="w-[500px] h-[500px]"
      />
      <FloatingGradient 
        style="bg-purple-500/20 dark:bg-purple-500/10 top-40 right-20" 
        delay={2}
        size="w-[400px] h-[400px]"
      />
      <FloatingGradient 
        style="bg-pink-500/20 dark:bg-pink-500/10 bottom-20 left-1/3" 
        delay={4}
        size="w-[450px] h-[450px]"
      />
      <FloatingGradient 
        style="bg-cyan-500/20 dark:bg-cyan-500/10 bottom-40 right-1/4" 
        delay={1}
        size="w-[350px] h-[350px]"
      />

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
        {/* Left Content */}
        <motion.div 
          className="space-y-8"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 dark:border-purple-500/20 backdrop-blur-sm"
          >
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className={`text-sm font-medium text-blue-700 dark:text-blue-300 ${poppins.className}`}>
              AI-Powered Education Platform
            </span>
          </motion.div>

          {/* Main Heading */}
          <motion.h1 
            className={`text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight ${isDark ? 'text-white' : 'text-gray-900'} ${poppins.className}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            Generate lesson{' '}
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              study notes
            </span>{' '}
            and lesson plans for educators
          </motion.h1>

          {/* Description */}
          <motion.p 
            className={`text-xl text-gray-600 dark:text-gray-300 max-w-xl leading-relaxed ${poppins.className}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            EducraftAI helps teachers produce structured lesson plans, study notes, and engaging classroom activities in seconds — tailored to your curriculum and grade level.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div 
            className="flex items-center gap-4 flex-wrap"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <Link 
              href="/signup" 
              className={`group inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-semibold shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/40 transition-all duration-300 ${poppins.className}`}
            >
              Get started for free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link 
              href="/pricing" 
              className={`px-6 py-4 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors ${poppins.className}`}
            >
              See pricing
            </Link>
          </motion.div>

          {/* Feature Tags */}
          <motion.div 
            className="flex flex-wrap gap-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            {[
              { icon: Brain, text: 'AI-powered templates' },
              { icon: Zap, text: 'Customizable outputs' },
              { icon: Rocket, text: 'Curriculum-aligned' }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.7 + idx * 0.1 }}
                whileHover={{ scale: 1.05, y: -2 }}
                className="inline-flex items-center gap-2 bg-white/60 dark:bg-gray-800/60 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/50 px-4 py-2.5 rounded-lg shadow-sm hover:shadow-md transition-all"
              >
                <feature.icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className={`text-sm font-medium text-gray-700 dark:text-gray-300 ${poppins.className}`}>
                  {feature.text}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Right Content - Visual */}
        <motion.div 
          className="relative flex items-center justify-center"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
        >
          {/* Main Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            whileHover={{ scale: 1.02, y: -5 }}
            className="relative w-full max-w-md aspect-video rounded-2xl shadow-2xl bg-gradient-to-br from-white/90 to-gray-50/90 dark:from-gray-800/90 dark:to-gray-900/90 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 p-8"
          >
            <div className="h-full w-full flex flex-col justify-center items-start space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <h3 className={`text-lg font-semibold text-gray-900 dark:text-white ml-2 ${poppins.className}`}>
                  Sample output
                </h3>
              </div>
              <pre className={`mt-2 w-full bg-gray-900/5 dark:bg-white/5 p-5 rounded-lg text-sm text-gray-800 dark:text-gray-200 overflow-auto font-mono border border-gray-200/30 dark:border-gray-700/30 ${poppins.className}`}>
                {`Lesson Title: Ecosystems
                Grade: 6
                Objectives:
                - Identify biotic and abiotic factors
                - Describe food chains

                Activities:
                1) Warm-up: Quick concept map (10 mins)
                2) Group activity: Build a food chain (20 mins)
                3) Assessment: Exit ticket (5 mins)`}
              </pre>
            </div>
          </motion.div>

          {/* Floating Icons with Animation */}
          <FloatingIcon 
            Icon={BookOpen} 
            label="Lesson Plans" 
            style="-left-12 top-6 transform rotate-3" 
            delay={0.8}
          />
          <FloatingIcon 
            Icon={FileText} 
            label="Study Notes" 
            style="-right-12 bottom-6 transform -rotate-6" 
            delay={1.0}
          />
          <FloatingIcon 
            Icon={Zap} 
            label="Fast Generation" 
            style="left-8 bottom-20 transform rotate-6" 
            delay={1.2}
          />
        </motion.div>
      </div>
    </section>
  )
}

export default Hero
