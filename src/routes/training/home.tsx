import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/training/home')({
    component: RouteComponent,
})

function RouteComponent() {
    return <ExerciseTracker />
}

import { useState, useEffect, FC } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Exercise {
    id: number;
    name: string;
    sets: number;
    reps: number;
    weight: number;
    completedSets: number;
}

interface SetSquaresProps {
    total: number;
    completed: number;
    onToggle: (index: number) => void;
}

interface AddExerciseModalProps {
    onAdd: (exercise: Exercise) => void;
    onClose: () => void;
}

type StatItem = {
    val: number | string;
    key: string;
};

type FieldConfig = {
    label: string;
    val: string;
    set: (v: string) => void;
    type: "text" | "number";
    placeholder: string;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const WORKOUT_LABEL = "CHEST / TRICEPS — WORKOUT B";

// YouTube video IDs for the motivational clip carousel
const VIDEOS: { id: string; title: string }[] = [
    { id: "LqGY7SC-Sqw", title: "JUST DO IT — GYM MOTIVATION" },
    { id: "1FPCD6Rwquc", title: "FEEL THE POWER — GYM MOTIVATION" },
    { id: "HnoPHqrdXQ8", title: "I'M ALONE — GYM MOTIVATION" },
];

const initialExercises: Exercise[] = [
    { id: 1, name: "BENCH PRESS", sets: 3, reps: 8, weight: 185, completedSets: 3 },
    { id: 2, name: "SKULL CRUSHERS", sets: 3, reps: 10, weight: 75, completedSets: 2 },
    { id: 3, name: "CABLE FLYES", sets: 3, reps: 12, weight: 40, completedSets: 0 },
    { id: 4, name: "DIP MACHINE", sets: 3, reps: 10, weight: 110, completedSets: 0 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function padTime(n: number): string {
    return String(n).padStart(2, "0");
}

function formatElapsed(seconds: number): string {
    return `${padTime(Math.floor(seconds / 60))}:${padTime(seconds % 60)}`;
}

// ─── SetSquares ───────────────────────────────────────────────────────────────

const SetSquares: FC<SetSquaresProps> = ({ total, completed, onToggle }) => (
    <div className="flex gap-1">
        {Array.from({ length: total }).map((_, i) => (
            <button
                key={i}
                onClick={() => onToggle(i)}
                aria-label={`Set ${i + 1} ${i < completed ? "complete" : "incomplete"}`}
                className={[
                    "w-3 h-3 border transition-colors duration-150",
                    i < completed
                        ? "bg-black border-black"
                        : "bg-white border-gray-400 hover:border-black",
                ].join(" ")}
            />
        ))}
    </div>
);

// ─── VideoPlayer ──────────────────────────────────────────────────────────────

const VideoPlayer: FC = () => {
    const [activeIdx, setActiveIdx] = useState<number>(0);
    const video = VIDEOS[activeIdx];

    // YouTube nocookie embed — autoplay=0 so user initiates play
    const embedSrc =
        `https://www.youtube-nocookie.com/embed/${video.id}` +
        `?rel=0&modestbranding=1&color=white`;

    return (
        <div className="w-full bg-black" style={{ height: 236 }}>
            {/* Grid registration marks */}
            <div className="relative w-full h-full">
                {/* Actual iframe */}
                <iframe
                    key={video.id}
                    src={embedSrc}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full border-0"
                />

                {/* Top HUD bar — sits above iframe, pointer-events-none so clicks pass through */}
                <div
                    aria-hidden="true"
                    className="absolute top-0 left-0 right-0 flex justify-between items-center px-3 pt-2 pointer-events-none z-10"
                >
                    <div className="flex items-center gap-1.5">
                        {/* corner cross */}
                        {/* <div className="relative w-3.5 h-3.5">
              <div className="absolute top-1/2 left-0 w-full h-px bg-white opacity-30" />
              <div className="absolute left-1/2 top-0 h-full w-px bg-white opacity-30" />
            </div> */}
                        <span className="text-white text-opacity-40 text-xs font-mono tracking-widest">
                            MOTIVATIONAL CLIP
                        </span>
                    </div>
                    {/* <div className="relative w-3.5 h-3.5">
                        <div className="absolute top-1/2 left-0 w-full h-px bg-white opacity-30" />
                        <div className="absolute left-1/2 top-0 h-full w-px bg-white opacity-30" />
                    </div> */}
                </div>

                {/* Clip switcher — bottom strip, above iframe */}
                <div className="absolute bottom-0 left-0 right-0 flex border-t border-white border-opacity-10 z-10 bg-black bg-opacity-60 backdrop-blur-sm">
                    {VIDEOS.map((v, i) => (
                        <button
                            key={v.id}
                            onClick={() => setActiveIdx(i)}
                            className={[
                                "flex-1 py-1.5 text-xs font-mono tracking-widest transition-colors duration-150 truncate px-2",
                                i < VIDEOS.length - 1 ? "border-r border-white border-opacity-10" : "",
                                i === activeIdx
                                    ? "text-black bg-white bg-opacity-10"
                                    : "text-white text-opacity-30 hover:text-opacity-60",
                            ].join(" ")}
                        >
                            EP.{i + 1}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

// ─── AddExerciseModal ─────────────────────────────────────────────────────────

const AddExerciseModal: FC<AddExerciseModalProps> = ({ onAdd, onClose }) => {
    const [name, setName] = useState<string>("");
    const [sets, setSets] = useState<string>("3");
    const [reps, setReps] = useState<string>("10");
    const [weight, setWeight] = useState<string>("100");

    const fields: FieldConfig[] = [
        { label: "EXERCISE NAME", val: name, set: setName, type: "text", placeholder: "e.g. OVERHEAD PRESS" },
        { label: "SETS", val: sets, set: setSets, type: "number", placeholder: "3" },
        { label: "REPS", val: reps, set: setReps, type: "number", placeholder: "10" },
        { label: "WEIGHT (LBS)", val: weight, set: setWeight, type: "number", placeholder: "100" },
    ];

    const handleSubmit = (): void => {
        const trimmed = name.trim();
        if (!trimmed) return;
        onAdd({
            id: Date.now(),
            name: trimmed.toUpperCase(),
            sets: parseInt(sets, 10) || 3,
            reps: parseInt(reps, 10) || 10,
            weight: parseInt(weight, 10) || 0,
            completedSets: 0,
        });
        onClose();
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Add exercise"
            className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-6"
            onClick={onClose}
        >
            <div
                className="bg-white w-full max-w-sm border-2 border-black font-mono"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Modal header */}
                <div className="border-b-2 border-black px-5 py-4 flex justify-between items-center">
                    <span className="text-xs font-bold tracking-widest">ADD EXERCISE</span>
                    <button
                        onClick={onClose}
                        aria-label="Close modal"
                        className="text-xs tracking-widest hover:bg-black hover:text-white px-2 py-1 transition-colors"
                    >
                        ✕
                    </button>
                </div>

                {/* Fields */}
                <div className="p-5 flex flex-col gap-4">
                    {fields.map(({ label, val, set, type, placeholder }) => (
                        <div key={label}>
                            <label className="block text-xs tracking-widest text-gray-500 mb-1">
                                {label}
                            </label>
                            <input
                                type={type}
                                value={val}
                                onChange={(e) => set(e.target.value)}
                                placeholder={placeholder}
                                className="w-full border border-black px-3 py-2 text-sm font-mono tracking-wide focus:outline-none focus:ring-1 focus:ring-black"
                            />
                        </div>
                    ))}

                    <button
                        onClick={handleSubmit}
                        className="w-full bg-black text-white py-3 text-xs tracking-widest font-bold hover:bg-gray-900 transition-colors mt-2"
                    >
                        ADD TO WORKOUT
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── SessionSummary ───────────────────────────────────────────────────────────

interface SessionSummaryProps {
    completedSets: number;
    totalVol: number;
    elapsedStr: string;
    exerciseCount: number;
    onReset: () => void;
}

const SessionSummary: FC<SessionSummaryProps> = ({
    completedSets,
    totalVol,
    elapsedStr,
    exerciseCount,
    onReset,
}) => {
    const rows: { label: string; value: string }[] = [
        { label: "VOLUME", value: `${totalVol.toLocaleString()} LBS` },
        { label: "DURATION", value: elapsedStr },
        { label: "EXERCISES", value: String(exerciseCount) },
    ];

    return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center font-mono p-8">
            <p className="text-xs tracking-widest text-gray-400 mb-4">SESSION COMPLETE</p>
            <p className="text-6xl font-bold tracking-tighter mb-2">{completedSets}</p>
            <p className="text-xs tracking-widest text-gray-400 mb-8">SETS LOGGED</p>

            <dl className="w-full max-w-xs border-t border-b border-black divide-y divide-gray-200">
                {rows.map(({ label, value }) => (
                    <div key={label} className="flex justify-between py-3 text-xs tracking-widest">
                        <dt className="text-gray-400">{label}</dt>
                        <dd className="font-bold">{value}</dd>
                    </div>
                ))}
            </dl>

            <button
                onClick={onReset}
                className="mt-8 border-2 border-black px-8 py-3 text-xs tracking-widest font-bold hover:bg-black hover:text-white transition-colors"
            >
                NEW SESSION
            </button>
        </div>
    );
};

// ─── ExerciseTracker (root) ───────────────────────────────────────────────────

const ExerciseTracker: FC = () => {
    const [exercises, setExercises] = useState<Exercise[]>(initialExercises);
    const [showModal, setShowModal] = useState<boolean>(false);
    const [elapsed, setElapsed] = useState<number>(0);
    const [finished, setFinished] = useState<boolean>(false);

    useEffect(() => {
        const timer = setInterval(() => setElapsed((s) => s + 1), 1000);
        return () => clearInterval(timer);
    }, []);

    // ── Derived stats ──────────────────────────────────────────────────────────
    const totalSets = exercises.reduce((acc, ex) => acc + ex.sets, 0);
    const completedSets = exercises.reduce((acc, ex) => acc + ex.completedSets, 0);
    const totalVol = exercises.reduce(
        (acc, ex) => acc + ex.completedSets * ex.reps * ex.weight,
        0,
    );
    const elapsedStr = formatElapsed(elapsed);

    // ── Handlers ───────────────────────────────────────────────────────────────
    const toggleSet = (exId: number, setIdx: number): void => {
        setExercises((prev) =>
            prev.map((ex) => {
                if (ex.id !== exId) return ex;
                const isCompleted = setIdx < ex.completedSets;
                return {
                    ...ex,
                    completedSets: isCompleted
                        ? setIdx
                        : Math.min(setIdx + 1, ex.sets),
                };
            }),
        );
    };

    const addExercise = (exercise: Exercise): void => {
        setExercises((prev) => [...prev, exercise]);
    };

    const handleReset = (): void => {
        setFinished(false);
        setExercises(initialExercises);
        setElapsed(0);
    };

    // ── Summary screen ─────────────────────────────────────────────────────────
    if (finished) {
        return (
            <SessionSummary
                completedSets={completedSets}
                totalVol={totalVol}
                elapsedStr={elapsedStr}
                exerciseCount={exercises.length}
                onReset={handleReset}
            />
        );
    }

    const stats: StatItem[] = [
        { val: exercises.length, key: "LIFTS" },
        { val: totalSets, key: "SETS" },
        { val: totalVol.toLocaleString(), key: "LBS VOL" },
    ];

    // ── Main tracker ───────────────────────────────────────────────────────────
    return (
        <div className="min-h-screen bg-white font-mono flex flex-col max-w-sm mx-auto">
            <h1 className="sr-only">Strength Training Tracker — {WORKOUT_LABEL}</h1>

            {/* Video */}
            <VideoPlayer />

            {/* Stats header */}
            <div className="grid grid-cols-3 border-b-2 border-black">
                {stats.map(({ val, key }, i) => (
                    <div key={key} className={`px-4 py-3 ${i < 2 ? "border-r border-black" : ""}`}>
                        <div className="text-xl font-bold tracking-tight">{val}</div>
                        <div className="text-xs tracking-widest text-gray-400 mt-0.5">{key}</div>
                    </div>
                ))}
            </div>

            {/* Workout label row */}
            <div className="flex justify-between items-center px-4 py-2.5 border-b border-gray-200 bg-gray-50">
                <span className="text-xs tracking-widest text-gray-500">{WORKOUT_LABEL}</span>
                <time
                    aria-label={`Elapsed: ${elapsedStr}`}
                    className="text-xs tracking-widest text-gray-400 tabular-nums"
                >
                    {elapsedStr}
                </time>
            </div>

            {/* Exercise list */}
            <ol className="flex-1 divide-y divide-gray-200" aria-label="Exercises">
                {exercises.map((ex, idx) => (
                    <li
                        key={ex.id}
                        className="grid border-b border-gray-100"
                        style={{ gridTemplateColumns: "40px 1fr auto" }}
                    >
                        {/* Number */}
                        <div
                            aria-hidden="true"
                            className="border-r border-gray-200 flex items-center justify-center text-xs font-bold text-gray-400 py-4"
                        >
                            {String(idx + 1).padStart(2, "0")}
                        </div>

                        {/* Info */}
                        <div className="px-4 py-3.5">
                            <p className="text-sm font-bold tracking-wide leading-tight">{ex.name}</p>
                            <p className="text-xs text-gray-400 tracking-widest mt-1">
                                {ex.sets}×{ex.reps} @ {ex.weight} LBS
                            </p>
                            <div className="mt-2.5">
                                <SetSquares
                                    total={ex.sets}
                                    completed={ex.completedSets}
                                    onToggle={(i) => toggleSet(ex.id, i)}
                                />
                            </div>
                        </div>

                        {/* Weight / completion */}
                        <div className="border-l border-gray-200 flex flex-col items-end justify-center px-4 py-3.5 gap-1.5">
                            <span className="text-sm font-bold tracking-wide">{ex.weight}</span>
                            <span className="text-xs text-gray-400 tracking-widest">
                                {ex.completedSets}/{ex.sets}
                            </span>
                            {ex.completedSets === ex.sets && (
                                <span aria-label="Complete" className="text-xs text-black font-bold tracking-widest">
                                    ✓
                                </span>
                            )}
                        </div>
                    </li>
                ))}
            </ol>

            {/* Footer */}
            <footer className="border-t-2 border-black flex sticky bottom-0 bg-white">
                <button
                    onClick={() => setShowModal(true)}
                    className="flex-1 py-4 text-xs font-bold tracking-widest border-r border-black hover:bg-gray-50 transition-colors"
                >
                    + EXERCISE
                </button>
                <button
                    onClick={() => setFinished(true)}
                    className="px-6 py-4 text-xs font-bold tracking-widest bg-black text-white hover:bg-gray-900 transition-colors"
                >
                    END
                </button>
            </footer>

            {/* Modal */}
            {showModal && (
                <AddExerciseModal
                    onAdd={addExercise}
                    onClose={() => setShowModal(false)}
                />
            )}
        </div>
    );
};

export default ExerciseTracker;