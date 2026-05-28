import { Outlet } from 'react-router-dom'

const VIDEO_URL = 'https://res.cloudinary.com/de8o6u3zw/video/upload/v1779966054/download_rtfvzc.mp4'

export function AuthLayout() {
  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src={VIDEO_URL} type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-black/40" />

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 shadow-lg mb-4">
            <span className="text-white font-bold text-2xl">E</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Expense Tracker</h1>
          <p className="text-white/70 mt-1">Track and settle shared expenses easily</p>
        </div>

        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 shadow-2xl shadow-black/20">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
