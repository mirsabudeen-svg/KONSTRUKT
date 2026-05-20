"use client";

import { cn } from "@/lib/utils";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { ShinySendButton } from "@/app/components/shiny-send-button";
import { ShinyButton } from "@/components/ui/shiny-button";

export interface Character {
  id?: string | number;
  emoji: string;
  name: string;
  online: boolean;
  backgroundColor?: string;
  gradientFrom?: string;
  gradientTo?: string;
  gradientColors?: string;
  borderColor?: string;
  avatar?: string;
}

export interface MessageDockProps {
  characters?: Character[];
  onMessageSend?: (
    message: string,
    character: Character,
    characterIndex: number,
  ) => void;
  onCharacterSelect?: (character: Character, characterIndex: number) => void;
  onDockToggle?: (isExpanded: boolean) => void;
  className?: string;
  expandedWidth?: number;
  position?: "bottom" | "top";
  showSparkleButton?: boolean;
  showMenuButton?: boolean;
  enableAnimations?: boolean;
  animationDuration?: number;
  placeholder?: (characterName: string) => string;
  theme?: "light" | "dark" | "auto";
  autoFocus?: boolean;
  closeOnClickOutside?: boolean;
  closeOnEscape?: boolean;
  closeOnSend?: boolean;
  useShinyButtons?: boolean;
}

const defaultCharacters: Character[] = [
  {
    emoji: "✨",
    name: "Sparkle",
    online: false,
    borderColor: "#A78BFA",
  },
  {
    emoji: "🤖",
    name: "Assistant",
    online: true,
    backgroundColor: "bg-cyan-300",
    gradientFrom: "from-cyan-400",
    gradientTo: "to-cyan-200",
    gradientColors: "#06B6D4, #A5F3FC",
    borderColor: "#00FFC0",
  },
  {
    emoji: "🎨",
    name: "Designer",
    online: true,
    backgroundColor: "bg-purple-400",
    gradientFrom: "from-purple-500",
    gradientTo: "to-purple-300",
    gradientColors: "#A855F7, #E9D5FF",
    borderColor: "#C084FC",
  },
  {
    emoji: "💻",
    name: "Coder",
    online: true,
    backgroundColor: "bg-green-400",
    gradientFrom: "from-green-500",
    gradientTo: "to-green-300",
    gradientColors: "#22C55E, #DCFCE7",
    borderColor: "#4ADE80",
  },
];

const getGradientColors = (character: Character) => {
  return character.gradientColors || "#86efac, #dcfce7";
};

export function MessageDock({
  characters = defaultCharacters,
  onMessageSend,
  onCharacterSelect,
  onDockToggle,
  className,
  expandedWidth = 420,
  position = "bottom",
  showSparkleButton = true,
  showMenuButton = true,
  enableAnimations = true,
  animationDuration = 1,
  placeholder = (name: string) => `Ask ${name}...`,
  theme = "light",
  autoFocus = true,
  closeOnClickOutside = true,
  closeOnEscape = true,
  closeOnSend = true,
  useShinyButtons = true,
}: MessageDockProps) {
  const shouldReduceMotion = useReducedMotion();
  const [expandedCharacter, setExpandedCharacter] = useState<number | null>(
    null,
  );
  const [messageInput, setMessageInput] = useState("");
  const dockRef = useRef<HTMLDivElement>(null);
  const [collapsedWidth, setCollapsedWidth] = useState<number>(200);
  const [hasInitialized, setHasInitialized] = useState(false);

  useEffect(() => {
    if (dockRef.current && !hasInitialized) {
      const width = dockRef.current.offsetWidth;
      if (width > 0) {
        setCollapsedWidth(width);
        setHasInitialized(true);
      }
    }
  }, [hasInitialized]);

  useEffect(() => {
    if (!closeOnClickOutside) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(event.target as Node)) {
        setExpandedCharacter(null);
        setMessageInput("");
        onDockToggle?.(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [closeOnClickOutside, onDockToggle]);

  const containerVariants = {
    hidden: {
      opacity: 0,
      y: 100,
      scale: 0.8,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 30,
        mass: 0.8,
        staggerChildren: 0.08,
        delayChildren: 0.1,
      },
    },
  };

  const hoverAnimation = shouldReduceMotion
    ? { scale: 1.02 }
    : {
        scale: 1.08,
        y: -6,
        transition: {
          type: "spring" as const,
          stiffness: 400,
          damping: 25,
        },
      };

  const handleCharacterClick = (index: number) => {
    const character = characters[index];

    if (expandedCharacter === index) {
      setExpandedCharacter(null);
      setMessageInput("");
      onDockToggle?.(false);
    } else {
      setExpandedCharacter(index);
      onCharacterSelect?.(character, index);
      onDockToggle?.(true);
    }
  };

  const handleSendMessage = () => {
    if (messageInput.trim() && expandedCharacter !== null) {
      const character = characters[expandedCharacter];
      onMessageSend?.(messageInput, character, expandedCharacter);
      setMessageInput("");

      if (closeOnSend) {
        setExpandedCharacter(null);
        onDockToggle?.(false);
      }
    }
  };

  const selectedCharacter =
    expandedCharacter !== null ? characters[expandedCharacter] : null;
  const isExpanded = expandedCharacter !== null;

  const positionClasses =
    position === "top"
      ? "fixed top-4 left-1/2 -translate-x-1/2 z-50"
      : "fixed bottom-4 left-1/2 -translate-x-1/2 z-50";

  const renderCharacterButton = (character: Character, index: number) => {
    const isSelected = expandedCharacter === index;

    if (useShinyButtons && character.borderColor) {
      return (
        <ShinyButton
          key={character.id ?? character.name}
          onClick={() => handleCharacterClick(index)}
          borderColor={character.borderColor}
          borderRadius="rounded-full"
          borderSize={2}
          glowColor={character.borderColor}
          glowSize={20}
          duration={2}
          className={cn(
            "relative flex h-10 w-10 cursor-pointer items-center justify-center text-xl transition-all",
            isSelected && isExpanded && "ring-2 ring-white/30",
            isExpanded && !isSelected && "opacity-0",
          )}
          style={{
            boxShadow:
              isSelected && isExpanded
                ? `0 0 16px ${character.borderColor}40`
                : undefined,
          }}
        >
          <span className="text-2xl">{character.emoji}</span>
          {character.online && !isExpanded && (
            <motion.div
              className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                delay: 0.3,
                type: "spring",
                stiffness: 500,
                damping: 30,
              }}
            />
          )}
        </ShinyButton>
      );
    }

    return (
      <motion.button
        key={character.id ?? character.name}
        type="button"
        className={cn(
          "relative w-9 h-9 rounded-full flex items-center justify-center text-lg cursor-pointer",
          character.backgroundColor,
        )}
        onClick={() => handleCharacterClick(index)}
        whileHover={!isExpanded ? hoverAnimation : { scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label={`Message ${character.name}`}
      >
        <span className="text-lg">{character.emoji}</span>
        {character.online && (
          <span className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 border border-white rounded-full" />
        )}
      </motion.button>
    );
  };

  return (
    <motion.div
      ref={dockRef}
      className={cn(positionClasses, className)}
      initial={enableAnimations ? "hidden" : "visible"}
      animate="visible"
      variants={enableAnimations ? containerVariants : {}}
    >
      <motion.div
        className="rounded-full px-3 py-1.5 shadow-lg border border-white/10 backdrop-blur-md"
        animate={{
          width: isExpanded ? expandedWidth : collapsedWidth,
          background:
            isExpanded && selectedCharacter
              ? `linear-gradient(to right, ${getGradientColors(selectedCharacter)})`
              : theme === "dark"
                ? "rgba(17, 24, 39, 0.92)"
                : "rgba(255, 255, 255, 0.95)",
        }}
        transition={
          enableAnimations
            ? {
                type: "spring",
                stiffness: isExpanded ? 300 : 500,
                damping: isExpanded ? 30 : 35,
                mass: isExpanded ? 0.8 : 0.6,
                background: {
                  duration: 0.2 * animationDuration,
                  ease: "easeInOut",
                },
              }
            : { duration: 0 }
        }
      >
        <div className="flex items-center gap-1.5 relative min-h-9">
          {showSparkleButton && (
            <motion.div
              className="flex items-center justify-center flex-shrink-0"
              animate={{
                opacity: isExpanded ? 0 : 1,
                x: isExpanded ? -16 : 0,
                scale: isExpanded ? 0.8 : 1,
              }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 30,
              }}
            >
              {useShinyButtons ? (
                <ShinyButton
                  borderColor="#A78BFA"
                  borderRadius="rounded-full"
                  borderSize={1.5}
                  glowColor="#A78BFA"
                  glowSize={8}
                  duration={2}
                  className="w-9 h-9 flex items-center justify-center cursor-pointer"
                >
                  <span className="text-lg">✨</span>
                </ShinyButton>
              ) : (
                <motion.button
                  type="button"
                  className="w-9 h-9 flex items-center justify-center cursor-pointer"
                  whileHover={{ scale: 1.08, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="text-lg">✨</span>
                </motion.button>
              )}
            </motion.div>
          )}

          {characters.slice(1, -1).map((character, index) => {
            const actualIndex = index + 1;
            return (
              <motion.div
                key={character.id ?? character.name}
                className={cn(
                  "relative flex-shrink-0",
                  expandedCharacter === actualIndex &&
                    isExpanded &&
                    "absolute left-0.5 top-1/2 -translate-y-1/2 z-20",
                )}
                animate={{
                  opacity:
                    isExpanded && expandedCharacter !== actualIndex ? 0 : 1,
                  y:
                    isExpanded && expandedCharacter !== actualIndex ? 40 : 0,
                  scale:
                    isExpanded && expandedCharacter !== actualIndex ? 0.8 : 1,
                }}
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 30,
                  delay:
                    isExpanded && expandedCharacter !== actualIndex
                      ? index * 0.04
                      : 0,
                }}
              >
                {renderCharacterButton(character, actualIndex)}
              </motion.div>
            );
          })}

          <AnimatePresence>
            {isExpanded && (
              <motion.input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSendMessage();
                  }
                  if (e.key === "Escape" && closeOnEscape) {
                    setExpandedCharacter(null);
                    setMessageInput("");
                    onDockToggle?.(false);
                  }
                }}
                placeholder={placeholder(selectedCharacter?.name || "")}
                className={cn(
                  "flex-1 min-w-0 bg-black/20 border border-white/15 rounded-md outline-none text-sm font-mono z-50 px-3 py-1.5",
                  theme === "dark"
                    ? "text-white placeholder-gray-400"
                    : "text-gray-900 placeholder-gray-500",
                )}
                autoFocus={autoFocus}
                initial={{ opacity: 0, x: 10 }}
                animate={{
                  opacity: 1,
                  x: 0,
                  transition: {
                    delay: 0.15,
                    type: "spring",
                    stiffness: 400,
                    damping: 30,
                  },
                }}
                exit={{
                  opacity: 0,
                  transition: {
                    duration: 0.1,
                    ease: "easeOut",
                  },
                }}
              />
            )}
          </AnimatePresence>

          {showMenuButton && (
            <motion.div
              className={cn(
                "z-20 flex flex-shrink-0 items-center justify-center",
                isExpanded && "absolute right-0",
              )}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            >
              <AnimatePresence mode="wait">
                {!isExpanded ? (
                  useShinyButtons ? (
                    <motion.div
                      key="menu-shiny"
                      initial={{ opacity: 0, rotate: -90 }}
                      animate={{ opacity: 1, rotate: 0 }}
                      exit={{ opacity: 0, rotate: 90 }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    >
                      <ShinyButton
                        borderColor="#00FFC0"
                        borderRadius="rounded-full"
                        borderSize={1.5}
                        glowColor="#00FFC0"
                        glowSize={12}
                        duration={2}
                        className="flex h-12 w-12 cursor-pointer items-center justify-center"
                        aria-label="Menu"
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className={
                            theme === "dark" ? "text-gray-300" : "text-gray-600"
                          }
                        >
                          <line x1="3" y1="6" x2="21" y2="6" />
                          <line x1="3" y1="12" x2="21" y2="12" />
                          <line x1="3" y1="18" x2="21" y2="18" />
                        </svg>
                      </ShinyButton>
                    </motion.div>
                  ) : (
                    <motion.button
                      key="menu"
                      type="button"
                      className="flex h-12 w-12 cursor-pointer items-center justify-center"
                      initial={{ opacity: 0, rotate: -90 }}
                      animate={{ opacity: 1, rotate: 0 }}
                      exit={{ opacity: 0, rotate: 90 }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      aria-label="Menu"
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className={
                          theme === "dark" ? "text-gray-300" : "text-gray-600"
                        }
                      >
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <line x1="3" y1="12" x2="21" y2="12" />
                        <line x1="3" y1="18" x2="21" y2="18" />
                      </svg>
                    </motion.button>
                  )
                ) : useShinyButtons ? (
                  <motion.div
                    key="send-shiny"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                  >
                    <ShinySendButton
                      onClick={handleSendMessage}
                      disabled={!messageInput.trim()}
                    />
                  </motion.div>
                ) : (
                  <motion.button
                    key="send"
                    type="button"
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim()}
                    className="relative z-30 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/90 transition-colors hover:bg-white disabled:opacity-50"
                    initial={{ opacity: 0, scale: 0, rotate: -90 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      rotate: 0,
                      transition: {
                        delay: 0.25,
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      },
                    }}
                    exit={{ opacity: 0, scale: 0, rotate: 90 }}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="text-gray-600"
                    >
                      <path d="m22 2-7 20-4-9-9-4z" />
                      <path d="M22 2 11 13" />
                    </svg>
                  </motion.button>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
