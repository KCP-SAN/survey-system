export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0D0D0D] via-[#1a1a2e] to-[#16213e] relative overflow-hidden">
      {/* 青い光彩効果 */}
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/20 blur-3xl rounded-full" />
      <div className="absolute top-0 left-0 w-64 h-64 bg-blue-500/10 blur-3xl rounded-full" />

      <div className="relative z-10 w-full max-w-md px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">
            アンケートシステム
          </h1>
          <p className="text-sm text-gray-400 mt-2">
            社内アンケート管理
          </p>
        </div>
        {children}
      </div>
    </div>
  )
}
