'use client'
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { BookOpen, FileText, Brain, ArrowRight, GraduationCap } from 'lucide-react'
import { useTheme } from 'next-themes'
import { motion, AnimatePresence } from 'framer-motion'
import { Poppins } from 'next/font/google'

const poppins = Poppins({
  weight: ['300', '400', '500', '600', '700', '800'],
  subsets: ['latin'],
  display: 'swap',
})

const FeatureIcon = ({ Icon, label, isActive, onClick, delay = 0 }) => (
  <motion.button
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    onClick={onClick}
    className={`flex flex-col items-center gap-2 p-2 rounded-2xl transition-all duration-300 ${
      isActive
        ? 'bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 border-2 border-blue-500/50 dark:border-blue-400/50'
        : 'bg-white/50 dark:bg-gray-800/50 border-2 border-transparent hover:border-gray-200 dark:hover:border-gray-700'
    }`}
    whileHover={{ scale: 1.05, y: -2 }}
    whileTap={{ scale: 0.98 }}
  >
    <div className={`p-3 rounded-xl ${isActive ? 'bg-neutral-700/10 dark:bg-neutral-600/20' : 'bg-gray-100 dark:bg-gray-700'}`}>
      <Icon className={`w-6 h-6 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'}`} />
    </div>
    <span className={`text-xs font-semibold uppercase tracking-wider ${isActive ? 'text-blue-700 dark:text-blue-300' : 'text-gray-600 dark:text-gray-400'} ${poppins.className}`}>
      {label}
    </span>
  </motion.button>
)

const Hero = () => {
  const { theme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [activeTab, setActiveTab] = useState(0)

  // Avoid hydration mismatches by only reading theme on the client
  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && theme === 'dark'

  const floatingIcons = [
    { id: 'f1', Icon: BookOpen, label: 'Lesson Plans', style: { right: '10%', top: '8%' } },
    { id: 'f2', Icon: FileText, label: 'Study Notes', style: { left: '8%', top: '18%' } },
    { id: 'f3', Icon: GraduationCap, label: 'Activities', style: { right: '6%', bottom: '16%' } },
    { id: 'f4', Icon: Brain, label: 'Assessments', style: { left: '14%', bottom: '8%' } },
  ]

  const tabs = [
    {
      id: 0,
      label: 'Lesson Plans',
      icon: BookOpen,
      content: {
        title: 'Lesson Title: Ecosystems',
        grade: 'Grade: 6',
        objectives: [
          'Identify biotic and abiotic factors',
          'Describe food chains',
          'Explain energy flow in ecosystems'
        ],
        activities: [
          { name: 'Warm-up: Quick concept map', duration: '10 mins' },
          { name: 'Group activity: Build a food chain', duration: '20 mins' },
          { name: 'Assessment: Exit ticket', duration: '5 mins' }
        ]
      }
    },
    {
      id: 1,
      label: 'Study Notes',
      icon: FileText,
      content: {
        title: 'Study Notes: Photosynthesis',
        topic: 'Biology - Plant Processes',
        keyPoints: [
          'Process by which plants convert light energy to chemical energy',
          'Occurs in chloroplasts containing chlorophyll',
          'Produces glucose and oxygen as byproducts',
          'Essential for life on Earth'
        ],
        summary: 'Photosynthesis is the foundation of most life on Earth, converting sunlight into usable energy.'
      }
    },
    {
      id: 2,
      label: 'Activities',
      icon: GraduationCap,
      content: {
        title: 'Interactive Activity: Water Cycle',
        type: 'Hands-on Experiment',
        materials: ['Clear plastic container', 'Water', 'Ice', 'Heat source'],
        steps: [
          'Fill container with warm water',
          'Place ice on top',
          'Observe condensation',
          'Discuss the water cycle process'
        ],
        learningOutcome: 'Students understand evaporation, condensation, and precipitation'
      }
    },
    {
      id: 3,
      label: 'Assessments',
      icon: Brain,
      content: {
        title: 'Assessment: Cell Biology Quiz',
        questions: [
          'What is the function of the mitochondria?',
          'Name three parts of a plant cell',
          'Explain the difference between plant and animal cells'
        ],
        format: 'Multiple Choice & Short Answer',
        duration: '15 minutes',
        difficulty: 'Grade 7 Level'
      }
    }
  ]

  // During SSR and the very first client render, don't depend on theme.
  // This keeps the server and client markup identical and prevents hydration warnings.
  if (!mounted) {
    return (
      <section className="relative overflow-hidden py-20 px-6 sm:px-8 lg:px-16 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="py-16 text-center">
            <h1 className={`text-4xl sm:text-5xl font-semibold text-gray-900 ${poppins.className}`}>
              Loading experience…
            </h1>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className={`relative overflow-hidden py-20 px-6 sm:px-8 lg:px-16 ${isDark ? 'bg-neutral-950' : 'bg-white'}`}>
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-purple-50/50 dark:from-blue-950/20 dark:via-transparent dark:to-purple-950/20 -z-10" />
      {/* Floating explanatory icons (decorative) */}
      <div aria-hidden className="pointer-events-none">
        {floatingIcons.map((f, idx) => (
          <motion.div
            key={f.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: [0, -8, 0] }}
            transition={{ duration: 4, delay: idx * 0.35, repeat: Infinity, repeatType: 'loop' }}
            style={{ position: 'absolute', zIndex: 0, ...f.style }}
            className={`flex items-center gap-3 bg-white/90 dark:bg-gray-900/70 border border-gray-200 dark:border-gray-800 rounded-full px-3 py-2 shadow-xl backdrop-blur-sm`}
          >
            <f.Icon className="w-5 h-5 text-blue-600 dark:text-blue-300" />
            <span className={`text-sm font-medium text-gray-800 dark:text-gray-200 ${poppins.className}`}>{f.label}</span>
          </motion.div>
        ))}
      </div>
      
      <div className="max-w-7xl mx-auto">
        {/* Main Content */}
        {/* AI powered education platform badge with a blue transparent background */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex justify-center items-center mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-700/10 dark:bg-neutral-600/20 border border-neutral-500/20 dark:border-neutral-400/20 backdrop-blur-sm">
            <span className={`text-sm font-semibold text-neutral-700 dark:text-neutral-200 ${poppins.className}`}>
              Powered by Gemini Ai
            </span>
          </div>
        </motion.div>
        <div className="grid grid-cols-1 lg:grid-cols-1 gap-16 items-center mb-16">
          {/* Left Content */}
          <motion.div 
            className="space-y-3"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            {/* Main Heading - Split text style */}
            <motion.h1 
              className={`text-6xl sm:text-7xl lg:text-5xl text-center font-semibold ${isDark ? 'text-white' : 'text-gray-900'} ${poppins.className}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              AI-Powered <span className="bg-gradient-to-r from-amber-900 via-amber-500 to-amber-400 bg-clip-text text-transparent">intelligent</span>
              <br />
              <span className="bg-gradient-to-r from-amber-900 via-amber-600 to-amber-300 bg-clip-text text-transparent">
                modern
              </span>
              {' '} education platform
            </motion.h1>

            {/* Description */}
            <motion.p 
              className={`text-xl sm:text-sm text-neutral-500 dark:text-neutral-300 text-center ${poppins.className}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              EducraftAI helps teachers produce structured lesson plans, study notes, and <br/>engaging classroom activities in seconds — tailored to your curriculum and grade level.
            </motion.p>

            {/* CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="flex justify-center"
            >
              <Link 
                href="/signup" 
                className={`group inline-flex items-center gap-3 px-7 py-3 text-neutral-50 dark:text-neutral-900 rounded-full bg-neutral-700 dark:bg-neutral-50 font-bold text-lg shadow-xl shadow-neutral-500/25 hover:shadow-2xl hover:shadow-blue-500/40 transition-all duration-300 ${poppins.className}`}
              >
                Get started now
                <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          </motion.div>

          {/* Right Content - Tab Cards */}
          <motion.div 
            className="relative"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          >
            {/* Feature Icons Row */}
            <div className="w-full flex items-center justify-center gap-2 mb-8 place-items-center text-center">
              {tabs.map((tab, idx) => (
                <FeatureIcon
                  key={tab.id}
                  Icon={tab.icon}
                  label={tab.label}
                  isActive={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  delay={0.6 + idx * 0.1}
                />
              ))}
            </div>

            {/* Tab Content Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="relative w-full rounded-3xl shadow-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-8 overflow-hidden"
              >
                {/* Card Header */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  </div>
                  <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'} ${poppins.className}`}>
                    {tabs[activeTab].content.title}
                  </h3>
                </div>

                {/* Card Content */}
                <div className={`space-y-4 text-gray-700 dark:text-gray-300 ${poppins.className}`}>
                  {tabs[activeTab].id === 0 && (
                    <>
                      <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">{tabs[activeTab].content.grade}</p>
                      <div>
                        <p className="text-sm font-semibold mb-2">Objectives:</p>
                        <ul className="space-y-1 text-sm">
                          {tabs[activeTab].content.objectives.map((obj, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-blue-600 dark:text-blue-400 mt-1">•</span>
                              <span>{obj}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-sm font-semibold mb-2">Activities:</p>
                        <ul className="space-y-2 text-sm">
                          {tabs[activeTab].content.activities.map((activity, idx) => (
                            <li key={idx} className="flex items-center justify-between">
                              <span>{idx + 1}) {activity.name}</span>
                              <span className="text-gray-500 dark:text-gray-400 text-xs">({activity.duration})</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}

                  {tabs[activeTab].id === 1 && (
                    <>
                      <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">{tabs[activeTab].content.topic}</p>
                      <div>
                        <p className="text-sm font-semibold mb-2">Key Points:</p>
                        <ul className="space-y-2 text-sm">
                          {tabs[activeTab].content.keyPoints.map((point, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-purple-600 dark:text-purple-400 mt-1">•</span>
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <p className="text-sm italic mt-4">{tabs[activeTab].content.summary}</p>
                    </>
                  )}

                  {tabs[activeTab].id === 2 && (
                    <>
                      <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">{tabs[activeTab].content.type}</p>
                      <div>
                        <p className="text-sm font-semibold mb-2">Materials:</p>
                        <p className="text-sm">{tabs[activeTab].content.materials.join(', ')}</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold mb-2">Steps:</p>
                        <ol className="space-y-1 text-sm list-decimal list-inside">
                          {tabs[activeTab].content.steps.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ol>
                      </div>
                      <p className="text-sm mt-4">
                        <span className="font-semibold">Learning Outcome: </span>
                        {tabs[activeTab].content.learningOutcome}
                      </p>
                    </>
                  )}

                  {tabs[activeTab].id === 3 && (
                    <>
                      <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                        {tabs[activeTab].content.format} • {tabs[activeTab].content.duration} • {tabs[activeTab].content.difficulty}
                      </p>
                      <div>
                        <p className="text-sm font-semibold mb-2">Sample Questions:</p>
                        <ul className="space-y-2 text-sm">
                          {tabs[activeTab].content.questions.map((question, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-pink-600 dark:text-pink-400 mt-1">{idx + 1}.</span>
                              <span>{question}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default Hero
