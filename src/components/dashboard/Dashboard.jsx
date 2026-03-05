'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { motion, AnimatePresence } from 'framer-motion'
import { Poppins } from 'next/font/google'
import {
  BookOpen, FileText, Loader2, LogOut, Moon, Sun,
  Sparkles, Copy, Check, GraduationCap, ChevronRight,
  ClipboardList, BookMarked
} from 'lucide-react'
import useAuthStore from 'store/AuthStore'
import { toast } from 'sonner'

const poppins = Poppins({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
})

// ─── Reusable field components ───────────────────────────────────────────────

const Field = ({ label, required, hint, children }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between">
      <label className="text-xs font-600 uppercase tracking-widest opacity-60">
        {label}
        {required && <span className="ml-1 text-rose-400">*</span>}
      </label>
      {hint && <span className="text-xs opacity-40">{hint}</span>}
    </div>
    {children}
  </div>
)

const inputCls = (dark) =>
  `w-full px-4 py-3 rounded-xl text-sm border outline-none transition-all duration-200 ${
    dark
      ? 'bg-white/5 border-white/10 text-white placeholder-white/30 focus:border-indigo-400 focus:bg-white/8'
      : 'bg-black/3 border-black/10 text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:bg-white'
  } focus:ring-2 focus:ring-indigo-500/20`

// ─── Markdown-ish renderer (keeps it simple without react-markdown dep) ──────
const ResultDisplay = ({ content, dark }) => {
  if (!content) return null
  const lines = content.split('\n')
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (line.startsWith('# '))
          return <h1 key={i} className={`text-lg font-bold mt-4 mb-2 ${dark ? 'text-white' : 'text-gray-900'}`}>{line.slice(2)}</h1>
        if (line.startsWith('## '))
          return <h2 key={i} className={`text-base font-semibold mt-3 mb-1 ${dark ? 'text-indigo-300' : 'text-indigo-700'}`}>{line.slice(3)}</h2>
        if (line.startsWith('### '))
          return <h3 key={i} className={`text-sm font-semibold mt-2 ${dark ? 'text-white/80' : 'text-gray-800'}`}>{line.slice(4)}</h3>
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <div key={i} className="flex gap-2 items-start">
              <span className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${dark ? 'bg-indigo-400' : 'bg-indigo-500'}`} />
              <span className={`text-sm leading-relaxed ${dark ? 'text-white/75' : 'text-gray-700'}`}>{line.slice(2)}</span>
            </div>
          )
        if (/^\d+\./.test(line))
          return <p key={i} className={`text-sm leading-relaxed pl-1 ${dark ? 'text-white/75' : 'text-gray-700'}`}>{line}</p>
        if (line.startsWith('**') && line.endsWith('**'))
          return <p key={i} className={`text-sm font-semibold ${dark ? 'text-white/90' : 'text-gray-800'}`}>{line.slice(2, -2)}</p>
        if (line.trim() === '')
          return <div key={i} className="h-2" />
        return <p key={i} className={`text-sm leading-relaxed ${dark ? 'text-white/70' : 'text-gray-700'}`}>{line}</p>
      })}
    </div>
  )
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const dark = theme === 'dark'
  const user = useAuthStore(s => s.user)
  const token = useAuthStore(s => s.token)
  const logout = useAuthStore(s => s.logout)

  const [mounted, setMounted] = useState(false)
  const [activeTab, setActiveTab] = useState('study-notes')
  const [copied, setCopied] = useState(false)
  const outputRef = useRef(null)

  // ── Study Notes state ──
  const [topic, setTopic] = useState('')
  const [studentClass, setStudentClass] = useState('')
  const [studyClassLevel, setStudyClassLevel] = useState('')
  const [studyNotesResult, setStudyNotesResult] = useState('')
  const [isGeneratingNotes, setIsGeneratingNotes] = useState(false)

  // ── Lesson Plan state ──
  const [lessonTopic, setLessonTopic] = useState('')
  const [gradeLevel, setGradeLevel] = useState('')
  const [duration, setDuration] = useState('')
  const [objectives, setObjectives] = useState('')
  const [lessonPlanResult, setLessonPlanResult] = useState('')
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (!user || !token) router.push('/login')
  }, [user, token, router])

  const handleLogout = () => {
    logout()
    router.push('/login')
    toast.success('Logged out successfully')
  }

  const handleCopy = () => {
    const text = activeTab === 'study-notes' ? studyNotesResult : lessonPlanResult
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopied(true)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  // ── Generate Study Notes ──────────────────────────────────────────────────
  const generateStudyNotes = async () => {
    if (!topic || !studentClass) {
      toast.error('Topic and Student Class are required')
      return
    }
    setIsGeneratingNotes(true)
    setStudyNotesResult('')
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          type: 'studyNote',
          subject: topic,
          gradeLevel: studentClass,
          topic,
          classLevel: studyClassLevel,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || `Error ${res.status}`)
      const content = data.generation?.generatedContent || data.generatedContent || data.content || ''
      setStudyNotesResult(content)
      toast.success('Study notes ready!')
      setTimeout(() => outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
    } catch (err) {
      toast.error(err.message || 'Failed to generate study notes')
    } finally {
      setIsGeneratingNotes(false)
    }
  }

  // ── Generate Lesson Plan ──────────────────────────────────────────────────
  // BUG FIX 1: All toast calls use sonner's toast.error() — was using shadcn toast({...}) which silently failed
  // BUG FIX 2: gradeLevel sent as top-level field — matches what the API route reads
  const generateLessonPlan = async () => {
    if (!lessonTopic || !gradeLevel || !duration) {
      toast.error('Topic, Grade Level, and Duration are required') // BUG FIX 1
      return
    }
    setIsGeneratingPlan(true)
    setLessonPlanResult('')
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          type: 'lessonPlan',
          subject: lessonTopic,
          gradeLevel,           // BUG FIX 2: top-level, not inside options
          options: { duration, objectives },
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Failed to generate lesson plan')
      const content = data.generation?.generatedContent || data.generatedContent || ''
      setLessonPlanResult(content)
      toast.success('Lesson plan ready!')
      setTimeout(() => outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Please try again.') // BUG FIX 1
    } finally {
      setIsGeneratingPlan(false)
    }
  }

  if (!mounted) return null

  const isStudy = activeTab === 'study-notes'
  const isGenerating = isStudy ? isGeneratingNotes : isGeneratingPlan
  const result = isStudy ? studyNotesResult : lessonPlanResult

  const surface = dark
    ? 'bg-[#0f0f13] border-white/[0.07]'
    : 'bg-white border-black/[0.07]'

  const muted = dark ? 'text-white/40' : 'text-gray-400'

  return (
    <div className={`min-h-screen ${poppins.className} ${dark ? 'bg-[#080810] text-white' : 'bg-[#f4f4f8] text-gray-900'}`}>

      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className={`absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full blur-[120px] opacity-20 ${dark ? 'bg-indigo-600' : 'bg-indigo-300'}`} />
        <div className={`absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full blur-[120px] opacity-15 ${dark ? 'bg-violet-600' : 'bg-violet-200'}`} />
      </div>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-xl ${dark ? 'bg-[#080810]/80 border-white/[0.06]' : 'bg-[#f4f4f8]/80 border-black/[0.06]'}`}>
        <div className="max-w-6xl mx-auto px-5 h-[60px] flex items-center justify-between">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${dark ? 'bg-indigo-500/20' : 'bg-indigo-100'}`}>
              <GraduationCap className={`w-4 h-4 ${dark ? 'text-indigo-400' : 'text-indigo-600'}`} />
            </div>
            <span className={`font-semibold text-sm tracking-tight ${dark ? 'text-white' : 'text-gray-900'}`}>
              EducraftAI
            </span>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTheme(dark ? 'light' : 'dark')}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${dark ? 'hover:bg-white/8 text-white/50 hover:text-white/80' : 'hover:bg-black/5 text-gray-400 hover:text-gray-700'}`}
            >
              {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium ${dark ? 'bg-white/6 text-white/60' : 'bg-black/5 text-gray-500'}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              {user?.username}
            </div>

            <button
              onClick={handleLogout}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${dark ? 'hover:bg-white/8 text-white/50 hover:text-white/80' : 'hover:bg-black/5 text-gray-400 hover:text-gray-700'}`}
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* ── Main ───────────────────────────────────────────────────────────── */}
      <main className="relative max-w-6xl mx-auto px-5 py-10">

        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <p className={`text-xs font-semibold uppercase tracking-widest mb-2 ${dark ? 'text-indigo-400' : 'text-indigo-500'}`}>
            AI Content Generator
          </p>
          <h1 className={`text-3xl font-bold tracking-tight ${dark ? 'text-white' : 'text-gray-900'}`}>
            What are you creating today?
          </h1>
          <p className={`mt-2 text-sm ${muted}`}>
            Generate study notes for students or structured lesson plans for educators — powered by Gemini AI.
          </p>
        </motion.div>

        {/* ── Tab pills ────────────────────────────────────────────────────── */}
        <div className="flex gap-2 mb-8">
          {[
            { id: 'study-notes', label: 'Study Notes', Icon: BookMarked, desc: 'For students' },
            { id: 'lesson-plan', label: 'Lesson Plan',  Icon: ClipboardList, desc: 'For educators' },
          ].map(({ id, label, Icon, desc }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`group relative flex items-center gap-3 px-5 py-3 rounded-2xl border text-sm font-medium transition-all duration-200 ${
                activeTab === id
                  ? dark
                    ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300'
                    : 'bg-indigo-50 border-indigo-200 text-indigo-700'
                  : dark
                    ? 'bg-white/4 border-white/8 text-white/50 hover:bg-white/7 hover:text-white/70'
                    : 'bg-white border-black/8 text-gray-500 hover:bg-gray-50 hover:text-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
              <span className={`text-xs hidden sm:inline ${activeTab === id ? 'opacity-60' : 'opacity-40'}`}>
                — {desc}
              </span>
              {activeTab === id && (
                <motion.div
                  layoutId="tab-indicator"
                  className={`absolute inset-0 rounded-2xl -z-10 ${dark ? 'bg-indigo-500/10' : 'bg-indigo-50'}`}
                />
              )}
            </button>
          ))}
        </div>

        {/* ── Two-column layout ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-6 items-start">

          {/* ── Form card ──────────────────────────────────────────────────── */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25 }}
            className={`rounded-2xl border p-6 shadow-sm ${surface}`}
          >
            {/* Card header */}
            <div className="flex items-center gap-3 mb-7 pb-5 border-b border-current/5" style={{ borderColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${dark ? 'bg-indigo-500/15' : 'bg-indigo-100'}`}>
                {isStudy
                  ? <FileText className={`w-4 h-4 ${dark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                  : <BookOpen className={`w-4 h-4 ${dark ? 'text-indigo-400' : 'text-indigo-600'}`} />}
              </div>
              <div>
                <p className={`text-sm font-semibold ${dark ? 'text-white' : 'text-gray-900'}`}>
                  {isStudy ? 'Study Notes' : 'Lesson Plan'}
                </p>
                <p className={`text-xs ${muted}`}>
                  {isStudy ? 'Fill in subject details below' : 'Define your lesson parameters'}
                </p>
              </div>
            </div>

            <div className={`space-y-5 text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>
              <AnimatePresence mode="wait">
                {isStudy ? (
                  <motion.div key="study" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                    <Field label="Topic" required>
                      <input
                        type="text" value={topic}
                        onChange={e => setTopic(e.target.value)}
                        placeholder="e.g. Photosynthesis, World War II, Algebra"
                        className={inputCls(dark)}
                      />
                    </Field>
                    <Field label="Student Class" required>
                      <input
                        type="text" value={studentClass}
                        onChange={e => setStudentClass(e.target.value)}
                        placeholder="e.g. Grade 6, Class 10, Year 3"
                        className={inputCls(dark)}
                      />
                    </Field>
                    <Field label="Difficulty Level" hint="optional">
                      <select
                        value={studyClassLevel}
                        onChange={e => setStudyClassLevel(e.target.value)}
                        className={inputCls(dark)}
                      >
                        <option value="">Select level…</option>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </Field>
                  </motion.div>
                ) : (
                  <motion.div key="lesson" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                    <Field label="Topic" required>
                      <input
                        type="text" value={lessonTopic}
                        onChange={e => setLessonTopic(e.target.value)}
                        placeholder="e.g. Photosynthesis, World War II, Algebra"
                        className={inputCls(dark)}
                      />
                    </Field>
                    <Field label="Grade Level" required>
                      <input
                        type="text" value={gradeLevel}
                        onChange={e => setGradeLevel(e.target.value)}
                        placeholder="e.g. Grade 6, Class 10, Year 3"
                        className={inputCls(dark)}
                      />
                    </Field>
                    <Field label="Duration" required hint="minutes">
                      <input
                        type="number" value={duration} min="1"
                        onChange={e => setDuration(e.target.value)}
                        placeholder="e.g. 45"
                        className={inputCls(dark)}
                      />
                    </Field>
                    <Field label="Learning Objectives" hint="optional">
                      <textarea
                        value={objectives}
                        onChange={e => setObjectives(e.target.value)}
                        placeholder="e.g. Understand cell division; Identify mitosis stages"
                        rows={3}
                        className={`${inputCls(dark)} resize-none`}
                      />
                    </Field>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Generate button */}
              <button
                onClick={isStudy ? generateStudyNotes : generateLessonPlan}
                disabled={isGenerating}
                className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                  isGenerating
                    ? dark ? 'bg-white/8 text-white/30 cursor-not-allowed' : 'bg-black/5 text-gray-300 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/40'
                }`}
              >
                {isGenerating ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Generating…</>
                ) : (
                  <><Sparkles className="w-4 h-4" /> Generate {isStudy ? 'Study Notes' : 'Lesson Plan'}</>
                )}
              </button>
            </div>
          </motion.div>

          {/* ── Output card ────────────────────────────────────────────────── */}
          <motion.div
            ref={outputRef}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: 0.05 }}
            className={`rounded-2xl border shadow-sm flex flex-col min-h-[480px] ${surface}`}
          >
            {/* Output header */}
            <div className="flex items-center justify-between px-6 py-4 border-b"
              style={{ borderColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }}>
              <div className="flex items-center gap-2">
                <Sparkles className={`w-4 h-4 ${dark ? 'text-indigo-400' : 'text-indigo-500'}`} />
                <span className={`text-sm font-semibold ${dark ? 'text-white' : 'text-gray-900'}`}>
                  Generated Output
                </span>
                {result && (
                  <span className={`text-xs px-2 py-0.5 rounded-full ${dark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-600'}`}>
                    Ready
                  </span>
                )}
              </div>
              {result && (
                <button
                  onClick={handleCopy}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    dark ? 'bg-white/6 hover:bg-white/10 text-white/60 hover:text-white/80' : 'bg-black/5 hover:bg-black/8 text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {copied ? <><Check className="w-3 h-3 text-emerald-400" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy</>}
                </button>
              )}
            </div>

            {/* Output body */}
            <div className="flex-1 p-6 overflow-y-auto max-h-[640px]">
              <AnimatePresence mode="wait">
                {isGenerating ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center h-full gap-4 py-16"
                  >
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${dark ? 'bg-indigo-500/15' : 'bg-indigo-50'}`}>
                      <Loader2 className={`w-5 h-5 animate-spin ${dark ? 'text-indigo-400' : 'text-indigo-500'}`} />
                    </div>
                    <div className="text-center">
                      <p className={`text-sm font-medium ${dark ? 'text-white/70' : 'text-gray-600'}`}>
                        Generating your {isStudy ? 'study notes' : 'lesson plan'}…
                      </p>
                      <p className={`text-xs mt-1 ${muted}`}>This usually takes a few seconds</p>
                    </div>
                    {/* Animated dots */}
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map(i => (
                        <motion.div
                          key={i}
                          animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
                          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                          className={`w-1.5 h-1.5 rounded-full ${dark ? 'bg-indigo-400' : 'bg-indigo-500'}`}
                        />
                      ))}
                    </div>
                  </motion.div>
                ) : result ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <ResultDisplay content={result} dark={dark} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center h-full py-16 gap-4"
                  >
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border-2 border-dashed ${dark ? 'border-white/10' : 'border-gray-200'}`}>
                      <ChevronRight className={`w-6 h-6 ${muted}`} />
                    </div>
                    <div className="text-center">
                      <p className={`text-sm font-medium ${dark ? 'text-white/50' : 'text-gray-400'}`}>
                        Your content will appear here
                      </p>
                      <p className={`text-xs mt-1 ${muted}`}>
                        Fill in the form and hit Generate
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

        </div>
      </main>
    </div>
  )
}