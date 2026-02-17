"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { formatBotResponse } from "@/lib/utils";
import { MessageCircle, Search, FileText, X, ChevronLeft, ChevronRight, Volume2, VolumeX, Settings2 } from "lucide-react";

import { getChatMessages, saveChatMessage } from "@/lib/services/chat-messages";
import { ChatMessage } from "@/types/database";
import { useSession } from "@/contexts/AuthContext";
import { useResources } from "@/components/hints/use-resources";
import { BookmarkPlus, Copy } from "lucide-react";

interface Message {
  role: "user" | "bot";
  content: string;
  type?: "general" | "web" | "analysis";
}

interface ChatAyudaProps {
  documentId?: string;
  documentContent?: string;
  onInsertToEditor?: (text: string) => void;
}

export default function ChatAyuda({ documentId, documentContent, onInsertToEditor }: ChatAyudaProps) {
  const { user } = useSession?.() || {};
  const { saveResource } = useResources(documentId || null);
  const [showPistaModal, setShowPistaModal] = useState(false);
  const [pistaContent, setPistaContent] = useState("");
  const [pistaTitle, setPistaTitle] = useState("");
  const [pistaDescription, setPistaDescription] = useState("");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeMode, setActiveMode] = useState<"web" | "analysis">("web");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>("");
  const [showVoiceSelector, setShowVoiceSelector] = useState(false);

  // Load available voices
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    const loadVoices = () => {
      const allVoices = window.speechSynthesis.getVoices();
      if (allVoices.length === 0) return;

      // Only show Spanish voices (es-MX, es-AR, es-HN, es-ES, etc.)
      const spanishVoices = allVoices.filter(v => v.lang.startsWith("es"));
      setVoices(spanishVoices);

      // Default to Carlos (Honduras Spanish) if available, otherwise first Spanish voice
      if (!selectedVoiceURI && spanishVoices.length > 0) {
        const carlos = spanishVoices.find(v => v.name.toLowerCase().includes("carlos"));
        setSelectedVoiceURI(carlos ? carlos.voiceURI : spanishVoices[0].voiceURI);
      }
    };

    loadVoices();
    // Some browsers load voices asynchronously
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Text-to-Speech: strip HTML tags and speak plain text
  const handleSpeak = useCallback((text: string, index: number) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    // If already speaking this message, stop
    if (speakingIndex === index) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
      return;
    }

    // Stop any current speech
    window.speechSynthesis.cancel();

    // Strip HTML tags for clean speech
    const plainText = text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.lang = "es-ES";
    utterance.rate = 1;

    // Apply selected voice
    if (selectedVoiceURI) {
      const voice = voices.find(v => v.voiceURI === selectedVoiceURI);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      }
    }

    utterance.onend = () => setSpeakingIndex(null);
    utterance.onerror = () => setSpeakingIndex(null);

    setSpeakingIndex(index);
    window.speechSynthesis.speak(utterance);
  }, [speakingIndex, selectedVoiceURI, voices]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Cargar mensajes al iniciar
  useEffect(() => {
    if (!documentId) return;
    (async () => {
      try {
        const dbMessages = await getChatMessages(documentId);
        setMessages(
          dbMessages.map((m) => ({
            role: m.role === "assistant" ? "bot" : "user",
            content: m.content,
            type: "general"
          }))
        );
      } catch (e) {
        setMessages([
          {
            role: "bot",
            content:
              "¡Hola! Soy tu asistente multi-agente de Aprendeo. Puedo ayudarte con preguntas sobre la aplicación, analizar el contenido de tu documento, buscar información en la web, y usar las pistas que has creado. ¿En qué puedo ayudarte?",
            type: "general"
          },
        ]);
      }
    })();
  }, [documentId]);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent, mode: "general" | "web" | "analysis" = activeMode) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const userMessage: Message = { role: "user", content: input, type: mode };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    // Guardar mensaje del usuario
    if (documentId && user?.id) {
      await saveChatMessage({
        document_id: documentId,
        user_id: user.id,
        role: "user",
        content: input
      });
    }
    // Detectar frases clave para crear pista
    const lowerInput = input.toLowerCase();
    const pistaTriggers = [
      "guardá como pista",
      "guarda como pista",
      "guardar como pista",
      "recordame esto",
      "esto es importante",
      "esto lo quiero guardar",
      "/guardá como pista",
      "/guarda como pista",
      "/guardar como pista"
    ];
    if (pistaTriggers.some(trigger => lowerInput.includes(trigger))) {
      // Guardar como pista tipo nota
      await saveResource(
        "Pista desde chat",
        input,
        "note"
      );
    }
    try {
      let endpoint = "/api/chatbot";
      let requestBody: any = {
        mensaje: input,
        documentId,
        documentContent
      };

      if (mode === 'web') {
        const webPrompt = `Actuá como un tutor experto en el tema que te voy a indicar. Tu objetivo es dar una respuesta precisa, clara y concreta, sin repetir información innecesaria. Limitá tu respuesta a los puntos esenciales del tema. Incluí datos clave, definiciones exactas y ejemplos concretos si ayudan a entender mejor. No uses frases genéricas ni demasiado introductorias. Evitá explicaciones largas si no son necesarias. Respondé a la siguiente pregunta:`;
        endpoint = "/api/web-agent";
        requestBody = { mensaje: `${webPrompt} ${input}` };
      }

      // Si es modo análisis, agregar contexto específico
      if (mode === "analysis") {
        requestBody.forceAnalysis = true;
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error del servidor: ${response.status}`);
      }

      const data = await response.json();
      const botMessage: Message = {
        role: "bot",
        content: data.respuesta || data.response,
        type: mode
      };
      setMessages((prev) => [...prev, botMessage]);
      // Guardar mensaje del bot
      if (documentId && user?.id) {
        await saveChatMessage({
          document_id: documentId,
          user_id: user.id,
          role: "assistant",
          content: data.respuesta || data.response
        });
      }
    } catch (error) {
      console.error("Error al contactar al bot:", error);
      const errorMessage: Message = {
        role: "bot",
        content: `Lo siento, ocurrió un error: ${(error as any).message || 'Desconocido'}. Por favor, inténtalo de nuevo.`,
        type: mode
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Todas las funciones auxiliares deben estar aquí dentro
  const handleGuardarPista = (content: string) => {
    setPistaContent(content);
    setShowPistaModal(true);
  };
  const handleConfirmGuardarPista = async () => {
    await saveResource(pistaTitle || "ia", pistaDescription || pistaContent, "ia_response");
    setShowPistaModal(false);
    setPistaTitle("");
    setPistaDescription("");
    setPistaContent("");
  };
  const handleQuickAction = (mode: "web" | "analysis") => {
    setActiveMode(mode);
    const quickMessages = {
      web: "Busca información relevante sobre este tema en la web",
      analysis: "Analiza el contenido actual del documento y proporciona insights"
    };
    setInput(quickMessages[mode]);
  };
  const getModeColor = (mode: string) => {
    switch (mode) {
      case "web": return "bg-green-500";
      case "analysis": return "bg-purple-500";
      default: return "bg-blue-500";
    }
  };
  const getModeIcon = (mode: string) => {
    switch (mode) {
      case "web": return <Search className="w-4 h-4" />;
      case "analysis": return <FileText className="w-4 h-4" />;
      default: return <MessageCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 relative">
      {/* Header / Quick Actions */}
      <div className="flex-none px-4 py-3 bg-white/80 backdrop-blur-md border-b border-slate-100 z-10 sticky top-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex p-1 bg-slate-100/80 rounded-full flex-1 max-w-xs mx-auto">
            <button
              onClick={() => setActiveMode("web")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-full text-xs font-medium transition-all duration-200 ${activeMode === "web"
                ? "bg-white text-emerald-600 shadow-sm ring-1 ring-black/5"
                : "text-slate-500 hover:text-slate-700"
                }`}
            >
              <Search className="w-3.5 h-3.5" />
              Investigar
            </button>
            <button
              onClick={() => setActiveMode("analysis")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-full text-xs font-medium transition-all duration-200 ${activeMode === "analysis"
                ? "bg-white text-violet-600 shadow-sm ring-1 ring-black/5"
                : "text-slate-500 hover:text-slate-700"
                }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Analizar
            </button>
          </div>

          {/* Voice selector toggle */}
          <button
            onClick={() => setShowVoiceSelector(!showVoiceSelector)}
            className={`p-1.5 rounded-full transition-colors shrink-0 ${showVoiceSelector
              ? "bg-blue-100 text-blue-600"
              : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              }`}
            title="Cambiar voz"
          >
            <Settings2 className="w-4 h-4" />
          </button>
        </div>

        {/* Voice selector dropdown */}
        {showVoiceSelector && voices.length > 0 && (
          <div className="mt-2 animate-in fade-in slide-in-from-top-2 duration-200">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 ml-1 mb-1 block">Voz de lectura</label>
            <select
              value={selectedVoiceURI}
              onChange={(e) => setSelectedVoiceURI(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
            >
              {voices.map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>
                  {voice.name} ({voice.lang})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 p-8 opacity-60">
            <MessageCircle className="w-12 h-12 mb-3 text-slate-300" />
            <p className="text-sm font-medium text-slate-500">¿En qué puedo ayudarte hoy?</p>
            <p className="text-xs mt-1">Prueba los modos de investigación o análisis.</p>
          </div>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"} animate-in fade-in slide-in-from-bottom-2 duration-300`}
          >
            <div className={`flex items-end gap-2 max-w-[90%] md:max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>

              {/* Message Bubble */}
              <div
                className={`px-4 py-3 rounded-2xl shadow-sm text-sm leading-relaxed ${msg.role === "user"
                  ? "bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-tr-sm"
                  : "bg-white border border-slate-100 text-slate-800 rounded-tl-sm ring-1 ring-black/5"
                  }`}
              >
                {msg.type && msg.type !== "general" && msg.role === 'bot' && (
                  <div className="flex items-center gap-1.5 mb-2 pb-2 border-b border-slate-100/50">
                    <span className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${msg.type === 'web' ? 'text-emerald-600' : 'text-violet-600'
                      }`}>
                      {getModeIcon(msg.type)}
                      {msg.type === 'web' ? "Investigación" : "Análisis"}
                    </span>
                  </div>
                )}

                <div
                  className={`prose prose-sm max-w-none break-words ${msg.role === 'user' ? 'text-blue-50 prose-headings:text-white prose-p:text-blue-50 prose-a:text-white' : 'text-slate-700 prose-headings:text-slate-900 prose-a:text-blue-600'
                    }`}
                  style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                  dangerouslySetInnerHTML={{ __html: formatBotResponse(msg.content) }}
                />

                {/* Bot Actions */}
                {msg.role === "bot" && (
                  <div className="mt-3 pt-2 border-t border-slate-100 flex flex-wrap gap-2 text-xs">
                    {/* Text-to-Speech */}
                    <button
                      className={`flex items-center gap-1 px-2 py-1 rounded-md transition-colors font-medium ${speakingIndex === index
                        ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                        }`}
                      onClick={() => handleSpeak(msg.content, index)}
                      title={speakingIndex === index ? "Detener lectura" : "Escuchar respuesta"}
                    >
                      {speakingIndex === index ? (
                        <><VolumeX className="w-3.5 h-3.5" /> Detener</>
                      ) : (
                        <><Volume2 className="w-3.5 h-3.5" /> Escuchar</>
                      )}
                    </button>
                    <button
                      className="flex items-center gap-1 px-2 py-1 rounded-md bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors font-medium ml-auto"
                      onClick={() => {
                        setPistaContent(msg.content); // Pre-fill
                        setShowPistaModal(true);
                      }}
                      title="Guardar como pista"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      Guardar
                    </button>
                    {onInsertToEditor && (
                      <button
                        className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors font-medium"
                        onClick={() => onInsertToEditor(msg.content)}
                        title="Copiar al documento"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copiar
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-white border border-slate-100 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></div>
              </div>
              <span className="text-xs text-slate-400 font-medium">Pensando...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Area */}
      <div className="flex-none p-3 bg-white border-t border-slate-100 z-20 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <form
          onSubmit={(e) => handleSubmit(e)}
          className="relative flex items-center gap-2 max-w-4xl mx-auto bg-slate-50 rounded-3xl border border-slate-200 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-400 transition-all shadow-sm px-1 py-1"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={activeMode === "web" ? "Investiga en la web..." : "Analiza o pregunta..."}
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-3 py-2 text-slate-700 placeholder:text-slate-400 min-w-0"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className={`p-2 rounded-full transition-all duration-200 flex-shrink-0 ${input.trim()
              ? 'bg-blue-600 text-white shadow-md hover:bg-blue-700 transform hover:scale-105 active:scale-95'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
          >
            {activeMode === 'web' ? <Search className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </form>
      </div>

      {/* Modal Guardar Pista Overlay */}
      {showPistaModal && (
        <div className="absolute inset-0 z-50 flex items-end sm:items-center justify-center bg-black/20 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div
            className="bg-white w-full max-w-sm mx-auto rounded-3xl shadow-xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 duration-300 ring-1 ring-black/5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <BookmarkPlus className="w-4 h-4 text-amber-500" />
                Guardar Pista
              </h3>
              <button
                onClick={() => setShowPistaModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-200/50 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500 ml-1">Título</label>
                <input
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 transition-all placeholder:text-slate-300"
                  value={pistaTitle}
                  onChange={e => setPistaTitle(e.target.value)}
                  placeholder="Ej: Resumen de React..."
                  autoFocus
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500 ml-1">Descripción (Opcional)</label>
                <textarea
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 transition-all placeholder:text-slate-300 min-h-[100px] resize-none"
                  value={pistaDescription}
                  onChange={e => setPistaDescription(e.target.value)}
                  placeholder="Detalles extra..."
                />
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50/30 flex gap-3">
              <button
                className="flex-1 py-2.5 px-4 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                onClick={() => setShowPistaModal(false)}
              >
                Cancelar
              </button>
              <button
                className="flex-1 py-2.5 px-4 rounded-xl text-sm font-medium bg-amber-500 hover:bg-amber-600 text-white shadow-sm shadow-amber-200 transition-colors"
                onClick={handleConfirmGuardarPista}
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
