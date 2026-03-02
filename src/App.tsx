/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  BookOpen, 
  BarChart3, 
  Info, 
  ExternalLink, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  RefreshCcw,
  GraduationCap,
  BrainCircuit,
  Zap,
  Library
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utility for Tailwind classes ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
type Language = 'es' | 'en';

interface Option {
  text: string;
  isCorrect: boolean;
  feedback: string;
}

interface Question {
  level: string;
  question: string;
  options: Option[];
}

interface Subject {
  name: string;
  questions: Question[];
}

type Tab = 'practice' | 'progress' | 'methodology' | 'resources';

// --- Data ---
const DATA: Record<Language, Record<string, Question[]>> = {
  es: {
    'Matemáticas': [
      { level: "Álgebra", question: "¿Cuál es el valor de x en la ecuación 2x + 5 = 15?", options: [{ text: "5", isCorrect: true, feedback: "Restamos 5 de ambos lados (10) y dividimos por 2." }, { text: "10", isCorrect: false, feedback: "Ese sería el resultado antes de dividir por 2." }, { text: "7.5", isCorrect: false, feedback: "Cálculo incorrecto." }] },
      { level: "Geometría", question: "¿Cuántos grados suman los ángulos internos de un triángulo?", options: [{ text: "180°", isCorrect: true, feedback: "Es una propiedad fundamental de la geometría euclidiana." }, { text: "360°", isCorrect: false, feedback: "Esa es la suma para cuadriláteros." }, { text: "90°", isCorrect: false, feedback: "Solo un ángulo recto mide eso." }] },
      { level: "Cálculo", question: "¿Cuál es la derivada de x²?", options: [{ text: "2x", isCorrect: true, feedback: "Aplicando la regla de la potencia: n*x^(n-1)." }, { text: "x", isCorrect: false, feedback: "Falta el coeficiente 2." }, { text: "2", isCorrect: false, feedback: "Esa es la derivada de 2x." }] }
    ],
    'Español': [
      { level: "Gramática", question: "¿Cuál de estas palabras es esdrújula?", options: [{ text: "Pájaro", isCorrect: true, feedback: "Lleva el acento en la antepenúltima sílaba y siempre se tilda." }, { text: "Camión", isCorrect: false, feedback: "Es una palabra aguda." }, { text: "Mesa", isCorrect: false, feedback: "Es una palabra grave o llana." }] },
      { level: "Ortografía", question: "¿Cuándo se usa la 'h'?", options: [{ text: "En palabras que empiezan por 'hie-' o 'hue-'", isCorrect: true, feedback: "Como 'hierro' o 'huevo'." }, { text: "Siempre al final de palabra", isCorrect: false, feedback: "Muy pocas palabras terminan en h en español." }, { text: "Nunca se usa", isCorrect: false, feedback: "La h es muda pero obligatoria en muchas palabras." }] }
    ],
    'Reading': [
      { level: "Comprensión", question: "¿Qué es una inferencia?", options: [{ text: "Una conclusión lógica basada en evidencia", isCorrect: true, feedback: "Es leer 'entre líneas' usando pistas del texto." }, { text: "Un resumen literal", isCorrect: false, feedback: "Eso es parafrasear." }, { text: "La opinión del autor", isCorrect: false, feedback: "No necesariamente es una inferencia." }] }
    ],
    'ESOL': [
      { level: "Vocabulary", question: "What is the synonym of 'Happy'?", options: [{ text: "Joyful", isCorrect: true, feedback: "Both express a state of pleasure or contentment." }, { text: "Sad", isCorrect: false, feedback: "Sad is an antonym (opposite), expressing sorrow rather than joy." }, { text: "Angry", isCorrect: false, feedback: "Angry is a different emotion entirely, expressing displeasure or hostility." }] }
    ],
    'Ingeniería': [
      { level: "Termodinámica", question: "¿Qué dice la primera ley de la termodinámica?", options: [{ text: "La energía no se crea ni se destruye", isCorrect: true, feedback: "Solo se transforma de una forma a otra." }, { text: "La entropía siempre aumenta", isCorrect: false, feedback: "Esa es la segunda ley." }, { text: "El cero absoluto es inalcanzable", isCorrect: false, feedback: "Esa es la tercera ley." }] },
      { level: "Materiales", question: "¿Qué es la ductilidad?", options: [{ text: "Capacidad de deformarse plásticamente sin romperse", isCorrect: true, feedback: "Permite formar hilos o alambres." }, { text: "Resistencia a ser rayado", isCorrect: false, feedback: "Eso es la dureza." }, { text: "Resistencia a la rotura", isCorrect: false, feedback: "Eso es la tenacidad." }] }
    ],
    'Medicina': [
      { level: "Anatomía", question: "¿Cuál es el hueso más largo del cuerpo humano?", options: [{ text: "Fémur", isCorrect: true, feedback: "Hueso del muslo, crucial para el soporte y movimiento." }, { text: "Húmero", isCorrect: false, feedback: "Hueso del brazo superior." }, { text: "Tibia", isCorrect: false, feedback: "Hueso frontal de la pierna inferior." }] },
      { level: "Fisiología", question: "¿Qué órgano produce la insulina?", options: [{ text: "Páncreas", isCorrect: true, feedback: "Específicamente las células beta de los islotes de Langerhans." }, { text: "Hígado", isCorrect: false, feedback: "Produce bilis y procesa nutrientes." }, { text: "Riñón", isCorrect: false, feedback: "Filtra la sangre." }] }
    ],
    'Ciencias': [
      { level: "Método Científico", question: "¿Cuál es el primer paso del método científico?", options: [{ text: "Observación", isCorrect: true, feedback: "Todo empieza notando un fenómeno o problema en el entorno." }, { text: "Hipótesis", isCorrect: false, feedback: "La hipótesis es una explicación tentativa que viene después de observar y plantear una pregunta." }, { text: "Experimentación", isCorrect: false, feedback: "La experimentación se realiza para probar la validez de la hipótesis, no es el inicio." }] }
    ],
    'Biología': [
      { level: "Célula", question: "¿Cuál es la 'central energética' de la célula?", options: [{ text: "Mitocondria", isCorrect: true, feedback: "Donde se produce el ATP mediante la respiración celular." }, { text: "Núcleo", isCorrect: false, feedback: "Contiene el material genético." }, { text: "Ribosoma", isCorrect: false, feedback: "Sintetiza proteínas." }] },
      { level: "Genética", question: "¿Qué significa ADN?", options: [{ text: "Ácido Desoxirribonucleico", isCorrect: true, feedback: "La molécula que contiene las instrucciones genéticas." }, { text: "Ácido Ribonucleico", isCorrect: false, feedback: "Ese es el ARN." }, { text: "Adenina Dinucleótido", isCorrect: false, feedback: "Nombre incorrecto." }] }
    ],
    'Cívica': [
      { level: "Gobierno", question: "¿Cuáles son los tres poderes del Estado?", options: [{ text: "Ejecutivo, Legislativo y Judicial", isCorrect: true, feedback: "Base de la democracia moderna para el equilibrio de poder." }, { text: "Político, Militar y Civil", isCorrect: false, feedback: "No son los poderes constitucionales." }, { text: "Local, Regional y Nacional", isCorrect: false, feedback: "Esas son divisiones territoriales." }] }
    ],
    'Historia': [
      { level: "Edad Media", question: "¿Qué evento marcó el fin de la Edad Media?", options: [{ text: "Caída de Constantinopla (1453)", isCorrect: true, feedback: "También se asocia con el descubrimiento de América (1492)." }, { text: "Revolución Francesa", isCorrect: false, feedback: "Marcó el fin de la Edad Moderna." }, { text: "Caída del Imperio Romano de Occidente", isCorrect: false, feedback: "Marcó el inicio de la Edad Media." }] }
    ],
    'Geografía': [
      { level: "Cartografía", question: "¿Qué línea imaginaria divide la Tierra en Hemisferio Norte y Sur?", options: [{ text: "Ecuador", isCorrect: true, feedback: "Es el círculo máximo perpendicular al eje de rotación." }, { text: "Meridiano de Greenwich", isCorrect: false, feedback: "Divide en Este y Oeste." }, { text: "Trópico de Cáncer", isCorrect: false, feedback: "Está al norte del Ecuador." }] }
    ],
    'Física': [
      { level: "Mecánica", question: "¿Qué es la inercia?", options: [{ text: "Resistencia de un cuerpo a cambiar su estado de movimiento", isCorrect: true, feedback: "Primera ley de Newton." }, { text: "La fuerza de gravedad", isCorrect: false, feedback: "Es una fuerza de atracción." }, { text: "La velocidad máxima", isCorrect: false, feedback: "No tiene relación directa." }] }
    ],
    'Química': [
      { level: "Tabla Periódica", question: "¿Cuál es el símbolo químico del Oro?", options: [{ text: "Au", isCorrect: true, feedback: "Del latín 'Aurum'." }, { text: "Ag", isCorrect: false, feedback: "Es Plata (Argentum)." }, { text: "Fe", isCorrect: false, feedback: "Es Hierro (Ferrum)." }] }
    ],
    'Mecánica Cuántica': [
      { level: "Dualidad", question: "¿Qué propone la dualidad onda-partícula?", options: [{ text: "Que la luz y la materia tienen propiedades de ambas", isCorrect: true, feedback: "Concepto clave introducido por De Broglie." }, { text: "Que todo es una onda", isCorrect: false, feedback: "Solo es la mitad de la teoría." }, { text: "Que nada existe realmente", isCorrect: false, feedback: "Interpretación filosófica errónea." }] },
      { level: "Entrelazamiento", question: "¿Qué es el entrelazamiento cuántico?", options: [{ text: "Partículas conectadas cuyo estado depende uno del otro sin importar la distancia", isCorrect: true, feedback: "Einstein lo llamó 'acción fantasmal a distancia'." }, { text: "Cuando dos átomos se fusionan", isCorrect: false, feedback: "Eso es fusión nuclear." }, { text: "Un tipo de enlace químico", isCorrect: false, feedback: "Es un fenómeno puramente cuántico." }] }
    ],
    'Astrofísica': [
      { level: "Agujeros Negros", question: "¿Cómo se llama el punto de no retorno de un agujero negro?", options: [{ text: "Horizonte de Sucesos", isCorrect: true, feedback: "Es el límite físico donde la gravedad impide incluso el escape de la luz." }, { text: "Singularidad", isCorrect: false, feedback: "Es el centro puntual de densidad infinita dentro del horizonte." }, { text: "Disco de acreción", isCorrect: false, feedback: "Es el gas caliente que gira alrededor, fuera del horizonte." }] },
      { level: "Estrellas", question: "¿Cuál es el destino final de nuestro Sol?", options: [{ text: "Enana Blanca", isCorrect: true, feedback: "Terminará como un remanente denso de carbono y oxígeno tras agotar su helio." }, { text: "Supernova", isCorrect: false, feedback: "El Sol no tiene la masa crítica para estallar violentamente." }, { text: "Agujero Negro", isCorrect: false, feedback: "Requiere una masa al menos 20 veces superior a la del Sol." }] },
      { level: "Exoplanetas", question: "¿Qué método detecta planetas al observar la caída de brillo de su estrella?", options: [{ text: "Tránsito", isCorrect: true, feedback: "El planeta bloquea una pequeña fracción de luz al pasar frente a la estrella." }, { text: "Velocidad Radial", isCorrect: false, feedback: "Mide el bamboleo de la estrella debido al tirón gravitatorio." }, { text: "Imagen Directa", isCorrect: false, feedback: "Captura directamente la luz del planeta, muy difícil por el brillo estelar." }] }
    ],
    'Robótica': [
      { level: "Sensores", question: "¿Qué sensor mide la distancia emitiendo ondas de sonido?", options: [{ text: "Ultrasonido", isCorrect: true, feedback: "Mide el tiempo de rebote de un pulso acústico." }, { text: "Lidar", isCorrect: false, feedback: "Utiliza pulsos de luz láser en lugar de sonido." }, { text: "Infrarrojo", isCorrect: false, feedback: "Mide la radiación de calor o luz no visible." }] },
      { level: "Actuadores", question: "¿Qué tipo de motor permite un control preciso de la posición angular?", options: [{ text: "Servomotor", isCorrect: true, feedback: "Incluye un sensor de posición para retroalimentación constante." }, { text: "Motor DC", isCorrect: false, feedback: "Gira continuamente sin control de posición intrínseco." }, { text: "Motor Paso a Paso", isCorrect: false, feedback: "Se mueve en pasos discretos, pero el servomotor es más común para ángulos específicos." }] }
    ]
  },
  en: {
    'Mathematics': [
      { level: "Algebra", question: "Solve for x: 3x - 4 = 11", options: [{ text: "5", isCorrect: true, feedback: "Add 4 to both sides (15) then divide by 3." }, { text: "3", isCorrect: false, feedback: "Incorrect calculation." }, { text: "15", isCorrect: false, feedback: "Result before division." }] },
      { level: "Geometry", question: "Sum of interior angles in a triangle?", options: [{ text: "180°", isCorrect: true, feedback: "Fundamental property of Euclidean geometry." }, { text: "360°", isCorrect: false, feedback: "That's for quadrilaterals." }, { text: "90°", isCorrect: false, feedback: "Only a right angle measures that." }] }
    ],
    'Spanish': [
      { level: "Basics", question: "How do you say 'Good Morning' in Spanish?", options: [{ text: "Buenos Días", isCorrect: true, feedback: "Common greeting used until noon." }, { text: "Buenas Noches", isCorrect: false, feedback: "Used for 'Good Night'." }, { text: "Hola", isCorrect: false, feedback: "Generic 'Hello'." }] }
    ],
    'Biology': [
      { level: "Cells", question: "What is the 'powerhouse' of the cell?", options: [{ text: "Mitochondria", isCorrect: true, feedback: "Where ATP is produced via cellular respiration." }, { text: "Nucleus", isCorrect: false, feedback: "Contains genetic material." }, { text: "Ribosome", isCorrect: false, feedback: "Synthesizes proteins." }] }
    ],
    'History': [
      { level: "World War II", question: "When did WWII end?", options: [{ text: "1945", isCorrect: true, feedback: "Marked by the surrender of Germany and Japan." }, { text: "1918", isCorrect: false, feedback: "That was the end of WWI." }, { text: "1939", isCorrect: false, feedback: "That was the start of WWII." }] }
    ],
    'Engineering': [
      { level: "Statics", question: "What is a state of equilibrium?", options: [{ text: "When the net force and net moment are zero", isCorrect: true, feedback: "The object remains at rest or constant velocity." }, { text: "When an object is moving fast", isCorrect: false, feedback: "Movement doesn't define equilibrium." }, { text: "When gravity is ignored", isCorrect: false, feedback: "Gravity is a force to be balanced." }] }
    ],
    'Medicine': [
      { level: "Pharmacology", question: "What is an antibiotic used for?", options: [{ text: "Bacterial infections", isCorrect: true, feedback: "They kill or inhibit the growth of bacteria." }, { text: "Viral infections", isCorrect: false, feedback: "Antibiotics do not work on viruses." }, { text: "Pain relief", isCorrect: false, feedback: "Those are analgesics." }] }
    ],
    'Quantum Mechanics': [
      { level: "Schrödinger", question: "What does Schrödinger's cat represent?", options: [{ text: "Superposition of states", isCorrect: true, feedback: "The cat is both dead and alive until observed." }, { text: "Animal rights", isCorrect: false, feedback: "It's a thought experiment, not about pets." }, { text: "Nuclear decay", isCorrect: false, feedback: "The trigger is decay, but the concept is superposition." }] }
    ],
    'Astrophysics': [
      { level: "Black Holes", question: "What is the event horizon?", options: [{ text: "Point of no return", isCorrect: true, feedback: "Not even light can escape its gravitational pull." }, { text: "Singularity", isCorrect: false, feedback: "The infinite density core." }, { text: "Accretion disk", isCorrect: false, feedback: "Hot gas orbiting outside." }] },
      { level: "Stars", question: "What is the final stage of our Sun?", options: [{ text: "White Dwarf", isCorrect: true, feedback: "A dense remnant of carbon and oxygen." }, { text: "Supernova", isCorrect: false, feedback: "The Sun lacks the mass for such an explosion." }, { text: "Black Hole", isCorrect: false, feedback: "Requires much more mass." }] }
    ],
    'Robotics': [
      { level: "Sensors", question: "Which sensor measures distance using sound waves?", options: [{ text: "Ultrasonic", isCorrect: true, feedback: "Measures the bounce-back time of an acoustic pulse." }, { text: "Lidar", isCorrect: false, feedback: "Uses laser light pulses." }, { text: "Infrared", isCorrect: false, feedback: "Measures heat or non-visible light." }] }
    ],
    'Programming': [
      { level: "Algorithms", question: "What is the time complexity of a binary search?", options: [{ text: "O(log n)", isCorrect: true, feedback: "Divides the search space by half each step." }, { text: "O(n)", isCorrect: false, feedback: "Linear search complexity." }, { text: "O(n log n)", isCorrect: false, feedback: "Common in sorting algorithms." }] }
    ]
  }
};

const FORGETTING_CURVE_DATA = [
  { day: 0, retention: 100, label: 'Inmediato' },
  { day: 1, retention: 80, label: 'Día 1' },
  { day: 2, retention: 60, label: 'Día 2' },
  { day: 4, retention: 45, label: 'Día 4' },
  { day: 7, retention: 33, label: 'Día 7' },
  { day: 14, retention: 25, label: 'Día 14' },
  { day: 30, retention: 20, label: 'Día 30' },
];

const SPACED_REPETITION_DATA = [
  { day: 0, retention: 100, type: 'Sin Repaso' },
  { day: 1, retention: 80, type: 'Sin Repaso' },
  { day: 2, retention: 60, type: 'Sin Repaso' },
  { day: 3, retention: 50, type: 'Sin Repaso' },
  { day: 4, retention: 45, type: 'Sin Repaso' },
  { day: 5, retention: 40, type: 'Sin Repaso' },
  { day: 6, retention: 35, type: 'Sin Repaso' },
  { day: 7, retention: 30, type: 'Sin Repaso' },
];

const SPACED_REPETITION_ACTIVE_DATA = [
  { day: 0, retention: 100, type: 'Con Repaso' },
  { day: 1, retention: 100, type: 'Con Repaso' }, // Repaso día 1
  { day: 2, retention: 90, type: 'Con Repaso' },
  { day: 3, retention: 100, type: 'Con Repaso' }, // Repaso día 3
  { day: 4, retention: 95, type: 'Con Repaso' },
  { day: 5, retention: 92, type: 'Con Repaso' },
  { day: 6, retention: 100, type: 'Con Repaso' }, // Repaso día 6
  { day: 7, retention: 98, type: 'Con Repaso' },
];

const RESOURCES = [
  {
    title: "The Learning Scientists",
    desc: "Estrategias de aprendizaje basadas en evidencia científica.",
    url: "https://www.learningscientists.org/retrieval-practice",
    category: "Ciencia"
  },
  {
    title: "Retrieval Practice",
    desc: "Guía completa sobre el poder de la recuperación activa.",
    url: "https://www.retrievalpractice.org/",
    category: "Metodología"
  },
  {
    title: "Make It Stick",
    desc: "El libro definitivo sobre cómo aprendemos realmente.",
    url: "https://www.amazon.com/Make-Stick-Science-Successful-Learning/dp/0674729013",
    category: "Libro"
  },
  {
    title: "Anki - Spaced Repetition",
    desc: "Herramienta líder para implementar repetición espaciada.",
    url: "https://apps.ankiweb.net/",
    category: "Herramienta"
  }
];

// --- Components ---

export default function App() {
  const [lang, setLang] = useState<Language>('es');
  const [activeTab, setActiveTab] = useState<Tab>('practice');
  const [currentSubject, setCurrentSubject] = useState<string>('');
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [userPrediction, setUserPrediction] = useState('');
  const [isRevealed, setIsRevealed] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [progress, setProgress] = useState<Record<string, Set<number>>>({});
  const [isMobile, setIsMobile] = useState(false);

  // Device detection
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Initialize subject
  useEffect(() => {
    const subjects = Object.keys(DATA[lang]);
    if (!subjects.includes(currentSubject)) {
      setCurrentSubject(subjects[0]);
      setCurrentLevelIdx(0);
    }
  }, [lang]);

  const currentQuestions = useMemo(() => DATA[lang][currentSubject] || [], [lang, currentSubject]);
  const currentQuestion = currentQuestions[currentLevelIdx];

  const handleReveal = () => {
    if (userPrediction.trim()) {
      setIsRevealed(true);
    }
  };

  const handleOptionSelect = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    
    if (currentQuestion.options[idx].isCorrect) {
      const newProgress = { ...progress };
      if (!newProgress[currentSubject]) newProgress[currentSubject] = new Set();
      newProgress[currentSubject].add(currentLevelIdx);
      setProgress(newProgress);
    }
  };

  const nextLevel = () => {
    if (currentLevelIdx < currentQuestions.length - 1) {
      setCurrentLevelIdx(prev => prev + 1);
      resetQuestion();
    } else {
      setActiveTab('progress');
    }
  };

  const resetQuestion = () => {
    setUserPrediction('');
    setIsRevealed(false);
    setSelectedOption(null);
  };

  const getSubjectProgress = (subject: string) => {
    const total = DATA[lang][subject]?.length || 0;
    const done = progress[subject]?.size || 0;
    return total === 0 ? 0 : Math.round((done / total) * 100);
  };

  const progressChartData = useMemo(() => {
    return Object.keys(DATA[lang]).map(s => ({
      name: s,
      value: getSubjectProgress(s)
    }));
  }, [lang, progress]);

  return (
    <div className="min-h-screen bg-[#FDF8F5] text-[#4A3B32] font-sans selection:bg-[#D96C53]/30">
      {/* Header */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-[#D96C53] flex items-center justify-center text-white shadow-xl shadow-[#D96C53]/20">
            <GraduationCap size={isMobile ? 24 : 32} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tighter text-[#2C5545]">
              Estudio<span className="text-[#D96C53]">Pro</span>
            </h1>
            <p className="text-[8px] sm:text-[10px] font-bold uppercase tracking-widest text-[#4A3B32]/50">Sistema de Retención Activa</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 bg-white/80 backdrop-blur p-1 sm:p-1.5 rounded-full border border-gray-100 shadow-sm">
          <button 
            onClick={() => setLang('es')}
            className={cn(
              "px-4 sm:px-6 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-[11px] font-black transition-all",
              lang === 'es' ? "bg-[#D96C53] text-white" : "text-gray-400 hover:text-[#4A3B32]"
            )}
          >
            ESPAÑOL
          </button>
          <button 
            onClick={() => setLang('en')}
            className={cn(
              "px-4 sm:px-6 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-[11px] font-black transition-all",
              lang === 'en' ? "bg-[#D96C53] text-white" : "text-gray-400 hover:text-[#4A3B32]"
            )}
          >
            ENGLISH
          </button>
        </div>

        <nav className="flex gap-1 sm:gap-2 bg-gray-100/50 p-1 sm:p-1.5 rounded-xl sm:rounded-2xl w-full md:w-auto overflow-x-auto no-scrollbar">
          {[
            { id: 'practice', icon: BrainCircuit, label: lang === 'es' ? 'Práctica' : 'Practice' },
            { id: 'progress', icon: BarChart3, label: lang === 'es' ? 'Progreso' : 'Progress' },
            { id: 'methodology', icon: Zap, label: lang === 'es' ? 'Método' : 'Method' },
            { id: 'resources', icon: Library, label: lang === 'es' ? 'Recursos' : 'Resources' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as Tab)}
              className={cn(
                "flex items-center justify-center gap-2 px-3 sm:px-4 py-2 text-[10px] sm:text-[11px] font-black uppercase tracking-widest rounded-lg sm:rounded-xl transition-all flex-1 md:flex-none whitespace-nowrap",
                activeTab === t.id ? "bg-white shadow-sm text-[#2C5545]" : "text-gray-400 hover:text-[#4A3B32]"
              )}
            >
              <t.icon size={isMobile ? 12 : 14} />
              <span className={cn(isMobile ? "inline" : "inline")}>{t.label}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-6 pb-24">
        <AnimatePresence mode="wait">
          {activeTab === 'practice' && (
            <motion.div
              key="practice"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Subject Selection */}
              <div className="space-y-4">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-[#D96C53] flex items-center gap-2">
                  <BookOpen size={14} />
                  {lang === 'es' ? '1. Rama del Conocimiento' : '1. Subject Area'}
                </label>
                <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
                  {Object.keys(DATA[lang]).map(subject => (
                    <button
                      key={subject}
                      onClick={() => {
                        setCurrentSubject(subject);
                        setCurrentLevelIdx(0);
                        resetQuestion();
                      }}
                      className={cn(
                        "px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all border",
                        currentSubject === subject 
                          ? "bg-[#2C5545] text-white border-[#2C5545] shadow-lg shadow-[#2C5545]/20" 
                          : "bg-white text-gray-400 border-gray-100 hover:border-[#2C5545]/30"
                      )}
                    >
                      {subject}
                    </button>
                  ))}
                </div>
              </div>

              {/* Level Selection */}
              <div className="bg-white/50 backdrop-blur-sm p-4 rounded-3xl border border-white shadow-sm flex items-center gap-6 overflow-x-auto no-scrollbar">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#4A3B32]/40 whitespace-nowrap">
                  {lang === 'es' ? 'Nivel:' : 'Level:'}
                </span>
                <div className="flex gap-2">
                  {currentQuestions.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setCurrentLevelIdx(i);
                        resetQuestion();
                      }}
                      className={cn(
                        "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border whitespace-nowrap",
                        currentLevelIdx === i 
                          ? "bg-[#D96C53] text-white border-[#D96C53]" 
                          : progress[currentSubject]?.has(i)
                            ? "bg-[#2C5545]/10 text-[#2C5545] border-[#2C5545]/20"
                            : "bg-white text-gray-400 border-gray-100"
                      )}
                    >
                      {q.level} {progress[currentSubject]?.has(i) && '✓'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Main Card */}
              <div className="bg-white rounded-[32px] sm:rounded-[40px] p-6 sm:p-16 border border-[#D96C53]/10 shadow-2xl shadow-[#4A3B32]/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#D96C53]/5 rounded-full -mr-32 -mt-32 blur-3xl" />
                
                <div className="relative z-10">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-8 sm:mb-12">
                    <span className="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-[#2C5545] text-white text-[9px] sm:text-[10px] font-black uppercase tracking-widest">
                      {currentSubject}
                    </span>
                    <span className="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-[#D96C53]/10 text-[#D96C53] text-[9px] sm:text-[10px] font-black uppercase tracking-widest">
                      {currentQuestion?.level}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-[#2C5545] leading-tight mb-10 sm:mb-16 font-serif italic">
                    {currentQuestion?.question}
                  </h2>

                  <div className="space-y-8 sm:space-y-12">
                    {/* Active Recall Step */}
                    <div className="bg-[#FDF8F5] p-6 sm:p-8 rounded-2xl sm:rounded-3xl border-2 border-dashed border-[#D96C53]/30">
                      <div className="flex items-center justify-between mb-4 sm:mb-6">
                        <label className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-[#D96C53]">
                          {lang === 'es' ? 'Paso 1: Recuerdo Activo' : 'Step 1: Active Recall'}
                        </label>
                        <div className="flex items-center gap-2 text-[9px] sm:text-[10px] font-bold text-[#D96C53]/60">
                          <Info size={12} />
                          <span className="hidden xs:inline">{lang === 'es' ? 'No mires las opciones aún' : 'Don\'t look at options yet'}</span>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-4">
                        <input
                          type="text"
                          value={userPrediction}
                          onChange={(e) => setUserPrediction(e.target.value)}
                          disabled={isRevealed}
                          placeholder={lang === 'es' ? 'Escribe tu respuesta aquí...' : 'Type your answer here...'}
                          className="flex-1 bg-white border border-gray-200 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-base sm:text-lg font-medium outline-none focus:ring-4 focus:ring-[#D96C53]/10 transition-all disabled:opacity-50"
                        />
                        <button
                          onClick={handleReveal}
                          disabled={isRevealed || !userPrediction.trim()}
                          className="bg-[#D96C53] text-white px-8 sm:px-10 py-4 sm:p-5 rounded-xl sm:rounded-2xl font-black uppercase text-[10px] sm:text-xs tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-[#D96C53]/30 disabled:opacity-50 disabled:scale-100"
                        >
                          {lang === 'es' ? 'REVELAR' : 'REVEAL'}
                        </button>
                      </div>
                    </div>

                    {/* Options Step */}
                    <div className={cn(
                      "transition-all duration-700 space-y-4 sm:space-y-6",
                      !isRevealed ? "blur-xl opacity-10 pointer-events-none scale-95" : "blur-0 opacity-100"
                    )}>
                      <label className="block text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-gray-400">
                        {lang === 'es' ? 'Paso 2: Confirma tu conocimiento' : 'Step 2: Confirm your knowledge'}
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                        {currentQuestion?.options.map((opt, i) => (
                          <button
                            key={i}
                            onClick={() => handleOptionSelect(i)}
                            className={cn(
                              "p-4 sm:p-6 rounded-xl sm:rounded-2xl text-left border-2 transition-all flex justify-between items-center group",
                              selectedOption === null 
                                ? "bg-white border-gray-100 hover:border-[#D96C53]/30" 
                                : opt.isCorrect
                                  ? "bg-green-50 border-green-500 text-green-900"
                                  : selectedOption === i
                                    ? "bg-red-50 border-red-500 text-red-900"
                                    : "bg-white border-gray-100 opacity-50"
                            )}
                          >
                            <span className="font-bold text-base sm:text-lg">
                              <span className="text-[#D96C53] mr-2 sm:mr-3 font-black">{String.fromCharCode(65 + i)}.</span>
                              {opt.text}
                            </span>
                            {selectedOption !== null && (
                              opt.isCorrect ? <CheckCircle2 className="text-green-500 shrink-0" /> : selectedOption === i ? <XCircle className="text-red-500 shrink-0" /> : null
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Feedback Panel */}
              <AnimatePresence>
                {selectedOption !== null && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className={cn(
                      "p-6 sm:p-10 rounded-[24px] sm:rounded-[32px] border-2 shadow-xl space-y-4 sm:space-y-6",
                      currentQuestion.options[selectedOption].isCorrect 
                        ? "bg-green-50 border-green-200 text-green-900" 
                        : "bg-red-50 border-red-200 text-red-900"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {currentQuestion.options[selectedOption].isCorrect ? <Zap className="text-green-600" /> : <RefreshCcw className="text-red-600" />}
                      <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest">
                        {currentQuestion.options[selectedOption].isCorrect 
                          ? (lang === 'es' ? '¡Excelente Dominio!' : 'Excellent Mastery!')
                          : (lang === 'es' ? 'Oportunidad de Aprendizaje' : 'Learning Opportunity')}
                      </span>
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                      <div className="p-4 sm:p-6 bg-white/50 rounded-xl sm:rounded-2xl border border-current/10">
                        <p className="text-[9px] sm:text-xs font-black uppercase tracking-widest opacity-50 mb-1 sm:mb-2">
                          {lang === 'es' ? 'Tu Selección:' : 'Your Selection:'} {currentQuestion.options[selectedOption].text}
                        </p>
                        <p className="text-base sm:text-xl font-medium leading-relaxed">
                          {currentQuestion.options[selectedOption].feedback}
                        </p>
                      </div>

                      {!currentQuestion.options[selectedOption].isCorrect && (
                        <div className="p-4 sm:p-6 bg-green-500/10 rounded-xl sm:rounded-2xl border border-green-500/20 text-green-900">
                          <p className="text-[9px] sm:text-xs font-black uppercase tracking-widest opacity-50 mb-1 sm:mb-2">
                            {lang === 'es' ? 'Respuesta Correcta:' : 'Correct Answer:'} {currentQuestion.options.find(o => o.isCorrect)?.text}
                          </p>
                          <p className="text-base sm:text-xl font-medium leading-relaxed">
                            {currentQuestion.options.find(o => o.isCorrect)?.feedback}
                          </p>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={nextLevel}
                      className="w-full sm:w-auto bg-[#D96C53] text-white px-8 sm:px-10 py-3 sm:py-4 rounded-lg sm:rounded-xl font-black uppercase text-[10px] sm:text-[11px] tracking-widest flex items-center justify-center gap-2 hover:gap-4 transition-all shadow-lg shadow-[#D96C53]/20"
                    >
                      {currentLevelIdx < currentQuestions.length - 1 
                        ? (lang === 'es' ? 'Siguiente Nivel' : 'Next Level')
                        : (lang === 'es' ? 'Ver Progreso' : 'View Progress')}
                      <ChevronRight size={16} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {activeTab === 'progress' && (
            <motion.div
              key="progress"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6 sm:space-y-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                <div className="lg:col-span-2 bg-white p-6 sm:p-10 rounded-[32px] sm:rounded-[40px] border border-gray-100 shadow-xl overflow-hidden">
                  <h3 className="text-lg sm:text-xl font-black text-[#2C5545] mb-6 sm:mb-8 uppercase tracking-widest">
                    {lang === 'es' ? 'Dominio por Rama' : 'Mastery by Subject'}
                  </h3>
                  <div className="h-[300px] sm:h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={progressChartData} margin={{ top: 10, right: 10, left: -30, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                        <XAxis 
                          dataKey="name" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fontSize: isMobile ? 8 : 10, fontWeight: 800, fill: '#4A3B32' }} 
                        />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip 
                          cursor={{ fill: '#FDF8F5' }}
                          contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}
                        />
                        <Bar 
                          dataKey="value" 
                          fill="#D96C53" 
                          radius={[6, 6, 6, 6]} 
                          barSize={isMobile ? 20 : 40}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-6">
                  {progressChartData.map((s, i) => (
                    <div key={i} className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
                      <div>
                        <p className="text-[8px] sm:text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{s.name}</p>
                        <p className="text-xl sm:text-2xl font-black text-[#2C5545]">{s.value}%</p>
                      </div>
                      <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full border-4 border-[#FDF8F5] flex items-center justify-center relative">
                        <svg className="w-full h-full -rotate-90">
                          <circle
                            cx={isMobile ? "24" : "32"}
                            cy={isMobile ? "24" : "32"}
                            r={isMobile ? "20" : "28"}
                            fill="transparent"
                            stroke="#D96C53"
                            strokeWidth="4"
                            strokeDasharray={isMobile ? 125 : 175}
                            strokeDashoffset={(isMobile ? 125 : 175) - ((isMobile ? 125 : 175) * s.value) / 100}
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'methodology' && (
            <motion.div
              key="methodology"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8 sm:space-y-12"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 items-center">
                <div className="space-y-4 sm:space-y-6">
                  <h2 className="text-3xl sm:text-4xl font-bold text-[#2C5545] font-serif italic">La Curva del Olvido</h2>
                  <p className="text-base sm:text-lg text-[#4A3B32]/70 leading-relaxed">
                    Hermann Ebbinghaus descubrió que olvidamos el 70% de lo aprendido en las primeras 24 horas si no realizamos un esfuerzo consciente por recuperar la información.
                  </p>
                  <div className="bg-white p-4 sm:p-8 rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xl h-[250px] sm:h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={FORGETTING_CURVE_DATA}>
                        <defs>
                          <linearGradient id="colorRet" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#D96C53" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#D96C53" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis dataKey="day" hide />
                        <YAxis domain={[0, 100]} hide />
                        <Tooltip />
                        <Area type="monotone" dataKey="retention" stroke="#D96C53" strokeWidth={3} fillOpacity={1} fill="url(#colorRet)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="space-y-4 sm:space-y-6">
                  <h2 className="text-3xl sm:text-4xl font-bold text-[#2C5545] font-serif italic">Repetición Espaciada</h2>
                  <p className="text-base sm:text-lg text-[#4A3B32]/70 leading-relaxed">
                    Al recuperar la información justo antes de olvidarla, fortalecemos las conexiones neuronales y "reiniciamos" la curva, haciendo que el olvido sea cada vez más lento.
                  </p>
                  <div className="bg-white p-4 sm:p-8 rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xl h-[250px] sm:h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis dataKey="day" hide />
                        <YAxis domain={[0, 100]} hide />
                        <Tooltip />
                        <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: isMobile ? '10px' : '12px' }} />
                        <Line data={SPACED_REPETITION_DATA} type="monotone" dataKey="retention" stroke="#ccc" strokeWidth={2} dot={false} name="Sin Repaso" />
                        <Line data={SPACED_REPETITION_ACTIVE_DATA} type="monotone" dataKey="retention" stroke="#2C5545" strokeWidth={3} dot={{ r: 4, fill: '#2C5545' }} name="Con Repaso" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="bg-[#2C5545] text-white p-8 sm:p-12 rounded-[32px] sm:rounded-[40px] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -mr-48 -mt-48 blur-3xl" />
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
                  <div className="space-y-3 sm:space-y-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/10 rounded-xl sm:rounded-2xl flex items-center justify-center">
                      <Zap size={isMobile ? 20 : 24} />
                    </div>
                    <h4 className="text-lg sm:text-xl font-bold">Recuperación Activa</h4>
                    <p className="text-white/70 text-xs sm:text-sm">Obligar al cerebro a buscar la respuesta fortalece la memoria mucho más que leer pasivamente.</p>
                  </div>
                  <div className="space-y-3 sm:space-y-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/10 rounded-xl sm:rounded-2xl flex items-center justify-center">
                      <BarChart3 size={isMobile ? 20 : 24} />
                    </div>
                    <h4 className="text-lg sm:text-xl font-bold">Dificultad Deseable</h4>
                    <p className="text-white/70 text-xs sm:text-sm">El aprendizaje es más efectivo cuando requiere un esfuerzo moderado. Si es fácil, no se queda.</p>
                  </div>
                  <div className="space-y-3 sm:space-y-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/10 rounded-xl sm:rounded-2xl flex items-center justify-center">
                      <RefreshCcw size={isMobile ? 20 : 24} />
                    </div>
                    <h4 className="text-lg sm:text-xl font-bold">Metacognición</h4>
                    <p className="text-white/70 text-xs sm:text-sm">Evaluar tu propio conocimiento te ayuda a identificar lagunas y enfocar tu tiempo donde más importa.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'resources' && (
            <motion.div
              key="resources"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6"
            >
              {RESOURCES.map((res, i) => (
                <a
                  key={i}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group bg-white p-6 sm:p-8 rounded-[24px] sm:rounded-[32px] border border-gray-100 shadow-sm hover:shadow-xl hover:border-[#D96C53]/20 transition-all flex justify-between items-start"
                >
                  <div className="space-y-2 sm:space-y-3">
                    <span className="px-3 py-1 rounded-full bg-gray-100 text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-gray-500 group-hover:bg-[#D96C53]/10 group-hover:text-[#D96C53] transition-colors">
                      {res.category}
                    </span>
                    <h4 className="text-lg sm:text-xl font-bold text-[#2C5545]">{res.title}</h4>
                    <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">{res.desc}</p>
                  </div>
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-[#D96C53] group-hover:text-white transition-all shrink-0 ml-4">
                    <ExternalLink size={isMobile ? 14 : 18} />
                  </div>
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-8 sm:py-12 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 sm:gap-6 opacity-50">
        <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-center md:text-left">© 2026 EstudioPro System</p>
        <div className="flex flex-wrap justify-center gap-4 sm:gap-8">
          <a href="#" className="text-[10px] sm:text-xs font-bold uppercase tracking-widest hover:text-[#D96C53]">Privacidad</a>
          <a href="#" className="text-[10px] sm:text-xs font-bold uppercase tracking-widest hover:text-[#D96C53]">Términos</a>
          <a href="#" className="text-[10px] sm:text-xs font-bold uppercase tracking-widest hover:text-[#D96C53]">Contacto</a>
        </div>
      </footer>
    </div>
  );
}
