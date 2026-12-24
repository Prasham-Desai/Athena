'use client';

/**
 * Athena icon registry.
 *
 * Every icon in the interface comes from one family (Phosphor) and is imported
 * through this file, so the family, weight and naming stay consistent.
 * Icons are imported per-file (not from the package barrel) to keep dev
 * compiles and bundles small.
 *
 * Usage:
 *   import { Plus, CaretDown } from '@/components/ui/icons';
 *   <Plus className="h-4 w-4" />                    // regular weight (default)
 *   <BookOpen className="h-8 w-8" weight="duotone" /> // feature / empty states
 *   <SquaresFour weight="fill" />                   // active navigation state
 */

export type { Icon as IconType, IconProps, IconWeight } from '@phosphor-icons/react';

// --- Navigation & structure -------------------------------------------------
export { SquaresFour as LayoutDashboard } from '@phosphor-icons/react/dist/csr/SquaresFour';
export { SquaresFour } from '@phosphor-icons/react/dist/csr/SquaresFour';
export { GridFour as LayoutGrid } from '@phosphor-icons/react/dist/csr/GridFour';
export { List as Menu } from '@phosphor-icons/react/dist/csr/List';
export { ListBullets as List } from '@phosphor-icons/react/dist/csr/ListBullets';
export { ListChecks as ListTodo } from '@phosphor-icons/react/dist/csr/ListChecks';
export { Columns as Columns2 } from '@phosphor-icons/react/dist/csr/Columns';
export { Stack as Layers } from '@phosphor-icons/react/dist/csr/Stack';
export { DotsThreeVertical as MoreVertical } from '@phosphor-icons/react/dist/csr/DotsThreeVertical';
export { DotsSixVertical } from '@phosphor-icons/react/dist/csr/DotsSixVertical';
export { DotsThree } from '@phosphor-icons/react/dist/csr/DotsThree';
export { SidebarSimple } from '@phosphor-icons/react/dist/csr/SidebarSimple';
export { SignOut } from '@phosphor-icons/react/dist/csr/SignOut';

// --- Arrows & carets --------------------------------------------------------
export { ArrowLeft } from '@phosphor-icons/react/dist/csr/ArrowLeft';
export { ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
export { ArrowRight as MoveRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
export { ArrowUp } from '@phosphor-icons/react/dist/csr/ArrowUp';
export { ArrowDown } from '@phosphor-icons/react/dist/csr/ArrowDown';
export { ArrowUpRight } from '@phosphor-icons/react/dist/csr/ArrowUpRight';
export { ArrowDownRight } from '@phosphor-icons/react/dist/csr/ArrowDownRight';
export { ArrowsDownUp as ArrowUpDown } from '@phosphor-icons/react/dist/csr/ArrowsDownUp';
export { SortDescending as ArrowDownWideNarrow } from '@phosphor-icons/react/dist/csr/SortDescending';
export { ArrowSquareOut as ExternalLink } from '@phosphor-icons/react/dist/csr/ArrowSquareOut';
export { ArrowsOut as Maximize2 } from '@phosphor-icons/react/dist/csr/ArrowsOut';
export { ArrowsIn as Minimize2 } from '@phosphor-icons/react/dist/csr/ArrowsIn';
export { ArrowsClockwise as RefreshCw } from '@phosphor-icons/react/dist/csr/ArrowsClockwise';
export { ArrowCounterClockwise as RotateCcw } from '@phosphor-icons/react/dist/csr/ArrowCounterClockwise';
export { ArrowClockwise as RotateCw } from '@phosphor-icons/react/dist/csr/ArrowClockwise';
export { CaretDown as ChevronDown } from '@phosphor-icons/react/dist/csr/CaretDown';
export { CaretUp as ChevronUp } from '@phosphor-icons/react/dist/csr/CaretUp';
export { CaretLeft as ChevronLeft } from '@phosphor-icons/react/dist/csr/CaretLeft';
export { CaretRight as ChevronRight } from '@phosphor-icons/react/dist/csr/CaretRight';

// --- Actions ----------------------------------------------------------------
export { Plus } from '@phosphor-icons/react/dist/csr/Plus';
export { Minus } from '@phosphor-icons/react/dist/csr/Minus';
export { X } from '@phosphor-icons/react/dist/csr/X';
export { Check } from '@phosphor-icons/react/dist/csr/Check';
export { Checks as CheckCheck } from '@phosphor-icons/react/dist/csr/Checks';
export { MagnifyingGlass as Search } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
export { MagnifyingGlassPlus as ZoomIn } from '@phosphor-icons/react/dist/csr/MagnifyingGlassPlus';
export { MagnifyingGlassMinus as ZoomOut } from '@phosphor-icons/react/dist/csr/MagnifyingGlassMinus';
export { Funnel as Filter } from '@phosphor-icons/react/dist/csr/Funnel';
export { FunnelSimple as ListFilter } from '@phosphor-icons/react/dist/csr/FunnelSimple';
export { SlidersHorizontal } from '@phosphor-icons/react/dist/csr/SlidersHorizontal';
export { SlidersHorizontal as Settings2 } from '@phosphor-icons/react/dist/csr/SlidersHorizontal';
export { GearSix as Settings } from '@phosphor-icons/react/dist/csr/GearSix';
export { PencilSimple as Edit2 } from '@phosphor-icons/react/dist/csr/PencilSimple';
export { PencilSimpleLine as Edit3 } from '@phosphor-icons/react/dist/csr/PencilSimpleLine';
export { Pencil } from '@phosphor-icons/react/dist/csr/Pencil';
export { Pen } from '@phosphor-icons/react/dist/csr/Pen';
export { PenNib as PenTool } from '@phosphor-icons/react/dist/csr/PenNib';
export { Highlighter } from '@phosphor-icons/react/dist/csr/Highlighter';
export { Eraser } from '@phosphor-icons/react/dist/csr/Eraser';
export { TextT as Type } from '@phosphor-icons/react/dist/csr/TextT';
export { Trash as Trash2 } from '@phosphor-icons/react/dist/csr/Trash';
export { FloppyDisk as Save } from '@phosphor-icons/react/dist/csr/FloppyDisk';
export { DownloadSimple as Download } from '@phosphor-icons/react/dist/csr/DownloadSimple';
export { UploadSimple as Upload } from '@phosphor-icons/react/dist/csr/UploadSimple';
export { Link as Link2 } from '@phosphor-icons/react/dist/csr/Link';
export { Eye } from '@phosphor-icons/react/dist/csr/Eye';
export { EyeSlash as EyeOff } from '@phosphor-icons/react/dist/csr/EyeSlash';
export { Lock } from '@phosphor-icons/react/dist/csr/Lock';
export { LockOpen as Unlock } from '@phosphor-icons/react/dist/csr/LockOpen';
export { Key } from '@phosphor-icons/react/dist/csr/Key';

// --- Status & feedback ------------------------------------------------------
export { CheckCircle } from '@phosphor-icons/react/dist/csr/CheckCircle';
export { CheckCircle as CheckCircle2 } from '@phosphor-icons/react/dist/csr/CheckCircle';
export { CheckSquare } from '@phosphor-icons/react/dist/csr/CheckSquare';
export { Circle } from '@phosphor-icons/react/dist/csr/Circle';
export { Square } from '@phosphor-icons/react/dist/csr/Square';
export { Stop } from '@phosphor-icons/react/dist/csr/Stop';
export { WarningCircle as AlertCircle } from '@phosphor-icons/react/dist/csr/WarningCircle';
export { Warning as AlertTriangle } from '@phosphor-icons/react/dist/csr/Warning';
export { Warning as TriangleAlert } from '@phosphor-icons/react/dist/csr/Warning';
export { ShieldWarning as ShieldAlert } from '@phosphor-icons/react/dist/csr/ShieldWarning';
export { Info } from '@phosphor-icons/react/dist/csr/Info';
export { Question as HelpCircle } from '@phosphor-icons/react/dist/csr/Question';
export { CircleNotch as Loader2 } from '@phosphor-icons/react/dist/csr/CircleNotch';
export { Sparkle as Sparkles } from '@phosphor-icons/react/dist/csr/Sparkle';
export { Lightning as Zap } from '@phosphor-icons/react/dist/csr/Lightning';
export { Flame } from '@phosphor-icons/react/dist/csr/Flame';
export { Trophy } from '@phosphor-icons/react/dist/csr/Trophy';
export { Target } from '@phosphor-icons/react/dist/csr/Target';
export { Tag } from '@phosphor-icons/react/dist/csr/Tag';
export { BookmarkSimple as Bookmark } from '@phosphor-icons/react/dist/csr/BookmarkSimple';

// --- Time & planning --------------------------------------------------------
export { Clock } from '@phosphor-icons/react/dist/csr/Clock';
export { Clock as Clock3 } from '@phosphor-icons/react/dist/csr/Clock';
export { Timer } from '@phosphor-icons/react/dist/csr/Timer';
export { Hourglass } from '@phosphor-icons/react/dist/csr/Hourglass';
export { CalendarBlank as Calendar } from '@phosphor-icons/react/dist/csr/CalendarBlank';
export { CalendarDots as CalendarDays } from '@phosphor-icons/react/dist/csr/CalendarDots';
export { CalendarCheck as CalendarCheck2 } from '@phosphor-icons/react/dist/csr/CalendarCheck';
export { Repeat } from '@phosphor-icons/react/dist/csr/Repeat';

// --- Study content ----------------------------------------------------------
export { BookOpen } from '@phosphor-icons/react/dist/csr/BookOpen';
export { BookOpenText } from '@phosphor-icons/react/dist/csr/BookOpenText';
export { Books } from '@phosphor-icons/react/dist/csr/Books';
export { Notebook } from '@phosphor-icons/react/dist/csr/Notebook';
export { Scroll } from '@phosphor-icons/react/dist/csr/Scroll';
export { Exam } from '@phosphor-icons/react/dist/csr/Exam';
export { GraduationCap } from '@phosphor-icons/react/dist/csr/GraduationCap';
export { Stethoscope } from '@phosphor-icons/react/dist/csr/Stethoscope';
export { FileText } from '@phosphor-icons/react/dist/csr/FileText';
export { ClipboardText as FileCheck } from '@phosphor-icons/react/dist/csr/ClipboardText';
export { FileArrowDown as FileDown } from '@phosphor-icons/react/dist/csr/FileArrowDown';
export { FileCsv as FileSpreadsheet } from '@phosphor-icons/react/dist/csr/FileCsv';
export { FilePdf } from '@phosphor-icons/react/dist/csr/FilePdf';
export { FolderOpen } from '@phosphor-icons/react/dist/csr/FolderOpen';
export { Image } from '@phosphor-icons/react/dist/csr/Image';
export { Leaf } from '@phosphor-icons/react/dist/csr/Leaf';

// --- Subject glyphs (names persisted with each subject) ---------------------
export { Calculator } from '@phosphor-icons/react/dist/csr/Calculator';
export { Atom } from '@phosphor-icons/react/dist/csr/Atom';
export { Globe } from '@phosphor-icons/react/dist/csr/Globe';
export { Code } from '@phosphor-icons/react/dist/csr/Code';
export { Palette } from '@phosphor-icons/react/dist/csr/Palette';
export { MusicNotes as Music } from '@phosphor-icons/react/dist/csr/MusicNotes';
export { Flask as FlaskConical } from '@phosphor-icons/react/dist/csr/Flask';
export { Scales as Scale } from '@phosphor-icons/react/dist/csr/Scales';
export { Translate as Languages } from '@phosphor-icons/react/dist/csr/Translate';
export { Brain } from '@phosphor-icons/react/dist/csr/Brain';
export { Lightbulb } from '@phosphor-icons/react/dist/csr/Lightbulb';
export { Microscope } from '@phosphor-icons/react/dist/csr/Microscope';
export { Compass } from '@phosphor-icons/react/dist/csr/Compass';

// --- Data & charts ----------------------------------------------------------
export { Pulse as Activity } from '@phosphor-icons/react/dist/csr/Pulse';
export { ChartBar as BarChart } from '@phosphor-icons/react/dist/csr/ChartBar';
export { ChartBar as BarChart3 } from '@phosphor-icons/react/dist/csr/ChartBar';
export { ChartPie as PieChart } from '@phosphor-icons/react/dist/csr/ChartPie';
export { TrendUp as TrendingUp } from '@phosphor-icons/react/dist/csr/TrendUp';

// --- Media ------------------------------------------------------------------
export { Play } from '@phosphor-icons/react/dist/csr/Play';
export { Pause } from '@phosphor-icons/react/dist/csr/Pause';
export { SkipBack } from '@phosphor-icons/react/dist/csr/SkipBack';
export { SkipForward } from '@phosphor-icons/react/dist/csr/SkipForward';
export { Microphone as Mic } from '@phosphor-icons/react/dist/csr/Microphone';
export { Headphones } from '@phosphor-icons/react/dist/csr/Headphones';
export { SpeakerHigh as Volume2 } from '@phosphor-icons/react/dist/csr/SpeakerHigh';

// --- Appearance -------------------------------------------------------------
export { Sun } from '@phosphor-icons/react/dist/csr/Sun';
export { Moon } from '@phosphor-icons/react/dist/csr/Moon';
export { Monitor } from '@phosphor-icons/react/dist/csr/Monitor';

// --- Ayurvedic syllabus glyphs (matched to subject names, see subject-glyph.tsx) ---
export { FirstAidKit } from '@phosphor-icons/react/dist/csr/FirstAidKit';
export { Heartbeat } from '@phosphor-icons/react/dist/csr/Heartbeat';
export { Baby } from '@phosphor-icons/react/dist/csr/Baby';
export { Drop } from '@phosphor-icons/react/dist/csr/Drop';
export { Ear } from '@phosphor-icons/react/dist/csr/Ear';
export { Siren } from '@phosphor-icons/react/dist/csr/Siren';
export { Plant } from '@phosphor-icons/react/dist/csr/Plant';
export { Bone } from '@phosphor-icons/react/dist/csr/Bone';
export { Pill } from '@phosphor-icons/react/dist/csr/Pill';
export { Skull } from '@phosphor-icons/react/dist/csr/Skull';
export { Dna } from '@phosphor-icons/react/dist/csr/Dna';
export { TestTube } from '@phosphor-icons/react/dist/csr/TestTube';
export { PersonSimpleTaiChi } from '@phosphor-icons/react/dist/csr/PersonSimpleTaiChi';
export { GenderFemale } from '@phosphor-icons/react/dist/csr/GenderFemale';
export { FlowerLotus } from '@phosphor-icons/react/dist/csr/FlowerLotus';
export { HandHeart } from '@phosphor-icons/react/dist/csr/HandHeart';
export { ChartLine } from '@phosphor-icons/react/dist/csr/ChartLine';
export { Star } from '@phosphor-icons/react/dist/csr/Star';

// --- Editing and files (document viewer, uploads) ----------------------------
export { ArrowUUpLeft as Undo } from '@phosphor-icons/react/dist/csr/ArrowUUpLeft';
export { ArrowUUpRight as Redo } from '@phosphor-icons/react/dist/csr/ArrowUUpRight';
export { LineSegment } from '@phosphor-icons/react/dist/csr/LineSegment';
export { Rectangle } from '@phosphor-icons/react/dist/csr/Rectangle';
export { CloudArrowUp } from '@phosphor-icons/react/dist/csr/CloudArrowUp';
export { FileImage } from '@phosphor-icons/react/dist/csr/FileImage';
