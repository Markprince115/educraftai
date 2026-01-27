'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { motion, AnimatePresence } from 'framer-motion'
import { Poppins } from 'next/font/google'
import { BookOpen, FileText, Loader2, LogOut, Moon, Sun, Sparkles } from 'lucide-react'
import useAuthStore from 'store/AuthStore'
import axios from 'axios'
import { toast } from 'sonner'
import Link from 'next/link'

const poppins = Poppins({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
})

const Dashboard = () => {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const isDark = theme === 'dark'
  const user = useAuthStore(state => state.user)
  const token = useAuthStore(state => state.token)
  const logout = useAuthStore(state => state.logout)
  const [activeTab, setActiveTab] = useState('study-notes')
  const [isGenerating, setIsGenerating] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    topic: '',
    studentClass: '',
    classLevel: '',
  })

  // Generated content state
  const [generatedContent, setGeneratedContent] = useState(null)

  useEffect(() => {
    setMounted(true)
    // Check if user is authenticated
    if (!user || !token) {
      router.push('/login')
    }
  }, [user, token, router])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleGenerate = async () => {
    if (!formData.topic || !formData.studentClass || !formData.classLevel) {
      toast.error('Please fill in all fields')
      return
    }

    setIsGenerating(true)
    try {
      // TODO: Replace with actual API endpoint
      const endpoint = activeTab === 'study-notes' 
        ? '/api/generate/study-notes' 
        : '/api/generate/lesson-plan'
      
      const response = await axios.post(
        endpoint,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setGeneratedContent(response.data.content)
      toast.success(`${activeTab === 'study-notes' ? 'Study notes' : 'Lesson plan'} generated successfully!`)
    } catch (error) {
      toast.error(error?.response?.data?.error || 'Failed to generate content')
      console.error('Generation error:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleLogout = () => {
    logout()
    router.push('/login')
    toast.success('Logged out successfully')
  }

  if (!mounted) {
    return null
  }

  return (
    <div className={`min-h-screen ${isDark ? 'bg-neutral-950' : 'bg-gray-50'}`}>
      {/* Header */}
      <header className={`border-b ${isDark ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Sparkles className={`w-8 h-8 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
              <h1 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} ${poppins.className}`}>
                EducraftAI Dashboard
              </h1>
            </div>
            <div className="flex items-center gap-4">
              {/* Theme Toggle */}
              <button
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-neutral-800 text-neutral-300' : 'hover:bg-gray-100 text-gray-600'}`}
                aria-label="Toggle theme"
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              {/* User Info */}
              <span className={`text-sm ${isDark ? 'text-neutral-300' : 'text-gray-700'} ${poppins.className}`}>
                {user?.username}
              </span>
              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${isDark ? 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'} ${poppins.className}`}
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Switcher */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab('study-notes')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${poppins.className} ${
              activeTab === 'study-notes'
                ? isDark
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/50'
                  : 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : isDark
                  ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <FileText className="w-5 h-5" />
            Study Notes
          </button>
          <button
            onClick={() => setActiveTab('lesson-plan')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${poppins.className} ${
              activeTab === 'lesson-plan'
                ? isDark
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/50'
                  : 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : isDark
                  ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            Lesson Plan
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`rounded-2xl shadow-xl p-6 ${isDark ? 'bg-neutral-900 border border-neutral-800' : 'bg-white border border-gray-200'}`}
          >
            <h2 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'} ${poppins.className}`}>
              Generate {activeTab === 'study-notes' ? 'Study Notes' : 'Lesson Plan'}
            </h2>

            <div className="space-y-4">
              {/* Topic Field */}
              <div>
                <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-neutral-200' : 'text-gray-700'} ${poppins.className}`}>
                  Topic
                </label>
                <input
                  type="text"
                  name="topic"
                  value={formData.topic}
                  onChange={handleInputChange}
                  placeholder="e.g., Photosynthesis, World War II, Algebra"
                  className={`w-full px-4 py-3 rounded-lg border transition-colors ${poppins.className} ${
                    isDark
                      ? 'bg-neutral-800 border-neutral-700 text-white placeholder-neutral-500 focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>

              {/* Student Class Field */}
              <div>
                <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-neutral-200' : 'text-gray-700'} ${poppins.className}`}>
                  Student Class
                </label>
                <input
                  type="text"
                  name="studentClass"
                  value={formData.studentClass}
                  onChange={handleInputChange}
                  placeholder="e.g., Grade 6, Class 10, Year 3"
                  className={`w-full px-4 py-3 rounded-lg border transition-colors ${poppins.className} ${
                    isDark
                      ? 'bg-neutral-800 border-neutral-700 text-white placeholder-neutral-500 focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
              </div>

              {/* Class Level Field */}
              <div>
                <label className={`block text-sm font-semibold mb-2 ${isDark ? 'text-neutral-200' : 'text-gray-700'} ${poppins.className}`}>
                  Class Level
                </label>
                <select
                  name="classLevel"
                  value={formData.classLevel}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 rounded-lg border transition-colors ${poppins.className} ${
                    isDark
                      ? 'bg-neutral-800 border-neutral-700 text-white focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                >
                  <option value="">Select level</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className={`w-full py-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${poppins.className} ${
                  isGenerating
                    ? 'bg-gray-400 cursor-not-allowed'
                    : isDark
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/50 hover:shadow-xl'
                      : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/30 hover:shadow-xl'
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate {activeTab === 'study-notes' ? 'Study Notes' : 'Lesson Plan'}
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* Generated Content Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`rounded-2xl shadow-xl p-6 ${isDark ? 'bg-neutral-900 border border-neutral-800' : 'bg-white border border-gray-200'}`}
          >
            <h2 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'} ${poppins.className}`}>
              Generated Content
            </h2>

            <AnimatePresence mode="wait">
              {generatedContent ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`rounded-lg p-4 max-h-[600px] overflow-y-auto ${isDark ? 'bg-neutral-800' : 'bg-gray-50'}`}
                >
                  <pre className={`whitespace-pre-wrap text-sm ${isDark ? 'text-neutral-200' : 'text-gray-800'} ${poppins.className}`}>
                    {generatedContent}
                  </pre>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`flex items-center justify-center h-64 rounded-lg ${isDark ? 'bg-neutral-800 border-2 border-dashed border-neutral-700' : 'bg-gray-50 border-2 border-dashed border-gray-300'}`}
                >
                  <p className={`text-center ${isDark ? 'text-neutral-400' : 'text-gray-400'} ${poppins.className}`}>
                    Generated content will appear here
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </main>
    </div>
  )
}

export default Dashboard
