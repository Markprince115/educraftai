'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import axios from 'axios'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { useRouter } from 'next/navigation'
import { Loader2, Eye, EyeOff, User, Mail, Lock } from 'lucide-react'
import useAuthStore from 'store/AuthStore'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import { Poppins } from 'next/font/google'

const poppins = Poppins({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
})

// Form validation schema
const signupSchema = z.object({
  username: z.string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must not exceed 20 characters")
    .regex(/^[a-zA-Z0-9_-]+$/, "Username can only contain letters, numbers, underscores, and hyphens"),
  email: z.string()
    .email("Please enter a valid email"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain uppercase, lowercase and numbers"),
})

const Signup = () => {
  const router = useRouter()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const setAuth = useAuthStore(state => state.setAuth)
  
  const form = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
  })

  const onSubmit = async (data) => {
    setIsLoading(true)
    try {
      const response = await axios.post('/api/auth/signup', data)
      setAuth(response.data.user, response.data.token)
      toast.success("Account created successfully!")
      form.reset()
      router.push('/dashboard')
    } catch (error) {
      toast.error(error?.response?.data?.error || "Failed to create account")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${isDark ? 'bg-neutral-950' : 'bg-gradient-to-br from-gray-50 to-gray-100'}`}>
      <div className={`w-full max-w-md ${isDark ? 'bg-neutral-900' : 'bg-white'} rounded-2xl shadow-xl p-8 border ${isDark ? 'border-neutral-800' : 'border-gray-200'}`}>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Header */}
            <div className='space-y-2 text-center'>
              <h2 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} ${poppins.className}`}>
                Create Account
              </h2>
              <p className={`text-sm ${isDark ? 'text-neutral-400' : 'text-gray-600'} ${poppins.className}`}>
                Sign up to start generating lesson plans and study notes
              </p>
            </div>

            {/* Username Field */}
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={isDark ? 'text-neutral-200' : 'text-gray-700'}>Username</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <User className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${isDark ? 'text-neutral-400' : 'text-gray-400'}`} />
                      <Input 
                        placeholder="Enter username" 
                        className={`pl-10 ${isDark ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-gray-300'}`}
                        {...field} 
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email Field */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={isDark ? 'text-neutral-200' : 'text-gray-700'}>Email</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${isDark ? 'text-neutral-400' : 'text-gray-400'}`} />
                      <Input 
                        type="email" 
                        placeholder="Enter email" 
                        className={`pl-10 ${isDark ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-gray-300'}`}
                        {...field} 
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Password Field */}
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={isDark ? 'text-neutral-200' : 'text-gray-700'}>Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${isDark ? 'text-neutral-400' : 'text-gray-400'}`} />
                      <Input 
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter password" 
                        className={`pl-10 pr-10 ${isDark ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-gray-300'}`}
                        {...field} 
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${isDark ? 'text-neutral-400 hover:text-neutral-200' : 'text-gray-400 hover:text-gray-600'}`}
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Submit Button */}
            <Button 
              type="submit" 
              className={`w-full ${isDark ? 'bg-neutral-700 hover:bg-neutral-600 text-white' : 'bg-neutral-800 hover:bg-neutral-700 text-white'} font-semibold py-6 rounded-lg transition-all duration-300 ${poppins.className}`}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </Button>

            {/* Login Link */}
            <div className="text-center">
              <p className={`text-sm ${isDark ? 'text-neutral-400' : 'text-gray-600'} ${poppins.className}`}>
                Already have an account?{' '}
                <Link 
                  href="/login" 
                  className={`font-semibold hover:underline ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
                >
                  Log in
                </Link>
              </p>
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}

export default Signup