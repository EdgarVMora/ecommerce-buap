import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
  return (
    <div className="mx-auto flex min-h-svh max-w-[430px] flex-col bg-white">
      <main className="flex flex-1 flex-col justify-center px-6">
        <Outlet />
      </main>
    </div>
  )
}
