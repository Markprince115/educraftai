"use client"

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import useAuthStore from '../../../store/AuthStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Loader2, Eye, EyeOff, User, Lock } from 'lucide-react'
import axios from 'axios'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import { Poppins } from 'next/font/google'

const poppins = Poppins({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
})

// Login form schema - using username instead of email
const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
})

const Login = () => {
  const router = useRouter()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const setAuth = useAuthStore(state => state.setAuth)
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: ''
    }
  })

  const onSubmit = async (data) => {
    setIsLoading(true)
    try {
      const response = await axios.post('/api/auth/login', data)
      setAuth(response.data.user, response.data.token)
      // ensure axios sends the token for subsequent requests (client instance)
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`
      // set cookie so server-side middleware can read the token
      if (typeof document !== 'undefined') {
        document.cookie = `auth-token=${response.data.token}; path=/; max-age=${7 * 24 * 60 * 60}; samesite=Lax`
      }
      toast.success('Logged in successfully')
      router.push('/dashboard')
    } catch (error) {
      toast.error(error?.response?.data?.error || 'Failed to login')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${isDark ? 'bg-neutral-950' : 'bg-gradient-to-br from-gray-50 to-gray-100'}`}>
      <div className={`w-full max-w-md ${isDark ? 'bg-neutral-900' : 'bg-white'} rounded-2xl shadow-xl p-8 border ${isDark ? 'border-neutral-800' : 'border-gray-200'}`}>
        <Form {...form}>
          <form className="space-y-6">
            {/* Header */}
            <div className='space-y-2 text-center'>
              <h2 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} ${poppins.className}`}>
                Welcome Back
              </h2>
              <p className={`text-sm ${isDark ? 'text-neutral-400' : 'text-gray-600'} ${poppins.className}`}>
                Sign in to your EducraftAI account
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
                        placeholder="Enter your password" 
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

            {/* Forgot Password Link */}
            <div className="flex justify-end">
              <Link 
                href="/forgot-password" 
                className={`text-sm ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'} ${poppins.className}`}
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <Button 
              type="submit" 
              className={`w-full ${isDark ? 'bg-neutral-700 hover:bg-neutral-600 text-white' : 'bg-neutral-800 hover:bg-neutral-700 text-white'} font-semibold py-6 rounded-lg transition-all duration-300 ${poppins.className}`}
              disabled={isLoading}
              onClick={() => form.handleSubmit(onSubmit)()}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Button>

            {/* Signup Link */}
            <div className="text-center">
              <p className={`text-sm ${isDark ? 'text-neutral-400' : 'text-gray-600'} ${poppins.className}`}>
                Don't have an account?{' '}
                <Link 
                  href="/signup" 
                  className={`font-semibold hover:underline ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
                >
                  Sign Up
                </Link>
              </p>
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}

export default Login