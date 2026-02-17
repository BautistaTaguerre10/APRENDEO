export default function DocumentLoading() {
    return (
        <div className="h-[100dvh] flex flex-col bg-white animate-pulse">
            {/* Document Header Skeleton */}
            <div className="bg-white border-b border-slate-200 px-3 md:px-6 py-2 md:py-3">
                <div className="flex items-center justify-between gap-2">
                    {/* Left: Back + Title */}
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                        <div className="w-8 h-8 bg-slate-100 rounded" />
                        <div className="h-6 w-48 bg-slate-200 rounded-lg" />
                    </div>
                    {/* Right: Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                        <div className="w-8 h-8 bg-slate-100 rounded" />
                        <div className="w-8 h-8 bg-slate-100 rounded" />
                        <div className="w-8 h-8 bg-slate-100 rounded" />
                    </div>
                </div>
            </div>

            {/* Editor Skeleton */}
            <div className="flex-1 bg-slate-50/30 flex justify-center overflow-hidden">
                <div className="w-full max-w-3xl px-4 md:px-8 py-6 md:py-10 space-y-4">
                    {/* Toolbar skeleton */}
                    <div className="flex gap-1 mb-6">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="w-8 h-8 bg-slate-200 rounded" />
                        ))}
                    </div>
                    {/* Text lines skeleton */}
                    <div className="h-6 w-3/4 bg-slate-200 rounded" />
                    <div className="h-4 w-full bg-slate-100 rounded" />
                    <div className="h-4 w-full bg-slate-100 rounded" />
                    <div className="h-4 w-5/6 bg-slate-100 rounded" />
                    <div className="h-4 w-0 bg-transparent" />
                    <div className="h-4 w-full bg-slate-100 rounded" />
                    <div className="h-4 w-4/5 bg-slate-100 rounded" />
                    <div className="h-4 w-full bg-slate-100 rounded" />
                    <div className="h-4 w-2/3 bg-slate-100 rounded" />
                    <div className="h-4 w-0 bg-transparent" />
                    <div className="h-5 w-1/2 bg-slate-200 rounded" />
                    <div className="h-4 w-full bg-slate-100 rounded" />
                    <div className="h-4 w-5/6 bg-slate-100 rounded" />
                </div>
            </div>
        </div>
    )
}
