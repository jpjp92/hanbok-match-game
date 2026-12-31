import React from 'react';
import { LeaderboardProps } from '../types';
import { useDialog } from '../lib/useDialog';

const Leaderboard: React.FC<LeaderboardProps> = ({ entries, status, onRetry, onClose }) => {
    const dialogRef = useDialog(onClose);

    // Sort priority: 1. Fewest Turns (asc), 2. Fastest Time (asc), 3. Most Recent (desc)
    const sortedEntries = [...entries]
        .sort((a, b) => {
            if (a.turns !== b.turns) return a.turns - b.turns;
            if (a.time !== b.time) return a.time - b.time;
            return b.timestamp - a.timestamp;
        })
        .slice(0, 10); // Top 10

    const getRankIcon = (index: number) => {
        switch (index) {
            case 0: return <span className="text-xl md:text-2xl">🥇</span>;
            case 1: return <span className="text-xl md:text-2xl">🥈</span>;
            case 2: return <span className="text-xl md:text-2xl">🥉</span>;
            default: return <span className="text-k-blue font-bold text-base md:text-lg">{index + 1}</span>;
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fadeIn"
                onClick={onClose}
            ></div>

            {/* 높이는 실제로 보이는 화면(dvh) 기준. 넘치는 순위는 목록만 스크롤 */}
            <div
                ref={dialogRef}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-labelledby="leaderboard-title"
                className="relative outline-none bg-white rounded-2xl md:rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-fadeInUp flex flex-col max-h-[70dvh] md:max-h-[85dvh]"
            >

                {/* Header */}
                <div className="px-4 pt-3 pb-1 md:p-6 md:pb-2 flex items-center justify-between flex-shrink-0">
                    <div className="flex items-center gap-2 md:gap-3">
                        <span aria-hidden="true" className="text-2xl md:text-3xl">🏆</span>
                        <h2 id="leaderboard-title" className="text-xl md:text-3xl font-black text-k-navy font-serif">HALL OF FAME</h2>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="p-2 text-stone-600 hover:text-k-red transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <p className="px-4 md:px-6 pb-2 md:pb-4 text-xs md:text-sm font-sans text-stone-600 flex-shrink-0">
                    Total turns and time for all stages
                </p>

                {/* List Header */}
                <div aria-hidden="true" className="px-4 md:px-6 py-2 grid grid-cols-12 text-[11px] md:text-xs font-bold text-stone-600 uppercase tracking-wider border-b border-stone-100 flex-shrink-0">
                    <div className="col-span-2 text-center">Rank</div>
                    <div className="col-span-6 pl-2">Player</div>
                    <div className="col-span-2 text-center">Moves</div>
                    <div className="col-span-2 text-right">Time</div>
                </div>

                {/* Scrollable List */}
                <div
                    className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 md:px-6 pt-2 pb-6 [mask-image:linear-gradient(to_bottom,black_calc(100%-1.5rem),transparent)]"
                >
                    {status === 'error' && (
                        <div role="alert" className="my-2 p-3 rounded-xl border border-k-red/30 bg-k-red/10 text-center font-sans">
                            <p className="text-sm font-bold text-k-red-dark">Couldn't load the latest records</p>
                            <p className="mt-1 text-xs text-stone-600">
                                {sortedEntries.length > 0
                                    ? 'Showing the last records seen on this device.'
                                    : 'Check your connection and try again.'}
                            </p>
                            <button
                                onClick={onRetry}
                                className="mt-2 px-4 py-2 text-sm bg-white hover:bg-stone-50 text-k-red-dark font-bold rounded-lg border border-k-red/30 transition-colors"
                            >
                                Try Again
                            </button>
                        </div>
                    )}
                    {sortedEntries.length === 0 && status === 'loading' ? (
                        <p role="status" className="flex items-center justify-center h-32 md:h-40 text-sm text-stone-600">
                            Loading records...
                        </p>
                    ) : sortedEntries.length === 0 && status === 'error' ? null : sortedEntries.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-32 md:h-40 text-stone-600">
                            <span className="text-3xl md:text-4xl mb-2 opacity-50">📉</span>
                            <p className="text-sm">No records yet.</p>
                        </div>
                    ) : (
                        <div role="list" className="space-y-1">
                            {sortedEntries.map((entry, index) => (
                                <div
                                    key={entry.id}
                                    role="listitem"
                                    className={`grid grid-cols-12 items-center py-1.5 md:py-3 px-2 rounded-xl border border-transparent hover:bg-stone-50 transition-colors ${index < 3 ? 'bg-yellow-50/50' : ''}`}
                                >
                                    <div className="col-span-2 flex justify-center">
                                        {getRankIcon(index)}
                                    </div>
                                    <div className="col-span-6 pl-2 font-bold text-k-navy truncate text-sm md:text-base">
                                        {entry.name}
                                    </div>
                                    <div className="col-span-2 text-center font-black text-k-blue text-base md:text-lg">
                                        {entry.turns}<span className="sr-only"> moves</span>
                                    </div>
                                    <div className="col-span-2 text-right text-stone-600 font-mono text-xs md:text-sm">
                                        {entry.time}s
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer Action */}
                <div className="px-4 py-3 md:p-6 border-t border-stone-100 bg-white z-10 flex-shrink-0 [@media(max-height:500px)]:hidden">
                    <button
                        onClick={onClose}
                        className="w-full py-2.5 md:py-4 bg-k-blue hover:bg-k-navy text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 uppercase tracking-wide text-sm"
                    >
                        Back to Game
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Leaderboard;