'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const [error, setError] = useState('')
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    setError('')
    const result = await signIn('credentials', {
      username: data.username,
      password: data.password,
      redirect: false,
    })

    if (result?.error) {
      setError('Invalid credentials')
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-blue-50 animate-gradient-x">
      <div className="max-w-md w-full space-y-8 p-8 bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl border animate-fadeInUp">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center shadow-lg animate-spin-slow">
            <svg className="h-8 w-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7h18" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3" />
            </svg>
          </div>
          <h2 className="mt-6 text-center text-3xl font-bold bg-gradient-to-r from-gray-900 via-gray-700 to-indigo-900 bg-clip-text text-transparent drop-shadow-lg animate-fadeIn">
            Shop Management
          </h2>
          <p className="mt-2 text-sm text-gray-600 font-medium animate-fadeIn delay-200">Welcome back! Please sign in to your dashboard</p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="sr-only">
                Username
              </label>
              <input
                {...register('username')}
                id="username"
                name="username"
                type="text"
                required
                className="relative block w-full px-4 py-4 rounded-2xl border-2 border-gray-200 bg-white/50 backdrop-blur-sm placeholder-gray-500 text-gray-900 focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-200/50 transition-all duration-500 hover:border-indigo-300 hover:shadow-md shadow-sm animate-slideUp delay-300"
                placeholder="Username"
              />
              {errors.username && (
                <p className="text-red-500 text-xs mt-1 animate-shake">{errors.username.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                {...register('password')}
                id="password"
                name="password"
                type="password"
                required
                className="relative block w-full px-4 py-4 rounded-2xl border-2 border-gray-200 bg-white/50 backdrop-blur-sm placeholder-gray-500 text-gray-900 focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-200/50 transition-all duration-500 hover:border-indigo-300 hover:shadow-md shadow-sm animate-slideUp delay-400"
                placeholder="Password"
              />
              {errors.password && (
                <p className="text-red-500 text-xs mt-1 animate-shake">{errors.password.message}</p>
              )}
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm text-center animate-shake">
              {error}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative w-full flex items-center justify-center py-4 px-8 border border-transparent text-sm font-bold rounded-2xl text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/50 shadow-xl hover:shadow-2xl active:scale-[0.98] transition-all duration-300 animate-pulse-slow delay-500 hover:animate-none"
            >
              <svg className={`mr-2 h-5 w-5 transition-transform duration-300 ${isSubmitting ? 'animate-spin' : 'group-hover:translate-x-1'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14" />
              </svg>
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

