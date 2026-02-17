export default function ZoneLoading() {
    return (
        <div className="min-h-screen bg-background animate-pulse">
            {/* Zone Header Skeleton */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-3 md:py-5">
                    {/* Back button */}
                    <div className="flex items-center gap-1.5 mb-3">
                        <div className="w-4 h-4 bg-slate-200 rounded" />
                        <div className="w-12 h-4 bg-slate-200 rounded" />
                    </div>
                    {/* Title row */}
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                            <div className="h-7 w-48 bg-slate-200 rounded-lg" />
                            <div className="h-4 w-72 bg-slate-100 rounded mt-2" />
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                            <div className="w-8 h-8 bg-slate-100 rounded-full" />
                            <div className="w-8 h-8 bg-slate-100 rounded-full" />
                        </div>
                    </div>
                    {/* Button skeleton */}
                    <div className="h-10 w-full md:w-44 bg-slate-200 rounded-xl mt-4" />
                </div>
            </div>

            {/* Content Skeleton */}
            <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-8">
                {/* Search bar skeleton */}
                <div className="h-10 w-full max-w-md bg-slate-100 rounded-xl mb-5" />

                {/* Document cards skeleton grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="bg-white border border-slate-100 rounded-2xl p-4 flex flex-col gap-3">
                            {/* Badge */}
                            <div className="h-5 w-16 bg-slate-100 rounded-md" />
                            {/* Title */}
                            <div className="h-5 w-3/4 bg-slate-200 rounded" />
                            {/* Footer */}
                            <div className="flex items-center gap-3 mt-auto">
                                <div className="h-3 w-20 bg-slate-100 rounded" />
                                <div className="h-3 w-24 bg-slate-100 rounded" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
