import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/training/home')({
    component: RouteComponent,
})

function RouteComponent() {
    return <ExerciseTracker />
}

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type FC,
} from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Exercise {
    id: number;
    name: string;
    sets: number;
    reps: number;
    weight: number;
    completedSets: number;
    supersetGroup?: number | null;
    notes?: string[];
}

interface SetSquaresProps {
    total: number;
    completed: number;
    onToggle: (index: number) => void;
}

interface ExerciseRowProps {
    exercise: Exercise;
    onUpdate: (exerciseId: number, updates: Partial<Exercise>) => void;
    onToggleSet: (exerciseId: number, setIndex: number) => void;
    onRemove: (exerciseId: number) => void;
}

interface AddExerciseModalProps {
    onAdd: (exercise: Exercise) => void;
    onClose: () => void;
}

type BodyPart = "Chest" | "Arms" | "Legs" | "Back" | "Shoulders";
type WorkoutDifficulty = "Beginner" | "Intermediate" | "Expert";

type WorkoutTemplate = {
    label: string;
    exercises: Exercise[];
};

type DifficultyConfig = {
    label: string;
    summary: string;
    principles: string[];
    setsDelta: number;
    repsDelta: number;
    weightMultiplier: number;
};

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

const BODY_PART_OPTIONS: BodyPart[] = [
    "Chest",
    "Arms",
    "Legs",
    "Back",
    "Shoulders",
];

const WORKOUT_DIFFICULTIES: WorkoutDifficulty[] = [
    "Beginner",
    "Intermediate",
    "Expert",
];

const BODY_PART_LABELS: Record<BodyPart, string> = {
    Chest: "CHEST / TRICEPS",
    Arms: "ARMS",
    Legs: "LEGS",
    Back: "BACK",
    Shoulders: "SHOULDERS",
};

const DIFFICULTY_CONFIG: Record<WorkoutDifficulty, DifficultyConfig> = {
    Beginner: {
        label: "BEGINNER",
        summary: "Foundation-focused work with straight sets and tempo control.",
        principles: ["Straight sets", "Controlled tempo", "Steady pacing"],
        setsDelta: -1,
        repsDelta: 2,
        weightMultiplier: 0.8,
    },
    Intermediate: {
        label: "INTERMEDIATE",
        summary: "Adds pyramidization with progressively heavier loads.",
        principles: ["Pyramidization", "Progressive loading", "Controlled eccentrics"],
        setsDelta: 0,
        repsDelta: 0,
        weightMultiplier: 1.05,
    },
    Expert: {
        label: "EXPERT",
        summary: "Uses reverse pyramidization, drop sets, banded resistance, and supersets.",
        principles: ["Reverse pyramidization", "Drop sets", "Banded resistance", "Supersets"],
        setsDelta: 1,
        repsDelta: -2,
        weightMultiplier: 1.2,
    },
};

const BASE_WORKOUTS: Record<BodyPart, Array<{ name: string; sets: number; reps: number; weight: number; supersetGroup?: number }>> = {
    Chest: [
        { name: "BENCH PRESS", sets: 3, reps: 8, weight: 185, supersetGroup: 1 },
        { name: "INCLINE DUMBBELL PRESS", sets: 3, reps: 8, weight: 70, supersetGroup: 1 },
        { name: "MACHINE CHEST PRESS", sets: 3, reps: 10, weight: 160, supersetGroup: 1 },
        { name: "CABLE FLYES", sets: 3, reps: 12, weight: 40, supersetGroup: 2 },
        { name: "DUMBBELL FLYES", sets: 3, reps: 12, weight: 50, supersetGroup: 2 },
        { name: "PEC DECK MACHINE", sets: 3, reps: 12, weight: 100, supersetGroup: 2 },
        { name: "SKULL CRUSHERS", sets: 3, reps: 10, weight: 75, supersetGroup: 3 },
        { name: "DIP MACHINE", sets: 3, reps: 10, weight: 110, supersetGroup: 3 },
        { name: "CLOSE GRIP PRESS", sets: 3, reps: 8, weight: 135, supersetGroup: 3 },
    ],
    Arms: [
        { name: "BARBELL CURL", sets: 4, reps: 10, weight: 65, supersetGroup: 1 },
        { name: "DUMBBELL CURL", sets: 4, reps: 10, weight: 35, supersetGroup: 1 },
        { name: "EZ BAR CURL", sets: 4, reps: 10, weight: 75, supersetGroup: 1 },
        { name: "CABLE CURL", sets: 4, reps: 12, weight: 60, supersetGroup: 1 },
        { name: "HAMMER CURL", sets: 3, reps: 12, weight: 35, supersetGroup: 2 },
        { name: "TRICEP PUSHDOWN", sets: 4, reps: 12, weight: 50, supersetGroup: 3 },
        { name: "OVERHEAD TRICEP EXTENSION", sets: 3, reps: 10, weight: 30, supersetGroup: 3 },
        { name: "ROPE PUSHDOWN", sets: 3, reps: 12, weight: 55, supersetGroup: 3 },
        { name: "DIPS", sets: 3, reps: 8, weight: 0, supersetGroup: 3 },
    ],
    Legs: [
        { name: "BARBELL SQUAT", sets: 4, reps: 6, weight: 225, supersetGroup: 1 },
        { name: "GOBLET SQUAT", sets: 4, reps: 10, weight: 50, supersetGroup: 1 },
        { name: "LEG PRESS", sets: 4, reps: 10, weight: 260, supersetGroup: 1 },
        { name: "SMITH MACHINE SQUAT", sets: 4, reps: 8, weight: 200, supersetGroup: 1 },
        { name: "ROMANIAN DEADLIFT", sets: 3, reps: 8, weight: 185, supersetGroup: 2 },
        { name: "DEADLIFT", sets: 3, reps: 5, weight: 225, supersetGroup: 2 },
        { name: "LEG CURL MACHINE", sets: 3, reps: 12, weight: 120, supersetGroup: 2 },
        { name: "LYING LEG CURL", sets: 3, reps: 12, weight: 100, supersetGroup: 2 },
        { name: "LUNGES", sets: 3, reps: 12, weight: 40, supersetGroup: 3 },
        { name: "LEG EXTENSION", sets: 3, reps: 12, weight: 140, supersetGroup: 3 },
    ],
    Back: [
        { name: "PULL UPS", sets: 4, reps: 8, weight: 0, supersetGroup: 1 },
        { name: "LAT PULLDOWN", sets: 4, reps: 10, weight: 90, supersetGroup: 1 },
        { name: "ASSISTED PULL UPS", sets: 4, reps: 10, weight: -50, supersetGroup: 1 },
        { name: "WIDE GRIP PULLDOWN", sets: 4, reps: 10, weight: 100, supersetGroup: 1 },
        { name: "BARBELL ROW", sets: 4, reps: 8, weight: 185, supersetGroup: 2 },
        { name: "DUMBBELL ROW", sets: 4, reps: 10, weight: 80, supersetGroup: 2 },
        { name: "MACHINE ROW", sets: 4, reps: 10, weight: 160, supersetGroup: 2 },
        { name: "SEATED CABLE ROW", sets: 3, reps: 12, weight: 75, supersetGroup: 2 },
        { name: "FACE PULLS", sets: 3, reps: 15, weight: 30, supersetGroup: 3 },
    ],
    Shoulders: [
        { name: "BARBELL OVERHEAD PRESS", sets: 4, reps: 8, weight: 115, supersetGroup: 1 },
        { name: "DUMBBELL OVERHEAD PRESS", sets: 4, reps: 8, weight: 50, supersetGroup: 1 },
        { name: "SMITH MACHINE PRESS", sets: 4, reps: 8, weight: 135, supersetGroup: 1 },
        { name: "MACHINE SHOULDER PRESS", sets: 4, reps: 10, weight: 140, supersetGroup: 1 },
        { name: "LATERAL RAISES", sets: 3, reps: 12, weight: 25, supersetGroup: 2 },
        { name: "CABLE LATERAL RAISE", sets: 3, reps: 12, weight: 20, supersetGroup: 2 },
        { name: "MACHINE LATERAL RAISE", sets: 3, reps: 12, weight: 100, supersetGroup: 2 },
        { name: "REAR DELT FLY", sets: 3, reps: 12, weight: 20, supersetGroup: 3 },
        { name: "REVERSE PEC DECK", sets: 3, reps: 12, weight: 90, supersetGroup: 3 },
        { name: "FRONT RAISE", sets: 3, reps: 10, weight: 20, supersetGroup: 3 },
    ],
};

const getRandomExercises = (bodyPart: BodyPart, count: number = 4): Array<{ name: string; sets: number; reps: number; weight: number; supersetGroup?: number }> => {
    const exercises = BASE_WORKOUTS[bodyPart];
    const shuffled = [...exercises].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
};

const workoutTemplates: Record<BodyPart, Record<WorkoutDifficulty, WorkoutTemplate>> = Object.fromEntries(
    BODY_PART_OPTIONS.map((bodyPart) => [
        bodyPart,
        Object.fromEntries(
            WORKOUT_DIFFICULTIES.map((difficulty) => {
                const config = DIFFICULTY_CONFIG[difficulty];
                const selectedExercises = getRandomExercises(bodyPart, 4);
                return [
                    difficulty,
                    {
                        label: `${BODY_PART_LABELS[bodyPart]} — ${config.label}`,
                        exercises: selectedExercises.map((template, index) => ({
                            id: index + 1,
                            name: template.name,
                            sets: Math.max(2, template.sets + config.setsDelta),
                            reps: Math.max(6, template.reps + config.repsDelta),
                            weight: Math.round(template.weight * config.weightMultiplier),
                            completedSets: 0,
                            supersetGroup: template.supersetGroup,
                            notes: config.principles,
                        })),
                    },
                ];
            }),
        ),
    ]),
) as Record<BodyPart, Record<WorkoutDifficulty, WorkoutTemplate>>;

// YouTube video IDs for the motivational clip player
const VIDEO_LIBRARY: { id: string; title: string }[] = [
    { id: "ay0nwmlCmsw", title: "JOE ROGAN — DISCIPLINE" },
    { id: "JFi29OUdWIA", title: "You Vs. You" },
    { id: "LMMXBOJm0Kw", title: "Let the Man be born" },
    { id: "yNOWamiFNm4", title: "Testosterone" },
];

const getRandomVideo = (excludeId?: string) => {
    const availableVideos = excludeId
        ? VIDEO_LIBRARY.filter((video) => video.id !== excludeId)
        : VIDEO_LIBRARY;
    return availableVideos[Math.floor(Math.random() * availableVideos.length)];
};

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

const ExerciseRow: FC<ExerciseRowProps> = ({ exercise, onUpdate, onToggleSet, onRemove }) => {
    const handleNumericChange = (field: "sets" | "reps" | "weight", value: string) => {
        const parsed = Number(value);
        onUpdate(exercise.id, {
            [field]: Number.isFinite(parsed)
                ? Math.max(0, parsed)
                : 0,
        });
    };

    return (
        <div className="grid border-b border-gray-100 relative" style={{ gridTemplateColumns: "40px 1fr auto" }}>
            <button
                type="button"
                onClick={() => onRemove(exercise.id)}
                aria-label="Remove exercise"
                className="absolute top-2 right-2 z-10 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors text-xs font-bold leading-none"
            >
                ✕
            </button>

            <div
                aria-hidden="true"
                className="border-r border-gray-200 flex items-center justify-center text-xs font-bold text-gray-400 py-4"
            >
                {exercise.name.slice(0, 2)}
            </div>

            <div className="px-4 py-3.5">
                {exercise.supersetGroup ? (
                    <label className="flex items-center gap-1 text-[10px] tracking-[0.2em] text-gray-500">
                        <span>SUPERSET</span>
                        <select
                            aria-label={`Superset group for ${exercise.name}`}
                            value={exercise.supersetGroup ?? ""}
                            onChange={(e) => onUpdate(exercise.id, { supersetGroup: e.target.value ? Number(e.target.value) : null })}
                            className="bg-transparent outline-none text-gray-700"
                        >
                            <option value="">NONE</option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                        </select>
                    </label>
                ) : null}
                <input
                    type="text"
                    value={exercise.name}
                    onChange={(e) => onUpdate(exercise.id, { name: e.target.value.toUpperCase() })}
                    className="w-full text-sm font-bold tracking-wide leading-tight bg-transparent outline-none"
                />
                <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-400 tracking-widest">
                    <input
                        type="number"
                        min={0}
                        value={exercise.sets}
                        onChange={(e) => handleNumericChange("sets", e.target.value)}
                        className="w-10 bg-transparent outline-none text-right"
                    />
                    <span>×</span>
                    <input
                        type="number"
                        min={0}
                        value={exercise.reps}
                        onChange={(e) => handleNumericChange("reps", e.target.value)}
                        className="w-10 bg-transparent outline-none text-right"
                    />
                    <span>@</span>
                    <input
                        type="number"
                        min={0}
                        value={exercise.weight}
                        onChange={(e) => handleNumericChange("weight", e.target.value)}
                        className="w-14 bg-transparent outline-none text-right"
                    />
                    <span>LBS</span>
                </div>
                <div className="mt-2.5">
                    <SetSquares
                        total={exercise.sets}
                        completed={exercise.completedSets}
                        onToggle={(i) => onToggleSet(exercise.id, i)}
                    />
                </div>
                {exercise.notes?.length ? (
                    <div className="mt-2 flex flex-wrap gap-1">
                        {exercise.notes.map((note) => (
                            <span
                                key={note}
                                className="rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-[10px] uppercase tracking-[0.2em] text-gray-500"
                            >
                                {note}
                            </span>
                        ))}
                    </div>
                ) : null}
            </div>

            <div className="border-l border-gray-200 flex flex-col items-end justify-center px-4 py-3.5 gap-1.5">
                <span className="text-sm font-bold tracking-wide">{exercise.weight}</span>
                <span className="text-xs text-gray-400 tracking-widest">
                    {exercise.completedSets}/{Math.max(exercise.sets, 1)}
                </span>
                {exercise.completedSets >= Math.max(exercise.sets, 1) && (
                    <span aria-label="Complete" className="text-xs text-black font-bold tracking-widest">
                        ✓
                    </span>
                )}
            </div>
        </div>
    );
};

// ─── VideoPlayer ──────────────────────────────────────────────────────────────

const VideoPlayer: FC = () => {
    const [video, setVideo] = useState(() => getRandomVideo());

    const embedSrc =
        `https://www.youtube-nocookie.com/embed/${video.id}` +
        `?rel=0&modestbranding=1&color=white&autoplay=1`;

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
                        <span className="text-white text-opacity-40 text-xs font-mono tracking-widest">
                            MOTIVATIONAL CLIP
                        </span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setVideo((currentVideo) => getRandomVideo(currentVideo.id))}
                    className="absolute bottom-0 left-0 right-0 z-20 border-t border-white border-opacity-10 bg-black bg-opacity-60 py-1.5 text-xs font-mono tracking-widest text-white backdrop-blur-sm hover:bg-opacity-80"
                >
                    NEXT SONG
                </button>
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
    const [supersetGroup, setSupersetGroup] = useState<string>("");
    const nameInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent): void => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        nameInputRef.current?.focus();

        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    const fields: FieldConfig[] = [
        { label: "EXERCISE NAME", val: name, set: setName, type: "text", placeholder: "e.g. OVERHEAD PRESS" },
        { label: "SETS", val: sets, set: setSets, type: "number", placeholder: "3" },
        { label: "REPS", val: reps, set: setReps, type: "number", placeholder: "10" },
        { label: "WEIGHT (LBS)", val: weight, set: setWeight, type: "number", placeholder: "100" },
        { label: "SUPERSET GROUP (OPTIONAL)", val: supersetGroup, set: setSupersetGroup, type: "number", placeholder: "1" },
    ];

    const handleSubmit = (): void => {
        const trimmed = name.trim();
        if (!trimmed) {
            nameInputRef.current?.focus();
            return;
        }

        onAdd({
            id: Date.now(),
            name: trimmed.toUpperCase(),
            sets: parseInt(sets, 10) || 3,
            reps: parseInt(reps, 10) || 10,
            weight: parseInt(weight, 10) || 0,
            completedSets: 0,
            supersetGroup: supersetGroup ? parseInt(supersetGroup, 10) : null,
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
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="text-xs tracking-widest hover:bg-black hover:text-white px-2 py-1 transition-colors"
                    >
                        ✕
                    </button>
                </div>

                {/* Fields */}
                <div className="p-5 flex flex-col gap-4">
                    {fields.map(({ label, val, set, type, placeholder }, index) => (
                        <div key={label}>
                            <label className="block text-xs tracking-widest text-gray-500 mb-1">
                                {label}
                            </label>
                            <input
                                ref={index === 0 ? nameInputRef : undefined}
                                type={type}
                                value={val}
                                onChange={(e) => set(e.target.value)}
                                placeholder={placeholder}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleSubmit();
                                    }
                                }}
                                className="w-full border border-black px-3 py-2 text-sm font-mono tracking-wide focus:outline-none focus:ring-1 focus:ring-black"
                            />
                        </div>
                    ))}

                    <button
                        type="button"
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
    completionPercent: number;
    onReset: () => void;
}

const SessionSummary: FC<SessionSummaryProps> = ({
    completedSets,
    totalVol,
    elapsedStr,
    exerciseCount,
    completionPercent,
    onReset,
}) => {
    return (
        <div className="min-h-screen bg-white flex flex-col font-mono max-w-sm mx-auto">
            {/* Header */}
            <div className="border-b-2 border-black px-4 py-8 bg-black text-white flex flex-col items-center">
                <p className="text-xs tracking-widest text-gray-300 mb-3">🏆 SESSION COMPLETE</p>
                <p className="text-7xl font-bold tracking-tighter mb-2">{completedSets}</p>
                <p className="text-xs tracking-widest text-gray-300">SETS LOGGED</p>
            </div>

            {/* Progress bar */}
            <div className="border-b border-gray-200 bg-gray-50 px-4 py-4">
                <div className="flex justify-between text-[10px] tracking-widest text-gray-500 mb-2">
                    <span>WORKOUT COMPLETION</span>
                    <span className="font-bold">{completionPercent}%</span>
                </div>
                <div className="h-3 bg-gray-200 border border-black overflow-hidden">
                    <div
                        className="h-full bg-black transition-all duration-300"
                        style={{ width: `${completionPercent}%` }}
                    />
                </div>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-3 border-b-2 border-black flex-1">
                <div className="border-r border-black px-4 py-6 flex flex-col items-center justify-center">
                    <div className="text-3xl font-bold tracking-tight">{exerciseCount}</div>
                    <div className="text-[10px] tracking-widest text-gray-400 mt-2">EXERCISES</div>
                </div>
                <div className="border-r border-black px-4 py-6 flex flex-col items-center justify-center">
                    <div className="text-3xl font-bold tracking-tight">{elapsedStr}</div>
                    <div className="text-[10px] tracking-widest text-gray-400 mt-2">DURATION</div>
                </div>
                <div className="px-4 py-6 flex flex-col items-center justify-center">
                    <div className="text-3xl font-bold tracking-tight">{totalVol.toLocaleString()}</div>
                    <div className="text-[10px] tracking-widest text-gray-400 mt-2">LBS VOL</div>
                </div>
            </div>

            {/* Footer buttons */}
            <div className="border-t-2 border-black flex">
                <button
                    type="button"
                    onClick={onReset}
                    className="flex-1 py-4 text-xs font-bold tracking-widest bg-black text-white hover:bg-gray-900 transition-colors"
                >
                    START NEW SESSION
                </button>
            </div>
        </div>
    );
};

// ─── ExerciseTracker (root) ───────────────────────────────────────────────────

const ExerciseTracker: FC = () => {
    const [selectedBodyPart, setSelectedBodyPart] = useState<BodyPart>("Chest");
    const [selectedDifficulty, setSelectedDifficulty] = useState<WorkoutDifficulty>("Intermediate");
    const [exercises, setExercises] = useState<Exercise[]>(
        workoutTemplates.Chest.Intermediate.exercises,
    );
    const [showModal, setShowModal] = useState<boolean>(false);
    const [elapsed, setElapsed] = useState<number>(0);
    const [finished, setFinished] = useState<boolean>(false);
    const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
    const startTimeRef = useRef<number | null>(null);
    const pausedElapsedRef = useRef<number>(0);

    useEffect(() => {
        if (!isTimerRunning) {
            if (startTimeRef.current !== null) {
                pausedElapsedRef.current = Math.floor((Date.now() - startTimeRef.current) / 1000);
                startTimeRef.current = null;
            }
            return;
        }

        // Starting the timer - adjust for any previously paused time
        startTimeRef.current = Date.now() - pausedElapsedRef.current * 1000;

        const timer = window.setInterval(() => {
            setElapsed(Math.floor((Date.now() - startTimeRef.current!) / 1000));
        }, 1000);

        return () => window.clearInterval(timer);
    }, [isTimerRunning]);

    useEffect(() => {
        const nextWorkout = workoutTemplates[selectedBodyPart][selectedDifficulty];
        setExercises(nextWorkout.exercises.map((exercise) => ({ ...exercise })));
        setElapsed(0);
        setFinished(false);
        setIsTimerRunning(false);
    }, [selectedBodyPart, selectedDifficulty]);

    const totalSets = useMemo(
        () => exercises.reduce((acc, ex) => acc + ex.sets, 0),
        [exercises],
    );
    const completedSets = useMemo(
        () => exercises.reduce((acc, ex) => acc + ex.completedSets, 0),
        [exercises],
    );
    const totalVol = useMemo(
        () => exercises.reduce(
            (acc, ex) => acc + ex.completedSets * ex.reps * ex.weight,
            0,
        ),
        [exercises],
    );
    const elapsedStr = useMemo(() => formatElapsed(elapsed), [elapsed]);
    const completionPercent = useMemo(
        () => (totalSets === 0 ? 0 : Math.round((completedSets / totalSets) * 100)),
        [completedSets, totalSets],
    );

    const updateExercise = useCallback((exerciseId: number, updates: Partial<Exercise>): void => {
        setExercises((prev) =>
            prev.map((exercise) => {
                if (exercise.id !== exerciseId) return exercise;

                const nextSets = updates.sets ?? exercise.sets;
                const nextReps = updates.reps ?? exercise.reps;
                const nextWeight = updates.weight ?? exercise.weight;
                const nextName = updates.name ?? exercise.name;

                return {
                    ...exercise,
                    ...updates,
                    sets: Math.max(0, nextSets),
                    reps: Math.max(0, nextReps),
                    weight: Math.max(0, nextWeight),
                    name: nextName,
                    completedSets: Math.min(
                        exercise.completedSets,
                        Math.max(0, nextSets),
                    ),
                };
            }),
        );
    }, []);

    const toggleSet = useCallback((exId: number, setIdx: number): void => {
        setExercises((prev) =>
            prev.map((ex) => {
                if (ex.id !== exId) return ex;
                const safeSetCount = Math.max(ex.sets, 1);
                const isCompleted = setIdx < ex.completedSets;
                return {
                    ...ex,
                    completedSets: isCompleted
                        ? Math.max(setIdx, 0)
                        : Math.min(setIdx + 1, safeSetCount),
                };
            }),
        );
    }, []);

    const addExercise = useCallback((exercise: Exercise): void => {
        setExercises((prev) => [exercise, ...prev]);
    }, []);

    const removeExercise = useCallback((exerciseId: number): void => {
        setExercises((prev) => prev.filter((ex) => ex.id !== exerciseId));
    }, []);

    const handleReset = useCallback((): void => {
        const nextWorkout = workoutTemplates[selectedBodyPart][selectedDifficulty];
        setFinished(false);
        setExercises(nextWorkout.exercises.map((exercise) => ({ ...exercise })));
        setElapsed(0);
        setIsTimerRunning(false);
        startTimeRef.current = null;
        pausedElapsedRef.current = 0;
    }, [selectedBodyPart, selectedDifficulty]);

    const handleFinish = useCallback((): void => {
        setFinished(true);
        setIsTimerRunning(false);
    }, []);

    const toggleTimer = useCallback((): void => {
        setIsTimerRunning((prev) => !prev);
    }, []);

    const stats: StatItem[] = useMemo(
        () => [
            { val: exercises.length, key: "LIFTS" },
            { val: totalSets, key: "SETS" },
            { val: totalVol.toLocaleString(), key: "LBS VOL" },
        ],
        [exercises.length, totalSets, totalVol],
    );

    const workoutLabel = workoutTemplates[selectedBodyPart][selectedDifficulty].label;
    const difficultyConfig = DIFFICULTY_CONFIG[selectedDifficulty];

    if (finished) {
        return (
            <SessionSummary
                completedSets={completedSets}
                totalVol={totalVol}
                elapsedStr={elapsedStr}
                exerciseCount={exercises.length}
                completionPercent={completionPercent}
                onReset={handleReset}
            />
        );
    }

    return (
        <div className="min-h-screen bg-white font-mono flex flex-col max-w-sm mx-auto">
            <h1 className="sr-only">Strength Training Tracker — {workoutLabel}</h1>

            {/* Video */}
            <VideoPlayer />

            {/* Body part selector */}
            <div className="border-b border-gray-200 bg-gray-50 px-3 py-3">
                <div className="text-[10px] tracking-widest text-gray-500 mb-2">BODY PART</div>
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {BODY_PART_OPTIONS.map((bodyPart) => (
                        <button
                            key={bodyPart}
                            type="button"
                            onClick={() => setSelectedBodyPart(bodyPart)}
                            className={[
                                "px-3 py-1.5 text-[10px] tracking-widest transition-colors whitespace-nowrap",
                                selectedBodyPart === bodyPart
                                    ? "bg-black text-white"
                                    : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100",
                            ].join(" ")}
                        >
                            {bodyPart}
                        </button>
                    ))}
                </div>
            </div>

            {/* Difficulty selector */}
            <div className="border-b border-gray-200 bg-gray-50 px-3 py-3">
                <div className="text-[10px] tracking-widest text-gray-500 mb-2">LEVEL</div>
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {WORKOUT_DIFFICULTIES.map((difficulty) => (
                        <button
                            key={difficulty}
                            type="button"
                            onClick={() => setSelectedDifficulty(difficulty)}
                            className={[
                                "px-3 py-1.5 text-[10px] tracking-widest transition-colors whitespace-nowrap",
                                selectedDifficulty === difficulty
                                    ? "bg-black text-white"
                                    : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100",
                            ].join(" ")}
                        >
                            {difficulty}
                        </button>
                    ))}
                </div>
            </div>

            {/* Stats header */}
            <div className="grid grid-cols-3 border-b-2 border-black">
                {stats.map(({ val, key }, i) => (
                    <div key={key} className={`px-4 py-3 ${i < 2 ? "border-r border-black" : ""}`}>
                        <div className="text-xl font-bold tracking-tight">{val}</div>
                        <div className="text-xs tracking-widest text-gray-400 mt-0.5">{key}</div>
                    </div>
                ))}
            </div>

            {/* Progress row */}
            <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
                <div className="flex items-center justify-between text-[10px] tracking-widest text-gray-500">
                    <span>WORKOUT PROGRESS</span>
                    <span>{completionPercent}%</span>
                </div>
                <div className="mt-2 h-2 bg-gray-200 overflow-hidden">
                    <div
                        className="h-full bg-black transition-all duration-300"
                        style={{ width: `${completionPercent}%` }}
                    />
                </div>
            </div>

            {/* Workout label row */}
            <div className="px-4 py-2.5 border-b border-gray-200 bg-gray-50">
                <div className="flex justify-between items-center gap-2">
                    <span className="text-xs tracking-widest text-gray-500">{workoutLabel}</span>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={toggleTimer}
                            className="text-[10px] tracking-widest font-bold underline-offset-2 hover:underline"
                        >
                            {isTimerRunning ? "PAUSE" : "START"}
                        </button>
                        <time
                            aria-label={`Elapsed: ${elapsedStr}`}
                            className="text-xs tracking-widest text-gray-400 tabular-nums"
                        >
                            {elapsedStr}
                        </time>
                    </div>
                </div>
                <div className="mt-2 text-[10px] tracking-[0.2em] text-gray-600">
                    {difficultyConfig.summary}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {difficultyConfig.principles.map((principle) => (
                        <span
                            key={principle}
                            className="rounded-full border border-gray-300 bg-white px-2 py-0.5 text-[9px] uppercase tracking-[0.24em] text-gray-600"
                        >
                            {principle}
                        </span>
                    ))}
                </div>
            </div>

            {/* Exercise list */}
            <ol className="flex-1 divide-y divide-gray-200" aria-label="Exercises">
                {exercises.map((ex) => (
                    <li key={ex.id}>
                        <ExerciseRow
                            exercise={ex}
                            onUpdate={updateExercise}
                            onToggleSet={toggleSet}
                            onRemove={removeExercise}
                        />
                    </li>
                ))}
            </ol>

            {/* Footer */}
            <footer className="border-t-2 border-black flex sticky bottom-0 bg-white backdrop-blur-sm">
                <button
                    type="button"
                    onClick={() => setShowModal(true)}
                    className="flex-1 py-4 text-xs font-bold tracking-widest border-r border-black hover:bg-gray-50 transition-colors"
                >
                    + EXERCISE
                </button>
                <button
                    type="button"
                    onClick={handleFinish}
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